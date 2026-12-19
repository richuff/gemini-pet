# Changelog

All notable changes to `gemini-pet` are documented in this file.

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
