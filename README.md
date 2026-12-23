English | [简体中文](README.zh-CN.md)

# Gemini-chan Pet (`gemini-pet`)

A **chibi Gemini-chan (哈基米猫娘)** desktop pet plugin perched at the top-right of the Google Antigravity composer. Ships with **175 hand-drawn frames across 7 complete outfits (lazy-loaded)** — including **Starry Night Sailor JK** and **Starlight Sweet Lolita** — draggable storybook-style **interactive seasonal props** (campfire, kite, pinwheel, leaf pile), live **5-hour** and **weekly** quota tracking, optional live **weather**, **Web Audio ambience**, personas & `quotes.json`, share card export, gentle care reminders, and **spring / summer / autumn / winter** composer themes.

![Animated JK, Lolita & Seasonal Props Demo](docs/v1.10-demo.gif)

![v1.10.0 Showcase: Nested Settings Hub, Wardrobe & Linear SVG Menu](docs/v1.10-showcase.png)

## Features

### 1. 175-Frame Chibi Pet Across 7 Full Outfits (Lazy-Loaded)

- Every outfit includes **25 cohesive, head-scale normalized WebP frames** (`260×224`, zero fallback, dainty outfit-matched shoes, and preserved heterochromia eyes & star hairpin orientation):
  - **Default** (classic star-mage purple outfit — embedded for instant boot)
  - **Santa** (`🎄` Dec 18–27 auto) · **Chinese New Year** (`🏮` Jan 20–Feb 20 auto) · **Mid-Autumn** (`🌕` Sep 10–Oct 5 auto) · **Halloween Witch** (`🎃` Oct 25–Nov 1 auto)
  - **Starry Night Sailor JK** (`🏫`) · **Starlight Strawberry Sweet Lolita** (`🎀`)
  - Non-default outfits are split into `sidecars/gemini-pet/packs/*.json` (6 lazy packs) and streamed on demand via CDP `__geminiPetBridge`.
- **25 full actions per outfit**: `sit_idle`, `sit_blink`, `sit_happy`, `sit_sleep`, `walk_right`, `walk_left`, `sit_pout`, `wave`, `think`, `stretch`, `peek`, `shiver`, `pat`, `nom` (holding the Antigravity icon), `dangle`, `fall`, `dizzy`, `typing_1` / `typing_2` (Chinese IME & rich-text aware), `send_1` / `send_2` (flying paper plane `✈`), plus **4 seasonal prop interactions**: `toy_campfire`, `toy_kite`, `toy_pinwheel`, and `toy_leafpile`.
- **3-stage pickup & drop physics**: Head/collar pivot drag with pendulum sway and zero face stretch, gentle gravity fall with star trails, and 3-tier bounce/dizzy landing scaled to drop height.

### 2. 4-Tab Panel: Minimal Quota, Daily Workbench & Focus Timer

- **Top-level 4-tab switcher (`✦ Quota` | `📝 Daily` | `♥ Lv.x` | `⚙ Set`)**: Keeps **Quota** ultra-clean while giving charts and memos their own calm **Daily** space. `↻ Refresh` sits in the header next to `× Close`, and footer buttons (`Feed` / Season / Roam-Pin) stay wide and accessible.
- **Live 5-Hour & Weekly Quota + Collapsible Pools**: Reads host-injected loopback `ANTIGRAVITY_LS_ADDRESS` and `ANTIGRAVITY_CSRF_TOKEN` (`RetrieveUserQuotaSummary`, falling back to `GetUserStatus`) — no extra listening port. Click any pool card header to collapse inactive pools into a single-line summary (`● Claude / GPT ▸ 100% / 7%`), and arm the **`🔔 Remind on reset`** bell when `<85%`.
- **Daily Tab (`📝 Daily`)**: Houses the **7-Day Quota Burn Bar Chart**, **Today's Recap** (`Sent / Done / Focus / Fed`), and **Quick Memo** (up to 3 persistent notes — checking one off celebrates and awards `+2` bond XP).
- **Model-Switch Highlight, Color Tint & Reactions**: Detects `[data-testid="model-selector-trigger"]`, highlights the active pool card, subtly shifts ambient frame/panel tint (lilac for Gemini, azure for Claude/GPT), and reacts playfully when switching models.
- **Trend Sparklines, Burn-Rate ETA & Visual Focus Timer (`Off / 25m / 45m / 60m`)**: Live SVG sparklines, ETA warnings, slim countdown bar with Pause/Reset/Off, and calm focus pacing.
- **Finer Chat State Awareness**: Distinguishes manual Stop / `Ctrl+D` cancel from completion, celebrates long tasks (`>=15s` chime, `>=25s` line), and responds softly to visible error prompts (`28s` cooldown).

### 3. Companion Polish, Mini-Game & Custom Skin Packs

- **Bond Tab (`♥ Lv.x`)**: Hero progress card (companion days, daily streak, XP bar), **Lv.3 Rainbow Trail**, **Lv.5 Secret Lines**, 8 achievements with `✓` badges, and **Daily Fortune** (shown inside her unified speech bubble with a dynamic pointer tail).
- **Draggable Interactive Seasonal Props & Easter Eggs**: Hand-drawn SVG **Winter campfire**, **Spring pastel kite**, **Summer 3D origami pinwheel**, and **Autumn maple/ginkgo leaf pile**. Drag horizontally along the composer rim (`prefs.toyPct`), watch Gemini-chan passively warm her hands when seated on the right of the fire (auto-suppressing `shiver`), and drag the prop close to the right-hand snowman/lantern/jar/tea cup for hidden **Toy × Prop easter eggs** (+1 XP)!
- **Mini Pill Mode (`◱`) & Optional Spark Trail**: Collapse into a sleek corner badge (`[avatar] Lv.x · xx%`) from the header or right-click menu; enable **`Spark trail`** in Settings (default `Off`) for subtle seasonal hover & send sparkles.
- **Personas, `quotes.json`, Web Audio Ambience & Sky Vignette**: 4 built-in personas (`Default / Tsun / Sweet / Snarky`) with JSON import/export, zero-asset ambient sounds (`Off / Auto / Rain / Hearth / Purr`), time-of-day sky corner vignette (with shooting stars on clear nights), independent **Care reminder** (`Off / 45m / 60m` with clickable `Done!`), and inline **`▸ Notes`** release highlights.
- **Interactive Treats, Toys & 15s Mini-Game**: Feed **Antigravity icon candy**, toss a **golden star** to chase or a **draggable bouncing purple yarn ball** (`Esc` to clear), play **Catch stars (15s)** from the right-click menu, click seasonal props, enjoy **headpat combos** (6+ = shy dodge!), **typing flow notes** (`♪`/`♫`), subtle **cursor lean**, and outfit-matched particles & birthday/anniversary wishes.
- **Polaroid Share Card (`📷 Card`)**: Export a `540×720` PNG snapshot of your current outfit, Bond level, streak, achievements, today's recap, and daily fortune right from the **Bond** tab.
- **Footer Weather Pill & Header Countdown**: Live weather (`☀ Clear 15°` / `⛅ Cloudy 14°`) sits right next to `Just now` across all 4 tabs (cached `30 min` in `state.json`), and the nearest festival/birthday countdown (`🎄 Christmas in 3d`) sits right beside the panel title (hover for next 3).
- **Backup/Restore, 4 Share-Card Themes & RPS Mini-Game**: One-click JSON backup/restore in Settings, 4 export themes (`Classic / Stars / Frost / Sakura`), instant **`✊ ✋ ✌`** Rock-Paper-Scissors right inside the speech bubble, and smooth **Focus × Ambience** fade-in/out.
- **Visual Wardrobe, 5 Color Themes & One-Click `.json` Skin Import**: Open the compact **Wardrobe** thumbnail grid (`Appearance → Wardrobe` or right-click `Look & Scene → Open Wardrobe`), toggle **`Daily random`**, switch between **Lilac / Sakura / Mint / Latte / Obsidian** panel themes (light & dark), or import custom `.json` packs without touching plugin folders.
- **Companion Recap Poster (`📊 Recap`) & Typing/Bedtime Polish**: Export a `540×720` lifetime stats poster (messages, tasks, focus min, favorite outfit, latest coding hour, achievements) from the **Bond** tab; enjoy pure CSS typing combo milestones (`×30/×80/×150`) and a once-per-night bedtime reminder (`00:30–04:00`, Quiet-mode aware).
- **Emoji-Free Multi-Level Settings Hub & Nested Context Menu**: Redesigned Settings into a calm `272px` drill-down Hub (`Appearance / Companion / Focus & Alerts / Audio / System & Data`) with `‹ Back` subpages, live value summaries, uniform `14px` monochrome linear SVG icons, and edge-aware nested right-click submenus (`Play ›`, `Quick Controls ›`, `Look & Scene ›`).
- **Custom Skin Packs**: Dynamically scans `sidecars/gemini-pet/packs/*.json` with optional `name`/`nameZh`/`icon`/`autoDates`. See [Custom Skin Packs Guide](docs/CUSTOM_SKIN_PACKS.md).
- **Atmosphere & Idle Care**: Seasonal walking **footprints**, subtle `dawn`/`dusk`/`night` glow, and 5-minute idle auto-sleep with stretch wake-up greeting.

### 4. Grouped Settings, Light/Dark Polish & Bilingual UI (`EN | 中文`)

- Defaults to **English**; switch live between **EN** and **中文** inside **Settings** (`localStorage['gemini-pet:lang']`).
- Zero-scroll grouped cards: **Appearance** (Season, Outfit, Size `S/M/L`, Idle Dim, Style `Lively/Still`, Weather), **Companion** (Focus `Off/25m/45m/60m`, Alerts, Quota Aura, Birthday `MM-DD`, Quiet mode), and **Audio & Language** (Language, Chime, Mini SFX, Silent GitHub Update Check), plus a skippable **Guide** replay link.

![Autumn leaves theme preview](docs/autumn-leaves.png)

## Interactions

| Action | Effect |
| :--- | :--- |
| **Click** | Open/close the quota bubble with happy star bounce |
| **Right-click** | Open grouped quick menu (Play: Feed / Toss star / Daily fortune · Quick: Motion / Focus timer / Season / Outfit / Next pose · Settings / Hide 1h) |
| **Stroke head** | Trigger `pat` animation, floating hearts, and combo bonuses |
| **Hold & drag** | Pick up (`dangle` pendulum sway); release to fall & bounce back onto the rim |
| **Double-click** | Toggle `Roaming` / `Pinned` |
| **`Alt+Shift+P`** | Focus Hide / Recall Gemini-chan |
| **`Esc` / click outside** | Close bubble or menu |

## Install & Usage

### Requirements

- Node.js >= 20 (sidecar runtime)
- Antigravity with local CDP debugging port enabled (`%APPDATA%\Antigravity\DevToolsActivePort`)

### Option 1: Download Release Archive

1. Download `gemini-pet-1.10.1.zip` from [Releases](https://github.com/richuff/gemini-pet/releases).
2. Extract it into your plugins directory (Windows: `%USERPROFILE%\.gemini\config\plugins\gemini-pet`; macOS/Linux: `~/.gemini/config/plugins/gemini-pet`).
3. Enable the plugin:
   ```bash
   agy plugin enable gemini-pet
   ```

### Option 2: Build from Source

```powershell
# 1. Build pet_ui.js (default 21 frames inline) + sidecars/gemini-pet/packs/*.json (lazy outfits)
node scripts/build_pet_ui.mjs

# 2. Validate & package release archive
agy plugin validate .
powershell -ExecutionPolicy Bypass -File scripts/package-release.ps1
```

## Project Layout

```text
gemini-pet/
├── plugin.json                        # Antigravity plugin manifest (v1.10.1)
├── assets/
│   ├── logo.png                       # Plugin icon
│   ├── sprites.json                   # Full 175-frame WebP atlas
│   ├── frames/                        # Individual transparent PNG frames
│   └── sheets/                        # Source green-screen sheets (incl. fest/ & skins/)
├── scripts/
│   ├── slice_sprites.py               # Chroma keying, alignment & head normalization
│   ├── build_pet_ui.mjs               # Concatenates src/*.js, splits lazy packs & hashes pet_ui.js
│   ├── check.mjs                      # One-command smoke validator (175 frames, 6 packs, state keys)
│   └── package-release.ps1            # Validates & builds release ZIP (incl. packs/)
└── sidecars/gemini-pet/
    ├── sidecar.json                   # Sidecar launch config
    ├── main.mjs                       # ConnectRPC quota fetch, state.json store & multi-window sync
    ├── src/                           # 6 ordered UI/runtime modules (01..06_*.js)
    │   ├── 01_bootstrap_i18n.js       # Constants, EN/ZH strings, prefs & disk bridge
    │   ├── 02_styles.js               # All Light/Dark theme & animation styles
    │   ├── 03_dom_state.js            # DOM markup, refs & shared runtime state
    │   ├── 04_props_audio.js          # Seasonal SVG props, ambience, weather & countdowns
    │   ├── 05_ui_render.js            # 4-tab panel, share card, RPS & bubble positioning
    │   └── 06_loop_events.js          # rAF loop, physics, events & state sync hooks
    ├── pet_ui.js                      # Built compact boot bundle
    └── packs/                         # On-demand outfit packs (santa/cny/moon/witch/jk/lolita)
```

## Credits and copyright

- The character design references the popular community **Gemini-chan** persona. The original design belongs to artist **ZipZipPipe (胖次狐)**; public reference index: [shuaizenge/ai-girls](https://github.com/shuaizenge/ai-girls). This repository is for personal learning and non-commercial fan showcase only, and does not include unreleased commercial assets from the original author.
- Code is released under the [MIT License](LICENSE).
