// The last line of a deploy: how to tag it.
//
// Its own script, because printed from `check-release.mjs` it scrolled away
// under the tests and the build. Wired up as `postdeploy:pages`, which pnpm runs
// by itself after `deploy:pages`, and only if the deploy succeeded.
//
// Silent on a redeploy, where the tag already exists.

import { execFileSync } from "node:child_process"
import fs from "node:fs"

const { version } = JSON.parse(fs.readFileSync("package.json", "utf8"))
const tag = `easywed/v${version}`

const exists = execFileSync("git", ["tag", "--list", tag], {
  encoding: "utf8",
}).trim()

if (!exists) {
  console.log(
    `\neasywed ${version} is deployed. Tag it:\n\n  git tag -a ${tag} -m "easywed v${version}"\n  git push origin ${tag}\n`
  )
}
