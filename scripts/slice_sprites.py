#!/usr/bin/env python3
"""Slice chroma-key Gemini-chan chibi sprite sheets into clean aligned WebP sprites."""

import argparse
import base64
import io
import json
from collections import deque
from pathlib import Path
from PIL import Image


def is_bg_green(r, g, b, bg_rgb, strict=True):
    br, bg, bb = bg_rgb
    dr = r - br
    dg = g - bg
    db = b - bb
    dist_sq = dr * dr + dg * dg + db * db
    green_dom = g - max(r, b)
    if strict:
        # Strong chroma green (safe even inside enclosed gaps; keep soft greens like official Antigravity logo intact)
        return (green_dom > 135 and g > 195) or (dist_sq < 60 * 60 and green_dom > 95)
    # Flood-fill from outer border: allow slightly softer anti-aliased bg edges
    return dist_sq < 95 * 95 and green_dom > 20


def estimate_bg(img, x0, y0, x1, y1):
    px = img.load()
    samples = []
    step_x = max(1, (x1 - x0) // 16)
    step_y = max(1, (y1 - y0) // 16)
    for x in range(x0, x1, step_x):
        samples.append(px[x, y0][:3])
        samples.append(px[x, y1 - 1][:3])
    for y in range(y0, y1, step_y):
        samples.append(px[x0, y][:3])
        samples.append(px[x1 - 1, y][:3])
    # Filter to greenish samples if any
    greens = [c for c in samples if c[1] > c[0] + 30 and c[1] > c[2] + 30]
    pool = greens if greens else samples
    pool.sort(key=lambda c: c[1])
    mid = len(pool) // 2
    return pool[mid]


def remove_chroma(cell):
    rgba = cell.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()
    bg = estimate_bg(rgba, 0, 0, w, h)

    bg_mask = bytearray(w * h)
    q = deque()

    # Seed border pixels
    for x in range(w):
        for y in (0, h - 1):
            r, g, b, a = px[x, y]
            if is_bg_green(r, g, b, bg, strict=False):
                idx = y * w + x
                if not bg_mask[idx]:
                    bg_mask[idx] = 1
                    q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            r, g, b, a = px[x, y]
            if is_bg_green(r, g, b, bg, strict=False):
                idx = y * w + x
                if not bg_mask[idx]:
                    bg_mask[idx] = 1
                    q.append((x, y))

    # BFS flood fill from border
    while q:
        cx, cy = q.popleft()
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if not bg_mask[idx]:
                    r, g, b, a = px[nx, ny]
                    if is_bg_green(r, g, b, bg, strict=False):
                        bg_mask[idx] = 1
                        q.append((nx, ny))

    # Also clear interior enclosed pure chroma-green holes
    for y in range(h):
        row = y * w
        for x in range(w):
            idx = row + x
            if not bg_mask[idx]:
                r, g, b, a = px[x, y]
                if is_bg_green(r, g, b, bg, strict=True):
                    bg_mask[idx] = 1

    # Remove tiny isolated dust specks outside main character? Wait: keep floating stars/Zs if any!
    # Apply transparency + edge green despill & soft alpha
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    opx = out.load()
    for y in range(h):
        row = y * w
        for x in range(w):
            idx = row + x
            if bg_mask[idx]:
                continue
            r, g, b, a = px[x, y]
            # Check if within 2px of background
            near_bg = False
            for dy in (-1, 0, 1):
                ny = y + dy
                if 0 <= ny < h:
                    nrow = ny * w
                    for dx in (-1, 0, 1):
                        nx = x + dx
                        if 0 <= nx < w and bg_mask[nrow + nx]:
                            near_bg = True
                            break
                if near_bg:
                    break
            green_dom = g - max(r, b)
            if near_bg:
                # Feather alpha if strongly green-tinted edge pixel
                if green_dom > 35:
                    continue
                if green_dom > 12:
                    factor = max(0.15, min(1.0, 1.0 - (green_dom - 12) / 30.0))
                    new_a = int(a * factor)
                    new_g = min(g, max(r, b))
                    opx[x, y] = (r, new_g, b, new_a)
                else:
                    new_g = min(g, max(r, b) + 4) if green_dom > 4 else g
                    opx[x, y] = (r, new_g, b, a)
            else:
                # Secondary inner-ring despill for JPEG/PNG anti-alias halos
                if green_dom > 20:
                    near2 = False
                    for dy in (-2, 2):
                        ny = y + dy
                        if 0 <= ny < h and bg_mask[ny * w + x]:
                            near2 = True
                    for dx in (-2, 2):
                        nx = x + dx
                        if 0 <= nx < w and bg_mask[y * w + nx]:
                            near2 = True
                    if near2:
                        g = min(g, max(r, b))
                opx[x, y] = (r, g, b, a)
    return out


def crop_alpha(img, pad=2):
    bbox = img.getbbox()
    if not bbox:
        return img
    x0, y0, x1, y1 = bbox
    w, h = img.size
    return img.crop((max(0, x0 - pad), max(0, y0 - pad), min(w, x1 + pad), min(h, y1 + pad)))


def remove_small_specks(img, min_pixels=18):
    """Drop stray chroma specks far from the main body while keeping intentional charms/icons."""
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()
    visited = bytearray(w * h)
    components = []
    for y in range(h):
        for x in range(w):
            idx = y * w + x
            if visited[idx] or px[x, y][3] < 24:
                continue
            q = deque([(x, y)])
            visited[idx] = 1
            comp = []
            while q:
                cx, cy = q.popleft()
                comp.append((cx, cy))
                for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
                    if 0 <= nx < w and 0 <= ny < h:
                        nidx = ny * w + nx
                        if not visited[nidx] and px[nx, ny][3] >= 24:
                            visited[nidx] = 1
                            q.append((nx, ny))
            components.append(comp)
    for comp in components:
        if len(comp) < min_pixels:
            for cx, cy in comp:
                px[cx, cy] = (0, 0, 0, 0)
    return rgba


def head_center_x(img):
    """Align horizontally by anime face skin-tone center (fallback: upper-42% alpha mass) for zero jitter."""
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()
    y_start = int(h * 0.18)
    y_end = max(y_start + 1, int(h * 0.50))
    xs = []
    for y in range(y_start, y_end):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a > 200 and r > 225 and g > 195 and b > 175 and (r - b) >= 12 and r >= g and g >= b:
                xs.append(x)
    if len(xs) > 40:
        xs.sort()
        mx = xs[len(xs) // 2]
        core = [x for x in xs if abs(x - mx) < w * 0.18]
        if core:
            return (min(core) + max(core)) / 2.0
    total_w = 0.0
    sum_x = 0.0
    for y in range(max(1, int(h * 0.42))):
        for x in range(w):
            a = px[x, y][3]
            if a > 32:
                total_w += a
                sum_x += x * a
    return (sum_x / total_w) if total_w > 0 else (w / 2.0)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--sheet", action="append", required=True,
                        help="path:rows:cols:name1,name2,...")
    parser.add_argument("--size", type=int, default=200)
    parser.add_argument("--scales", default="",
                        help="Optional comma-separated per-frame scale multipliers, e.g. walk_right=1.12,sit_pout=1.1")
    parser.add_argument("--out-dir", required=True)
    args = parser.parse_args()

    per_frame_scale = {}
    if args.scales.strip():
        for pair in args.scales.split(","):
            if "=" in pair:
                k, v = pair.split("=", 1)
                per_frame_scale[k.strip()] = float(v.strip())

    out_dir = Path(args.out_dir)
    frames_dir = out_dir / "frames"
    frames_dir.mkdir(parents=True, exist_ok=True)

    raw_frames = {}
    for spec in args.sheet:
        parts = spec.rsplit(":", 3)
        sheet_path, rows_s, cols_s, names_s = parts
        rows, cols = int(rows_s), int(cols_s)
        names = [n.strip() for n in names_s.split(",")]
        img = Image.open(sheet_path).convert("RGBA")
        cw = img.width // cols
        ch = img.height // rows
        i = 0
        for r in range(rows):
            for c in range(cols):
                if i >= len(names):
                    break
                name = names[i]
                i += 1
                if not name or name == "_":
                    continue
                box = (c * cw, r * ch, (c + 1) * cw if c < cols - 1 else img.width, (r + 1) * ch if r < rows - 1 else img.height)
                cell = img.crop(box)
                clean = remove_small_specks(remove_chroma(cell), min_pixels=24)
                cropped = crop_alpha(clean, pad=2)
                raw_frames[name] = cropped
                print(f"Extracted {name}: {cropped.size[0]}x{cropped.size[1]}")

    # Compute uniform scale across all frames so character proportion stays consistent
    ch_out = args.size
    target_h = ch_out - 10
    max_h = max(im.height * per_frame_scale.get(name, 1.0) for name, im in raw_frames.items())
    scale = target_h / float(max_h)

    # Compute canvas width accommodating head-aligned placement of every frame including tail
    resized_info = []
    max_left = 0
    max_right = 0
    for name, im in raw_frames.items():
        fscale = scale * per_frame_scale.get(name, 1.0)
        nw = max(1, int(round(im.width * fscale)))
        nh = max(1, int(round(im.height * fscale)))
        resized = im.resize((nw, nh), Image.Resampling.LANCZOS)
        hcx = head_center_x(resized)
        max_left = max(max_left, hcx)
        max_right = max(max_right, nw - hcx)
        resized_info.append((name, resized, hcx, nw, nh))

    half_w = int(round(max(max_left, max_right))) + 6
    cw_out = half_w * 2

    sprites_b64 = {}
    aligned_list = []
    for name, resized, hcx, nw, nh in resized_info:
        canvas = Image.new("RGBA", (cw_out, ch_out), (0, 0, 0, 0))
        ox = int(round(half_w - hcx))
        # Align feet cleanly to exact bottom line (bottom padding 4px)
        oy = ch_out - 4 - nh
        canvas.paste(resized, (ox, oy), resized)
        canvas.save(frames_dir / f"{name}.png", "PNG")
        aligned_list.append((name, canvas))

        buf = io.BytesIO()
        canvas.save(buf, "WEBP", quality=92, method=6)
        b64 = base64.b64encode(buf.getvalue()).decode("ascii")
        sprites_b64[name] = f"data:image/webp;base64,{b64}"
        print(f"Encoded {name}: {cw_out}x{ch_out} -> {len(buf.getvalue())} bytes webp (hcx={hcx:.1f})")

    # Save visual preview sheet (top row light lilac bg, bottom row dark slate bg)
    n = len(aligned_list)
    preview = Image.new("RGBA", (n * cw_out, ch_out * 2), (246, 243, 255, 255))
    dark = Image.new("RGBA", (n * cw_out, ch_out), (28, 26, 42, 255))
    preview.paste(dark, (0, ch_out))
    for i, (name, canvas) in enumerate(aligned_list):
        preview.alpha_composite(canvas, (i * cw_out, 0))
        preview.alpha_composite(canvas, (i * cw_out, ch_out))
    preview.convert("RGB").save(out_dir / "preview_sheet.png", "PNG")

    # Build a cute 128x128 plugin logo from the sit_idle (or idle) frame head/bust
    logo_key = "sit_idle" if "sit_idle" in raw_frames else ("idle" if "idle" in raw_frames else None)
    if logo_key:
        from PIL import ImageDraw
        idle_im = raw_frames[logo_key]
        logo = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
        draw = ImageDraw.Draw(logo)
        draw.rounded_rectangle([4, 4, 123, 123], radius=28, fill=(238, 232, 255, 255), outline=(147, 112, 219, 190), width=3)
        bust = idle_im.crop((0, 0, idle_im.width, min(idle_im.height, int(idle_im.height * 0.72))))
        sc = 112.0 / max(bust.width, bust.height)
        bw, bh = max(1, int(bust.width * sc)), max(1, int(bust.height * sc))
        bust_r = bust.resize((bw, bh), Image.Resampling.LANCZOS)
        logo.alpha_composite(bust_r, ((128 - bw) // 2, 122 - bh))
        logo.save(out_dir / "logo.png", "PNG")

    json_path = out_dir / "sprites.json"
    json_path.write_text(json.dumps({
        "width": cw_out,
        "height": ch_out,
        "frames": sprites_b64,
    }, ensure_ascii=False), encoding="utf-8")
    total_kb = sum(len(v) for v in sprites_b64.values()) / 1024
    print(f"Saved {json_path} ({len(sprites_b64)} frames, {cw_out}x{ch_out}, {total_kb:.1f} KB base64)")


if __name__ == "__main__":
    main()
