/**
 * Whether the site tells people they can connect Claude or ChatGPT.
 *
 * Off until the connector works for everyone: the new terms apply and the
 * OAuth server is on. Flip it in the release that announces the connector -
 * see "Before launch" in docs/mcp.md. It only controls what we say; access is
 * decided by the OAuth server.
 */
export const CONNECTOR_ANNOUNCED = false as boolean

/** What people paste into their assistant. */
export const CONNECTOR_URL = "https://mcp.easywed.app/mcp"
