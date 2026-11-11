# Eye-care library and illustrations

## Coverage

All 15 entries from the [Eye7 article](https://www.eye7.in/eye-exercises/) are represented by their `sourceNumber` in `src/lib/eyes.ts`. The source supplies the exercise inventory; the app uses concise original interface copy and conservative adaptations rather than reproducing the article.

The two user-provided charts add 15 entries: vertical and horizontal sweeps, both diagonals, rectangle, vertical-sided hourglass, horizontal-sided cross, zigzag, horizontal and vertical connected loops, spiral, orbital oval, and four physical fingertip practices. Their circular and infinity patterns share the corresponding Eye7 entries. The nose-target drawing maps to the physical convergence guides. The wide-eye/blink drawing maps to gentle blinking; it does not instruct forceful opening or squeezing.

## Distinguish the exercise types

- Tracking patterns use a full-viewport SVG canvas. The dot moves at a consistent distance per second along the sampled path. Pace choices are Fast (8), Medium (16), Slow (24), Extra slow (36), and Unhurried (48) seconds per lap. These are interface speed choices, not treatment recommendations. A smaller movement range is available, with full-screen range preserved as the default.
- Off-screen rests and focus cues have a preparation screen. Their countdown starts when the user is ready. Near and far cues refer to actual targets at different distances, not a screen animation claiming to change accommodation.
- Pencil, Brock-string, barrel-card, thumb-convergence, and two-finger circle practices are labeled clinician guided. They are manual, have no prescribed countdown, use real equipment, and cannot be chosen as automatic reminders. Instructions advance manually while an elapsed timer records actual practice time. The app does not diagnose convergence problems or invent individual target spacing or repetition counts.
- A star chooses an exercise or eye routine for scheduled eye resets. Starting another exercise manually does not change that preference. Pace, range, and preference are stored locally. Completion history records active time, excluding preparation and pauses.
- Daily eye reset, Tracking flow, and Wind down group multiple exercises with four-second transitions, per-exercise progress, Previous/Next, and transition pause controls. New profiles default to Daily eye reset; existing choices remain intact. Group history contains one routine entry and per-exercise results, excluding transition time. Individual exercises can also be added to a cross-category master routine; clinician-guided practices remain separate.

## Clinical boundaries and primary guidance

[American Optometric Association: the 20–20–20 rule](https://www.aoa.org/AOA/Images/Patients/Eye%20Conditions/20-20-20-rule.pdf) informs the distance-break prompt: every 20 minutes, look roughly 20 feet away for 20 seconds.

[American Academy of Ophthalmology: eye-muscle exercises](https://www.aao.org/eye-health/ask-ophthalmologist-q/double-vision-eye-exercises) and [University Hospitals Sussex NHS: orthoptic exercises](https://www.uhsussex.nhs.uk/resources/how-to-do-orthoptic-exercises/) support identifying convergence exercises as targeted practices that require appropriate professional guidance. The instructions say to stop before blur, double vision, or discomfort rather than pushing closer.

Library durations are app defaults for breaks, not validated treatment doses. The app does not promise improved eyesight, corrected refractive error, or stronger eye muscles. It does not repeat the reference chart’s claim that watering means relaxation. Users are told to stop at pain, dizziness, or double vision, and not to press on their eyes.

## Original AI sketches

Generated using the built-in image-generation tool with a transparent background, then copied into the project:

- `public/sketches/palming.png`: supported elbows and cupped hands shading closed eyes.
- `public/sketches/near-far.png`: a real thumb target with a distant window.
- `public/sketches/temple.png`: a light touch at the temples, outside the eye sockets.

The exact prompt set and tool metadata are saved in [PROMPTS.json](public/sketches/PROMPTS.json). Originals remain in the generator’s output directory. The app uses these sketches in the library and relevant preparation/practice screens; tracking canvases remain uncluttered. Illustrations are explanatory aids, not individualized clinical instruction.
