// Where an approved assistant may send the couple back to, with the code that
// opens their account.
//
// Supabase lets any client register itself, under any name, so "Claude" on the
// consent page proves nothing - the return address does. Keeping the list here
// means a stranger's app cannot be approved by mistake. It is enough to check
// it on our page: Supabase hands out a code only after that page approves.
//
// To add an assistant, take the exact host from the vendor's own documentation.
const TRUSTED_HOSTS: ReadonlySet<string> = new Set([
  "claude.ai",
  "claude.com",
  "chatgpt.com",
])

// Desktop and terminal assistants listen on the person's own computer.
const LOOPBACK_HOSTS: ReadonlySet<string> = new Set([
  "localhost",
  "127.0.0.1",
  "[::1]",
])

const parse = (uri: string): URL | null => {
  try {
    return new URL(uri)
  } catch {
    return null
  }
}

export const isTrustedReturnUrl = (uri: string): boolean => {
  const url = parse(uri)
  if (!url) return false
  if (url.protocol === "https:" && TRUSTED_HOSTS.has(url.host)) return true
  return url.protocol === "http:" && LOOPBACK_HOSTS.has(url.hostname)
}

/** The part of a return address worth showing to a person. */
export const returnHost = (uri: string): string => parse(uri)?.host || uri
