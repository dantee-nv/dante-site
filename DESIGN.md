# Design rules for dantenavarro.com

Status: DRAFT. Type pair and accent color are proposals for Dante to confirm. Everything else is a rule to follow.

## Who reads this site
A hiring manager or engineer with two minutes. They want to know: what does this person do, what did they ship, and can they explain it plainly. Show judgment and results, not a stack list.

## Voice
- Plain, specific, first person. Say what was built, for whom, and the measured result.
- Lead with the result, then the how.
- Banned words and phrases: effortless, high-impact, leverage, seamless, robust, cutting-edge, "What Makes It Impressive", "interview-ready", "showcase".
- No copy that talks about the site or about interviews. Describe the work.
- Numbers need a source in the page ("95% less manual review" says what was measured).
- Fix typos before shipping. Prefer short sentences and bullets of one line.

## Visual direction (proposed)
- Flat surfaces, hairline borders, strong text contrast. One accent color used for links, status and one primary action only.
- Proposed accent: a single warm or green hue (not purple, not cyan). Confirm before use.
- Proposed type: a distinct display face for headings plus a clean text face for body (self-hosted or Google Fonts). `system-ui` only as fallback.
- Spacing on a 4px scale; max content width 1100px (already used in the header).
- Real images (screenshots, a photo) beat icons and diagrams-in-boxes.

## Banned patterns
- Purple/cyan radial gradient backgrounds.
- Glass/translucent cards as the default container. Use a card only to group related content, one card style site-wide.
- Blur-in entrance on every element, staggered entrance delays over 100ms total.
- More than 4 skill chips on a card. Chip lists belong on the detail page, grouped.
- Boilerplate section titles repeated across projects ("Goal and Scope", "Opportunity").

## Motion
- Route change: opacity only, about 200ms total, no blur, no staggered delays that keep content invisible.
- Respect `prefers-reduced-motion: reduce` (no transforms, no animated height).
- Motion explains state change (accordion, hover). It is not decoration.

## Accessibility
- Interactive things are real `<button>` or `<a>`. Visible focus ring on everything focusable.
- Body text contrast at least 4.5:1. Test on mobile width (375px).

## Done means
Desktop and 375px screenshots of Home, Projects, one case study, Background and Contact look right, the console is clean, `npm run lint` and `npm run build` pass.
