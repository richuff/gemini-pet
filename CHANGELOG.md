# Changelog

All notable changes to `gemini-pet` are documented in this file.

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
