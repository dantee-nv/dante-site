# Design rules for dantenavarro.com

Status: Look B ("technical") with Astro-style color, chosen by Dante. Tokens below are implemented in `src/styles.css`.

## Who reads this site
A hiring manager or engineer with two minutes. They want to know: what does this person do, what did they ship, and can they explain it plainly. Show judgment and results, not a stack list.

## Voice
- Plain, specific, first person. Say what was built, for whom, and the measured result.
- Lead with the result, then the how.
- Banned words and phrases: effortless, high-impact, leverage, seamless, robust, cutting-edge, "What Makes It Impressive", "interview-ready", "showcase".
- No copy that talks about the site or about interviews. Describe the work.
- A number belongs next to the project it came from. Do not use one project's result as a site-wide claim.
- Fix typos before shipping. Prefer short sentences and bullets of one line.

## Visual direction: technical
- Graphite-navy background `#0B0D14`, flat panels `#12141C` (hover `#181B24`), 1px borders `#262A33`.
- Text `#E6E7E9`, muted text `#9A9DA3`.
- Primary accent: violet `#8B7CFF` for links, focus, active states and the one primary action.
- Highlight colors, used only for graphics (icon rings, flow lines, chart bars), one hue per item: pink `#E0457B`, teal `#4FD1C5`, orange `#F0A04B`.
- Gradients are allowed in exactly two places: the small section label text (pink to purple) and the highlighted bar in a chart (blue to teal). Never on backgrounds or cards.
- Type: IBM Plex Sans for body and headings, IBM Plex Mono for labels, stacks, metrics and eyebrow text.
- Corners 4-8px. Chips and tags are square-ish, not pills.
- Home leads with the claim, a strip of three qualities (no single-project numbers), then a plain list of what Dante does. Prefer a table-like list over a grid of cards.
- Spacing on a 4px scale; max content width 1100px.
- Prefer small graphics over blocks of text: outlined icon rings, short flow diagrams, simple bar charts from real data. Real screenshots beat both.

## Banned patterns
- Gradient or glow backgrounds of any color.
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
