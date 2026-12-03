from PIL import Image, ImageDraw
import random

W, H = 1920, 1080
BG = (32, 33, 36)
COLORS = [(66,133,244), (52,168,83), (189,189,189), (244,180,0), (234,67,53)]
LOGO = Image.open("gdeveloper.png").convert("RGBA")

img = Image.new("RGB", (W, H), BG)
draw = ImageDraw.Draw(img)

# Dark diagonal gradient wash so the logo sits on depth, not flat gray
for y in range(H):
    t = y / H
    c = (int(32 + 14 * t), int(33 + 14 * t), int(36 + 18 * t))
    draw.line([(0, y), (W, y)], fill=c)

# Repeating chevron streak pattern, GDG style: a column of 5 chevrons per tile
random.seed(7)
tile_w, tile_h = 300, 340
chev_w, chev_h, thick = 210, 120, 54
for tx in range(-1, W // tile_w + 2):
    for ty in range(-1, H // tile_h + 2):
        ox = tx * tile_w + (ty % 2) * (tile_w // 2)
        oy = ty * tile_h
        p = 0
        for ci, col in enumerate(COLORS):
            y0 = oy + ci * (chev_h + 26)
            pts = [(ox + p, y0), (ox + p + chev_w / 2, y0 + chev_h), (ox + p + chev_w, y0)]
            draw.line(pts, fill=col, width=thick, joint="curve")
        # random occasional accent chevron for liveliness
        if random.random() < 0.35:
            y0 = oy + 5 * (chev_h + 26)
            col = COLORS[random.randrange(len(COLORS))]
            pts = [(ox, y0), (ox + chev_w / 2, y0 + chev_h), (ox + chev_w, y0)]
            draw.line(pts, fill=col, width=thick, joint="curve")

# Watermark logo, bottom-right
logo = LOGO.copy()
logo.thumbnail((900, 900), Image.LANCZOS)
soft = Image.new("RGBA", logo.size, (0, 0, 0, 0))
soft.alpha_composite(logo)
alpha = soft.split()[3].point(lambda a: int(a * 0.22))
soft.putalpha(alpha)
img.paste(soft, (W - soft.width - 90, H - soft.height - 90), soft)

img.save("assets/img/hero-banner.jpg", "JPEG", quality=84, optimize=True, progressive=True)
print("hero-banner.jpg", img.size)
