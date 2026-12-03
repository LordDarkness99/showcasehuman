"""Membuat versi terang logo lockup supaya tulisan gelap terbaca di atas
background biru/gelap: setiap piksel netral (bukan warna brand) dibuat putih."""

from PIL import Image

SOURCE = "gdgoc.png"
TARGET = "assets/img/logo-lockup-light.png"


def saturation(r, g, b):
    mx, mn = max(r, g, b), min(r, g, b)
    return 0 if mx == 0 else (mx - mn) / mx


src = Image.open(SOURCE).convert("RGBA")
out = Image.new("RGBA", src.size, (0, 0, 0, 0))
spx, opx = src.load(), out.load()

for y in range(src.height):
    for x in range(src.width):
        r, g, b, a = spx[x, y]
        if a < 8:
            continue
        if saturation(r, g, b) < 0.35:   # netral = teks/logo gelap
            opx[x, y] = (255, 255, 255, 255)
        else:                             # warna brand dipertahankan
            opx[x, y] = (r, g, b, 255)

out.save(TARGET, optimize=True)
print("wrote", TARGET, out.size)
