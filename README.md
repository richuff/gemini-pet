English | [简体中文](README.zh-CN.md)

# Gemini-chan Pet (`gemini-pet`)

A **chibi Gemini-chan (哈基米猫娘)** desktop pet plugin perched at the top-right of the Google Antigravity composer. Ships with **105 hand-drawn frames across 5 complete festival outfits (lazy-loaded)**, live **5-hour** and **weekly** quota tracking, typing/send animations, interactive seasonal props, daily fortune speech bubbles, bond achievements, and **spring / summer / autumn / winter** composer themes.

![Winter frost composer with sitting Gemini-chan](docs/winter-frost.png)

![Click to expand the live quota bubble](docs/winter-bubble.png)

## Features

### 1. 105-Frame Chibi Pet Across 5 Full Outfits (Lazy-Loaded)

- Every outfit includes **21 cohesive, head-scale normalized WebP frames** (`260×224`, zero fallback, dainty outfit-matched shoes, and preserved heterochromia eyes & star hairpin orientation):
  - **Default** (classic star-mage purple outfit — embedded for instant boot)
  - **Santa** (`🎄` Dec 18–27 auto) · **Chinese New Year** (`🏮` Jan 20–Feb 20 auto) · **Mid-Autumn** (`🌕` Sep 10–Oct 5 auto) · **Halloween Witch** (`🎃` Oct 25–Nov 1 auto)
  - Non-default outfits are split into `sidecars/gemini-pet/packs/*.json` and streamed on demand via CDP `__geminiPetBridge`, keeping initial `pet_ui.js` compact (**~619 KB** instead of ~2 MB).
- **21 full actions per outfit**: `sit_idle`, `sit_blink`, `sit_happy`, `sit_sleep`, `walk_right`, `walk_left`, `sit_pout`, `wave`, `think`, `stretch`, `peek`, `shiver`, `pat`, `nom` (holding the Antigravity icon), `dangle`, `fall`, `dizzy`, `typing_1` / `typing_2` (Chinese IME & rich-text aware), and `send_1` / `send_2` (flying paper plane `✈`).
- **3-stage pickup & drop physics**: Head/collar pivot drag with pendulum sway and zero face stretch, gentle gravity fall with star trails, and 3-tier bounce/dizzy landing scaled to drop height.

### 2. Live 5-Hour & Weekly Quota Bubble + Assistant Alerts

- Reads live **5-hour** and **weekly** quota pools via host-injected loopback `ANTIGRAVITY_LS_ADDRESS` and `ANTIGRAVITY_CSRF_TOKEN` (`RetrieveUserQuotaSummary`, falling back to `GetUserStatus`) — no extra listening port.
- Proactive alerts inside her **unified speech bubble** (dynamic tail pointing at her head, click to dismiss): low quota `<20%` / `<10%`, reset celebration, optional long-task chime (`>=15s`), break/hydration timer (`Off / 45m / 60m`), and late-night care lines.

### 3. Companion Polish & Right-Click Menu

- **Bond Level & Achievements**: Click the `♥ Lv.x · Dx` chip inside the quota bubble to inspect XP progress, daily streak, **Lv.3 Rainbow Trail**, **Lv.5 Secret Lines**, and 8 collectible achievements.
- **Daily Fortune**: Draw a daily coding omen (`SSR / SR / R / N`, Do/Avoid, lucky color) straight inside her **unified speech bubble** (+5 XP on first daily draw).
- **Interactive Treats & Toys**: Feed **Antigravity icon candy**, toss a glowing **golden star** to chase, click seasonal props (snowman, sakura lantern, firefly jar, steaming tea cup), and enjoy **headpat combos** (3–5 rapid pats = heart rain; 6+ = shy dodge!).
- **Atmosphere & Idle Care**: Seasonal walking **footprints** (crisp icy-blue impressions on winter snow), subtle `dawn`/`dusk`/`night` ambient lighting, and 5-minute idle auto-sleep with stretch wake-up greeting.

### 4. Personalization & Bilingual UI (`EN | 中文`)

- Defaults to **English**; switch live between **EN** and **中文** inside `⚙` Settings (`localStorage['gemini-pet:lang']`).
- Toggle **Season** (`Auto / Spring / Summer / Autumn / Winter / Off`), **Outfit** (`Auto / Default / Santa / CNY / Moon / Witch`), **Size** (`S 85% / M 100% / L 118%`), **Idle Dim**, **Quota Aura**, **Chime**, **Mini SFX** (synthesized Web Audio, default off), **Alerts**, and **Break Timer**.

![Autumn leaves theme preview](docs/autumn-leaves.png)

## Interactions

| Action | Effect |
| :--- | :--- |
| **Click** | Open/close the quota bubble with happy star bounce |
| **Right-click** | Open quick menu (Feed Antigravity, Toss star, Daily fortune, Preview pose, Break timer, Season, Outfit, Settings, Hide 1h) |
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

1. Download `gemini-pet-1.2.0.zip` from [Releases](https://github.com/richuff/gemini-pet/releases).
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
├── plugin.json                        # Antigravity plugin manifest (v1.2.0)
├── assets/
│   ├── logo.png                       # Plugin icon
│   ├── sprites.json                   # Full 105-frame WebP atlas
│   ├── frames/                        # Individual transparent PNG frames
│   └── sheets/                        # Source green-screen sheets (incl. fest/)
├── scripts/
│   ├── slice_sprites.py               # Chroma keying, alignment & head normalization
│   ├── build_pet_ui.mjs               # Splits lazy packs & hashes pet_ui.js
│   └── package-release.ps1            # Validates & builds release ZIP (incl. packs/)
└── sidecars/gemini-pet/
    ├── sidecar.json                   # Sidecar launch config
    ├── main.mjs                       # ConnectRPC quota fetch + CDP injection & lazy pack bridge
    ├── pet_ui.template.js             # UI, physics, speech bubble, themes & features source
    ├── pet_ui.js                      # Compact boot bundle (~619 KB)
    └── packs/                         # On-demand outfit packs (santa/cny/moon/witch)
```

## Credits and copyright

- The character design references the popular community **Gemini-chan** persona. The original design belongs to artist **ZipZipPipe (胖次狐)**; public reference index: [shuaizenge/ai-girls](https://github.com/shuaizenge/ai-girls). This repository is for personal learning and non-commercial fan showcase only, and does not include unreleased commercial assets from the original author.
- Code is released under the [MIT License](LICENSE).
