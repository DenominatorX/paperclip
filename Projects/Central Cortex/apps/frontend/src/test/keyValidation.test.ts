import { describe, it, expect } from 'vitest'
import { PROVIDER_META } from '../store/aiconfig'

// Extracted validation logic matching KeyModal's validateKey function
function validateKey(provider: { keyPrefix: string | null; isLocal: boolean }, key: string): string | null {
  if (!key || key === '••••••••••••••••') return null
  if (provider.isLocal) return null
  if (provider.keyPrefix && !key.startsWith(provider.keyPrefix)) {
    return `Key should start with "${provider.keyPrefix}"`
  }
  if (key.length < 8) return 'Key looks too short'
  return null
}

describe('API key inline validation', () => {
  const anthropic = PROVIDER_META.find((p) => p.id === 'anthropic')!
  const openai = PROVIDER_META.find((p) => p.id === 'openai')!
  const ollama = PROVIDER_META.find((p) => p.id === 'ollama')!
  const cohere = PROVIDER_META.find((p) => p.id === 'cohere')! // no prefix

  it('passes for empty string (no validation needed)', () => {
    expect(validateKey(anthropic, '')).toBeNull()
  })

  it('passes for masked value (editing existing key)', () => {
    expect(validateKey(anthropic, '••••••••••••••••')).toBeNull()
  })

  it('passes for local providers regardless of key format', () => {
    expect(validateKey(ollama, 'anything')).toBeNull()
    expect(validateKey(ollama, 'x')).toBeNull()
  })

  it('fails when key does not start with expected prefix (Anthropic)', () => {
    const result = validateKey(anthropic, 'wrong-prefix-key')
    expect(result).toContain('sk-ant-')
  })

  it('passes when Anthropic key starts with sk-ant-', () => {
    expect(validateKey(anthropic, 'sk-ant-api03-validkeyhere')).toBeNull()
  })

  it('fails when OpenAI key does not start with sk-', () => {
    const result = validateKey(openai, 'bad-openai-key')
    expect(result).toContain('sk-')
  })

  it('passes for OpenAI key with sk- prefix', () => {
    expect(validateKey(openai, 'sk-proj-validkeyhere')).toBeNull()
  })

  it('fails for key that is too short', () => {
    expect(validateKey(cohere, 'short')).toBe('Key looks too short')
  })

  it('passes for cohere key with no required prefix and sufficient length', () => {
    expect(validateKey(cohere, 'longvalidkeyhere')).toBeNull()
  })
})

describe('PROVIDER_META key prefix coverage', () => {
  it('providers with keyPrefix should have non-null prefix', () => {
    const withPrefix = PROVIDER_META.filter((p) => p.keyPrefix !== null)
    expect(withPrefix.length).toBeGreaterThan(3)
  })

  it('Ollama should have null keyPrefix', () => {
    const ollama = PROVIDER_META.find((p) => p.id === 'ollama')!
    expect(ollama.keyPrefix).toBeNull()
  })
})
