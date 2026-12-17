---
name: inline-diagram
description: Draw a clean architecture / system / flow diagram as a hand-written SVG in the "claude.ai visual" style (zones, colour by owner or role, legend row, labelled arrows), check it renders without overlaps, and show it inline as a PNG with SendUserFile. Use whenever the user asks for a diagram, a visual, "draw it", or an explanation of a complex system in Claude Code, instead of ASCII art, Mermaid or an HTML artifact.
---

# Inline diagram

Claude Code has no built-in inline visual tool, but the claude.ai chat does. This skill copies that tool's look. Write one SVG file, check it, then send its PNG with `SendUserFile` (`display: "render"`) so it shows inline in the chat. Do not make an HTML artifact. Do not use Mermaid: the app may show it as code. Do not stop at ASCII art when the user asked for a diagram.

## Workflow

1. **Decide the claim.** Say in one sentence what the diagram must show, for example "the drill loop returns to the canvas" or "who owns each part". Draw only what supports that claim.
2. **Copy the template.** Start from `template.svg` in this folder and write the result to the scratchpad, for example `<scratchpad>/diagrams/<name>.svg`. Lay it out on a grid of 8 or 10 units.
3. **Check it.** Run:
   `node .claude/skills/inline-diagram/check.js <file.svg>`
   The script writes `<file>.png` at 2× scale and prints every problem:
   - text overlapping other text;
   - text running past the edge of its box;
   - anything outside the viewBox.
   Fix each problem and run it again until it prints `OK`.
4. **Look at the PNG** with Read. Fix anything that looks crowded, such as labels touching arrows, or uneven gaps.
5. **Show it inline: send the PNG, not the SVG.** Call `SendUserFile({files:[<png>, ...], display:"render", status:"normal"})` with the 2× PNGs that `check.js` wrote. The chat previews images inline, but an SVG only opens in the side panel. Send every diagram of the answer in one call, in reading order, and never re-send the same diagram as an SVG.
   - Send the SVG as well only if the user asks for the editable source (`display:"attach"`).
   - Then write a short reply that gives the point of each diagram in one line, numbered to match the images. Don't describe a diagram box by box.

## Style (match the claude.ai visual)

- **Canvas:** white background with a light rounded frame. Use the font `system-ui, -apple-system, "Segoe UI", sans-serif`.
- **Legend row** at the top-left, only when colour carries meaning. Use small swatches 14×14 with rx 3, followed by 11px grey text. The legend names categories, for example "Core team builds and runs".
- **Zones** group related parts:
  - shape: rect with rx 8, fill `#fafafa`, stroke `#dcdcdc` 1px;
  - title: 12px, weight 600, `#333`, at the top-left (x+14, y+20).
  - Zones can nest one level.
- **Components** are rounded rects with rx 6 and a 1.2px stroke:
  - title: 12–13px, weight 500, centred, in the stroke colour, darker;
  - subtitle: optional, 1–2 lines of 10px text in `#666`;
  - width: wide enough for the longest line, at about 6.2px per character for 10px text and 7px per character for 12px text;
  - spacing: 10–14px apart, and all boxes in the same row the same height.
- **Colour by role, not decoration.** Use at most 4 categories:

  | Role | Fill | Stroke | Title text |
  |---|---|---|---|
  | blue (main / core) | `#eaf2fe` | `#5b8def` | `#1f4fbf` |
  | amber (shared / built-for) | `#fdf3e4` | `#e3a13c` | `#9a5b00` |
  | green (owned / user side) | `#ecf6ec` | `#5fb565` | `#1e6b2a` |
  | grey (external) | `#f4f4f4` | `#a8a8a8` | `#444` |
  | red (the one thing under discussion; use sparingly) | `#fdecec` | `#d9534f` | `#a12622` |

  For status colours, such as solid, thin or missing, reuse green, amber and grey with the same values.
- **Arrows:**
  - line: 1.2px, `#888`;
  - arrowhead: a small filled marker, made with a `<defs><marker>`;
  - route: straight or right-angled only, never diagonal across boxes.
  - **Every arrow gets a label** of 10px `#555` text placed beside the line, never on top of it. Numbered routes like "1 Front door" work well when several arrows run in parallel.
- **Footnote:** optional, 9.5–10px `#888` text at the bottom-left. Use it for the source or what the diagram is based on.
- **Text:** keep it short: a box title is 1–4 words. Explanations go in the chat reply, not the drawing. Don't rotate text unless there is no other way.
- **Size:**
  - width: about 900–1100 units;
  - height: whatever the content needs;
  - attributes: always set `viewBox`, `width` and `height`.
- **Accessibility:** put a `<title>` as the first child of the SVG, stating the claim.

## Several diagrams

When an explanation needs a structure view and a flow view, make 2–3 separate SVGs rather than one crowded one. Name them `1-parts.svg`, `2-tree.svg`, `3-round.svg`, and so on.
