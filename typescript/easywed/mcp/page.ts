import en from "../src/i18n/locales/en.json"
import pl from "../src/i18n/locales/pl.json"

// What a person sees when they open the connector's address in a browser. No
// cookies, no analytics and nothing loaded from elsewhere, so it needs no
// cookie banner. The colours are the "editorial" theme from src/styles.css.

const LOGO = `<svg viewBox="0 0 120 120" width="28" height="28" aria-hidden="true"><circle cx="60" cy="60" r="33" fill="#43684b"/><g fill="#9ec2a2"><circle cx="60" cy="107" r="9"/><circle cx="13" cy="60" r="9"/><circle cx="93" cy="27" r="9"/><circle cx="27" cy="93" r="9"/><circle cx="93" cy="93" r="9"/><circle cx="27" cy="27" r="9"/></g><circle cx="60" cy="13" r="10" fill="#a9592b"/><circle cx="107" cy="60" r="10" fill="#a9592b"/></svg>`

const STYLE = `
*{box-sizing:border-box}
body{margin:0;min-height:100svh;display:grid;place-items:center;padding:24px 16px;background:oklch(0.953 0.012 85);color:oklch(0.2 0.012 60);font:16px/1.55 Inter,system-ui,sans-serif}
main{width:100%;max-width:480px}
.logo{display:flex;align-items:center;gap:8px;margin-bottom:32px;font:700 20px Georgia,serif}
h1{margin:0 0 12px;font:700 32px/1.15 "Playfair Display",Georgia,serif;text-wrap:balance}
p{margin:0 0 20px}
code{display:block;padding:12px 14px;border:1px solid oklch(0.62 0.015 70);border-radius:10px;background:oklch(0.992 0.005 85);font:15px ui-monospace,Menlo,monospace;overflow-wrap:anywhere;user-select:all}
button,.button{display:flex;align-items:center;justify-content:center;width:100%;min-height:44px;padding:8px 16px;border:1px solid transparent;border-radius:10px;font:600 16px Inter,system-ui,sans-serif;text-decoration:none;cursor:pointer}
button{margin:10px 0 0;background:oklch(0.24 0.014 60);color:oklch(0.97 0.01 85)}
.button{background:oklch(0.925 0.018 80);border-color:oklch(0.89 0.009 75);color:inherit}
:focus-visible{outline:2px solid oklch(0.5 0.1 330);outline-offset:2px}
.note{margin:8px 0 0;min-height:1.55em;color:oklch(0.48 0.015 60);font-size:14px}
.manual{margin-top:20px;padding-top:24px;border-top:1px solid oklch(0.89 0.009 75)}
.manual p{margin-bottom:10px}`

// Polish is the main language, so English is only for a browser that asks for
// other languages and not for Polish.
const pickLanguage = (request: Request): "pl" | "en" => {
  const accepted = request.headers.get("accept-language")
  return !accepted || /\bpl\b/i.test(accepted) ? "pl" : "en"
}

export const connectPage = (request: Request, appUrl: string): Response => {
  const lang = pickLanguage(request)
  const t = lang === "pl" ? pl : en
  const address = new URL(request.url).origin
  const nonce = crypto.randomUUID()

  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${t["connector_page.title"]}</title>
<style nonce="${nonce}">${STYLE}</style>
</head>
<body>
<main>
<div class="logo">${LOGO}easywed.</div>
<h1>${t["connector_page.title"]}</h1>
<p>${t["connector_page.body"]}</p>
<code id="address">${address}</code>
<button id="copy" type="button">${t["assistant.setup.apps_copy"]}</button>
<p class="note" id="note" role="status">${t["connector_page.account"]}</p>
<div class="manual">
<p>${t["connector_page.manual_body"]}</p>
<a class="button" href="${new URL("/home", appUrl).href}">${t["connector_page.manual_button"]}</a>
</div>
</main>
<script nonce="${nonce}">
document.getElementById("copy").addEventListener("click", async () => {
  const note = document.getElementById("note")
  try {
    await navigator.clipboard.writeText(document.getElementById("address").textContent)
    note.textContent = ${JSON.stringify(t["assistant.setup.apps_copied"])}
  } catch {
    note.textContent = ${JSON.stringify(t["assistant.setup.apps_copy_failed"])}
  }
})
</script>
</body>
</html>`

  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "content-security-policy": `default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
      "referrer-policy": "strict-origin-when-cross-origin",
      "x-content-type-options": "nosniff",
    },
  })
}
