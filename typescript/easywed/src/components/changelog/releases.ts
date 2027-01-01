// The release history, kept apart from the component that renders it so
// `changelogKeys.test.ts` can check both locale files against it - same reason
// as `legalStructure.ts`. A key missing from one locale does not crash: i18next
// prints the key itself, so a public page ends up reading "v1.i3".
//
// The prose lives in the `changelog` i18n namespace (src/i18n/locales/changelog),
// so the keys below carry no `changelog.` prefix - the namespace is the prefix.

export type Release = {
  /** Folder under src/i18n/locales/changelog holding this release's strings. */
  id: string
  /** Shown as the version badge. */
  version: string
  /** ISO date; formatted per locale at render time so both languages agree. */
  date: string
  /** How many `i<n>` bullets the entry's locale files define. */
  items: number
}

// Newest first - the page renders them in this order. Adding a release means an
// entry here plus a folder of the same name holding en.json and pl.json; the
// test fails if the two disagree or if either language is short.
export const RELEASES: Array<Release> = [
  { id: "v1.4.0", version: "1.4.0", date: "2027-01-01", items: 4 },
  { id: "v1.3.6", version: "1.3.6", date: "2026-12-30", items: 2 },
  { id: "v1.3.5", version: "1.3.5", date: "2026-12-30", items: 4 },
  { id: "v1.3.4", version: "1.3.4", date: "2026-12-30", items: 4 },
  { id: "v1.3.3", version: "1.3.3", date: "2026-10-16", items: 1 },
  { id: "v1.3.2", version: "1.3.2", date: "2026-10-15", items: 1 },
  { id: "v1.3.1", version: "1.3.1", date: "2026-10-10", items: 1 },
  { id: "v1.3", version: "1.3.0", date: "2026-10-09", items: 1 },
  { id: "v1.2", version: "1.2.0", date: "2026-10-04", items: 2 },
  { id: "v1.1.4", version: "1.1.4", date: "2026-10-02", items: 1 },
  { id: "v1.1.3", version: "1.1.3", date: "2026-10-02", items: 1 },
  { id: "v1.1.2", version: "1.1.2", date: "2026-09-29", items: 2 },
  { id: "v1.1", version: "1.1.0", date: "2026-09-20", items: 2 },
  { id: "v1", version: "1.0.0", date: "2026-08-15", items: 7 },
]

/** Every key in the `changelog` namespace the page renders, for the test. */
export function changelogI18nKeys(): Array<string> {
  const keys = ["seo_title", "seo_description", "title", "subtitle"]

  for (const { id, items } of RELEASES) {
    keys.push(`${id}.title`, `${id}.summary`)
    for (let i = 1; i <= items; i++) keys.push(`${id}.i${i}`)
  }

  return keys
}
