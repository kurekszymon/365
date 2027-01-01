// Pure helpers behind `check-release.mjs`, kept apart so they can be tested
// without a git repository or a terminal.

/** "1.4.0" → [1, 4, 0]; null when it is not plain X.Y.Z. */
export function parseSemver(version) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version)
  return match ? match.slice(1).map(Number) : null
}

/**
 * Pads a changelog version to X.Y.Z. The release table drops a trailing `.0`
 * ("1.4", "1.0") while package.json and the tags carry all three parts.
 */
export function padVersion(version) {
  const parts = version.split(".")
  if (parts.length > 3 || parts.some((part) => !/^\d+$/.test(part))) return null
  while (parts.length < 3) parts.push("0")
  return parts.join(".")
}

/** Negative when a < b, positive when a > b. Both must be X.Y.Z. */
export function compareSemver(a, b) {
  const pa = parseSemver(a)
  const pb = parseSemver(b)
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] - pb[i]
  }
  return 0
}

/**
 * The entries of `RELEASES` in releases.ts, read as text - same reason as the
 * legal check: a plain node script with no TypeScript loader, and the values
 * are literals. Order is kept, so [0] is the newest.
 */
export function parseReleases(source) {
  const table = /export const RELEASES[^=]*=\s*\[([\s\S]*?)\n\]/.exec(source)
  if (!table) return null

  const entries = []
  for (const [object] of table[1].matchAll(/\{[^}]*\}/g)) {
    const field = (name, pattern) =>
      new RegExp(`${name}:\\s*${pattern}`).exec(object)?.[1]
    entries.push({
      id: field("id", '"([^"]+)"'),
      version: field("version", '"([^"]+)"'),
      date: field("date", '"([^"]+)"'),
      items: Number(field("items", "(\\d+)")),
    })
  }
  return entries
}

/**
 * UTC calendar day as YYYY-MM-DD. `hasUnseenRelease` reads a release date as
 * UTC midnight, so the gate has to agree on what "today" is - a local day
 * would be a day ahead for the first hour or two after midnight in Poland,
 * and flag the release to people who signed in after it went live.
 */
export function utcIsoDate(now = new Date()) {
  return now.toISOString().slice(0, 10)
}

/**
 * The tag a release is measured against: the newest one whose version sorts
 * strictly below `version`. Not simply the newest other tag - redeploying an
 * older release (a rollback) would otherwise be diffed against a newer one.
 */
export function previousTag(tags, prefix, version) {
  let best
  for (const tag of tags) {
    const padded = padVersion(tag.slice(prefix.length))
    if (!padded || compareSemver(padded, version) >= 0) continue
    if (!best || compareSemver(padded, best.version) > 0) {
      best = { tag, version: padded }
    }
  }
  return best?.tag
}

/** The newest tag by version, whatever it is. */
export function newestTag(tags, prefix) {
  let best
  for (const tag of tags) {
    const padded = padVersion(tag.slice(prefix.length))
    if (!padded) continue
    if (!best || compareSemver(padded, best.version) > 0) {
      best = { tag, version: padded }
    }
  }
  return best?.tag
}

/** "2026-10-15" → "15.10", the heading format DEVLOG.md uses. */
export function devlogHeading(isoDate) {
  const [, month, day] = isoDate.split("-")
  return `### ${day}.${month}`
}

/**
 * Ordering problems in the release table: it must be newest first, versions
 * strictly decreasing and dates never increasing.
 */
export function orderingProblems(releases) {
  const problems = []
  for (let i = 1; i < releases.length; i++) {
    const newer = releases[i - 1]
    const older = releases[i]
    const a = padVersion(newer.version)
    const b = padVersion(older.version)
    if (!a || !b) continue
    if (compareSemver(a, b) <= 0) {
      problems.push(`${newer.id} (${a}) is listed above ${older.id} (${b})`)
    }
    if (newer.date < older.date) {
      problems.push(
        `${newer.id} is dated ${newer.date}, before ${older.id} (${older.date})`
      )
    }
  }
  return problems
}

/** The tag for an X.Y.Z version, matched padded - "1.1.0" finds "v1.1". */
export function tagForVersion(tags, prefix, version) {
  return tags.find((tag) => padVersion(tag.slice(prefix.length)) === version)
}

/**
 * `name sha` lines (for-each-ref) or `sha\trefs/tags/name` lines (ls-remote)
 * → Map of tag name to the tag object's sha. ls-remote also lists each
 * annotated tag peeled to its commit as `name^{}`; those are dropped, so both
 * sides compare tag objects.
 */
export function parseTagRefs(output) {
  const refs = new Map()
  for (const line of output.split("\n")) {
    const parts = line.trim().split(/\s+/)
    if (parts.length !== 2) continue
    const [name, sha] = /^[0-9a-f]{40}$/.test(parts[0])
      ? [parts[1].replace(/^refs\/tags\//, ""), parts[0]]
      : parts
    if (!name.endsWith("^{}")) refs.set(name, sha)
  }
  return refs
}

/** How the local tags differ from the remote's, each list sorted by name. */
export function tagDrift(local, remote) {
  const names = (map, keep) => [...map.keys()].filter(keep).sort()
  return {
    notFetched: names(remote, (name) => !local.has(name)),
    notPushed: names(local, (name) => !remote.has(name)),
    differs: names(
      local,
      (name) => remote.has(name) && remote.get(name) !== local.get(name)
    ),
  }
}

// § 16 ust. 3: new terms bind 14 days after people were told about them. The
// day they are told doesn't count, so the 15th day after it is the first.
const TERMS_NOTICE_DAYS = 15

/**
 * The dates in legal/config.ts, read as text like `parseReleases`. Comment
 * lines are dropped first, because they mention the fields by name.
 */
export function parseLegalDates(source) {
  const code = source
    .split("\n")
    .filter((line) => !/^\s*(\/\/|\/\*|\*)/.test(line))
    .join("\n")
  const field = (name) =>
    new RegExp(`${name}:\\s*"(\\d{4}-\\d{2}-\\d{2})"`).exec(code)?.[1]
  return {
    termsEffective: field("termsEffective"),
    privacyUpdated: field("privacyUpdated"),
  }
}

/**
 * What is wrong with the legal dates of a release that changes them. Dates
 * that didn't move since the previous release are not this release's problem.
 *
 * `canOverride` marks the notice period, which is the owner's call to make. A
 * date that is missing or out of step with the release is simply a mistake.
 */
export function legalDateProblems(previous, current, releaseDate) {
  const problems = []

  if (current.termsEffective !== previous.termsEffective) {
    const earliest = new Date(`${releaseDate}T00:00:00Z`)
    earliest.setUTCDate(earliest.getUTCDate() + TERMS_NOTICE_DAYS)
    if (!(current.termsEffective >= utcIsoDate(earliest))) {
      problems.push({
        message: `termsEffective is ${current.termsEffective}, but terms published on ${releaseDate} can't bind before ${utcIsoDate(earliest)} (§ 16 ust. 3)`,
        canOverride: current.termsEffective !== undefined,
      })
    }
  }

  if (
    current.privacyUpdated !== previous.privacyUpdated &&
    current.privacyUpdated !== releaseDate
  ) {
    problems.push({
      message: `privacyUpdated is ${current.privacyUpdated}, but the new policy goes live with this release on ${releaseDate}`,
      canOverride: false,
    })
  }

  return problems
}
