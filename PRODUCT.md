# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Primary:** business contacts who click the link in Jan's email signature: founders, investors, potential clients and partners. Many are not technical. They have about 30 seconds and want to know who Jan is and whether he is credible.
- **Secondary:** developers, meetup organisers and people from the tech community looking for Jan's talks, slides and write-ups (`/slides/`).

## Product Purpose
A personal site for Jan Mikeš, a tech founder and software architect in Ostrava who has built for the web for over twenty years. It works if a visitor trusts him after a short look and knows how to reach him (email, phone, LinkedIn, GitHub). It also keeps an archive of his talks with an English write-up for each.

## Positioning
A builder who ships products end to end, from the database migration to the pricing page, and is most useful on legacy code. It is backed by verifiable work: products he built and runs (MySpeedPuzzling is open source, past 12,500 users), a live GitHub activity band, and 26 talks since 2017.

## Operating Context
- The main way in is the link in Jan's email signature. Visitors often arrive on a phone.
- The talks section is reached from search, from AI answer engines (`llms.txt`) and from links shared after meetups.
- Jan reviews changes on the live production site after pushing to `master`.

## Capabilities and Constraints
- Hand-written static HTML with no framework and no build step. Deployed to GitHub Pages by GitHub Actions on every push to `master` and once a day, behind Cloudflare.
- No tracking, no cookies and no third-party requests. Fonts are self-hosted.
- JavaScript is optional enhancement only (`assets/horizon.js` draws the hero horizon from the activity data). The page must work without it.
- The daily deploy regenerates the activity band between `<!-- activity:start/end -->` markers. Keep those markers.
- Cloudflare caches `assets/site.css`, so bump `?v=N` on every page when it changes.
- Code blocks in talk pages are pre-highlighted with Pygments (`tools/highlight.py`), with no JS.
- Mobile-first is required.

## Brand Commitments
- Name: Jan Mikeš. Domain janmikes.cz. Favicon: a "J" with an accent háček.
- Voice: plain wording that a non-technical founder or investor understands, with no walls of jargon, even when the visuals are technical.
- The portrait photo is personal and may not be reused elsewhere.
- Visual standard (Jan's choice, 2026-12-04): a serious, tech-founder-oriented modern tech site at the craft level of Linear, Vercel, Stripe and Raycast. It must read as "tech" at a glance, have a WOW moment, and stay readable for non-technical visitors. Print or retro metaphors (annual report, departure board, film poster) and code-as-interface looks were rejected as boring or too hard to read.

## Evidence on Hand
- Products and Jan's confirmed roles (2026-12-04):
  - Founder: MySpeedPuzzling (myspeedpuzzling.com, open source), SorticAI, VMCorp, Sendvery, wboost.
  - Architect: AUTiX.
  - Head of development: Fajnesklady (built from scratch on contract, still maintains it) and Fontai.
- Positioning in Jan's words (2026-12-04): a tech founder, not looking for a full-time job; contracts run through VMCorp, his own company. His superpower is connecting business and tech, speaking both languages. 20+ years of PHP and web, hundreds of web apps built. Builds 3-5 smaller sites/projects a month in public.
- The Silicon Valley training was a founder programme (not technical): building products around customers, end to end, from zero to raising money. Focus order for hire (2026-12-04): architecture and tech debt/legacy first, automation (CI/CD, infra) next; building products and AI apps also welcome.
- Flex ranking (Jan's own): personally, the Silicon Valley training (Salesforce, Oracle, Google; trained by their top managers and developers); MySpeedPuzzling is the biggest project; GitHub/build-in-public is the flex for developers; known in the Czech PHP/tech/AI community for technical debt, now Claude Code. Sendvery and Fajnesklady are not flexes; Fajnesklady is "architected, now maintaining". Currently hired: Fontai (head of development), AUTiX (architect).
- Jan works on several projects in parallel, in different roles. Don't brand the site around any single product, MySpeedPuzzling included.
- 26 talks with write-ups, slides and thumbnails (`slides/`, `assets/talks/`).
- Training at Salesforce and Oracle in San Francisco and at Google in Palo Alto.
- GitHub activity data (`tools/activity.py`). Some figures shown on the home page are hard-coded and can go stale.
- No testimonials, client logos or case-study numbers exist. Never invent them.

## Product Principles
1. Earn trust within about 30 seconds: who he is, what he builds and how to reach him.
2. Prove with real, checkable work (products, code, talks, activity) instead of claims.
3. A technical look with plain words: impressive to engineers, readable for everyone.
4. Fast, private and dependency-free: no trackers and no third parties. It works without JS.
5. Mobile first, because the email-signature click often happens on a phone.
