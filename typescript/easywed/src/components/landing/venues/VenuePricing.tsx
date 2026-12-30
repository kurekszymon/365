import { Check } from "lucide-react"
import { useTranslation } from "react-i18next"
import { salesMailto } from "./salesMailto"
import type { Lang } from "@/components/landing/LocaleLanding"
import { Button } from "@/components/ui/button"

const PLAN_FEATURES = ["f1", "f2", "f3", "f4", "f5"] as const

// Pricing and the closing call to action in one: there is no public price, so
// getting in touch is the next step either way.
export function VenuePricing({ lang }: { lang: Lang }) {
  const { t } = useTranslation()

  return (
    <section className="mx-auto w-full max-w-6xl px-6 pb-20 lg:pb-28">
      <div className="grid gap-12 rounded-3xl bg-brand-green px-6 py-12 text-brand-foreground sm:px-10 lg:grid-cols-2 lg:gap-16 lg:p-16">
        <div className="flex flex-col items-start gap-6">
          <h2 className="font-heading text-3xl leading-tight font-semibold text-balance sm:text-4xl lg:text-5xl lg:leading-[1.1]">
            {t("venues.pricing.title", { lng: lang })}
          </h2>
          <p className="max-w-prose text-lg text-brand-foreground/90">
            {t("venues.pricing.subtitle", { lng: lang })}
          </p>
          <Button asChild size="lg" variant="secondary">
            <a href={salesMailto(lang)}>
              {t("venues.contact_sales", { lng: lang })}
            </a>
          </Button>
        </div>
        <div>
          <p className="font-heading text-2xl font-semibold sm:text-3xl">
            {t("venues.pricing.price", { lng: lang })}
          </p>
          <p className="mt-2 text-brand-foreground/90">
            {t("venues.pricing.note", { lng: lang })}
          </p>
          <ul className="mt-6 divide-y divide-brand-foreground/20 border-y border-brand-foreground/20">
            {PLAN_FEATURES.map((key) => (
              <li key={key} className="flex items-start gap-3 py-3">
                <Check aria-hidden="true" className="mt-1 size-4 shrink-0" />
                {t(`venues.pricing.${key}`, { lng: lang })}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
