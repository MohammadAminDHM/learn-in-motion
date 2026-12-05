# UI/UX improvement plan

Findings from the desktop UI/UX review. Preserve the existing static-site
architecture, course content, and interactive lesson behavior.

## Next implementation order

1. **Done — fit and stabilize the diagram viewport (P1).** Each lesson uses
   a single frame covering its artwork, labels, and both normal and failure
   states. Moving a component keeps the frame fixed.
2. **Done — fix mobile navigation and reflow (P1).** The drawer traps focus,
   supports Escape and backdrop dismissal, and returns focus after closing.
   Verified touch targets and reflow at 200% and 400% browser zoom.
3. **Done — improve clearance in dense diagrams (P1).** Reposition a badge
   when it intersects neighboring artwork or a route, and keep rearranged
   icons clear of other components and callouts. Share badge and depth tokens
   across regular and bespoke scenes.
4. **Polish search and progress (P2).** Add search empty and clear states, then
   define and explain an explicit lesson completion rule.

## P0 — Correctness and accessibility

- [x] Map each inspectable diagram component to its own relevant explanation
  instead of selecting a lesson point by its position. Provide an honest
  fallback when a component has no dedicated explanation. (`src/ui/app.js`)
  All current lessons have component-specific descriptions; unknown components
  still use the fallback.
- [x] Make Pause stop both SVG and CSS animations; resume both consistently.
- [x] Respect `prefers-reduced-motion` across the entire scene, including
  animated paths, particles, highlights, and transitions.
- [x] Announce step changes to screen readers without excessive repeated
  announcements; verify focus remains useful during navigation.
  Browser focus and live-region updates were checked; a real screen-reader
  announcement test remains part of the verification section below.
- [x] Prevent global keyboard shortcuts from interfering with focused
  interactive controls, especially Space on buttons.

## P1 — Diagram readability and visual consistency

- [x] Fit the full set of scenes in each lesson, including labels and
  decorations, with separate space for the caption and controls.
- [x] Keep the diagram scale fixed across lesson steps, including failure
  states and while components are rearranged.
- [x] Reposition obstructed labels in dense scenes and keep rearranged icons
  clear of neighboring components and callouts.
- [x] Share the outline, badge, radius, shadow, and active/failure styling
  tokens across regular and bespoke diagrams in both palettes.
- [x] Verify keyboard component inspection and focus return after visual
  changes in representative scenes.

## P1 — Responsive layout and navigation

- [x] Verify representative desktop, tablet, and mobile layouts, including at
  200% and 400% browser zoom. At narrow widths the diagram toolbar reflows.
- [x] Verify mobile drawer keyboard access, Escape and backdrop dismissal,
  focus containment, background isolation, and focus return.
- [x] Verify 44px touch targets for the component detail close button, traffic
  slider, timeline, and failure control at tested mobile widths.
- [ ] Improve the visual hierarchy so the active scene and step explanation
  take precedence over secondary metrics and controls.

## P2 — Learning flow and polish

- [ ] Add a clear no-results state and a way to clear lesson search.
- [ ] Decide and communicate what marks a lesson complete; avoid implying that
  jumping to the last step proves the full lesson was viewed.
- [x] Align the theme toggle's accessible name with its behavior. The control
  names the palette it will switch to, and the selected palette persists.
- [ ] Review small text and color contrast in both palettes, including SVG
  labels, inactive states, and focus indicators.
- [ ] Review keyboard shortcut discoverability and ensure on-screen hints match
  actual behavior.

## Verification

- [ ] Test representative early, dense, failure, and bespoke scenes across
  multiple lessons.
- [ ] Test navigation, search, progress, theme switching, replay, pause,
  failure simulation, traffic control, and component inspection.
- [ ] Run keyboard-only and screen-reader checks, reduced-motion checks, and a
  contrast/accessibility audit; record results and remaining limitations.
- [x] Run `node --test tests/diagram-viewport.test.js` and add regression coverage
  for the shared lesson frame.

The reorganization passed all 19 Node tests. Browser smoke coverage included
all 54 lesson entries, diagram arrangement and reset, navigation, search,
theme persistence, and representative desktop and mobile widths. A zero-match
search still leaves the list blank. Contrast and real screen-reader checks
remain open.

The viewport change passed 824 browser step and scenario checks across all
54 lessons on desktop and representative lessons at a 320px viewport. The
checks covered consistent scale, artwork staying in frame, separation from
the caption and controls, and bounded component arrangement.

The mobile drawer was exercised at 320px, 390px, 768px, and 1280px.
Native Chromium browser zoom at 200% and 400% reflowed to 640 and 320 CSS
pixels with no horizontal page overflow. Dismissing the drawer returned
focus to the trigger. Choosing a lesson moved focus to its heading.

The diagram clearance checks covered a dense request trace, a sharding
failure, and both bespoke scenes. They also exercised an attempted icon
overlap by drag, a component revealed after an icon was moved, and keyboard
inspection in the updated diagrams. The independent contrast audit remains
open.

## Review limitations

The original review included a desktop browser inspection and source review.
It did not establish WCAG compliance or independently test mobile layouts,
screen readers, all lessons, or every interaction.
