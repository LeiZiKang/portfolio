# LinkedIn profile guide

Write in English for engineering leads and international recruiters. Lead with
production iOS and TypeScript work in Hong Kong banking, retail and events.
Follow with specific shipped products, public code and a way to get in touch.
Keep global remote and on-site availability consistent with the shared identity (UTC+8).

## Review before sync

- Keep the headline within 220 characters and About within 2,600. Both limits
  apply after substitution. Give the current role four or five concrete bullets.
- Review public releases before adding names to `approvedProjects`. Count commercial
  and hybrid apps plus approved open-source apps. Count App Store distribution
  once per commercial or hybrid app. Libraries and tools do not add to app totals.
- Apply `excludedOssNames` across the catalog and GitHub cards. Keep private tools,
  unreleased projects, client names, proprietary screenshots and confidential
  details out of all fields. Review hand-written text and artwork separately.
- Feature the portfolio and 52-week log, Readout, Linger, BuildBeacon and the blog.
  Keep pinned skills, spoken languages, preferred roles and the custom link current.

## Local output and optional handoff

Run `node scripts/profiles.mjs sync --target=linkedin` to generate
`tmp/profiles/linkedin.md` and `tmp/profiles/linkedin-state.json`. On macOS,
sync also exports `tmp/profiles/linkedin-cover-1584x396.png` from the approved
3168×792 master. Review the numbers embedded in the artwork when releases change.

Append `--bridge` only to request a handoff through the installed local
`linkedin-bridge` executable. It may notify a connected workspace. Preview
and ordinary sync never trigger it. Publishing or editing LinkedIn requires
separate, explicit approval.
