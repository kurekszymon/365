import type { Env } from "./env"

// Codes our own functions raise, whose messages are written to be read. Any
// other database error is a bug of ours and its text stays in here.
const READABLE_CODES = new Set(["22023", "42501", "P0002", "23514"])

export class RpcError extends Error {}

export type Rpc = <T>(
  name: `agent_${string}`,
  args?: Record<string, unknown>
) => Promise<T>

/** Calls a database function as the person who connected the assistant. */
export const createRpc =
  (env: Env, token: string): Rpc =>
  async <T>(name: string, args: Record<string, unknown> = {}): Promise<T> => {
    const response = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/${name}`, {
      method: "POST",
      headers: {
        apikey: env.SUPABASE_KEY,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(args),
    })
    if (response.ok) return (await response.json()) as T

    const error = (await response.json().catch(() => ({}))) as {
      code?: string
      message?: string
    }
    if (error.code && error.message && READABLE_CODES.has(error.code)) {
      throw new RpcError(error.message)
    }
    // Code and function only: a Postgres message can quote a guest's name.
    console.error(`[mcp] ${name} failed`, response.status, error.code)
    throw new RpcError("easywed could not do that right now. Try again.")
  }
