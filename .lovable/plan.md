# Define the consulting services: O2C Transformation and Custom Business Applications

## Goal
Present each consulting service as a clear offer: who it's for, the problems it solves, fixed packages with set scope and deliverables, how an engagement runs, and one next step. Prices are not shown; each package ends with "Book a scoping call".

## Site structure
```text
/services                         Short overview: the platform plus the two consulting services
/o2c-transformation               O2C Transformation (existing page, reorganized)
/custom-business-applications     Custom Business Applications (new page)
```

## Each service page, in order
1. Opening: one-line promise, who it's for, two buttons: "Book a scoping call" and "See packages".
2. Signs you need this: 4–6 problems, written in the buyer's own words.
3. Packages: three cards, each with its purpose, typical length, what's included, what you receive, and "Book a scoping call".
4. How we work: phases from kickoff to handover, showing who does what.
5. Outcomes: what changes for the business after the work. These are described, not invented numbers.
6. Short FAQ: scope, timeline, data access and security, and how it connects to the Recouply platform.
7. Scoping-call form. It names the service and the package chosen.

## Draft packages (wording to confirm with you)
O2C Transformation
- O2C Assessment: current-state map, gap and risk findings, and a prioritized roadmap.
- O2C Redesign & Implementation: future-state process, controls, data and system handoffs, plus rollout.
- Ongoing O2C Advisory: regular reviews, KPI tracking and continuous improvement.

Custom Business Applications
- Use-Case Discovery: workflow mapping, data and controls definition, and a build plan.
- Application Build: design, build, system connections, testing and launch.
- Run & Iterate: support, enhancements and new modules.

## Navigation and links
- Main menu and footer: a Services entry linking to the overview and both pages.
- All existing "#custom-applications" links (homepage, blog series, offering cards) point to the new page. The old section link keeps working by redirecting to it.
- Existing "#assessment" links keep pointing to the O2C form.

## Technical details
- Keep service content in one shared configuration file (`src/lib/consultingServices.ts`) holding packages, phases, FAQs and copy. Both pages and the overview render from it.
- New route `/custom-business-applications`, built from the existing CustomAppSections parts plus the shared package, process and FAQ sections. O2CTransformation.tsx drops its embedded custom-apps block.
- A new `/services` page.
- The existing O2CLeadForm takes `service` and `package` props, saved with the existing contact_requests insert in its message/metadata. No database change.
- Add both new routes to seoRouteManifest (title, description, static HTML) and the sitemap, with self-referencing canonicals.
- AGENTS.md rule: consulting service copy lives in the shared configuration. Save a memory for the packages-without-prices rule.

## Optional ideas
- Case-study or example-engagement cards once real examples exist.
- A downloadable one-page service sheet for sales follow-up.
