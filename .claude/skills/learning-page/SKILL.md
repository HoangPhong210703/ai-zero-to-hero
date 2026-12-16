---
name: learning-page
description: How to build a problem-driven, visual learning page (lesson) for a study domain or section, following the learner's recorded feedback. Use when making or changing learning material for a cert domain (e.g. NCP-GENL Domains 2-5) or any other subject.
---

# Learning page: the learner's rules

These rules come from the learner's own feedback (NCP-GENL Domain 1 lesson, 2026-12-09 and 10).
Apply all of them to every new section or domain. Add new feedback here as it comes in.

Reference build: Domain 1 lesson, `l1.html` in the "NCP-GENL Study Map" artifact
(slug `587ebd00-0c93-4169-8e16-9935867dbd95`). Read it with the artifact tools before building a new one, and reuse its code.
Domain 2 (`l2.html`, same artifact) uses a more general version of the diagram engine (`Diag`): each step lists `rows` of parts (one row can hold several, e.g. a row of GPUs), `sides`, one dashed `group` (labels split around the centre line, optional stacked copies), `links` between parts in a row, and a feedback `loop`. Parts can be boxes, GPUs with a memory bar, or 8-GPU servers. Reuse it when the recurring picture is not a single vertical stack.

## What to teach, and in what order

1. **Learning material, not a cheat sheet.** Explain ideas, don't list facts. Keep a separate "Review sheet" page for facts.
2. **Visual first.** Use a diagram wherever one is possible. Keep the text short and let the pictures do the teaching.
3. **Top-down.** Open with the goal: the whole system as a black box (what goes in, what comes out).
4. **Don't walk the parts left to right.** "Overview, then each component in turn" is rejected.
5. **Problem-driven story.** In each chapter:
   - present the simplest approach that could work;
   - show the problem it runs into;
   - show the fix;
   - repeat until you reach the real design.
6. **Labels.** Approach cards are labelled **APPROACH**, never "naive" or anything else that judges them. Labelling an idea as bad before the learner understands it plants doubt. The other cards are labelled PROBLEM, FIX and THE GOAL.
7. **Make each problem convincing.** Answer the obvious "why not just…?" before the learner asks it. Example: "why not a dictionary of millions of words?" gets three reasons, each with a small visual.
8. **Build from nothing.** Never use a term before it has been introduced. If a cost can only be measured with a later concept, say "we'll see exactly what in chapter N", then call back to it there ("Chapter 1's cost, now in numbers").
   This applies to every word, not just headline concepts. The learner caught these slipping through:
   - model names (LLaMA, T5): say once, early, what they are;
   - side jargon (unigram, pre-tokenization, batch, layer, GPU, FLOPs, FP16, activation, matrix, dot product, softmax, O(n²), context);
   - abbreviations (MHA).
   Explain each one in plain words where it first appears, or cut it if it isn't on the syllabus.
   **Before publishing, dump every card's text in order and read it as a beginner would**, checking each term against what came before.
9. **Mark new vocabulary, sparingly.** The first time an important term is introduced, make it bold with an underline in the text colour (black in light mode; never blue, which reads as a link) (`<b class="nt">`; not `.v`, which the bar-chart value labels already use). Later mentions are plain text. Numbers and emphasis are bold without the underline. The intro line explains the underline.
   Never underline numbers, values or chart labels: the learner called that overdoing it.
10. **Typeset formulas as LaTeX.**
   - Render with KaTeX at build time (`output:'html'`).
   - Ship `katex.min.css` and the woff2 fonts as artifact files (`katex/`).
   - In the output, replace newlines with spaces and escape `'`, backticks and `${` before putting it inside JS strings.
   - Use display math for key formulas, inline math for symbols in the text.
   - Chromium's own MathML rendering looks rough, so don't rely on it.
11. **Check questions test understanding, not recall.** End each chapter with 2 multiple-choice questions, each with an explanation. The learner rejected questions that just repeat the text ("which family uses X?", "what is the formula?"). Each question must make the learner *use* the idea in a case the text did not show:
   - predict an outcome ("drop the causal mask: what breaks?");
   - apply it to a new case ("a word BPE never saw", "the same pair at positions 103/104");
   - work out a number (KV cache ratio, Chinchilla size, does it fit in 24 GB);
   - find a trade-off or a wrong belief (MoE saves compute, not memory).
   Wrong options should be believable mistakes. Vary which option is correct. Use only terms already introduced.
   **The answer must not stand out** (learner, 2026-12-16). The correct option had been the longest in 81% of questions, and some wrong options named things the lesson never taught.
   - All options are the same length and shape: short claims in the same form. The reasoning goes in the explanation, never in the option.
   - Wrong options come from real mistakes: a forgotten term, the wrong step, two taught ideas mixed up, or a fix from another chapter applied to the wrong problem.
   - Every term in every option must already appear in the lesson before that question. Never put a new fact in a wrong option.
   - No giveaway words (Nothing / Only / Always / Never) and no silly options.
   - Shuffle the option order at render time, and keep `data-k` as the original index.
   - Gate: `scratchpad/mcqlint.js` fails a question when the correct option is more than 1.2× the average length of the others. It fails a domain when the correct option is the longest in more than 35% of its questions.
12. **Stick to the syllabus.** For certs that means the repo's fact sheet and notes (`certifications/<provider>/<cert>/`). Add nothing off-syllabus. Fix the repo's errors quietly where needed.

## The recurring diagram

- **One diagram for the whole page**, pinned on the right. It changes at every step: parts are added, flagged, replaced or removed as problems and fixes come up.
- **How parts are marked:**
  - a new part: green outline plus a NEW badge;
  - a part with a problem: red outline plus a "!" badge;
  - a part being removed: struck through and faded for one step, then gone.
- **Grey means a neutral approach, not "bad".**
- **Header:** "Step N of M · Kind: title".
- **One shared animation, about 0.5 s:** boxes and arrows move together in a single JS animation. The arrows are redrawn every frame from the boxes' current positions. Never hide and fade the arrows in on each change: the learner saw that as flicker.
  - If a new change interrupts an animation, start from where things are now, not from the last target, or they jump.
  - New parts fade in at their final spot, then their badges pop in.
- **No legend inside the diagram panel**; the learner said it isn't needed.
- **Arrows**: draw one arrowhead for each step into the next box. Never run a line along a box edge or through a box or label. Side paths (residual / skip connections) branch off at a dot, run in a lane outside the boxes, and rejoin at the ⊕. Split labels around the main line (e.g. "Decoder block" | "× N layers").
- **Even spacing**: use one gap size everywhere, inside grouped blocks too. Size the diagram to fill the panel's height and centre it, with no big empty bands. Re-lay it out on resize and when the mobile sheet opens.
- **Zoom to fit**: each step works out how wide its parts are (boxes, side boxes, loop lane, group frame and label). It then sets the view to that width, at least 260 units, so a step with few parts shows up to about 1.7× larger. The view zooms out as parts are added. The layout height follows the zoomed width, so the even spacing still fills the panel. The view box moves with the same 0.5 s animation as the boxes. The code is in `scratchpad/zoom_patch.py`. Wrap the whole aspect expression in brackets before dividing by the zoom.
- **Dynamic parts, not just zoom** (learner, 2026-12-14: "resize node, shorten, lengthen arrows"). Based on focus + context, staged animated transitions (Heer & Robertson 2007), and keeping the mental map (Archambault & Purchase):
  - Parts marked new, problem or gone grow 1.14×.
  - When the gaps would drop below about 34 units, the other parts drop their subtitle and shrink. GPU and server boxes keep their size.
  - The gaps stay even, so the arrows lengthen and shorten to fit.
  - The transition runs in stages over 950 ms:
    - Exits fade out (0.25 s).
    - Kept parts move and resize (22–77%).
    - New parts grow in place (62–100%).
    - Badges pop at 0.85 s.
  - Side boxes keep a fixed width and never grow, not even when new, or they cover their arrow. A box with a side neighbour never grows either, or it would cover the side box.
  - In tight layouts, use a smaller growth: 1.1× inside a decoder frame (the frame widens with its widest part), and 1.06× in two-column layouts.
  - Respect `prefers-reduced-motion`.
- **No clipping**: before publishing, screenshot every diagram state and check every shape's bounding box against the viewBox. Badges stick out past their boxes, so leave room for them.
- **Mobile:** a "Show the model so far" button opens the diagram full screen. Clicking a card also opens it.

## Keeping the diagram in step with the text

The learner tuned each of these. Keep them unless the learner changes them again.

- **Eye level** is 9/10 of the way up the screen (`innerHeight/10` from the top).
- **Which step shows:** the active step is the last card whose top has crossed eye level.
  - Recompute on every scroll frame (`requestAnimationFrame`), with no debounce. Debouncing desynced the diagram on fast scrolls and when scrolling back up.
  - Don't show any eye-level line or label.
- **Clicking a card:** show its step straight away and scroll the card to eye level. Lock the step choice until that scroll ends. A per-frame scroll fires `scrollend` many times, so only release the lock when no glide is running; otherwise the diagram flips through the steps in between.
- **Soft snap:**
  - Starts only after scrolling has fully stopped (the `scrollend` event), and only if a card's top is within 25 px of eye level.
  - Moves at a slow, constant speed: linear, duration 400 ms + 12 ms per px. No acceleration or deceleration.
  - Any wheel, touch, key or mouse press cancels it.
  - Must be subtle; a bigger range felt forced.
- **Jitter fix:** scroll with `scrollTo({top, behavior:'instant'})`. The shared stylesheet sets `scroll-behavior:smooth`, and per-frame scrolls fight it.
- **Reduced motion:** if the user prefers reduced motion, don't snap and jump to the card instantly.

## Look

- Use the "metro card" design shared with the Study Map pages (`_style.css`):
  - Figtree 400/600/800.
  - Red `#e6261f`, blue `#0a5cff`, amber `#d99a00`, green `#00a05a`.
  - Light and dark themes via `light-dark()`.
- Lay the page out as a story column with a metro-line spine (one dot per card, coloured by kind) and the pinned diagram on the right.
- No coloured accent bars (e.g. a thick red left border on callouts): the learner finds them ugly. Callouts are plain soft-grey rounded boxes.
- A **Settings** gear at the top right of the nav sets the text column's width (Narrow 560 / Normal 700 / Wide 900 px, or a slider from 480 to 1100). It is saved in the browser and is the same for every lesson. The diagram stays 440 px wide. Paragraphs in the story column have no `68ch` cap, so they fill the chosen width. The gear is hidden below 1000 px. The code is in `scratchpad/tw_inject.py`; include it in new lessons.
- Put step-through widgets (Back/Next) and small sliders or calculators inside the cards. Before publishing, test for no page errors and no sideways scrolling at 390 px.
