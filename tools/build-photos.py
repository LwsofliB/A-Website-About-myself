"""一次性图片处理脚本：把原始照片统一为 WebP，重命名为 photo-01..photo-12。

用法（项目根目录）：python tools/build_photos.py
源目录：个人作品集网站/照片/压缩照片/P (1).webp ... P (12).webp
输出：images/photos/photo-01.webp ...
"""

from pathlib import Path
from PIL import Image

SRC = Path(r"C:\Users\weisheng\Desktop\本学期\AI编程\个人作品集网站\个人作品集网站\照片\压缩照片")
OUT = Path(__file__).resolve().parent.parent / "images" / "photos"

MAX_EDGE = 1600
QUALITY = 80

def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for index in range(1, 13):
        src = SRC / f"P ({index}).webp"
        with Image.open(src) as img:
            img = img.convert("RGB")
            img.thumbnail((MAX_EDGE, MAX_EDGE), Image.LANCZOS)
            dst = OUT / f"photo-{index:02d}.webp"
            img.save(dst, "WEBP", quality=QUALITY, method=6)
            print(f"{src.name:>14} -> {dst.name:<14} {img.width}x{img.height} {dst.stat().st_size/1024:6.1f} KB")

if __name__ == "__main__":
    main()
