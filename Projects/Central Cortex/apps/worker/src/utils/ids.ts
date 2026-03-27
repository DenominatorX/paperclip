/** Generate a UUID v4 using the Web Crypto API (Workers-compatible) */
export function newId(): string {
  return crypto.randomUUID();
}
