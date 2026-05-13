"""
Generate a refined mother-of-pearl (자개/나전칠기) moon artwork.
Uses numpy for smooth gradient nacre effects on black background.
"""
import math
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

random.seed(42)
np.random.seed(42)

W, H = 1080, 1840

def make_perlin_like(w, h, scale=50):
    """Create smooth noise field using layered random gradients"""
    result = np.zeros((h, w), dtype=np.float32)
    for octave in range(5):
        freq = 2 ** octave
        amp = 1.0 / (1.5 ** octave)
        small = np.random.randn(max(2, h // (scale // freq + 1)), max(2, w // (scale // freq + 1)))
        from PIL import Image as PILImg
        small_img = PILImg.fromarray((small * 127 + 128).clip(0, 255).astype(np.uint8))
        big_img = small_img.resize((w, h), PILImg.BICUBIC)
        result += np.array(big_img, dtype=np.float32) / 255.0 * amp
    result = (result - result.min()) / (result.max() - result.min() + 1e-8)
    return result

def iridescent_field(w, h, phase_offset=0.0, scale=80):
    """Generate smooth iridescent color field"""
    noise1 = make_perlin_like(w, h, scale)
    noise2 = make_perlin_like(w, h, scale + 20)

    y_coords = np.linspace(0, 6, h)[:, None]
    x_coords = np.linspace(0, 6, w)[None, :]

    phase = noise1 * 8 + y_coords * 0.8 + x_coords * 0.5 + phase_offset

    r = (np.sin(phase * 0.9) * 0.5 + 0.5)
    g = (np.sin(phase * 0.9 + 2.094) * 0.5 + 0.5)
    b = (np.sin(phase * 0.9 + 4.189) * 0.5 + 0.5)

    brightness = noise2 * 0.4 + 0.6
    r *= brightness
    g *= brightness
    b *= brightness

    return r, g, b

def draw_smooth_cloud(canvas, y_center, amplitude, thickness, direction=1.0, color_phase=0.0):
    """Draw smooth flowing nacre cloud band"""
    cloud = np.zeros((H, W, 4), dtype=np.float32)

    xs = np.arange(W)
    wave = (np.sin(xs * 0.005 * direction + 0.3) * amplitude
            + np.sin(xs * 0.012 + 1.5) * amplitude * 0.4
            + np.sin(xs * 0.003 + 0.8) * amplitude * 0.6)

    center_y = y_center + wave

    ir, ig, ib = iridescent_field(W, H, phase_offset=color_phase, scale=60)

    for x in range(W):
        cy = center_y[x]
        y_start = max(0, int(cy - thickness))
        y_end = min(H, int(cy + thickness))

        for y in range(y_start, y_end):
            dist = abs(y - cy) / thickness
            if dist > 1:
                continue
            # Smooth falloff
            alpha = (1 - dist ** 2) ** 1.5
            nacre_alpha = alpha * 0.7

            cloud[y, x, 0] = ir[y, x] * nacre_alpha
            cloud[y, x, 1] = ig[y, x] * nacre_alpha
            cloud[y, x, 2] = ib[y, x] * nacre_alpha
            cloud[y, x, 3] = max(cloud[y, x, 3], nacre_alpha * 0.9)

    # Bright edge highlight
    for x in range(W):
        cy = center_y[x]
        edge_y = int(cy - thickness * 0.8)
        if 0 <= edge_y < H:
            for dy in range(-3, 4):
                yy = edge_y + dy
                if 0 <= yy < H:
                    edge_alpha = 0.5 * math.exp(-dy * dy / 4)
                    cloud[yy, x, 0] = max(cloud[yy, x, 0], ir[yy, x] * edge_alpha * 1.2)
                    cloud[yy, x, 1] = max(cloud[yy, x, 1], ig[yy, x] * edge_alpha * 1.2)
                    cloud[yy, x, 2] = max(cloud[yy, x, 2], ib[yy, x] * edge_alpha * 1.2)
                    cloud[yy, x, 3] = max(cloud[yy, x, 3], edge_alpha * 0.8)

    # Composite onto canvas
    for c in range(3):
        canvas[:, :, c] = np.clip(
            canvas[:, :, c] * (1 - cloud[:, :, 3]) + cloud[:, :, c] * 255,
            0, 255
        )

def draw_smooth_moon(canvas, cx, cy, radius):
    """Draw luminous moon with smooth nacre surface"""
    # Glow
    ys, xs = np.mgrid[0:H, 0:W]
    dist = np.sqrt((xs - cx) ** 2 + (ys - cy) ** 2)

    # Outer glow
    glow_radius = radius * 3.5
    glow_mask = np.clip(1 - dist / glow_radius, 0, 1) ** 2
    glow_mask *= (dist > radius).astype(float)

    canvas[:, :, 0] = np.clip(canvas[:, :, 0] + glow_mask * 40, 0, 255)
    canvas[:, :, 1] = np.clip(canvas[:, :, 1] + glow_mask * 50, 0, 255)
    canvas[:, :, 2] = np.clip(canvas[:, :, 2] + glow_mask * 70, 0, 255)

    # Moon body
    moon_mask = np.clip(1 - dist / radius, 0, 1)
    moon_mask = np.where(dist <= radius, moon_mask, 0)

    ir, ig, ib = iridescent_field(W, H, phase_offset=5.0, scale=40)

    # Base brightness
    base_bright = 0.85
    # Edge darkening
    edge = np.where(dist <= radius, (1 - (dist / radius) ** 2) ** 0.3, 0)

    for c_idx, (ir_c, base_val) in enumerate(zip([ir, ig, ib], [235, 238, 248])):
        moon_color = (base_val * base_bright + ir_c * 60) * edge
        canvas[:, :, c_idx] = np.clip(
            canvas[:, :, c_idx] * (1 - moon_mask) + moon_color * moon_mask,
            0, 255
        )

    # Crater shadows
    craters = [(0.2, -0.25, 0.14), (-0.25, 0.15, 0.1), (0.05, 0.25, 0.16),
               (-0.18, -0.15, 0.08), (0.3, 0.05, 0.07)]
    for ox, oy, cr in craters:
        crater_cx = cx + ox * radius
        crater_cy = cy + oy * radius
        crater_r = cr * radius
        crater_dist = np.sqrt((xs - crater_cx) ** 2 + (ys - crater_cy) ** 2)
        crater_mask = np.clip(1 - crater_dist / crater_r, 0, 1) ** 2
        crater_mask *= moon_mask
        for c_idx in range(3):
            canvas[:, :, c_idx] = np.clip(canvas[:, :, c_idx] - crater_mask * 30, 0, 255)

def draw_pavilion_smooth(img_pil, cx, cy, scale=1.0, color_phase=0):
    """Draw traditional pavilion on PIL image"""
    d = ImageDraw.Draw(img_pil)
    s = scale

    def nc(t):
        """Nacre color from phase"""
        r = int(160 + 80 * math.sin(t * 0.7))
        g = int(160 + 80 * math.sin(t * 0.7 + 2.094))
        b = int(180 + 70 * math.sin(t * 0.7 + 4.189))
        return (r, g, b)

    c1 = nc(color_phase)
    c2 = nc(color_phase + 2)
    c3 = nc(color_phase + 4)

    # Main roof curve
    roof_pts = []
    for t in range(-75, 76, 1):
        x = cx + t * s
        y_off = -abs(t) * 0.35 * s + 3 * math.sin(t * 0.06) * s
        # Upturned eaves
        if abs(t) > 55:
            y_off -= (abs(t) - 55) * 0.8 * s
        roof_pts.append((x, cy + y_off))
    roof_pts.append((cx + 75 * s, cy + 8 * s))
    roof_pts.append((cx - 75 * s, cy + 8 * s))
    d.polygon(roof_pts, fill=(*c1, 160))

    # Second tier
    roof2 = []
    for t in range(-55, 56, 1):
        x = cx + t * s
        y_off = -abs(t) * 0.45 * s - 22 * s + 2 * math.sin(t * 0.08) * s
        if abs(t) > 40:
            y_off -= (abs(t) - 40) * 0.6 * s
        roof2.append((x, cy + y_off))
    roof2.append((cx + 55 * s, cy - 22 * s))
    roof2.append((cx - 55 * s, cy - 22 * s))
    d.polygon(roof2, fill=(*c2, 140))

    # Spire
    d.polygon([
        (cx - 3 * s, cy - 55 * s),
        (cx, cy - 70 * s),
        (cx + 3 * s, cy - 55 * s),
    ], fill=(*c3, 150))

    # Pillars
    pw = max(2, int(3 * s))
    for off in [-38, -15, 15, 38]:
        px = int(cx + off * s)
        d.rectangle([px - pw, int(cy + 8 * s), px + pw, int(cy + 45 * s)],
                     fill=(*c1, 110))

    # Base
    d.rounded_rectangle(
        [int(cx - 60 * s), int(cy + 43 * s), int(cx + 60 * s), int(cy + 50 * s)],
        radius=3,
        fill=(*c2, 100)
    )

    # Nacre sparkles
    for _ in range(60):
        sx = cx + random.uniform(-65, 65) * s
        sy = cy + random.uniform(-60, 5) * s
        t = sx * 0.04 + sy * 0.02 + color_phase
        c = nc(t)
        alpha = random.randint(120, 230)
        sz = random.uniform(0.5, 2.5)
        d.ellipse([sx - sz, sy - sz, sx + sz, sy + sz], fill=(*c, alpha))

def draw_circle_motifs(img_pil):
    """Decorative nacre circle motifs"""
    d = ImageDraw.Draw(img_pil)

    positions = [
        (130, 250, 45), (920, 180, 35), (80, 850, 40),
        (970, 700, 30), (150, 1150, 35), (880, 1000, 28),
        (520, 1550, 33), (180, 1700, 25), (830, 1500, 30),
        (420, 380, 22), (680, 1250, 26), (100, 1380, 20),
        (960, 1300, 24), (620, 180, 18), (350, 1650, 28),
    ]

    for cx, cy, r in positions:
        # Multiple concentric rings
        for ring in range(3):
            ring_r = r - ring * 8
            if ring_r <= 3:
                continue
            for angle in range(0, 360, 1):
                a = math.radians(angle)
                px = cx + ring_r * math.cos(a)
                py = cy + ring_r * math.sin(a)
                t = angle * 0.1 + ring * 3 + cx * 0.01
                cr = int(160 + 80 * math.sin(t * 0.7))
                cg = int(160 + 80 * math.sin(t * 0.7 + 2.094))
                cb = int(180 + 70 * math.sin(t * 0.7 + 4.189))
                alpha = int(100 - ring * 25)
                d.ellipse([px - 1, py - 1, px + 1, py + 1], fill=(cr, cg, cb, alpha))

        # Cross pattern inside
        for angle in range(0, 360, 45):
            a = math.radians(angle)
            for dist in range(3, r - 6, 2):
                px = cx + dist * math.cos(a)
                py = cy + dist * math.sin(a)
                t = dist * 0.5 + angle * 0.1
                cr = int(160 + 60 * math.sin(t))
                cg = int(170 + 60 * math.sin(t + 2))
                cb = int(180 + 50 * math.sin(t + 4))
                d.point((int(px), int(py)), fill=(cr, cg, cb, 60))


# === Build the image ===

print("Generating noise fields...")
canvas = np.zeros((H, W, 3), dtype=np.float32)

# Background: very subtle noise
bg_noise = make_perlin_like(W, H, scale=100)
canvas[:, :, 0] = bg_noise * 8
canvas[:, :, 1] = bg_noise * 8
canvas[:, :, 2] = bg_noise * 12

print("Drawing clouds...")
cloud_configs = [
    (160, 55, 85, 0.8, 0),
    (370, 50, 75, -1.0, 3),
    (580, 40, 70, 0.7, 6),
    (900, 55, 95, -0.8, 9),
    (1150, 50, 85, 0.9, 12),
    (1400, 45, 80, -0.7, 15),
    (1650, 50, 90, 0.8, 18),
]
for y, amp, thick, spd, coff in cloud_configs:
    draw_smooth_cloud(canvas, y, amp, thick, spd, coff)

print("Drawing moon...")
draw_smooth_moon(canvas, W // 2, 750, 135)

print("Converting to PIL...")
canvas = np.clip(canvas, 0, 255).astype(np.uint8)
img = Image.fromarray(canvas, "RGB").convert("RGBA")

print("Drawing pavilions...")
draw_pavilion_smooth(img, 200, 130, scale=0.85, color_phase=0)
draw_pavilion_smooth(img, 850, 340, scale=1.05, color_phase=3)
draw_pavilion_smooth(img, 320, 870, scale=0.8, color_phase=6)
draw_pavilion_smooth(img, 800, 1120, scale=0.95, color_phase=9)
draw_pavilion_smooth(img, 230, 1370, scale=0.8, color_phase=12)
draw_pavilion_smooth(img, 820, 1620, scale=0.7, color_phase=15)

print("Drawing motifs...")
draw_circle_motifs(img)

print("Post-processing...")
# Gentle bloom
bloom = img.filter(ImageFilter.GaussianBlur(radius=5))
bloom = ImageEnhance.Brightness(bloom).enhance(1.5)
img = Image.blend(img, bloom, alpha=0.1)

# Color enhancement
img = ImageEnhance.Color(img).enhance(1.4)
img = ImageEnhance.Contrast(img).enhance(1.08)

output_path = "/Users/macbookpro/Desktop/honcheonui/public/자개달.png"
img.save(output_path, "PNG")
print(f"Done! Saved: {output_path} ({img.size})")
