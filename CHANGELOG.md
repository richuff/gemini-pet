# Changelog

All notable changes to `gemini-pet` are documented in this file.

## [1.10.6] - 2026-12-30

### Performance
- **Occlusion / Blur Auto-Pause (Defeats `--disable-features=CalculateNativeWinOcclusion`)**:
  - Added `window` `blur` / `focus` listeners (with a `1.2s` grace period on `blur`) alongside `visibilitychange`. When Antigravity is unfocused (occluded behind another window) or hidden, `#gemini-pet-layer` sets `data-paused="1"` (`animation-play-state: paused !important`, **`0` running animations**), switches to direct `setTimeout(1000)` without calling `requestAnimationFrame`, and skips `detectDarkMode()`, `syncFloor()`, `findComposer()`, and all particle spawning while keeping Pomodoro wall-clock pacing and active-generation completion chimes intact.
  - Verified live on unfocused Antigravity: `runningAnims: 0`, `RecalcStyleCount` dropped from `185` → **`25`** (near the `18` hidden-pet baseline).
- **Eco Mode (`Off | Auto | On`, default `Auto`)**:
  - Added a persisted `prefs.ecoMode` toggle under **Settings → Appearance → Eco mode** (`EN / 中文`).
  - **`Auto` (default)**: Pauses completely when unfocused/hidden; while focused, enters `data-eco="1"` after `45s` of no interaction (when idle and not generating/dragging/open bubble), halting ambient decorative loops (frost glow pulse, cloud drift, warmglow breathe, idle campfire/kite/pinwheel loops, snow/rain/ember drops) and slowing ticks to `350ms` while keeping interactive reactions instant.
  - **`On`**: Always keeps `data-eco="1"` while focused and `data-paused="1"` while unfocused.
  - **`Off`**: Only pauses on `document.hidden` (for dual-monitor nonstop animation).

### Fixed
- **Removed 12 Duplicate Unused SVG Gradient IDs in `buildToySvg()`**:
  - Cleaned up leftover `<linearGradient>` definitions (`gp-toy-flame-*`, `gp-toy-kite-*`, `gp-toy-bam`, `gp-toy-pw-1..4`) from base `<svg>` markup after the `.gp-svg-layer` split (`DUPLICATE_SVG_IDS: []`).

## [1.10.5] - 2026-12-30

### Performance
- **Eliminated Per-Frame DOM Churn & Forced Style Recalcs**:
  - Added dirty-checked DOM helpers (`_setStyle`, `_setClass`, `_setDataset`, `_toggleClass`) across `04_props_audio.js`, `05_ui_render.js`, and `06_loop_events.js` so root `#gemini-pet-layer` attributes (`data-dark`/`data-tod`), actor classes, sprite/shadow transforms, and bubble positioning are only written when values actually change (`attrMuts`: `1,561 → 6` per 3s, **`-99.6%`**).
  - Cached composer `borderRadius` (`1.5s`) and a full geometry/state signature (`geomKey`) in `syncFloor()` to eliminate forced `getComputedStyle` flushes every frame (`LayoutCount`: `331 → 13` per 3s, **`-96.1%`**; `LayoutDurationMs`: `40ms → 4ms`, **`-90.0%`**).
  - Extended low-frequency cache TTLs (`detectDarkMode` `1500ms`, idle `findComposer` `350ms`, `hasBlockingModal` `500ms`), throttled `getNearestFireflyOffset()` to `150ms`, skipped particle spawning while `document.hidden`, gently lowered `MAX_SEASON_PARTICLES` (`22 → 12`) and spawn rates, and relaxed `main.mjs` `ensureInjected` / `scanTargets` polling from `3s / 4s` to `8s / 8s`.
- **Adaptive Frame Pacing & Background Pause**:
  - Kept full native `rAF` (60–120fps) during active motion (drag, fall, land, walk, send, yarn, treat, Star Game, cursor moving nearby); throttled idle sitting to `~10.5Hz` (`95ms`), sleep/`stillMode`/`reducedMotion` to `~3.3Hz` (`300ms`), hidden/mini mode to `2.5Hz` (`400ms`), and minimized/hidden tabs to `1Hz` (`1000ms`), while CSS animations keep full smooth compositor framerates (`ScriptDurationMs`: `495ms → 160ms`, **`-67.7%`**).
  - Added `visibilitychange` `data-paused="1"` rule (`animation-play-state: paused !important`) so minimized/background windows drop to near-zero animation overhead.
- **GPU-Composited Layers & Zero Non-Composited Keyframes**:
  - Split inline SVG child animations (Winter campfire 5-layer flames, Spring kite body & ribbon tail, Summer pinwheel blades & shaft, sky cloud drift) into stacked HTML `.gp-svg-layer` elements containing static `<svg>`s so Chromium composites them on the GPU instead of re-rasterizing inline SVG on the main thread every frame; replaced twinkling SVG dot animations with crisp static highlights.
  - Replaced the last two non-composited `box-shadow` keyframes (`gp-frost-breath` / `gp-frost-breath-dark`) with a static `box-shadow` plus a GPU-composited `::after` `opacity` pulse (**`0` non-composited `@keyframes` remaining**).
  - Moved `filter: drop-shadow(...)` from `#gemini-pet-actor` onto the static `#gemini-pet-sprite` child, narrowed `will-change` to `transform`, added `contain: layout style` to pet/floor/sky/toy containers, gated `backdrop-filter: blur(20px)` + `visibility: visible` on `#gemini-pet-bubble` / `#gemini-pet-menu` to `.gp-open` only, and gated think-halo & warmglow animations to active states only.
  - Overall 3s idle benchmark: `TaskDurationMs` `2,776ms → 1,285ms` (**`-53.7%`**), `RecalcStyleDurationMs` `745ms → 510ms` (**`-31.5%`**), `runningAnims` `34 → 16` (**`0` inline SVG animations**).

## [1.10.4] - 2026-12-28

### Fixed
- **Prevent Bond XP, Streak & Outfit History Resets**:
  - Added monotonic `mergeBondObjects()` in both `main.mjs` and `01_bootstrap_i18n.js` (preserving earlier `firstDay`, maxing counters/XP/`outfitCounts`, unioning `outfitsSeen`, keeping `nightSeen`, protecting same-day non-empty `dailyOutfit`, prioritizing late-night `latestCodingHour`, and preserving consecutive-day streaks when `dayGap === 1` while still allowing legitimate resets on `gap >= 2`).
  - Added automatic `state.json.bak` backup & corrupt-file recovery, `SIGINT`/`SIGTERM` flush, immediate `delete window.__geminiPetSavedState` after hydration (eliminating stale hot-reload rollbacks), blank-bond migration guard, `_bondNeedsDiskSave` midnight-rollover flush, and pending `_diskFlushTimer`/`_diskPatch` clearing before backup restore.
- **Sidecar, Multi-Window Sync & Skin Pack Import**:
  - Fixed `PageSession.dispose()` WebSocket leak (clearing `ws.on*`, closing `CONNECTING` sockets, guarding `ws.onopen`).
  - Validated **combined** `JSON.stringify(nextState)` size `<= MAX_STATE_BYTES` before mutating `savedState` in `applyStatePatch()`.
  - Changed `prefs` updates to field-level shallow merge (unless `_forceBond`) with live broadcast to all windows; broadcast `weather:` to all sessions and cleared stale weather cache on city failure.
  - Allowed `importPack:` to accept both bare `sit_idle` and pre-prefixed `${id}_sit_idle` frames; cleared `loadedPacks` on re-import and added `packManifestReady` guard so `dailyOutfit` isn't cleared before the manifest loads.
- **Timers, Audio, Input & Lifecycle**:
  - Moved Pomodoro countdown (true wall-clock delta, removing the `2000ms` clamp), midnight `lateNightShown` reset, and care timer above the `if (hide)` early return so Mini Mode / hidden tabs keep accurate time; hiding ends any active Star Game.
  - Bound/cleaned up `window` `pointercancel`, synced ambient audio on `Alt+Shift+P` / hide / recall / Pomodoro finish / backup restore / remote state apply, closed mid-fade `AudioContext` immediately on `stopAmbient(true)`, and resumed `suspended` contexts.
  - Deduped `triggerTypingPulse()` within `40ms`, replaced hardcoded composer ID in `onDocClick()` with `findComposer()?.el`, reset `tourStep = -1` on care/RPS toasts, cleared `randomDaily` when manually picking an outfit, and clamped narrow-viewport right-click submenus to the left edge.
- **Quota History, Date Validation & UI Polish**:
  - Merged `qhist` pool arrays sorted by timestamp (capped at `120`), maxed `_daily`, and shallow-merged `_ref` across windows; kept `recordQuotaSamples()` strictly on `p.fiveHour` while accumulating slow `0.1%` drops via `_ref`.
  - Switched `getBondDays()` to DST-safe `dateDiffDays(...) + 1`, added shared `isValidMmDd()` (keeping leap-day `02-29`, rejecting `02-30`/`04-31`/`99-99`) aligned with `daysUntilMmDd()`, skipped `renderMemos()` while `#gp-memo-input` is focused, cleared `.is-invalid` on birthday sync, and added an 8-minute cap on `isWaitingOnAsyncWork()` tail-text fallback.

## [1.10.3] - 2026-12-23

### Fixed
- **Follow Active Model Pool for Corner Quota Badge & Aura**:
  - Updated `getTightestPct(q)` (via `getPoolMinPct(pool)`) to read the currently selected model family's pool (`3p` for Claude/GPT, `gemini` for Gemini), so switching from a `0%` Gemini pool to a `6.7%` Claude/GPT pool shows **`7%`** (not `0%`), and keeps the corner badge, mini pill, low-quota aura, mood, and quote consistent.
  - Model-family switches (including initial detection) now unconditionally call `renderQuota()` and silently re-baseline `prevQuotaMin` / low-alert flags so switching pools never leaves stale badges or misfires refill/low-quota toasts.
- **Track Bottleneck Quota Window for Trend Sparkline & Burn ETA**:
  - Added separate weekly quota sample history (`hist[poolId + '_wk']`, 5-min / `0.3%` throttle, without double-counting `_daily` burn bars).
  - `renderQuota()` now detects `isWeeklyBottleneck` (`weekly < fiveHour`), plots the bottleneck window's real sparkline, checks `bellBtn` against the tighter window, and extends `estimateBurnEta()` for weekly pacing (`48h` lookback, `0.15%/h` min rate).
  - When weekly quota is the bottleneck (`<= 20%`) without enough drop samples yet, shows a clear warning **`Weekly only 5% left`** / **`周额度仅剩 5%`** instead of misleadingly extrapolating `~7h 21m left` from a high 5-hour window.

## [1.10.2] - 2026-12-23

### Fixed
- **Prevent False "All Done!" When Switching Conversations**:
  - Added `getActiveConversationKey()` (reads `/c/<uuid>` from `location.pathname`, falling back to the selected sidebar row's `data-cascade-id` or `document.title`) and `state.activeConvKey`.
  - Switching from a running conversation to a finished conversation now silently resets `isGenerating`, `genStartedAt`, `genPendingDoneAt`, `genAwaitingAsync`, `userCancelledAt`, and `lastErrSig` without firing chimes, sparkles, `done +1`, or `toastGenDone`.
  - Scoped `isWaitingOnAsyncWork(convKey)` to also inspect the **current conversation's own** sidebar row (`[data-testid="conversation-row-sidebar"][data-cascade-id="<uuid>"] [data-testid="status-loading-spinner"]`), catching collapsed subagent/background spinners without leaking status from unrelated sidebar conversations.

## [1.10.1] - 2026-12-23

### Fixed
- **Prevent Premature "All Done!" While Waiting on Subagents / Background Tasks**:
  - Extended `isComposerGenerating()` to check `[data-testid="input-cancel-button"]` and `[data-testid="permissions-selector-trigger"][aria-label*="while the agent is running" i]`.
  - Added `isWaitingOnAsyncWork()` checking visible `[data-testid="status-loading-spinner"]` inside the current conversation's `[data-testid="subagent-node"]` / `[data-testid="background-task-row"]` rows (without scanning unrelated sidebar chats), plus a tail-phrase fallback on the latest `[data-testid="agent-response"]` for collapsed task bars.
  - Added `genAwaitingAsync` state tracking and a **`2.5s` completion settle debounce** (`genPendingDoneAt`) so chimes, sparkles, `done +1`, and `toastGenDone` wait until async work genuinely finishes while manual Stop / `Ctrl+D` still pauses immediately.

## [1.10.0] - 2026-12-22

### Changed
- **Multi-Level Settings Hub (`#gp-settings-panel`) & Emoji-Free Linear SVG Redesign**:
  - Refactored the flat crowded Settings sheet into a crisp **2-level drill-down Hub (`272px` zero-scroll)** with 5 grouped categories (`Appearance`, `Companion`, `Focus & Alerts`, `Audio`, `System & Data`) showing live right-side value summaries and chevrons.
  - Clicking any row slides into a clean, airy single-column subpage with a `‹ Back` breadcrumb header (plus `Esc` step-back navigation: Wardrobe → Subpage → Hub → Close) and synchronous `positionBubble()` alignment.
  - Replaced scattered color emojis across Settings, subpages, Wardrobe headers/cards, Season/Outfit tracks, and the right-click menu with **20+ uniform `14px` monochrome linear SVG icons (`stroke="currentColor"`)** — keeping color solely for `#gp-theme-dots` and character thumbnails.
- **Nested Right-Click Context Menu (`#gemini-pet-menu`)**: Compacted into 3 hover/click submenu branches (`Play ›`, `Quick Controls ›`, `Look & Scene ›` incl. direct `Open Wardrobe`), hairline divider, `Settings`, and `Hide 1 hour` (`Alt+Shift+P` keycap), with automatic viewport edge-flipping and full `Esc` dismissal.

### Added
- **Visual Wardrobe & Daily Random Outfit (`Appearance → Outfit → Wardrobe`)**: 3-column thumbnail grid (`3+3+1`, compact `align-content: start`) displaying real `sit_idle` sprites, theme-matched active border, and deterministic **`Daily random`** toggle (`prefs.randomDaily`, persisted in `state.json`).
- **5 Panel Color Themes (`prefs.uiTheme`)**: Live light/dark-aware swatches for **Lilac**, **Sakura**, **Mint**, **Latte**, and **Obsidian**.
- **One-Click Skin Pack `.json` Import**: Added `+ Import .json` inside the Wardrobe modal backed by strict validation (`id`, `<= 3 MB`, `sit_idle` data URI) and atomic write (`tmp` + `rename`) in `main.mjs` (`importPack:`).
- **Companion Recap Poster (`♥ Lv.x → Recap`)**: Exports a `540×720` PNG poster summarizing total messages, completed tasks, focus minutes, treats fed, favorite outfit, latest coding hour, and achievements using the selected share-card border theme.
- **Typing Flow Combo Milestones**: Pure CSS one-shot floating `♪ Combo ×30 / ×80 / ×150!` feedback with zero per-frame JS overhead (auto-muted in Quiet / reduced-motion modes).
- **Gentle Late-Night Bedtime Hint (`00:30–04:00`)**: At most once per night (`bond.bedtimeHintDay`), skipped during Quiet mode or active generation.
- **Animated README Demo GIF & Showcase**: Added `docs/v1.10-demo.gif` (`162 KB`) and `docs/v1.10-showcase.png`.

## [1.9.0] - 2026-12-22

### Added
- **2 Complete New Hand-Drawn Outfits (`+50` frames → `175` total across `7` outfits)**:
  - **Starry Night Sailor JK (`jk`, `🏫`)**: Midnight-navy sailor uniform with pastel lilac/cream stripes, silver star collar embroidery, gradient ribbon bow, white knee-high socks, and espresso-brown buckled loafers.
  - **Starlight Strawberry Sweet Lolita (`lolita`, `🎀`)**: Cream puff-sleeve blouse under a lavender-pink & cream tiered bell JSK dress with lace headdress, star-pearl waist bow, frilly socks, and berry-rose Mary Jane shoes.
  - Both include all **25 poses** (with locked pink-left/gold-right heterochromia, viewer-right star hairpin, solid Antigravity candy in `nom`, and left-facing `toy_campfire`/`toy_kite`), chroma-keyed cleanly into lazy packs `sidecars/gemini-pet/packs/jk.json` (`446 KB`) and `lolita.json` (`467 KB`), plus custom bubble border accents and particle palettes.
- **Multi-Window Live State Sync**: `main.mjs` broadcasts validated `saveState:` updates to all other connected CDP sessions via `window.__geminiPetApplyState(...)`.
- **Custom Quota Warning Threshold (`Settings → Companion → Warn`)**: Full-width `15% / 20% / 30% / 40%` selector driving dynamic low/critical quota alerts.
- **Daily Morning Recap**: Displays yesterday's summary (`sent / done / focus / fed`) once on first open each day.
- **JK & Lolita Prompt Spec & Showcase**: Added `docs/SKIN_PROMPTS_JK_LOLITA.md` and refreshed `docs/v1.9-showcase.png`.

### Fixed
- **Instant Bubble Vertical Alignment on Tab Switch**: `setActiveTab()` now calls `positionBubble()` synchronously before `requestAnimationFrame(positionBubble)`, eliminating height-jump lag when switching between Quota, Daily, Bond, and Settings.
- **Stray CSS Brace Cleanup**: Removed an orphan `}` in `sidecars/gemini-pet/src/02_styles.js` (brace depth verified balanced at `0`).
- **Smoke Validator & Outfit Tooltips**: Expanded `scripts/check.mjs` to validate all `7 × 25 = 175` frames and 6 lazy packs, and synced `CUSTOM_PACK_META` hover titles on built-in outfit buttons.

## [1.8.0] - 2026-12-22

### Added
- **One-Click Full Backup / Restore (`Settings → Audio & Language → Backup`)**: Export/import a complete `gemini-pet-backup-YYYY-MM-DD.json` covering `prefs`, `lang`, `bond`, `memo`, `stats`, `qhist`, and `quotes`; restoring syncs both `localStorage` and durable disk `state.json` and refreshes all tabs live.
- **Focus Timer × Ambient Soundscape Fade**: Smoothly fades Web Audio ambience (`Rain` / `Hearth` / `Purr` / `Auto`) in over `1.1s` when Focus starts and gently fades out over `0.85s` when paused, completed, or stopped.
- **4 Share-Card Border Templates (`♥ Lv.x` tab)**: Switch between **Classic** (`白边`), **Stars** (`星空`), **Frost** (`冰晶`), and **Sakura** (`樱纸`) before exporting the `540×720` PNG card (`prefs.cardTheme`).
- **Rock-Paper-Scissors Mini-Game (`Right-click → Play → Rock-Paper-Scissors`)**: Instant 1-second rounds right inside the speech bubble (`✊ ✋ ✌`) with pose/line reactions, `+1` bond XP per win, and `+2` bonus sparkles at a 3-win streak.
- **Header Festival & Birthday Countdown Pill (`#gp-cd-head`)**: Displays the nearest upcoming festival or birthday right beside the `Gemini-chan` title across all 4 tabs (hover tooltip reveals the next 3 countdowns).
- **Persistent Weather Cache (`30 min` TTL)**: Added `'weather'` to durable `state.json` so restarts immediately display cached weather on frame 0 without waiting for the network.
- **One-Command Smoke Validator (`scripts/check.mjs`)**: Automatically validates modular `src/` layout, build success, JS syntax, `plugin.json` manifest, all `5 × 25 = 125` WebP frames, lazy packs, `PET_HASH` regex extraction, and all 8 durable state keys.

### Changed
- **Modular Source Architecture (`sidecars/gemini-pet/src/`)**: Losslessly split the 8,568-line `pet_ui.template.js` into 6 ordered modules (`01_bootstrap_i18n.js` .. `06_loop_events.js`) concatenated by `scripts/build_pet_ui.mjs` (verified byte-for-byte identical SHA-256 hash prior to subsequent features).
- **Zero-Scroll 2-Column Settings Grid**: Packed short `Off/On` toggles into compact `.gp-set-grid` pairs and tightened EN `Persona` pills so **both ZH and EN** fit completely with zero scroll (`434px === 434px`) and zero horizontal overflow.
- **Footer Live Weather Pill**: Relocated `#gp-weather-pill` right beside `Just now` / `刚刚更新` in the panel footer (visible on all 4 tabs) and widened the city input in Settings (`56px → 78px`).

### Performance
- **Idle `rAF` Hot-Path Throttling**: Cached `detectDarkMode()` (`500ms`), `findComposer()` DOM node + rect (`120ms` idle; live during drag/walk/game/bubble), and `hasBlockingModal()` (`250ms`), eliminating per-frame `60fps` full-page style/DOM probes.

## [1.7.1] - 2026-12-22

### Fixed
- **Durable Disk Persistence Across Restarts (`state.json`)**: Antigravity assigns a new random `http://127.0.0.1:<port>` origin on every restart, which previously wiped browser `localStorage` and reset all settings back to defaults.
  - `sidecars/gemini-pet/main.mjs` now persists all 7 durable stores (`prefs`, `lang`, `bond`, `memo`, `stats`, `qhist`, `quotes`) atomically (`tmp` + `rename`, `120ms` debounce, `512 KB` cap, `exit` flush) to `~/.gemini/antigravity/sidecar_data/gemini-pet/gemini-pet/data/state.json`.
  - Injects `window.__geminiPetSavedState` **before** evaluating `pet_ui.js` so saved language, season, outfit, weather city, campfire position, bond level, memos, and stats hydrate on frame 0 with zero flash of defaults.
  - `pet_ui.template.js` auto-migrates any existing `localStorage` data on first boot if `state.json` is empty and flushes pending writes on `beforeunload` and cleanup.

## [1.7.0] - 2026-12-21

### Added
- **One-Click Mini Pill Mode (`◱` / Right-Click `Mini mode`)**: Folds Gemini-chan, seasonal floor, and props into a sleek translucent corner badge (`[avatar] Lv.x · 9%`) at the top-right of the composer; click anytime to smoothly expand back (`prefs.miniMode`).
- **Toy × Prop Interaction Easter Eggs**: Drag the left interactive prop close to the right seasonal prop (`<96px`, `16s` cooldown, `+1` bond XP):
  - **Winter**: Campfire near Snowman → snowman trembles/melts with steam (`gp-prop-melt`) and **`“Whoa! Not too close—I’m melting! 💦”`**
  - **Spring**: Kite near Sakura Lantern → lantern sways & bursts pink sakura petals
  - **Summer**: Pinwheel near Firefly Jar → bursts mint-gold fireflies across the composer
  - **Autumn**: Leaf pile near Tea Cup → warm steam & swirling maple leaves
- **Optional Composer Spark Trail (`Settings → Appearance → Spark trail`, default `Off`)**: Delicate seasonal trail particles while hovering across the composer (`<=14` cap, `65ms` throttle) plus a 6-spark burst across the top edge when sending a message.

### Fixed
- **Backwards Campfire / Kite Pose on All Auto-Triggers**: Enforced `state.pct >= state.toyPct - 0.01` across all entry points (click, idle proximity roll, and shiver exit) so left-facing `toy_campfire` / `toy_kite` frames never play with the prop behind Gemini-chan's back (gracefully falls back to cozy `sit_happy` without mirroring heterochromia eyes).
- **Soft Feathered Dawn / Dusk Sky Glow**: Replaced the flat hard-edged pink oval/circle dusk sun with smooth `<radialGradient>` halos (`#gp-sky-halo` / `#gp-sky-sun`) nudged `10px` higher (`rect.top - 78`).
- **Snug Low-Quota Badge Anchor**: Tucked `#gemini-pet-badge` further inward (`right: 16px; top: 8px`) right beside Gemini-chan's ear/hairpin.

## [1.6.0] - 2026-12-21

### Added
- **125 Total Hand-Drawn Frames (5 Outfits × 25 Actions)**: Added 20 cohesive, uniform-height interactive prop frames across all 5 outfits (`default`, `santa`, `cny`, `moon`, `witch`), sliced cleanly into `assets/sprites.json`, `assets/frames/`, and lazy-loaded `sidecars/gemini-pet/packs/*.json` (`25` frames each, zero fallback, heterochromia & hairpin orientation preserved):
  - `toy_campfire` (warming hands with soft firelight blush)
  - `toy_kite` (looking up happily holding a kite string)
  - `toy_pinwheel` (blowing a pastel 4-blade pinwheel)
  - `toy_leafpile` (joyfully tossing maple & ginkgo leaves)
- **Draggable Hand-Drawn Interactive Seasonal Props (`#gemini-pet-toy`)**: Polished storybook-style SVGs with warm brown-purple outlines, layered gradients, and micro-animations (Winter crackling campfire with feathered snow melt & warm breathing glow, Spring pastel kite tethered to a wooden peg & sakura, Summer 3D folded origami pinwheel with clovers, Autumn fluffy layered maple/ginkgo leaf pile & mini acorn). Drag horizontally along the composer rim (persisted in `prefs.toyPct`); short-click or right-click **`Play with prop`** walks Gemini-chan beside the prop and plays the matching custom frame + particle burst (+1 XP, 15s cooldown).
- **Proximity Auto-Interactions & Campfire Warmth**: Sitting near the winter campfire automatically suppresses `shiver`, switches out of shivering, and periodically triggers `toy_campfire` hand-warming (`44%` idle roll) with rising sparks; nearby `spring`/`summer`/`autumn` props also trigger occasional idle interactions (honoring Quiet mode, Still style, and `prefers-reduced-motion`).
- **Personas & Custom `quotes.json` Import/Export**: 4 built-in personalities (`Default` / `Tsun` / `Sweet` / `Snarky`) plus local JSON `Import` / `Export` (`localStorage['__gemini_pet_quotes_v1']`).
- **Zero-Asset Web Audio Ambience**: Local synthesized ambient soundscapes (`Off` / `Auto` / `Rain` / `Hearth` / `Purr`) with automatic Quiet-mode muting.
- **Time-of-Day Sky Vignette (`#gemini-pet-sky`)**: Subtle dawn sun arc, day drifting cloud, dusk rose glow, and night crescent moon + twinkling stars (with occasional shooting star on clear nights).
- **Gentle Care Reminder (`Off / 45m / 60m`)**: Independent hydration / 20s eye-rest reminder bubble with a clickable **`Done!`** / **`喝了！`** pill awarding `+1` bond XP.
- **Inline Release Notes Preview**: `main.mjs` parses the top 3 highlights from GitHub Releases `body`, and Settings displays a collapsible **`▸ Notes`** panel inside the update banner.

### Fixed
- **Facing-Aware Toy Seating & Badge Anchor**: Placed Gemini-chan snugly on the right side of the winter campfire (`52px`) and spring kite so her left-facing hands actually warm by the fire, and tucked `#gemini-pet-badge` closer (`right: 12px; top: 4px`) beside her ear/hairpin instead of floating away over the prop.
- **Care Timer & Campfire Warmth Clock Bug**: Switched `state.careNextAt` and `state.toyWarmUntil` from `performance.now()` to `Date.now()` to match `tick()`.
- **Strict Composer Hitbox Clearance**: Positioned `#gemini-pet-toy` so all 4 seasonal click hitboxes stay cleanly above the editor text (`overlapsEditor: false`, `clippedLeft: false`, `dupIds: []`).
- **Cleanup Hygiene**: Fixed duplicate/stale `cityInputEl` & `bdayInputEl` listener removals and cleanly unmounted all new toy/audio/setting handlers inside `window.__geminiPetCleanup()`.

## [1.5.0] - 2026-12-21

### Added
- **Polaroid Share Card Export (`📷 Card` / `📷 晒图`)**: Pure Canvas 2D export (`540×720` PNG) inside the **Bond** tab featuring your current outfit sprite, `Lv.x`, companion days, streak, badge count, today's recap, and daily fortune.
- **Optional Live Weather Integration (`open-meteo`, default `Off`)**: Free, no-API-key weather lookup in **Settings → Appearance** with city input, bilingual WMO condition labels (e.g. `☀ 晴 15°` / `🌧 Rain 12°` / `❄ Snow -1°` with full tooltip), instant loading (`…`) and error (`未找到` / `离线`) pills, **Enter-to-query** (auto-enables toggle), **Chinese city name support** (`language=zh` + `市/省/区/县` suffix fallback), rain streaks/ripples, clear sparkles, cloudy motes, and automatic winter snow when `Season = Auto`.
- **Typing Flow Note Rhythm**: Sustained typing (`>=12` composer inputs in `10s`) emits floating colorful `♪`/`♫` musical notes above Gemini-chan.
- **Draggable Bouncing Purple Yarn Ball**: Launched from the right-click **Play** menu (`Toss yarn ball` / `丢毛线球`); features 2D gravity, wall/floor bounce damping, mouse throw velocity, pet auto-kick interaction, 45s TTL, and `Esc` cleanup.
- **Subtle Cursor Lean / Gaze**: Gentle `±4.2°` lean toward the mouse cursor within `340px` during normal seated idle (honoring `prefers-reduced-motion`).
- **Meeting / Demo Quiet Mode**: Toggle in both the right-click **Quick** menu and **Settings → Companion**; silences chimes, SFX, non-critical toasts, idle random actions, and wandering.
- **Independent Behavior Style (`Lively` / `Still`)**: Toggle in **Settings → Appearance** to keep Gemini-chan serene and seated with micro-blinks only.

### Fixed
- **Sidecar `PET_HASH` Sync**: `main.mjs` now extracts the embedded `PET_HASH` from `pet_ui.js` instead of re-hashing the outer file string, preventing redundant 703 KB script pushes every 3 seconds.
- **Weather HTTP Diagnostics & Cache Polish**: Increased Open-Meteo timeout to `8000ms`, logged HTTP/network errors clearly in `sidecar.log`, pushed cached `lastWeatherInfo` inside `ensureInjected()`, and allowed `window.__geminiPetSetWeather(null)` to clear cleanly.
- **Zero-Scroll Settings Fit & Light/Dark Polish**: Tuned `.gp-settings-panel` (`max-height: 528px`) and group padding so all new rows fit cleanly without scrolling (`507 === 507`), tightened the city input (`56px`) with `white-space: nowrap` on the weather pill, boosted light-theme rain streak visibility, and widened the Bond header `📷 Card` gap.

## [1.4.0] - 2026-12-21

### Added
- **4-Tab Panel (`✦ Quota` | `📝 Daily` | `♥ Lv.x` | `⚙ Set`)**: Moved daily charts and memos onto a dedicated **Daily** tab so the **Quota** tab stays ultra-minimal and instant to scan.
- **7-Day Quota Burn Chart & Reset Bell**: Aggregates daily quota consumption locally into a 7-bar chart on the **Daily** tab; adds a one-shot **`🔔 Remind on reset`** bell on quota cards below `85%` (chimes & notifies when back to `>=95%`).
- **Today's Recap (4-Cell Daily Stats)**: Tracks daily `Sent`, `Done`, `Focus` minutes, and `Fed` counts on the **Daily** tab (`localStorage['__gemini_pet_stats_v1']`).
- **Quick Memo (Max 3 Notes)**: Compact persistent checklist on the **Daily** tab; checking off a note triggers a happy bounce, sparkles, and `+2` bond XP.
- **Collapsible Quota Pools**: Click any pool card header to collapse/expand (`prefs.collapsedPools`), displaying a sleek single-line summary (e.g. `● Claude / GPT ▸ 100% / 7%`).
- **15-Second "Catch Stars" Mini-Game**: Launched from the right-click **Play** menu; 10 golden stars fall across the composer as mouse movement steers Gemini-chan to catch them (tracks high score, awards bond XP, press `Esc` to exit).
- **Festival-Specific Particles & Outfit Accent Tints**: Outfit-matched sparkle bursts (`santa` snow/bells, `cny` lanterns/ingots, `moon` moons/osmanthus, `witch` bats/pumpkins) plus subtle panel accent borders.
- **Anniversary & Birthday Celebrations**: Optional `MM-DD` Birthday input (with inline validation) plus automatic once-per-day wishes on `7 / 30 / 100 / 365`-day milestones and major festivals.
- **Custom External Skin Packs (`docs/CUSTOM_SKIN_PACKS.md`)**: `main.mjs` dynamically scans `sidecars/gemini-pet/packs/*.json` on startup, normalizes unprefixed frame keys, supports optional `name`/`nameZh`/`icon`/`autoDates` metadata, and persists custom outfit IDs across restarts.
- **First-Run 3-Step Tour & Replay**: Gentle skippable speech-bubble onboarding for new users, replayable anytime via the **Guide** link in Settings.
- **Silent GitHub Update Check**: Opt-out toggle (`Updates`) checking Releases once every 24h; displays only a tiny dot on the **Settings** tab and a link banner inside when a newer version is published.
- **Model-Switch Ambient Color Temperature**: Softly shifts composer & panel border glow between starlight lilac (`gemini`) and crisp azure (`3p` Claude/GPT).
- **6-Panel Showcase Image**: Added `docs/v1.4-showcase.png` illustrating Light 4-tab views, Dark Mode, and the grouped right-click menu.

### Fixed
- **Dark-Mode Contrast Audit**: Fixed host stylesheet overrides so `#gemini-pet-bubble` background, active tab pills, footer buttons, and segmented active toggles remain crisp and high-contrast in dark mode, matching `.gp-open` specificity cleanly.
- **Input Field Contrast & Validation**: Enforced crisp pure-white (light) / deep-indigo (dark) backgrounds on Quick Memo and Birthday inputs, plus subtle coral error borders for invalid `MM-DD` entries.

## [1.3.0] - 2026-12-21

### Added
- **Model-Switch Reactions & Active Pool Highlight**: Reads `[data-testid="model-selector-trigger"]` directly from the composer toolbar; highlights the active quota pool card (`ACTIVE` / `当前` pill + subtle glow border) and reacts when switching between **Gemini** (happy bounce) and **Claude / GPT** (cheeky peek + playful speech line).
- **Quota Trend Sparklines & Burn-Rate ETA**: Persists rolling snapshots per model pool (`localStorage['__gemini_pet_qhist_v1']`, up to 120 points / 7 days, using real `remainingPct` values), rendering lightweight inline SVG sparklines and dynamic status/ETA (`Tracking trend…` / `Steady` / `~Xh Xm left`, warning coral if projected to deplete before reset).
- **Visual Focus Timer (`Off / 25m / 45m / 60m`)**: Slim live focus bar inside the panel with progress fill, `MM:SS` countdown, `Pause/Start`, `Reset`, and one-click `×` Off; reduces random wandering while actively focusing and triggers `stretch` + speech bubble + chime when complete.
- **Finer Chat State Awareness**: Distinguishes manual cancellation (Stop button / `Ctrl+D`) from normal completion (`sit_pout` + reassuring line instead of completion chime), adds `All done! ✦` for tasks `>=25s`, and performs debounced visible error detection (`28s` cooldown) with comforting feedback.

### Changed
- **3-Tab Panel Redesign (`✦ Quota` | `♥ Lv.x` | `⚙ Settings`)**: Replaced the stacked expanding drawers with a compact segmented tab switcher so the bubble stays comfortably sized (`410–517px`) without pushing cards off-screen; moved `↻ Refresh` to the top-right header alongside `×` Close, widened footer action buttons (`Feed` / Season / Roam-Pin), and removed duplicate timer chips.
- **Grouped Settings Cards (Zero-Scroll Fit)**: Organized Settings into **Appearance**, **Companion**, and **Audio & Language** cards with full single-screen visibility (`387px`), plus unified borders and `✓` checkmarks on earned achievements inside the Bond hero layout.
- **Standard Grouped Right-Click Menu**: Upgraded to a clean `icon | label | status pill / shortcut` desktop layout grouped into **Play** (Feed Antigravity, Toss golden star, Daily fortune), **Quick** (Motion toggle, Focus timer, Season, Outfit, Next pose), and **Controls** (Settings, Hide 1h `Alt+Shift+P`).
- Fixed CSS specificity for the active tab pill so host `[role="tab"]` rules never wash out its white active background.

## [1.2.0] - 2026-12-21

### Added
- **5 Complete Hand-Drawn Festival Outfit Packs (105 Frames Total)**: Every outfit now ships with a full cohesive 21-frame animation set (`260×224`, uniform head scale, dainty outfit-matched shoes, zero fallback to default clothes):
  - `default` (classic purple star-mage outfit — embedded for instant boot)
  - `santa` (red velvet gold-bell mini boots, holly accent)
  - `cny` (crimson silk Mary-Jane flats, lantern hair clips, gold ingot)
  - `moon` (moon-white hanfu, lavender ribbon flats, crescent hair ornament)
  - `witch` (violet crescent-buckle Mary-Janes, striped socks, witch hat, glowing pumpkin)
  - Auto-calendar outfit detection (`santa` Dec 18–27, `cny` Jan 20–Feb 20, `moon` Sep 10–Oct 5, `witch` Oct 25–Nov 1) plus manual selection inside Settings and the right-click menu.
- **2-Frame Typing & 2-Frame Send Animations**: Dedicated `typing_1`/`typing_2` loop (listening to `input`, `beforeinput`, `compositionupdate` for Chinese IME, and printable `keydown` in the composer) and `send_1` wind-up → `send_2` toss with a flying paper plane (`✈`) and sparkle burst.
- **Per-Outfit Lazy Loading (`sidecars/gemini-pet/packs/*.json`)**: `build_pet_ui.mjs` now splits non-default outfit packs into external JSON files streamed on demand via CDP `__geminiPetBridge` (`loadPack:<outfit>`), cutting initial `pet_ui.js` from ~1.26 MB (54 frames) down to **~619 KB** even with **105 frames**.
- **Unified Cute Speech Bubble**: Replaced the plain toast pill with a translucent comic speech bubble featuring a dynamic pointer tail aligned to Gemini-chan's head. All spoken lines, alerts, interactions, and **Daily Fortune** cards share this unified bubble (click to dismiss).
- **Assistant & Companion Features**:
  - Live quota alerts (`<20%`, `<10%`, reset to full), optional long-task completion chime (`>=15s`), Pomodoro break/hydration timer (`Off / 45m / 60m`), late-night care line (`>=23:30`), and 1-hour Focus Hide (`Alt+Shift+P` + corner recall pill).
  - Clickable seasonal props (Winter snowman, Spring sakura lantern, Summer firefly jar, Autumn steaming tea cup).
  - **Antigravity icon treat feeding** (`Feed Antigravity`) & **Golden Star chase** (`Toss golden star`) with inline vector artwork matching the official Antigravity logo gradient.
  - **Headpat combo & tsundere dodge** (3–5 rapid pats trigger heart rain & bonus XP; ≥6 triggers a shy hop-aside line).
  - **Bond Level & Achievements drawer** (`♥ Lv.x · Dx` chip): XP bar, daily login streak, **Lv.3 Rainbow Trail**, **Lv.5 Secret Lines**, 8 trackable achievements, and **Daily Fortune** (seeded by local date, +5 XP on first daily draw).
  - **Seasonal footprints & Time-of-Day ambient glow**: Fading footprints while walking (crisp icy-blue snow impressions in winter) and subtle `dawn` / `dusk` / `night` lighting tint.
  - **Idle Auto-Sleep & Wake-Up Stretch**: Sleeps after 5 minutes of real inactivity and wakes up with a stretch pose and greeting on return input.
  - **Right-click quick menu**: Feed Antigravity, Toss golden star, Daily fortune, Preview pose, Break timer, Cycle season, Cycle outfit, Settings, Hide 1 hour.
- **Personalization Settings (`⚙`)**:
  - **Size** (`S 85% / M 100% / L 118%`), **Idle Dim** (soft 62% opacity when untouched, restores to 100% on hover/typing), **Mini SFX** (optional synthesized Web Audio micro-tones, off by default), **Quota Aura** (`<15%` coral glow), and a compact **shortcut/gesture cheat-sheet** footer.

### Changed
- Removed the previous SVG overlay hat and floating `Lv.5` crown pseudo-element in favor of full hand-drawn GPT outfit packs and clean speech lines.
- Refined `isTargetInComposer` with a `Node` guard to prevent exceptions on `window`-dispatched events.
- Updated `scripts/package-release.ps1` to bundle `sidecars/gemini-pet/packs/`.
- Updated `requestBridge()` so lazy pack loads never trigger the quota refresh spinner.

## [1.1.0] - 2026-12-21

### Added
- **17 Unified GPT-Style Chibi Frames**: Expanded from 8 to 17 frames (`256×224`, `321 KB` base64 WebP) with head-size normalization anchored to `sit_idle`, adding 9 cohesive frames:
  - `dangle` (scruff-lifted kitten with folded airplane ears and drooping star tail)
  - `fall` (dedicated mid-air falling frame with hair, skirt, and tail swept upward and `> <` expression)
  - `dizzy` (softly bonked seated head-rub pose with teary heterochromia eyes and floating stars)
  - `nom` (clean `ω` chomp holding the official Google Antigravity icon gradient)
  - `think`, `stretch`, `peek`, `shiver`, `pat`
- **Live Composer & Interaction Triggers**:
  - `think` reacts to typing inside `#antigravity.agentSidePanelInputBox` and active AI streaming (detecting `.agy-stop-button` / `Cancel (Ctrl+D)`), celebrating with `happy` on completion.
  - `nom` triggers when sending a message (Enter or Send button) and occasionally while idle.
  - `pat` triggers when gently stroking across her head (horizontal hover reversals) with floating `♥` particles.
  - `stretch` plays smoothly when waking up from `sleep`; `peek` rests chin and paws flush on the composer top border; `shiver` hugs her tail during Winter with subtle cold puffs.
- **English-Default Bilingual i18n (`EN | 中文`)**: Added a Settings (`⚙`) drawer inside the quota bubble to toggle languages live and persist via `localStorage['gemini-pet:lang']` (included from `9cd3cd2`).

### Changed
- **3-Stage Pickup & Drop Physics**: Replaced the bottom-pivot stretch drag with a head/collar pivot (`center 14%`), removed vertical face distortion (`scale` capped at `1.00–1.03`), softened cartoon gravity (`1580 → 820`) with damping and star trails, lowered the `dizzy` drop threshold (`110px → 65px`), and slowed the landing squash to `0.68s`.
- **Longer, Cozier Animation Durations**: Increased display time (~1.6–2×) across `nom`, `pat`, `stretch`, `peek`, `shiver`, `dizzy`, `wink`, `wave`, `happy`, and typing `think`.
- **Character Scale & Chroma Safety**: Increased `PET_H` (`92 → 108`) to keep seated frames crisp and balanced alongside taller standing/dangling frames; tuned `slice_sprites.py` interior chroma threshold (`green_dom > 135`) so the official Antigravity logo's soft green gradient remains 100% solid.

## [1.0.0] - 2026-12-19

### Added
- **8-Frame Gemini-chan Chibi Sprites**: Face-centered, head-scale normalized WebP sprites (`sit_idle`, `sit_blink`, `sit_happy`, `sit_sleep`, `walk_right`, `walk_left`, `sit_pout`, `wave`) inspired by ZipZipPipe's Gemini-chan design, preserving canonical heterochromia eyes and hairpin orientation when walking both left and right.
- **Sitting-First State Machine & Pickup Physics**:
  - Defaults to sitting along the right rim of `#antigravity.agentSidePanelInputBox` with feet naturally dangling over the top border.
  - Smoothly rises onto the seasonal ground when waving or wandering; falls asleep hugging her tail after 35s idle; shows airplane-ear `sit_pout` when quota drops below 20%.
  - Free-drag pickup with velocity-driven pendulum sway, gravity fall acceleration, squash-and-stretch bouncy landing, and seasonal landing puffs.
- **Live Quota Speech Bubble**:
  - Official Antigravity plugin sidecar using host-injected `ANTIGRAVITY_LS_ADDRESS` & `ANTIGRAVITY_CSRF_TOKEN` (loopback-only) to query `RetrieveUserQuotaSummary` (with `GetUserStatus` fallback).
  - Displays live **5-hour** and **weekly** remaining quota percentages, progress bars, reset countdowns, plan badge, and dynamic character quotes for Gemini & third-party model pools.
  - Instant manual refresh via CDP `Runtime.addBinding('__geminiPetBridge')`.
- **Four-Season Composer Themes**:
  - Auto-detected by local month (with 1-click cycling: `自动 / 春 / 夏 / 秋 / 冬 / 关`).
  - **Winter**: Multi-layer 3D snow blanket, purple-scarf mini snowman, frosted corner filigree, top-rim mini icicles, `:focus-within` icy crystal halo, and translucent snowflakes drifting inside the input box and melting smoothly.
  - **Spring / Summer / Autumn**: Notched sakura blossoms & tapered grass, mint meadow with clovers/daisies/fireflies, sculpted maple & ginkgo leaves with warm amber glow.
  - Light and dark theme adaptive; 100% clean restoration when set to `off` or uninstalled.
