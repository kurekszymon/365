import {
  createMcpHandler,
  getOAuthProtectedResourceMetadataUrl,
  requireBearerAuth,
} from "@modelcontextprotocol/server"
import { verifyAccessToken } from "./auth"
import { createRpc } from "./rpc"
import { createServer } from "./server"
import type { Env } from "./env"

// 500 guests with long names is well under this.
const MAX_BODY_BYTES = 1024 * 1024

const handleMcp = async (request: Request, env: Env): Promise<Response> => {
  const resource = new URL("/mcp", request.url)
  // The 401 this returns points at the metadata below, which is how an
  // assistant finds out where to send the couple to sign in.
  const auth = await requireBearerAuth({
    verifier: {
      verifyAccessToken: (token) => verifyAccessToken(env, token),
    },
    resourceMetadataUrl: getOAuthProtectedResourceMetadataUrl(resource),
  })(request)
  if (auth instanceof Response) return auth

  // Built per request and thrown away: nothing is shared between two couples.
  const handler = createMcpHandler(
    () => createServer(createRpc(env, auth.token), env.APP_URL),
    { maxRequestBodySize: MAX_BODY_BYTES }
  )
  return handler.fetch(request, { authInfo: auth })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url)

    if (pathname === "/mcp") return handleMcp(request, env)

    // With and without the path suffix: clients look in both places.
    if (pathname.startsWith("/.well-known/oauth-protected-resource")) {
      return Response.json({
        resource: new URL("/mcp", request.url).href,
        authorization_servers: [`${env.SUPABASE_URL}/auth/v1`],
        bearer_methods_supported: ["header"],
        resource_name: "easywed.",
      })
    }

    if (pathname === "/") return Response.redirect(env.APP_URL, 302)
    return new Response("Not found", { status: 404 })
  },
}
