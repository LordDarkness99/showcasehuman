from PIL import Image, ImageOps
import os

PORTRAITS = {
    "nizar.JPG":  "nizar.jpg",
    "fatih.png":  "fatih.jpg",
    "thoriq.JPG": "thoriq.jpg",
    "ivhan.JPG":  "ivhan.jpg",
    "sio.JPG":    "sio.jpg",
    "smith.JPG":  "smith.jpg",
    "syawa.JPG":  "syawa.jpg",
    "kaka.png":   "kaka.jpg",
}
SIZE = 640

for src, dst in PORTRAITS.items():
    im = Image.open(src)
    im = ImageOps.exif_transpose(im).convert("RGB")
    im = ImageOps.fit(im, (SIZE, SIZE), method=Image.LANCZOS, centering=(0.5, 0.5))
    im.save(os.path.join("assets/img", dst), "JPEG", quality=82, optimize=True, progressive=True)
    print(dst, os.path.getsize(os.path.join("assets/img", dst)) // 1024, "KB")

# Favicon (small, from the GDG chevron logo for crispness)
logo = Image.open("gdeveloper.png").convert("RGBA")
logo.thumbnail((256, 256), Image.LANCZOS)
logo.save("assets/img/favicon.png", optimize=True)
