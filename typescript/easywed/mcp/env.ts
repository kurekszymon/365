export interface Env {
  /** The planner, for the links handed back to the couple. */
  APP_URL: string
  SUPABASE_URL: string
  /** The publishable key. Never the service role key: RLS must stay in play. */
  SUPABASE_KEY: string
}
