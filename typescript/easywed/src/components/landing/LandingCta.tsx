import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import type { Lang } from "./LocaleLanding"
import { Button } from "@/components/ui/button"

export function LandingCta({ lang }: { lang: Lang }) {
  const { t } = useTranslation()

  return (
    <section className="mx-auto w-full max-w-6xl px-6 pb-20 lg:pb-32">
      <div className="flex flex-col items-center gap-6 rounded-3xl bg-brand-green px-6 py-14 text-center text-brand-foreground">
        <h2 className="font-heading text-3xl leading-tight font-semibold text-balance sm:text-4xl lg:text-5xl lg:leading-[1.1]">
          {t("landing.cta_band.title", { lng: lang })}
        </h2>
        <p className="max-w-prose text-brand-foreground/90">
          {t("landing.cta_band.subtitle", { lng: lang })}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" variant="secondary">
            <Link to="/home">{t("landing.cta", { lng: lang })}</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-brand-foreground/50 bg-transparent text-brand-foreground hover:bg-brand-foreground/10 hover:text-brand-foreground"
          >
            <Link to="/wedding/local">
              {t("landing.hero.try_local", { lng: lang })}
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
