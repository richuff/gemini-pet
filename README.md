English | [简体中文](README.zh-CN.md)

# Gemini-chan Pet (`gemini-pet`)

A **chibi Gemini-chan (哈基米猫娘)** desktop pet plugin that lives at the top-right of the Google Antigravity composer. It wanders freely, reacts to clicks and drags, shows live **5-hour** and **weekly** Gemini quota bubbles, and brings **spring cherry blossom / summer grass / autumn leaves / winter snow-and-ice** composer themes.

![Winter frost composer with sitting Gemini-chan](docs/winter-frost.png)

![Click to expand the live quota bubble](docs/winter-bubble.png)

## Features

### 1. 8-frame chibi desktop pet with detailed animation

- 8 high-resolution transparent WebP sprites recreated from the classic community Gemini-chan design (blue-purple → cyan-pink gradient long hair, pink/gold heterochromia eyes, a single hooked ahoge, iridescent four-point star hairpin, cat ears and tail, detached wide sleeves and stacked socks with platform shoes). Frames are aligned by face center and uniform head ratio, with no green fringes on light or dark backgrounds:
  - `sit_idle` — resting sit pose, feet hanging over the top edge of the composer
  - `sit_blink` — playful sitting blink with a `:3` tail wag
  - `sit_happy` — click-triggered happy bounce holding a star, with stardust
  - `sit_sleep` — after 35 s idle, curls up hugging the tail with floating `z/Z`
  - `walk_right` / `walk_left` — independent running loops per direction (heterochromia eyes and hairpin are **never mirrored**)
  - `sit_pout` — airplane-ear pout/surprise when quota is `<20%` or when picked up
  - `wave` — stands up and waves hello
- **Pick-up and drop physics**: hold and drag freely in any direction; the character swings like a pendulum based on drag velocity. Release drops it under gravity; landing on the top edge of the composer triggers a squash-and-bounce and kicks up season-matched snow, petals, leaves or grass glow from under the skirt.

![8-frame sprite sheet on light and dark backgrounds](assets/preview_sheet.png)

### 2. Live 5-hour and weekly quota dashboard

- The sidecar uses only the host-injected loopback environment variables `ANTIGRAVITY_LS_ADDRESS` and `ANTIGRAVITY_CSRF_TOKEN` to call `RetrieveUserQuotaSummary` (falling back to `GetUserStatus`), fetching each model pool's (e.g. `Gemini`, `Claude / GPT`) **5-hour rolling quota** and **weekly quota**, remaining percentage and refresh countdown in real time.
- Two-way page communication uses CDP `Runtime.addBinding`. Open the bubble or click `↻ 刷新` to sync immediately; there is no extra listening port. A small percentage badge lights up automatically below `25%`.

### 3. Four-season composer themes with in-box particles

The theme defaults to the current month, and you can cycle `自动 / 春 / 夏 / 秋 / 冬 / 关` (Auto / Spring / Summer / Autumn / Winter / Off) with the season button at the bottom of the bubble:

- **Winter (Dec–Feb)**: layered 3D snow blanket, purple-scarf mini snowman, frost crystals in the corners, mini icicles on the top edge, a soft ice-blue breathing halo on focus, and **snowflakes that fall through into the composer and melt softly**.
- **Spring (Mar–May)**: fresh green curved grass, five-petal notched cherry blossom corner decorations and swirling petals.
- **Summer (Jun–Aug)**: mint lawn with clover and high-contrast daisies, plus floating firefly glow.
- **Autumn (Sep–Nov)**: warm amber halo border with carved maple leaves and fan-shaped ginkgo leaves, plus falling leaves.
- All decoration layers use `pointer-events: none` and `data-ag-no-i18n="1"`, support light/dark themes and `prefers-reduced-motion`; setting the theme to `关` or disabling the plugin restores the native composer 100%.

![Autumn leaves theme preview](docs/autumn-leaves.png)

## Interactions

| Action | Effect |
| :--- | :--- |
| **Click the character** | Toggle the quota bubble and trigger the star-holding happy animation |
| **Hold and drag** | Pick up freely (airplane ears + pendulum physics); release to fall under gravity and remember the new position |
| **Double-click the character** | Quickly toggle between "walking" and "pinned" |
| **Bubble bottom buttons** | Switch seasons, toggle walking, and refresh quota immediately (`↻ 刷新`) |
| **`Esc` / click outside** | Close the quota bubble |

## Install and usage

### Requirements

- Node.js >= 20 (sidecar runtime)
- Antigravity with the local CDP debugging port enabled (for example via an AgyTheme launcher; `%APPDATA%\Antigravity\DevToolsActivePort` exists)

### Option 1: Download a Release archive

1. Go to [Releases](https://github.com/richuff/gemini-pet/releases) and download `gemini-pet-1.0.0.zip`.
2. Extract it into the plugin directory (Windows: `%USERPROFILE%\.gemini\config\plugins\gemini-pet`; macOS / Linux: `~/.gemini/config/plugins/gemini-pet`).
3. Enable the plugin:

   ```bash
   agy plugin enable gemini-pet
   ```

### Option 2: Build and deploy from source

```powershell
# 1. (Optional) Edit the sprite source images, remove the green screen and align the head ratio
python scripts/slice_sprites.py `
  --sheet "assets/sheets/sheet_sit.png:2:2:sit_idle,sit_blink,sit_happy,sit_sleep" `
  --sheet "assets/sheets/sheet_action.png:2:2:walk_right,walk_left,sit_pout,wave" `
  --scales "sit_idle=1.00,sit_blink=1.00,sit_happy=1.00,sit_sleep=0.98,walk_right=1.12,walk_left=1.14,sit_pout=1.14,wave=1.10" `
  --size 224 --out-dir assets

# 2. Inline sprites.json into sidecars/gemini-pet/pet_ui.js
node scripts/build_pet_ui.mjs

# 3. Validate the plugin and package a release archive
agy plugin validate .
powershell -ExecutionPolicy Bypass -File scripts/package-release.ps1
```

## Project layout

```text
gemini-pet/
├── plugin.json                        # Antigravity plugin manifest
├── assets/
│   ├── logo.png                       # Plugin icon
│   ├── preview_sheet.png              # 8-frame light/dark keying check sheet
│   ├── sprites.json                   # Embedded WebP base64 sprite atlas
│   ├── frames/                        # 8 individual transparent PNG frames
│   └── sheets/                        # 2×2 green-screen source sheets
├── docs/                              # README screenshots
├── scripts/
│   ├── slice_sprites.py               # Green-screen keying, spill removal, face-center alignment and uniform head scaling
│   ├── build_pet_ui.mjs               # Builds version-hashed pet_ui.js
│   └── package-release.ps1            # Validates and builds the publishable ZIP
└── sidecars/gemini-pet/
    ├── sidecar.json                   # Sidecar launch configuration
    ├── main.mjs                       # ConnectRPC quota fetch + CDP injection and hot reload
    ├── pet_ui.template.js             # Desktop pet animations, physics and four-season effects
    └── pet_ui.js                      # Bundled output with embedded sprites
```

## Credits and copyright

- The character design references the popular community **Gemini-chan** persona. The original design belongs to artist **ZipZipPipe (胖次狐)**; public reference index: [shuaizenge/ai-girls](https://github.com/shuaizenge/ai-girls). This repository is for personal learning and non-commercial fan showcase only, and does not include unreleased commercial assets from the original author.
- Code is released under the [MIT License](LICENSE).
