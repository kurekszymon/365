import { useTranslation } from "react-i18next"
import type { Lang } from "@/components/landing/LocaleLanding"
import { LandingLoop } from "@/components/landing/LandingLoop"

const FEATURES = ["template", "emails", "reports", "capacity", "brand"] as const

// The hall itself is what a venue owner is buying, so it gets the picture; the
// rest is a plain list.
export function VenueFeatures({ lang }: { lang: Lang }) {
  const { t } = useTranslation()

  return (
    <section className="border-y bg-card/50">
      <div className="mx-auto w-full max-w-6xl px-6 py-20 lg:py-28">
        <h2 className="max-w-3xl font-heading text-3xl leading-tight font-semibold text-balance sm:text-4xl lg:text-5xl lg:leading-[1.1]">
          {t("venues.features.title", { lng: lang })}
        </h2>
        <p className="mt-4 max-w-prose text-lg text-muted-foreground">
          {t("venues.features.subtitle", { lng: lang })}
        </p>

        <div className="mt-14 grid items-center gap-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16">
          <LandingLoop name="shape" lang={lang} />
          <div className="flex flex-col gap-4 max-lg:order-first">
            <h3 className="font-heading text-2xl font-semibold text-balance sm:text-3xl">
              {t("venues.features.floorplan.title", { lng: lang })}
            </h3>
            <p className="max-w-prose text-lg leading-relaxed text-muted-foreground">
              {t("venues.features.floorplan.desc", { lng: lang })}
            </p>
          </div>
        </div>

        <ul className="mt-16 divide-y border-y">
          {FEATURES.map((key) => (
            <li
              key={key}
              className="grid gap-2 py-6 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-10"
            >
              <h3 className="text-lg leading-snug font-semibold">
                {t(`venues.features.${key}.title`, { lng: lang })}
              </h3>
              <p className="max-w-prose leading-relaxed text-muted-foreground">
                {t(`venues.features.${key}.desc`, { lng: lang })}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
