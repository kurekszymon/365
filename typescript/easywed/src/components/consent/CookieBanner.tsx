import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useConsentStore } from "@/stores/consent.store"

/**
 * Asks once whether PostHog may use a cookie and record the session, and
 * again whenever "Cookie settings" re-opens it.
 *
 * Not modal: until there's an answer the visitor is treated as having said no
 * (see lib/analytics/consent.ts), so nothing is gained by blocking the page.
 * Accept and reject carry the same weight on purpose - a consent nudged by a
 * louder button is not the freely given one art. 4(11) GDPR asks for.
 *
 * Renders nothing while the store's status is `unknown`, which covers SSR, the
 * prerendered marketing HTML and the first client render - so it can sit in
 * the root layout without a hydration mismatch.
 */
export const CookieBanner = () => {
  const { t, i18n } = useTranslation()
  const status = useConsentStore((s) => s.status)
  const settingsOpen = useConsentStore((s) => s.settingsOpen)
  const accept = useConsentStore((s) => s.accept)
  const reject = useConsentStore((s) => s.reject)
  const closeSettings = useConsentStore((s) => s.closeSettings)

  if (status === "unknown") return null
  if (status !== "pending" && !settingsOpen) return null

  const isPolish = i18n.language.startsWith("pl")
  // Only offered once there is an answer to fall back on - a pending visitor
  // has to pick one, or the banner would come back on every page load.
  const dismissible = status !== "pending"

  return (
    <section
      aria-labelledby="cookie-banner-title"
      className="fixed inset-x-0 bottom-0 z-50 border-t bg-background pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-lg"
    >
      {/* A bar rather than a floating card: the card sat on top of the landing
          hero's buttons on a 1280x800 laptop. Keep it short enough to clear
          them - the full explanation lives in the privacy policy. */}
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-6 md:flex-row md:items-center md:gap-8">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 id="cookie-banner-title" className="text-sm font-semibold">
            {/* Hidden from screen readers, which would announce it as
                "cookie" in English ahead of a Polish sentence. */}
            <span aria-hidden="true">🍪 </span>
            {t("consent.title")}
          </h2>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {t("consent.body")}{" "}
            <Link
              to={isPolish ? "/pl/privacy" : "/en/privacy"}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-foreground"
            >
              {t("consent.privacy_link")}
            </Link>
          </p>
          {dismissible && (
            <p className="text-xs text-muted-foreground">
              {t(
                status === "granted"
                  ? "consent.current_granted"
                  : "consent.current_denied"
              )}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant="outline"
            className="flex-1 md:min-w-36"
            onClick={reject}
          >
            {t("consent.reject")}
          </Button>
          <Button
            variant="outline"
            className="flex-1 md:min-w-36"
            onClick={accept}
          >
            {t("consent.accept")}
          </Button>
          {dismissible && (
            <Button
              variant="ghost"
              size="icon"
              onClick={closeSettings}
              aria-label={t("consent.close")}
            >
              <XIcon />
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}
