---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Home page (index.html)

Scope: janmikes.cz home page. Mode: Persuade.
Audience: business contacts from Jan's email signature (founders, investors, potential clients), often on a phone; secondary: developers and meetup organisers looking for talks.
Job: in about 30 seconds, believe Jan is credible, understand what he can be hired for, and reach him.
Proof: ventures with confirmed roles, 20+ years, 12,500+ MySpeedPuzzling users, 26 talks since 2017, live GitHub activity.
Constraints: static HTML, no build step, no third-party requests, works without JS, keep `<!-- activity:start/end -->` markers, mobile first.
Approved comp (critique reference, code-led this session): .impeccable/mocks/decision/assigned.png
Build path: code-led this session (the user asked to see it live quickly and delegated the choice; recorded default stays comp).

## Direction contract

THESIS: The site is the annual report of a one-person holding: a cover, a letter, the ventures with Jan's role in each, the year in figures, and a back cover to get in touch. It refuses the dark dev-portfolio hero over a grid of project cards.

OWN-WORLD: Uncoated cool-white report stock (#f3f3ef) with near-black ink (#121212), hairline rules, tabular figures and one committed ultramarine field (#1d3bd1) that owns the cover and the back cover. Hanken Grotesk in two weights, set large and tight for display and plain for reading. No cards, boxes, glass or glow: hierarchy comes from type scale, rules and the colour field.

STORY: The visitor reads the name, the roles and one sentence about what Jan does. They see three plain ways to work with him and the ventures he runs and builds, with his role in each. The figures and talks back it up. They tap Email or Call.

FIRST VIEWPORT: A full-bleed ultramarine cover. A running header across the top: "Jan Mikeš · Report 2026 · Ostrava". The left two thirds hold "Jan Mikeš" at display scale, the roles line, the lede and the key figure "20+ years building for the web". The right third holds the contents list as navigation (Work with me, Ventures, Talks, Contact). The primary action, a white "Email Jan" button (plus "Call" on phones), is the brightest element. The paper edge of the next section shows at the bottom.

FORM: Annual report, candidate 7 of the grounded list, seed:0dc6526c34ce1e37. Raises: identical row anatomy for every venture (from VU meter bridge); the brightest element is always the contact action (from luminescent understory); no enclosure, rank by type and rules (from cracktro); each row pairs the plain outcome with a muted specification line (from desert neon); every contact channel is its own labelled full-size control (from cassette deck); the accent colour is reserved for the action and live data (from raku).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
