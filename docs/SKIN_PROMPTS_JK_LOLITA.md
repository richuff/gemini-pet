# JK & Lolita Skin Sprite Sheet Prompts (for GPT)

> Drop generated sheets into:
> - **JK**: `d:\Mygit\gemini-pet\assets\sheets\skins\jk\`
> - **Lolita**: `d:\Mygit\gemini-pet\assets\sheets\skins\lolita\`
>
> Each outfit needs **25 poses** split across **6 clean `2×2` sheets + 1 single `dizzy` frame**. After GPT finishes generating them, tell me and I will chroma-key, head-normalize, slice, and pack them straight into `sidecars/gemini-pet/packs/jk.json` and `lolita.json`.

---

## Reference Images to Attach to GPT First
Attach these 2–3 files from `d:\Mygit\gemini-pet\assets\sheets\` so GPT locks the exact chibi lineart, colors, head size, and proportions:
1. `assets/sheets/sheet_sit.png` (base chibi style, face, tail, and sitting size)
2. `assets/sheets/fest/witch_sit.png` or `assets/sheets/fest/sheet_fest_witch.png` (festival outfit shading style & crisp shoes)
3. `assets/sheets/fest/witch_toys.png` (pose framing for the 4 seasonal toy interactions)

---

## Universal Style & Technical Rules (Include in Every Generation)
- **Background**: Pure flat solid `#00FF00` chroma-key green background ONLY. Zero gradients, zero floor shadows, zero sparkles floating far away, zero grid lines, zero borders, zero text labels, zero watermarks.
- **Layout**: For `2×2` sheets (`1254×1254` square preferred, or `1024×1024`), place exactly **4 isolated chibi poses** in 4 clean quadrants (`top-left`, `top-right`, `bottom-left`, `bottom-right`) with generous green margin around every hair curl, cat ear, shoe, and tail tip. Nothing may touch edges or cross quadrant centers.
- **Character Identity Lock (Gemini-chan / 哈基米猫娘)**:
  - Long wavy gradient blue-to-periwinkle-to-lavender curly hair with cute ahoge curl on top and fluffy blue-purple-pink cat ears.
  - **Heterochromia eyes (NEVER flip or mirror)**: viewer's **LEFT eye = magenta-pink**, viewer's **RIGHT eye = golden-amber**.
  - **Iridescent 4-point star hairpin**: ALWAYS on the viewer's **RIGHT side** of her bangs.
  - **Fluffy rainbow-gradient tail** (soft sky-blue → periwinkle → lavender → pastel pink) with a tiny hanging star charm.
  - Chibi ratio **~2.0–2.2 heads tall**, soft plum-brown inked outlines, glossy pastel anime sticker shading matching the attached reference sheets.
- **Chroma Safety**: **NO bright `#00FF00` green** anywhere on the outfit, bows, lace, gems, shoes, or props. (In `nom`, keep the Antigravity A-chevron icon candy's rainbow smooth and teal-mint rather than neon chroma green.)

---

## Part 1 · Outfit A: **Starry Night Sailor JK (`jk`)** — 星夜水手服

Save to: `d:\Mygit\gemini-pet\assets\sheets\skins\jk\`

### Outfit Design Lock (paste verbatim into every JK prompt)
> **Outfit (`jk` — Starry Night Sailor JK)**: A super cute Japanese academy sailor uniform themed after starlight. Crisp white long-sleeve sailor blouse with deep midnight-navy cuffs (twin pastel-lilac & cream stripes). Wide midnight-navy sailor collar edged with twin lilac & cream stripes and tiny silver 4-point star embroideries on both back/front collar corners. Double-layered pastel violet-pink gradient ribbon bow tied at the chest with a tiny gold 4-point star brooch at the knot. High-waisted deep midnight-navy pleated mini skirt with a subtle faint lilac hemline stripe. Pure white neat knee-high socks (with one tiny embroidered purple star on the outer cuff). Dainty glossy **dark espresso-brown leather loafers** with tiny rounded toes and subtle gold buckles (well-proportioned, matching chibi feet, never oversized). Keep her iridescent 4-point star hairpin clearly visible on the viewer's RIGHT side of her bangs (do not cover it with hats).

### JK Sheet 1 — `jk_sit.png` (`2×2` grid, `#00FF00` bg)
1. **Top-left (`sit_idle`)**: Seated facing front with feet resting neatly together slightly forward, hands gently folded on lap, fluffy rainbow tail curled softly around her left side, calm sweet slight smile.
2. **Top-right (`sit_blink`)**: Same seated posture and size as `sit_idle`, eyes softly closed in a gentle peaceful blink, tiny content smile.
3. **Bottom-left (`sit_happy`)**: Seated cheerfully with both hands raised slightly near cheeks/chest in delight, big sparkling open smile, tiny soft blush, tail perked happily.
4. **Bottom-right (`sit_sleep`)**: Seated gently leaning slightly forward/sideways fast asleep, eyes peacefully closed, cute tiny sleepy breath expression, hands tucked on lap, tail curled snugly.

### JK Sheet 2 — `jk_action.png` (`2×2` grid, `#00FF00` bg)
1. **Top-left (`walk_right`)**: Full-body cute energetic chibi walking/trotting pose facing **RIGHT**, one brown loafer lifted forward, pleated skirt swishing gently, cheerful smile.
2. **Top-right (`walk_left`)**: Full-body cute energetic chibi walking/trotting pose facing **LEFT** (NOTE: keep heterochromia pink-left/gold-right & star hairpin on viewer's RIGHT—do NOT simply mirror flip!).
3. **Bottom-left (`wave`)**: Standing facing front, right hand raised cheerfully waving hello, left hand relaxed by pleated skirt, bright friendly smile, brown loafers planted neatly.
4. **Bottom-right (`think`)**: Seated facing slightly front, one fingertip resting thoughtfully on chin/cheek, eyes gazing slightly upward curiously, small inquisitive expression.

### JK Sheet 3 — `jk_mood.png` (`2×2` grid, `#00FF00` bg)
1. **Top-left (`sit_pout`)**: Seated with puffed cute cheeks, slight pouty frown, arms crossed softly in front of her sailor bow, ears slightly tilted down.
2. **Top-right (`stretch`)**: Seated stretching both arms high upward happily with a cozy wide yawn/happy squint, tail curled up energetically.
3. **Bottom-left (`peek`)**: Peeking playfully from the bottom edge of the frame (upper body & paws resting on an invisible horizontal ledge), big curious heterochromia eyes, tiny smiling mouth.
4. **Bottom-right (`shiver`)**: Seated hugging her fluffy rainbow tail closely against her chest with hunched shoulders, shy chilly expression, tiny wavy shiver vibe lines kept very close to her arms.

### JK Sheet 4 — `jk_interact.png` (`2×2` grid, `#00FF00` bg)
1. **Top-left (`pat`)**: Seated happily with eyes closed in blissful `^ ^` arcs, cheeks blushing rosy pink, leaning gently into an invisible headpat, ears slightly flattened happily.
2. **Top-right (`nom`)**: Seated holding a cute small glossy **rainbow Antigravity rounded A-chevron icon candy** (inverted-V arch with smooth rounded blue-purple-pink-orange-yellow-mint gradient, **NO neon green**) with both hands up to her mouth taking a happy little bite, sparkling eyes, rosy cheeks.
3. **Bottom-left (`dangle`)**: Picked up gently by the back collar/shoulders like a dangling kitten, legs relaxed and toes/loafers dangling down softly, arms tucked slightly in, surprised adorable wide-eyed expression, body vertical (no stretched face!).
4. **Bottom-right (`fall`)**: Mid-air cute tumbling fall pose with pleated skirt flaring softly, arms spread lightly for balance, surprised flustered cute expression, brown loafers kicking gently.

### JK Sheet 5 — `jk_composer.png` (`2×2` grid, `#00FF00` bg)
1. **Top-left (`typing_1`)**: Seated facing slightly front-left, both cute hands lowered forward actively tapping an invisible keyboard, focused cheerful expression, left hand slightly higher than right.
2. **Top-right (`typing_2`)**: Same seated posture and head position as `typing_1`, right hand slightly higher than left (subtle rhythmic alternating typing frame!).
3. **Bottom-left (`send_1`)**: Seated leaning slightly forward holding a small cute **white-and-lavender folded paper airplane** raised ready to toss with her right hand, playful determined smile.
4. **Bottom-right (`send_2`)**: Follow-through tossing pose, right arm extended forward happily waving off the launched paper airplane, cheerful sparkling eyes (draw NO separate floating airplane far away from her hand).

### JK Sheet 6 — `jk_toys.png` (`2×2` grid, `#00FF00` bg)
1. **Top-left (`toy_campfire`)**: Seated calmly facing slightly **LEFT**, extending both open palms warmly toward the **LEFT** side (as if warming her hands by a campfire positioned to her left), gentle cozy smile, soft rosy cheeks. **No campfire drawn in this cell**—character only!
2. **Top-right (`toy_kite`)**: Seated/kneeling facing slightly **LEFT**, looking joyfully slightly up-left while raising both hands holding an invisible kite string angled toward the **upper-left**. **No kite drawn in this cell**—character only!
3. **Bottom-left (`toy_pinwheel`)**: Seated facing front-left, cheeks gently puffed softly blowing a cute mini breeze forward, holding one hand lightly raised near chest as if watching a spinning pinwheel. **No large pinwheel needed** (or keep hands empty/relaxed near cheek).
4. **Bottom-right (`toy_leafpile`)**: Cute bouncy seated landing pose with both hands lifted outward playfully in delight, pleated skirt bouncing softly, sparkling happy eyes as if jumping gently into autumn leaves.

### JK Single Frame 7 — `jk_dizzy.png` (single square `512×512`–`1024×1024`, `#00FF00` bg)
- **`dizzy`**: Seated slightly slumped cute pose, one hand gently rubbing the top of her head/star hairpin, eyes drawn as cute dizzy pastel spirals, soft wavy "wobbly" smile, tiny cute pastel sweat drop near temple, **no big floating ring or wide orbit particles far from her head**.

---

## Part 2 · Outfit B: **Starlight Strawberry Sweet Lolita (`lolita`)** — 星梦草莓甜系洛丽塔

Save to: `d:\Mygit\gemini-pet\assets\sheets\skins\lolita\`

### Outfit Design Lock (paste verbatim into every Lolita prompt)
> **Outfit (`lolita` — Starlight Strawberry Sweet Lolita)**: An exquisitely cute pastel celestial sweet-Lolita coordinate. Cream-ivory puff-sleeve blouse with dainty ruffled lace cuffs beneath a **soft lavender-pink & cream bell-shaped JSK dress**. Corset-style bodice with delicate crisscross dusty-rose satin ribbon lacing and a layered pearl-and-star bow at the waist. Fluffy multi-tiered **bell skirt** with scalloped cream lace ruffles and a dainty starry-sky hem print (tiny golden crescent moons, pastel 4-point stars, and berry ribbon bows—clean and readable at small chibi size, never noisy). Cute small **white-and-lavender lace ruffle headdress headband** with miniature dusty-pink satin side bows nestled neatly between her cat ears (letting both cat ears and her viewer-RIGHT iridescent star hairpin stay clearly visible!). Cream lace-top frilly mid-calf socks with tiny pink bows. Adorable glossy **pastel berry-rose Mary Jane strap shoes** with rounded toes, dainty low chunky heels, and tiny gold star buckles (well-proportioned to chibi feet, crisp outlines, never oversized).

### Lolita Sheet 1–7 (Exact Same 25-Pose Layout & Rules as JK!)
Reuse the exact 7 prompt blocks above, replacing:
- Output folder: `d:\Mygit\gemini-pet\assets\sheets\skins\lolita\`
- Filenames: `lolita_sit.png`, `lolita_action.png`, `lolita_mood.png`, `lolita_interact.png`, `lolita_composer.png`, `lolita_toys.png`, `lolita_dizzy.png`
- Every mention of "brown loafers" → **"pastel berry-rose Mary Jane strap shoes with gold star buckles"**
- Every mention of "pleated skirt" → **"fluffy multi-tiered bell Lolita skirt"**
- Every mention of "sailor bow" → **"layered pearl-and-star waist bow"**
- Every mention of "back collar" (in `dangle`) → **"back ribbon/shoulders of her Lolita dress"**

---

## Quick Checklist Before Handing Back to Me
- [ ] All 7 PNGs saved in `assets/sheets/skins/jk/` (or `lolita/`)
- [ ] Pure flat `#00FF00` background, zero text labels or grid lines
- [ ] Pink eye on viewer's **LEFT**, golden eye on viewer's **RIGHT**, star hairpin on viewer's **RIGHT**
- [ ] `toy_campfire` & `toy_kite` clearly face/reach **LEFT**
- [ ] Shoes are proportional and consistent across all 25 poses
