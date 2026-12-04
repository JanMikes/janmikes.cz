---
name: Jan Mikeš
description: A tech founder's site at category-standard craft. Navy-black ground, near-white ink, hairline panels, and one violet-to-cyan light that only shines where real data or action sits.
colors:
  violet: "#7c5cff"
  cyan: "#22d3ee"
  violet-ink: "#b3a6ff"
  cyan-ink: "#7ee6f6"
  ground: "#05060f"
  ink: "#f4f5fb"
  ink-soft: "#cdd1e0"
  ink-2: "#a3a8bd"
  ink-3: "#7d8399"
  line: "rgba(255,255,255,.08)"
  line-2: "rgba(255,255,255,.16)"
  white: "#ffffff"
typography:
  display:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 7.4vw, 5.75rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.045em"
  closing:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(3rem, 9vw, 6.5rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.05em"
  headline:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 4.6vw, 3.25rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.04em"
  figure:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 3.5rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.045em"
    fontFeature: "\"tnum\""
  title:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.05rem, 1.7vw, 1.25rem)"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "\"tnum\""
  label:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
rounded:
  focus: "6px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  full: "999px"
spacing:
  gutter: "clamp(1.25rem, 5vw, 3rem)"
  container: "72rem"
  measure: "36rem"
  section: "clamp(5rem, 12vw, 9rem)"
  head-to-content: "2.5rem"
  grid-gap: "1rem"
components:
  button-primary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ground}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: ".65rem 1.35rem"
    height: "2.875rem"
  button-primary-hover:
    backgroundColor: "#e6e3ff"
  button-ghost:
    backgroundColor: "rgba(255,255,255,.03)"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: ".65rem 1.35rem"
    height: "2.875rem"
  button-ghost-hover:
    backgroundColor: "rgba(255,255,255,.07)"
  pill:
    backgroundColor: "rgba(255,255,255,.04)"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.full}"
    padding: ".4rem .9rem"
  role-founder:
    backgroundColor: "rgba(124,92,255,.14)"
    textColor: "{colors.violet-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: ".25rem .7rem"
  role-architect:
    backgroundColor: "rgba(34,211,238,.1)"
    textColor: "{colors.cyan-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: ".25rem .7rem"
  role-lead:
    backgroundColor: "rgba(255,255,255,.06)"
    textColor: "#e4e6f0"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: ".25rem .7rem"
  panel:
    backgroundColor: "rgba(255,255,255,.045)"
    textColor: "{colors.ink-soft}"
    rounded: "{rounded.lg}"
    padding: "1.75rem 1.5rem 1.5rem"
  row-featured:
    backgroundColor: "rgba(124,92,255,.12)"
    rounded: "{rounded.lg}"
    padding: "1.5rem 1.25rem"
  channel-tile:
    backgroundColor: "rgba(255,255,255,.03)"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: ".85rem 1.1rem"
    height: "4.25rem"
---

# Design System: Jan Mikeš

## Overview

**Creative North Star: "The Lit Horizon"**

A serious tech founder's site at the craft level of Linear, Vercel, Stripe and Raycast. The page is a deep navy-black night (#05060f) with near-white type set tight and large, and exactly one source of light: a violet-to-cyan glow. That light is spent where something real lives. The hero horizon is drawn from Jan's last 365 days of GitHub activity, the role badges say what he does in each venture, the featured row marks the biggest project, and the cyan focus ring marks where the keyboard is. Everything else is ink on dark with hairline borders.

Density is calm and generous: centred hero, then left-aligned sections with one heading, one plain-language lead and one structured block each (three panels, a ruled venture list, a habits list, a figure grid, a talks list), closing on a large centred "Let's talk." under a second, softer glow. The visual language is technical at a glance, but the words stay plain for non-technical visitors.

Rejected and not to return: the light "annual report" print world, departure-board and film-poster metaphors, and code-as-interface looks (terminals, monospace UI, syntax decoration as chrome).

Scope: this system is shipped on the home page (`index.html`, styles inline, horizon in `assets/horizon.js`). The talk pages under `/slides/` still use the older `assets/site.css` look and have not been migrated yet; they are a known gap, not a second system to copy from.

**Key Characteristics:**
- Dark only (`color-scheme: dark`): navy-black ground, near-white ink, three greys for hierarchy.
- One gradient light, violet (#7c5cff) to cyan (#22d3ee), always tied to data, role or focus.
- One family, Hanken Grotesk 400-700, with negative tracking that tightens as size grows.
- Hairline white borders at 8-16% opacity; panels with a faint top light, no glass, no blur.
- Fully rounded controls and badges; 16px rounded containers.
- A canvas hero that is real data, with a working no-JS and reduced-motion version.

## Colors

A night palette: one dark ground, a ramp of cool near-white inks, and a single two-stop light.

### Primary
- **Signal Violet** (`violet`): the warm end of the light. Horizon column tips and atmosphere, panel top-light, featured-row border and wash, founder badge tint, the hero and contact radial glows, the no-JS bar chart, text selection. Never used as body text colour on the ground.
- **Rim Cyan** (`cyan`): the cool end. Horizon rim light and column bases, the focus ring, the caret, the news-pill dot, the architect badge tint.

### Secondary
- **Violet Ink** (`violet-ink`): violet lifted for legibility as text: founder badge label and the háček in the wordmark.
- **Cyan Ink** (`cyan-ink`): cyan lifted for text: architect badge label.

### Neutral
- **Night Ground** (`ground`): page background, browser theme colour, figure-cell fill, white-button text.
- **Bright Ink** (`ink`): headings, primary text, readouts.
- **Soft Ink** (`ink-soft`): long body copy inside panels and venture descriptions, a step down from Bright Ink for reading comfort.
- **Mist Grey** (`ink-2`): leads under headings, sublines, captions, nav links, figure labels.
- **Dim Grey** (`ink-3`): metadata: dates, URLs, panel footnotes, footer (5.4:1 on ground, the floor for text).
- **Hairline** (`line`) and **Hairline Strong** (`line-2`): dividers, panel and tile borders; Strong for ghost buttons, pills and hover.
- **Pure White** (`white`): the primary button fill, selection text, the selected horizon column and hovered venture-row links.

### Named Rules
**The Earned Light Rule.** Violet and cyan appear only where there is data (horizon, no-JS chart), a role (badges), emphasis of a real fact (featured row, panel top-light, the Silicon Valley block, the news pill), identity (the wordmark háček) or interaction (focus, caret, selection). The only ambient light is the page's two bookends: the hero sky glowing from the top and the contact block glowing from below. No other gradient blobs, no gradient text.

**The Two Stops Rule.** The light always runs violet to cyan (or cyan to violet along a column). No third hue enters the system.

**The Lifted Ink Rule.** When violet or cyan carries text, use the `-ink` variant, never the raw signal colour on the ground.

## Typography

**Display Font:** Hanken Grotesk (with ui-sans-serif, system-ui, sans-serif), self-hosted woff2, variable weight 400-700, latin and latin-ext subsets preloaded.
**Body Font:** the same family.

**Character:** a single neutral grotesk carrying everything; hierarchy comes from size, weight and how tight the tracking is, not from a second face.

### Hierarchy
- **Display** (700, clamp 2.6-5.75rem, 1.02, -0.045em): the hero h1 only, centred, balanced.
- **Closing** (700, clamp 3-6.5rem, 1, -0.05em): the contact "Let's talk." headline, the largest type on the page.
- **Headline** (700, clamp 2-3.25rem, 1.05, -0.04em): section h2s.
- **Figure** (700, clamp 2.25-3.5rem, 1, -0.045em, tabular): big numbers in the figure grid.
- **Title** (700, 1.3rem, 1.2, -0.02em): panel h3s; venture names at 1.25rem (1.6rem in the featured row); the Silicon Valley statement at clamp 1.4-2rem.
- **Lead** (400, clamp 1.05-1.25rem, 1.5): the hero subline (max 40rem); section leads at 1.125rem in Mist Grey (max 36rem).
- **Body** (400, 1.0625rem, 1.6, tabular numerals site-wide): running text, max 36rem measure.
- **Label** (600, 0.8125-0.9375rem): badges, buttons (600, 1rem), tile labels, metadata.

### Named Rules
**The Tighter-As-Larger Rule.** Tracking goes from 0 at body size to -0.02em for titles, -0.04em for headlines and -0.045 to -0.05em for display. Never positive tracking, never uppercase labels.

**The One Family Rule.** Hanken Grotesk only for all interface text. No monospace in UI chrome, even for numbers: tabular figures do that job. Code shown as content is the one exception: pre-highlighted blocks on talk pages, and the code, log and terminal panels inside the home page illustrations (the "How I work" layers and the after-launch data flow).

## Layout

Mobile first. A single centred container (72rem wide, inset by a clamp(1.25rem, 5vw, 3rem) gutter). Sections are separated by one fluid step (clamp 5-9rem) and each opens with a head block (headline plus a lead, max 44rem) followed 2.5rem later by its content.

- **Hero:** full viewport height up to 60rem; centred text block up top, the horizon filling the remaining height below it (min clamp 19-30rem; 16.5rem on phones), with the activity caption and the row of venture names overlaid at its bottom.
- **Panels:** one column, three equal columns from 860px, 1rem gap.
- **Venture list:** ruled rows; on phones name and badge share a line with description and URL below; from 860px a four-column grid (13rem name, 11rem badge, fluid description, 12rem right-aligned URL).
- **About:** stacked; from 860px an 18rem portrait column beside the habits list. Portrait shrinks to 9rem under 600px.
- **Figures:** 2 columns, 4 from 860px, cells separated by 1px gaps showing the hairline colour.
- **Talks:** thumbnail beside text on phones; from 860px a four-column row (thumbnail, date, title, venue right-aligned).
- **Contact channels:** auto-fit tiles, min 12rem, max width 52rem.
- **Breakpoints in use:** 600px, 640px (horizon switches to weekly columns below), 760px (full nav, Call button hidden), 860px (multi-column grids).

## Elevation & Depth

Depth comes from light, not from stacked shadows. Surfaces are flat dark planes separated by hairlines. Containers that need to stand out get a faint tint instead of a shadow: the offer panels a top-down white wash plus a 1px violet-to-cyan line on their top edge, as if lit from above; the featured row a violet wash; the Silicon Valley block a violet radial from its corner; tiles a flat 3% white fill. The hero and the contact footer each sit in a radial glow (violet from the top of the hero; violet and cyan rising from the bottom of the contact block). The single real shadow is a soft dark drop under the white primary button so it reads as the one solid object on the page.

### Shadow Vocabulary
- **Button lift** (`box-shadow: 0 6px 20px -6px rgba(0,0,0,.7)`): primary white button only.
- **Rim bloom** (canvas `shadowBlur: 18`, `rgba(34,211,238,.9)`): the horizon rim line only.

### Named Rules
**The Lit From Above Rule.** A container gets depth from light (a white or violet wash, and on the offer panels the violet-cyan top hairline), never from a drop shadow or backdrop blur.

## Shapes

Controls and badges are fully rounded (999px): buttons, the news pill, role badges. Containers use 16px corners: panels, the featured row, the Silicon Valley block, the figure grid, the portrait and the horizon focus outline. Contact tiles step down to 12px, talk thumbnails and nav hit areas to 8px, the focus ring to 6px. Borders are always 1px. The portrait is greyscale with a slight contrast lift (`grayscale(1) contrast(1.05)`) so it does not fight the violet light.

## Components

### Buttons
Confident and few: one solid white button per viewport, everything else outlined.
- **Shape:** fully rounded (999px), min height 2.875rem (2.5rem in the top bar, 3.25rem in the contact block).
- **Primary (white):** Pure White fill, Night Ground text, weight 600, button-lift shadow. Hover tints to a pale violet-white (#e6e3ff). Used for "Email Jan" and its contextual variants.
- **Ghost:** 3% white fill, Hairline Strong border, Bright Ink text. Hover raises the border to 40% white and the fill to 7%.
- **Focus:** the global 2px cyan outline at 3px offset.
- **Transitions:** background, colour, border and shadow at 0.2s.
- **Mobile:** hero buttons share the row (flex 1 1 9rem, max 14rem); a ghost "Call" button appears under 760px and the secondary "See projects" button is hidden.

### News pill
A time-boxed talk announcement in the hero: fully rounded, Hairline Strong border, 4% white fill, Mist Grey text with the talk title in Bright Ink. The news variant has a half-violet border and a small cyan dot. It is `hidden` by default and shown by an inline script only until its `data-until` date; without JS it never shows.

### Role badges (signature)
- **Founder:** violet tint (14%), violet border (35%), Violet Ink label.
- **Architect:** cyan tint (10%), cyan border (32%), Cyan Ink label.
- **Head of development:** neutral 6% white tint, Hairline Strong border, pale grey label.
- Label weight 600 at 0.8125rem, no wrapping, fully rounded. Colour encodes the role, so the mapping must stay consistent across the site.

### Panels / Containers
- **Corner Style:** 16px.
- **Background:** top-down white wash (4.5% to 1%), Hairline border, plus the 1px violet-cyan top light.
- **Internal Padding:** 1.75rem 1.5rem 1.5rem.
- **Content:** Title heading, Soft Ink paragraph, then a footnote line in Dim Grey above a hairline divider.

### Venture list and featured row
Ruled rows with hairline dividers above and below. The first, most important venture becomes the featured row: inset as a 16px card with a 40% violet border, a violet-to-cyan wash (12% to 3%) and a larger name (1.6rem). Only one row is featured.

### Contact channel tiles
12px tiles with a 3% white fill and Hairline border, a small Dim Grey label above a weight-600 value, min height 4.25rem. Hover lifts border to Hairline Strong and fill to 6%.

### Figure grid
A bordered 16px grid whose cells are Night Ground separated by 1px hairline gaps. Each cell shows the Figure number above a Mist Grey label (the label comes first in the markup for screen readers).

### Navigation
Wordmark "Jan Mikeš" in 700 with the háček "š" in Violet Ink. Nav links in Mist Grey at 0.9375rem with 8px rounded hit areas, hover to Bright Ink. Under 760px only "Contact" stays visible.

### Commit Horizon (signature)
A canvas in the lower half of the hero: a large planet (radius at least 1.15 times the width) whose rim is lit cyan with bloom, with faint violet-blue latitude and longitude lines on a dark body, an atmosphere glow above it that fades out before the top edge, and the bottom of the canvas masked to transparent from 78%. On the rim stand one luminous column per day (one per week under 640px), heights from the real GitHub contribution counts (square-root scaled against the 97th percentile so one outlier day cannot flatten the rest, with perspective falloff towards the edges). Each column runs cyan at the base to violet at the tip, drawn additively with a faint wide bloom pass and a bright point where it meets the rim.
- **Motion:** columns rise from the centre outwards over 1.6s (quartic ease-out); a slow light sweeps left to right every 7s. Animation pauses off-screen and in hidden tabs.
- **Interaction:** the canvas wrapper is a keyboard slider (arrows, Page Up/Down by a week, Home, End, Escape). Pointer or key selects a day or week, which turns white and is described in the caption readout.
- **Reduced motion:** no rise, no sweep; the finished horizon is drawn once and redrawn only on selection or resize.
- **No-JS fallback:** the generated SVG bar chart (violet bars, empty days at 12% white) shows inline above the caption and the hero collapses to its content height. With JS the SVG stays in the DOM, visually hidden, as the screen-reader version.
- **Data contract:** the SVG between the `activity:start/end` markers is the single data source for both the canvas and the fallback.

## Do's and Don'ts

### Do:
- **Do** keep the ground #05060f and the whole page dark; declare `color-scheme: dark`.
- **Do** tie every use of violet or cyan to data, a role, an emphasised fact or focus; ambient glow stays at the hero top and the contact bottom.
- **Do** use the `-ink` variants (#b3a6ff, #7ee6f6) whenever violet or cyan carries text.
- **Do** keep one solid white button per viewport; every other action is a ghost button or a link.
- **Do** keep 1px hairline borders at 8% (rest) and 16% (strong) white.
- **Do** give containers depth with a light wash (and the violet-cyan top hairline on offer panels), not shadows.
- **Do** keep Dim Grey (#7d8399) as the lowest text contrast on the ground.
- **Do** make every canvas or motion piece work without JS and under `prefers-reduced-motion`.

### Don't:
- **Don't** bring back the light annual-report, departure-board, film-poster or code-as-interface looks; Jan rejected them.
- **Don't** add glow, gradients or particles anywhere else on the page without data or a real fact behind them.
- **Don't** use glass, backdrop blur or stacked drop shadows.
- **Don't** add a second typeface or monospace UI text (code samples as content excepted).
- **Don't** put small uppercase labels or eyebrows above headings.
- **Don't** use stock icon sets; the page has none.
- **Don't** use positive letter-spacing or a third accent hue.
