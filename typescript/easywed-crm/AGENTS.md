## Project guidelines

- before continuing with next phase - ask first, propose commit message and let me see the diff
- every change should be tested with proof. End-to-end tests use e2e; read .agents/skills/e2e/SKILL.md before writing or running one.
- features and fixes should go via branches, if you work on something more complex - use stacked PRs
- unit test only things that can break - logic, edge cases - we don't need to test if react component renders if it's not dependant on any state

<!-- intent-skills:start -->

## Skill Loading

Use the repository’s installed Intent. If it is unavailable, report the missing dependency instead of downloading a replacement.
Before editing files for a substantial task:

- Run `pnpm exec intent list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `pnpm exec intent load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.
<!-- intent-skills:end -->
