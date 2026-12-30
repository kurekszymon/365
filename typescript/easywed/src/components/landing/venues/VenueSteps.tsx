import { useTranslation } from "react-i18next"
import type { Lang } from "@/components/landing/LocaleLanding"

const STEPS = ["one", "two", "three"] as const

export function VenueSteps({ lang }: { lang: Lang }) {
  const { t } = useTranslation()

  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-20 lg:py-28">
      <h2 className="font-heading text-3xl leading-tight font-semibold text-balance sm:text-4xl lg:text-5xl lg:leading-[1.1]">
        {t("venues.steps.title", { lng: lang })}
      </h2>
      <ol className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-3">
        {STEPS.map((step, i) => (
          <li key={step} className="flex flex-col gap-3 border-t pt-6">
            <span className="font-heading text-5xl font-semibold text-brand-terracotta">
              {i + 1}
            </span>
            <h3 className="text-lg font-semibold">
              {t(`venues.steps.${step}.title`, { lng: lang })}
            </h3>
            <p className="leading-relaxed text-muted-foreground">
              {t(`venues.steps.${step}.desc`, { lng: lang })}
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}
