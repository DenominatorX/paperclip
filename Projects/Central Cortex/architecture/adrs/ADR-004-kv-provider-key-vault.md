# ADR-004: Cloudflare KV for Provider Key Vault

**Status:** Accepted
**Date:** 2026-03-27
**Author:** CC Architect

---

## Context

Central Cortex allows users to bring their own API keys for 10+ LLM providers. These keys must be:
- Stored securely — encrypted at rest, never exposed in API responses
- Accessible at invocation time by the Workers API
- Isolated per tenant
- Easy to manage (set, update, delete) without DB migrations

Options: D1 (encrypted column), Cloudflare KV, Cloudflare Secrets Store, external vault (HashiCorp, AWS Secrets Manager).

---

## Decision

Store provider API keys in **Cloudflare KV** with **application-side AES-256-GCM encryption**.

KV key pattern: `cc:providerkey:{companyId}:{providerSlug}`

The D1 `providers` table stores only provider metadata (`has_key: boolean`) — never the key itself.

---

## Consequences

**Positive:**
- KV is the native Cloudflare secret/cache store — fast reads, globally replicated
- Application-side encryption adds defense-in-depth beyond KV's at-rest encryption
- Key pattern is discoverable and auditable — no secret IDs needed
- KV bindings in Workers mean no HTTP round-trip to read keys at invocation time
- `has_key` flag in D1 lets us show "configured" state to users without reading KV

**Negative:**
- KV is eventually consistent — updates may take seconds to propagate globally (acceptable for key management which is infrequent)
- AES-256-GCM requires managing `CC_KV_ENCRYPTION_KEY` — key rotation is a manual operational step
- No built-in key rotation or versioning (mitigated by key naming pattern that could include version suffix in future)

---

## Alternatives Considered

| Option | Rejected Because |
|--------|-----------------|
| D1 encrypted column | D1 is queryable by workers — application code could accidentally log/expose; KV is cleaner for pure secret storage |
| Cloudflare Secrets Store | Not generally available as of 2026-03-27; evaluate for Phase 5 upgrade |
| AWS Secrets Manager | External dependency, adds latency and egress cost; breaks Cloudflare-native stack |
| HashiCorp Vault | Significant ops overhead; not appropriate for lean Workers architecture |

---

## Encryption Implementation (for CC Backend)

```typescript
// Encrypt before KV write
async function encryptApiKey(plaintext: string, keyMaterial: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    Buffer.from(keyMaterial, 'base64'),
    { name: 'AES-GCM' },
    false,
    ['encrypt']
  );
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(plaintext)
  );
  // Return iv + ciphertext as base64
  const combined = new Uint8Array(iv.byteLength + encrypted.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(encrypted), iv.byteLength);
  return btoa(String.fromCharCode(...combined));
}
```

Decryption reverses the above. The `CC_KV_ENCRYPTION_KEY` is a 32-byte base64-encoded secret.
