---
name: Jan Mikeš
description: The annual report of a one-person holding. Paper, ink, hairline rules and one ultramarine field.
colors:
  field: "#1d3bd1"
  on-field: "#ffffff"
  on-field-2: "#cdd5ff"
  hacek: "#bcc8ff"
  paper: "#f3f3ef"
  ink: "#121212"
  ink-2: "#55554f"
  rule: "#cfcfc8"
typography:
  display:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(3.25rem, 12.5vw, 8.75rem)"
    fontWeight: 700
    lineHeight: 0.92
    letterSpacing: "-0.04em"
  figure:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 6vw, 4.25rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.045em"
    fontFeature: "\"tnum\", \"lnum\""
  headline:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 5vw, 3.5rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.25rem, 2.2vw, 1.5rem)"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "\"tnum\", \"lnum\""
  spec:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.55
rounded:
  pill: "999px"
  focus: "2px"
spacing:
  gutter: "clamp(1.25rem, 5vw, 4rem)"
  step: "clamp(3rem, 8vw, 7rem)"
  measure: "38rem"
  row: "1.25rem"
  container: "78rem"
components:
  button-on-field:
    backgroundColor: "{colors.on-field}"
    textColor: "{colors.field}"
    rounded: "{rounded.pill}"
    padding: "0.7rem 1.4rem"
    height: "3rem"
  button-on-field-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-field}"
  button-on-paper:
    backgroundColor: "{colors.field}"
    textColor: "{colors.on-field}"
    rounded: "{rounded.pill}"
    padding: "0.7rem 1.4rem"
    height: "3rem"
  button-on-paper-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-field}"
  button-line-on-field:
    textColor: "{colors.on-field}"
    rounded: "{rounded.pill}"
    padding: "0.7rem 1.4rem"
    height: "3rem"
  button-line-on-field-hover:
    backgroundColor: "{colors.on-field}"
    textColor: "{colors.field}"
  table-row:
    textColor: "{colors.ink}"
    padding: "1.25rem 0"
  contents-link:
    textColor: "{colors.on-field}"
    typography: "{typography.title}"
    height: "3rem"
  channel:
    textColor: "{colors.on-field}"
    padding: "0.9rem 1rem 0.9rem 0"
    height: "4.5rem"
---

# Design System: Jan Mikeš

## Overview

**Creative North Star: "The Annual Report"**

The site reads as the printed annual report of a one-person holding: a cover, a letter from the founder, the ventures with Jan's role in each, the year in figures, and a back cover to get in touch. Two materials carry everything. Uncoated cool-white report stock with near-black ink holds the body; one committed ultramarine field is the cover and the back cover. Nothing in between is a card, a box, a glass panel or a glow.

Hierarchy comes from three things only: type scale (one grotesk in two weights, set very large and tight for display, plain for reading), ruled lines (a 2px ink rule under every section head, 1px hairlines between rows), and the colour field. Density is that of a well-set report: generous section steps, tight rows, numbers set tabular so columns of figures line up.

The system is light-only (`color-scheme: light`). Motion is limited to one data reveal and colour transitions on controls; the page works without JavaScript. Known gap: the talk write-up pages under `slides/` still use `assets/site.css`, the earlier dark/light glass system, and have not moved into this world yet.

**Key Characteristics:**
- Two surfaces: paper sections between two full-bleed ultramarine covers.
- One family, Hanken Grotesk, at 400 and 700 only; tabular lining figures everywhere.
- Rules, never enclosures: 2px ink under section heads, 1px hairlines between rows.
- Every repeated item (offer, venture, talk, channel) shares one row anatomy: plain outcome first, muted specification line after.
- The brightest element on any field is the contact action.

## Colors

A two-material palette: paper and ink for reading, one saturated ultramarine for the covers, the actions and live data.

### Primary
- **Report Ultramarine** (field): the full-bleed cover and back cover, the solid action button on paper, the highlighted figure inside a venture row, the active bar of the activity band, the focus ring and the text selection on paper. Never a tint or gradient; it is used flat or not at all.

### Secondary
- **Háček Periwinkle** (hacek): only the háček on the "š" of the display name, echoing the favicon. Not a general accent.

### Neutral
- **Report Stock** (paper): page background of every paper section; also the scrollbar track.
- **Press Ink** (ink): body text, display headings, the 2px section rule and table-head rule, activity bars at rest, and the hover state of every pill button.
- **Grey Ink** (ink-2): specification lines, section-head standfirsts, captions, axis labels, column heads.
- **Hairline** (rule): 1px dividers between rows and figures, the border on talk thumbnails, empty days in the activity band.
- **White on field** (on-field) and **Pale Field Ink** (on-field-2): primary and secondary text on the ultramarine field. Hairlines on the field are white mixed to 22%, 28% or 45% transparency, never a separate grey.

### Named Rules
**The One Field Rule.** Ultramarine appears as a surface exactly twice per page: the cover and the back cover. Between them it appears only as an action, a live figure, or focus. Its rarity is the point.

**The Brightest Action Rule.** On the field, the white contact button is the brightest thing on screen. Do not place any other white-filled element on the field.

## Typography

**Display Font:** Hanken Grotesk (self-hosted woff2, latin + latin-ext, with ui-sans-serif, system-ui fallback)
**Body Font:** Hanken Grotesk
**Label/Mono Font:** none; labels use the same family at 700.

**Character:** One honest grotesk does every job. Display is set huge, bold and tight (negative tracking, sub-1 line-height); reading text is regular weight at a comfortable 1.55 leading. The contrast between the two sizes is the hierarchy.

### Hierarchy
- **Display** (700, clamp 3.25rem–8.75rem, 0.92): the name on the cover; the back-cover headline uses the same treatment at clamp 3rem–7.5rem. Optically pulled left by its own tracking.
- **Key figure** (700, clamp 5rem–11rem, 0.78, -0.05em): the one headline number on the cover ("20+"), paired with a short bold caption bottom-aligned beside it.
- **Figure** (700, clamp 2.5rem–4.25rem, 1, -0.045em): the year-in-figures numbers; the caption sits under the number in grey ink.
- **Headline** (700, clamp 2rem–3.5rem, 1, -0.035em): section heads on paper.
- **Title** (700, 1.25rem–1.65rem, 1.15, about -0.02em): row titles: offers, venture names, contents links, talk titles (1.125rem).
- **Body** (400, 1.0625rem, 1.55): reading text, held to a 38rem measure. The letter body steps up to 1.125rem.
- **Spec** (400, 0.9375rem, grey ink): the specification line in every row, figure captions, dates, venues.
- **Label** (700, 0.8125rem–0.875rem, sentence case): the cover running header, the "Contents" heading, table column heads. No uppercase, no letterspacing.

### Named Rules
**The Two Weights Rule.** Only 400 and 700. Emphasis inside a muted line is done by switching to 700 in full ink, never by italics or a third weight.

**The Tabular Rule.** `font-variant-numeric: tabular-nums lining-nums` is set on the body; every number on the page aligns.

## Layout

A single centred column, `min(78rem, 100% - 2 × gutter)`, with a fluid gutter. Sections are separated by one fluid step (3rem–7rem) and no background change; only the two covers break the paper.

Each paper section opens with a section head: headline left, a short grey standfirst; from 900px they sit on a two-column grid with the standfirst right-aligned and bottom-aligned to the headline, closed by the 2px ink rule. Content below is a ruled table: rows with 1.25rem block padding (1rem under 600px) and a hairline under each.

Responsive behaviour is mobile first with two breakpoints. Below 900px every row stacks (title and role on one line, description and spec full width), the contents list sits under the cover copy, and the cover shows paired Email and Call buttons. From 900px rows become multi-column grids (offers 5:6:4, ventures 3:2.2:5:3 with visible column heads, talks thumbnail/date/title/venue), the cover becomes copy plus a 19rem contents column, and figures run four across with hairline column dividers. Below 600px the letter portrait shrinks to a 6rem thumbnail beside the opening.

All touch targets are at least 3rem tall (channels 4.5rem, colophon links 2.75rem).

## Elevation & Depth

Completely flat. There are no shadows, blurs, gradients or layered surfaces anywhere. Depth is replaced by the change of material between paper and field, and by rule weight: a 2px ink rule outranks a 1px hairline.

### Named Rules
**The Flat Stock Rule.** Paper does not lift. If something needs emphasis, make the type bigger or bolder, or draw a rule; never add a shadow or a box.

## Shapes

Square by default. Rows, figures, thumbnails and the portrait have no radius. The only round form is the pill (999px) for action buttons, which makes the contact actions read as the one tactile thing on the page. The focus ring carries a 2px radius. Talk thumbnails sit at 16:9 with a 1px hairline border; the portrait is 4:5, greyscale with a slight contrast lift.

## Components

### Buttons
Pill-shaped, bold, 1rem, minimum 3rem tall, colour transitions at 0.2s.
- **Shape:** full pill (999px).
- **On field (solid):** white fill, ultramarine text. Used for "Email Jan" on the cover and the large email address on the back cover (up to 1.6rem, 3.25rem tall).
- **On field (line):** 1.5px white-at-70% outline, white text; "Call" on phones only. Hover fills white.
- **On paper (solid):** ultramarine fill, white text; "Email me about a project".
- **Hover:** every solid pill goes to ink fill with white text.
- **Focus:** 2px ultramarine outline, 3px offset; white on the field.

### Links
Text links are underlined with a 1px line at 35% of the text colour (45% on the field), offset 0.2em; the underline goes to full colour on hover. Row titles (venture names, talk titles, contents links) are not underlined at rest and gain the underline on hover.

### Ruled table rows
The shared anatomy for offers, ventures and talks: a bold title, a plain-language description at body size, and a grey spec line, all on one hairline-separated row. The venture table carries real table semantics with column heads visible from 900px; the role column is bold.

### Navigation
The cover's contents list is the navigation: a small bold "Contents" label over a hairline, then bold 1.05rem–1.25rem links, each a 3rem row with a white hairline beneath. There is no sticky header and no menu.

### Figures
A definition list of large figures with grey captions beneath, two across on phones, four across with hairline dividers from 900px.

### Activity band (signature)
A 365-bar SVG of GitHub activity, 4rem tall, regenerated daily between activity markers. Bars are ink, empty days are hairline grey, the scrubbed day turns ultramarine while the others fade to 35%. On first view the bars rise from the baseline (0.9s, cubic-bezier(.16,1,.3,1), staggered 1.6ms per bar), only when reduced motion is not requested. Above it a header line with the bold readout; below it a grey axis.

### Contact channels (back cover)
Each channel is its own full-size control in an auto-fit grid (min 13rem): a small pale label (Phone, LinkedIn, GitHub, Talks) over the bold value, 4.5rem tall, white hairlines between.

### Running header
A thin line across the top of the cover: bold name, then pale "Report 2026 · Ostrava, Czech Republic", closed by a white hairline. A dated notice link can appear at its right edge.

## Do's and Don'ts

### Do:
- **Do** keep ultramarine as a surface only for the cover and back cover; use it elsewhere only for the main action, live data and focus.
- **Do** separate content with rules: 2px ink under a section head, 1px hairline between rows.
- **Do** give every repeated item the same row anatomy: bold title, plain description, grey spec line.
- **Do** set numbers in the figure style with tabular lining figures and a grey caption.
- **Do** make every contact channel its own labelled control at least 3rem tall.
- **Do** keep reading text to the 38rem measure and the body at 1.0625rem/1.55.

### Don't:
- **Don't** put content in cards, boxes, glass panels or anything with a shadow or glow.
- **Don't** introduce a dark theme, a second accent colour, gradients or tints of the field.
- **Don't** use a third font weight, italics for emphasis, uppercase labels or letterspaced eyebrows.
- **Don't** place any white-filled element on the field other than the contact action.
- **Don't** round anything except action pills and the focus ring.
