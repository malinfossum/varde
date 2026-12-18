# Varde: footer redesign with labeled columns

Supersedes `2026-10-16-varde-footer-design.md` (kept on this branch as the record of the footer
that shipped). Design approved in five sections on 15.12.2026. The link targets come from the
Om Varde split spec (`docs/om-varde-split-spec`, `2026-12-16-varde-om-varde-split-design.md`,
Order of work, item 3). Both prerequisites are merged: the split (#212) and the history guide on
`/personvern` (#213), so every footer link has a live target.

## Why

The footer is one dense row of small text. Since the split, two pages have no footer link:
`/kilder` is reached only through `/om` and the side nav, and the history guide has no link
anywhere outside `/personvern`. I want the whole footer redone: labeled groups, both new links,
and as compact as it can be. The footer may grow below the fold on the landing page, as long as
the landing content itself still fits a 1920 x 950 screen.

## Content and targets

Four groups, in this DOM order at every width:

| Group | Content | Target | Element |
|---|---|---|---|
| Brand | `BrandMark` + «© Varde» inline beside it; the liability sentence with the 113 link | `tel:113` | `<a>` (as today) |
| Om nettstedet | «Om Varde og ansvar» | `/om` | `Link` |
| | «Kilder og lisenser» | `/kilder` | `Link` |
| Personvern | «Ingen sporing. Ingen informasjonskapsler.» | `/personvern` | `Link` |
| | «Slik sletter du historikken» | `/personvern#slett-historikk` | plain `<a>` |
| Toolbar | flag icon, named «Meld feil» | `/om#meld-feil` | plain `<a>` |
| | GitHub icon, named «Kildekode på GitHub» | GitHub repo | `<a>` (as today) |
| | divider, then the theme pill (three icons, as today) | | buttons |

English paths follow `pathFor` (`/en/om`, `/en/kilder`, `/en/personvern`).

- **The fragment-link rule** (split spec, Code): `Link` drops the hash, so the two links with a
  fragment are plain `<a href={`${pathFor(lang, path)}#id`}>`. A full load of the prerendered
  page lands on the heading.
- **Column labels** are visible at every width: `footer.label` «Om nettstedet» / "About this
  site" and `footer.privacy` «Personvern» / "Privacy", in the existing small uppercase muted
  label style. Each column is its own `<nav>`, named by its label through `aria-labelledby`.
  Both names differ from the side nav's «Sider om Varde».
- **The Personvern line stays the `/personvern` link** with its hidden suffix « (personvern)» /
  " (privacy)" (split spec, Interim footer), so the link list still finds the privacy page by
  name. It no longer sits after «© Varde ·», which moves to the brand group.
- **New key `footer.history`**: «Slik sletter du historikken» / "How to clear your history". It
  must equal `privacy.historyHeading` in both languages (her ruling: the label is the heading),
  and a unit test pins that.
- **The flag** gets its name from visually hidden text plus the footer tooltip, as the GitHub
  icon does today. Pressing it on `/om` is a same-page fragment jump, which the router's capture
  listener already handles.
- **Current page:** the footer link to the page you are on carries `aria-current="page"`: «Om
  Varde og ansvar» on `/om`, «Kilder og lisenser» on `/kilder`, the Personvern line on
  `/personvern`. The `atPrivacy` prop becomes `current: "about" | "privacy" | "sources" | null`,
  passed from the route as `atPrivacy` is today.

## Layout

Every link and every control is a 44 px row. The Personvern text gets `min-height: 44px` at
every width, so its two short lines fit one 44 px row and the rows of the two columns line up
everywhere. Heights below were measured on the approved mockup (live CSS, real copy, 0 overflow
at every width); the build re-measures them.

| Width | Layout | Footer height |
|---|---|---|
| below 768 px | Brand full width. Om nettstedet and Personvern side by side in two columns. Toolbar full width: flag and GitHub left (glyph pulled 12 px left so it lines up with the text edge, 44 px target kept whole), pill right. | 283 at 320, 291 at 375 |
| 768–1023 px | Grid `1.4fr 1fr 1fr`, gap 12 px rows / 32 px columns. Brand and toolbar stack in column 1; Om nettstedet and Personvern span both rows in columns 2 and 3. | 168 |
| 1024–1599 px | One row: grid `1.5fr 1fr 1.2fr auto`, gap 32 px, toolbar at the right edge, pulled up 10 px so its controls sit level with the first link row. | 149 at 1024, 150 at 1280 |
| from 1600 px | The footer uses the page's card grid: `repeat(4, minmax(0, 1fr))`, gap 16 px, the same as `.kommune-grid` and the `min-[100rem]:grid-cols-4` lists. Each group's left edge is a card column's left edge; the toolbar ends at card 4's right edge. | 150 at 1600, 151 at 1920 |

- The liability sentence is two lines at 320, 768 and 1024 px.
- «Slik sletter du historikken» wraps to two lines inside its 44 px target at 320 px and fits one
  line from 375 px.
- The Personvern sentence is two lines up to 1599 px and one line from 1600 px.
- 1280–1599 px keeps the 1024 row: the page has three card columns there and the footer has four
  groups, so there is nothing to align with.
- The column links are `inline-flex` with `justify-self: start`, so the hit area and the focus
  ring hug the text (106 x 44 px for «Kilder og lisenser»), not the whole column.

## Tooltips, focus and forced colors

- **Tooltips** keep today's model: above the control, inside the host, shown on hover with a
  fine pointer or on `:focus-visible`; Escape hides them until focus returns
  (`useDismissibleTips`). Alignment: the flag tip starts at the glyph edge
  (`inset-inline-start: 12px`, one rule at every width); the GitHub tip is centered (it was
  start-aligned); the last pill button's tip stays end-aligned; the System tip keeps saying what
  System resolves to. Measured: the tips stay 16 px from the frame edge at 320 px, level with the
  text edge.
- **Known gap, accepted:** touch has no tooltip, so a sighted phone user sees the flag unnamed.
  Screen readers get the name, and the tap lands on `/om#meld-feil`, which explains it.
- **Focus** uses the global 3 px accent ring. Tab order follows the DOM order at every width:
  brand, Om nettstedet, Personvern, toolbar. At 768 px focus jumps back to column 1 for the
  toolbar, accepted as content first, then controls.
- **Forced colors:** the divider becomes a border (a background vanishes); the pill keeps its
  `CanvasText` outline and the pressed button's `Highlight` border; every footer focusable gets
  `outline-color: Highlight` explicitly, as `facet-input` does.

## Pressing a link to the page you are on (router change)

Her ruling 18.12: this PR folds in the router change, replacing the per-link handlers.

Today a same-route push is no arrival (`useUrlState.ts`, `sync`), so a press on a link to the
current page pushes a duplicate history entry and nothing visible happens. Two places work
around it with `focusPageTop` (`services/pageTop.ts`): the side nav's current link and the
interim footer note on `/personvern`. The footer's «Om Varde og ansvar» link on `/om` has no
workaround and pushes the duplicate today. The new footer would add two more such links.

The rule: in `navigate`, when the target path and query equal the current location's (and the
call is not a `replace`), write no history entry. Count it as an arrival by push instead: bump
`arrival` with `via: "push"`, so `useArrivalFocus` shows the page from its top and focuses its
heading, as it does for any arrival. A same-route change to a different URL (a new filter on
`/sok`) stays what it is today.

- `pageTop.ts` is deleted. `AboutNav` loses `onCurrent`; `AboutLayout` and `Footer` stop
  passing handlers.
- The rule covers every `Link`, so the header's links and the brand link on their own page
  behave the same way: no entry, top of page, focus on the heading.
- `LanguageRows` keeps its own handler for the language you are already in: it stores the
  choice, announces it and returns `false` before `navigate` runs.
- `AboutNav.tsx`, `pageTop.ts`'s callers and the router's comments are updated to say so.

## Guards and tests

Footer, replacing today's footer-only guards:

- **Landing, 1920 x 950** (`e2e/landing.spec.ts`, "fits one 1920 x 950 screen"): drop
  `scroll <= 950` and `footerBottom <= 950`. Assert `.helpline-groups` bottom <= 950 and the
  footer top <= 950, so the footer's start shows on the first screen. Live today: helpline
  groups end at 822/823 px (nb/en), the footer starts at 881.
- **Height** (`e2e/footer.spec.ts`): "one row, 69 px at most" and "the footer is N px tall"
  become: at 1024, 1280, 1600 and 1920 px the four groups share one row and the footer is at
  most 152 px tall; at 320, 375 and 768 px the heights above, within 2 px.
- **Targets and rows:** every footer control is 44 px tall with one bottom edge per row at 320,
  375, 768, 1024, 1280 and 1920 px, and the Om nettstedet and Personvern rows share their bottom
  edges.
- **Glyph edge:** the flag glyph lines up with the text edge at 320, 375 and 768 px (replaces
  the GitHub glyph test).
- **Tooltips:** all five hosts at 320, 375, 768, 1024 and 1920 px, each bubble at least 15 px
  from both viewport edges; the flag tip shows on keyboard focus (replaces the GitHub one).
- **Link boxes:** each column link's box is as wide as its text, within 1 px.
- **Wide alignment:** at 1600 and 1920 px, on the kommune index, each group's left edge equals a
  `.kommune-grid` column's left edge within 1 px.
- **Reflow:** text at 200 % never scrolls the footer sideways at 320, 768 and 1280 px.
- **Forced colors:** the divider has a solid border of at least 1 px; a focused footer control's
  `outline-color` is `Highlight`; the pressed pill button stays marked (kept).
- **Kept:** the 113 tight-spacing and 44 px target test; the hit test (each footer control's
  center hits that control), widened from the note link to every footer link.
- **Unit** (`tests/footer.test.tsx`): the four groups in DOM order with both nav names; every
  target and element type in the table above, nb and en; `aria-current` on each of the three
  pages; the Personvern line's hidden suffix; `footer.history` equals `privacy.historyHeading`
  in both languages; the Escape test kept.
- **Anchors:** `e2e/anchor.spec.ts` already covers `/om#meld-feil` and
  `/personvern#slett-historikk` in both languages; no change.

Router:

- **Unit** (`tests/useUrlState.test.tsx`): `navigate` to the current path and query adds no
  history entry, bumps `arrival` and sets `via` to `"push"`; a filter change on the same route
  still pushes without an arrival.
- **e2e:** on `/om`, `/kilder` and `/personvern`, pressing the footer link to the current page
  leaves `history.length` unchanged, scrolls to 0 and focuses the h1 (replaces "on /personvern
  the note link goes to the top without a new history entry"); the same for the side nav's
  current link at 1280 px.

## Out of scope

- The site-wide cleanup (its own brainstorm, next).
- #211 (Back focuses the first link with the saved href).
- Any new copy beyond `footer.history`.
