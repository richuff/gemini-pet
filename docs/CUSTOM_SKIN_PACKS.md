# Custom Skin Packs Guide (`gemini-pet`)

Starting with `v1.4.0`, `gemini-pet` dynamically scans `sidecars/gemini-pet/packs/*.json` on startup. Drop any valid JSON skin pack into that folder and it automatically appears in **Settings → Outfit** and the right-click menu — no code changes required!

## 1. File Location & Naming

```text
%USERPROFILE%\.gemini\config\plugins\gemini-pet\sidecars\gemini-pet\packs\<id>.json
```

- `<id>` must contain only lowercase letters, digits, `_`, or `-` (e.g. `maid.json`, `kimono_spring.json`).

## 2. Pack JSON Schema

```json
{
  "outfit": "maid",
  "name": "Maid",
  "nameZh": "女仆",
  "icon": "🎀",
  "width": 260,
  "height": 224,
  "autoDates": [
    { "start": "05-01", "end": "05-07" }
  ],
  "frames": {
    "sit_idle": "data:image/webp;base64,...",
    "sit_blink": "data:image/webp;base64,...",
    "sit_happy": "data:image/webp;base64,...",
    "sit_sleep": "data:image/webp;base64,..."
  }
}
```

### Fields
| Field | Required | Description |
| :--- | :--- | :--- |
| `frames` | Yes | Map of pose names to `data:image/webp;base64,...` (or PNG data URIs). Keys may be bare (`sit_idle`) or prefixed (`maid_sit_idle`) — `main.mjs` normalizes them automatically. |
| `frames.sit_idle` | Yes | Required anchor frame for pack discovery. Missing optional frames cleanly fall back to the built-in `default` pose (or `sit_idle` for `think`). |
| `name` / `nameZh` | No | Display label in English / Chinese. |
| `icon` | No | Emoji icon shown in Settings and the right-click menu (defaults to `🎀`). |
| `autoDates` | No | Up to 6 `{ start: "MM-DD", end: "MM-DD" }` ranges (supports year-wrap like `12-20` → `01-05`) for automatic switching when Outfit is set to **Auto**. |
| `width` / `height` | No | Recommended canvas dimensions: `260×224`, bottom-aligned feet (`4px` padding), face centered horizontally. |

## 3. Recommended 21-Pose Set

`sit_idle`, `sit_blink`, `sit_happy`, `sit_sleep`, `walk_right`, `walk_left`, `sit_pout`, `wave`, `think`, `stretch`, `peek`, `shiver`, `pat`, `nom`, `dangle`, `fall`, `dizzy`, `typing_1`, `typing_2`, `send_1`, `send_2`.

> Tip: Use `python scripts/slice_sprites.py` to chroma-key green-screen sheets (`#00FF00`), remove spill, center faces, and align feet automatically.
