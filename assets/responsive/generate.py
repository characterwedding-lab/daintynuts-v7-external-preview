"""Build the local responsive image candidates without altering source files.

Run from the site directory with Pillow installed:
    python assets/responsive/generate.py
"""
import hashlib
import io
import json
from pathlib import Path

from PIL import Image, ImageCms, ImageOps

ASSETS = Path(__file__).resolve().parent.parent
SITE = ASSETS.parent
OUTPUT = ASSETS / "responsive"
FORMATS = {".jpg", ".jpeg", ".png", ".webp"}
SOURCE_FOLDERS = ("brochure", "editorial", "gallery", "product-panels", "team")
WIDTHS = (240, 384, 640, 960, 1280)
LOGO_WIDTHS = (144, 192, 288, 384)


def local_url(path):
    return path.relative_to(SITE).as_posix()


def srgb_image(source):
    image = ImageOps.exif_transpose(source)
    alpha = image.getchannel("A") if "A" in image.getbands() else None
    if image.info.get("icc_profile"):
        profile = ImageCms.ImageCmsProfile(io.BytesIO(image.info["icc_profile"]))
        working = image if image.mode in ("RGB", "CMYK", "LAB", "L") else image.convert("RGB")
        image = ImageCms.profileToProfile(working, profile, ImageCms.createProfile("sRGB"), outputMode="RGB")
        if alpha:
            image.putalpha(alpha)
    elif image.mode not in ("RGB", "RGBA"):
        image = image.convert("RGBA" if "transparency" in image.info else "RGB")
    return image


def build_candidates(path, source_bytes):
    with Image.open(path) as source:
        image = srgb_image(source)
    logo = path.name == "daintynuts-brand-logo.png"
    document = path.parent.name == "gallery" and path.stem in {"original-13", "original-19", "original-32", "original-38"}
    image_width, image_height = image.size
    target_widths = LOGO_WIDTHS if logo else sorted({min(width, image_width) for width in WIDTHS})
    policy = "logo" if logo else "document" if document else "photo"
    identity = hashlib.sha256(source_bytes + policy.encode()).hexdigest()[:20]
    candidates = []
    for width in target_widths:
        height = round(image_height * width / image_width)
        resized = image if width == image_width else image.resize((width, height), Image.Resampling.LANCZOS)
        name = f"{identity}-{width}.webp"
        destination = OUTPUT / name
        if not destination.exists():
            resized.save(destination, "WEBP", quality=87 if document else 82, method=6, lossless=logo)
        encoded_size = destination.stat().st_size
        if not logo and encoded_size >= len(source_bytes):
            destination.unlink()
            candidates.append([local_url(path), image_width, len(source_bytes)])
            break
        candidates.append([local_url(destination), width, encoded_size])
    return [image_width, image_height, candidates]


def main():
    raster_files = [p for p in ASSETS.iterdir() if p.suffix.lower() in FORMATS]
    for folder in SOURCE_FOLDERS:
        raster_files.extend(p for p in (ASSETS / folder).glob("*") if p.suffix.lower() in FORMATS)
    records = {}
    same_source = {}
    originals = {}
    for path in sorted(raster_files):
        source_bytes = path.read_bytes()
        originals[local_url(path)] = len(source_bytes)
        if path.stem.endswith("-small"):
            continue
        digest = hashlib.sha256(source_bytes).hexdigest()
        if digest not in same_source:
            same_source[digest] = build_candidates(path, source_bytes)
        records[local_url(path)] = same_source[digest]
    data = json.dumps(records, ensure_ascii=False, separators=(",", ":"))
    (ASSETS / "responsive-manifest.js").write_text("window.dnV7ImageManifest=" + data + ";\n", encoding="utf-8")
    stats = {"originalCount": len(originals), "sourceCount": len(records), "originalBytes": sum(originals.values()),
             "uniqueSources": len(same_source), "variants": len(list(OUTPUT.glob("*.webp"))),
             "variantBytes": sum(p.stat().st_size for p in OUTPUT.glob("*.webp")), "originals": originals}
    (OUTPUT / "inventory.json").write_text(json.dumps(stats, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print({k: v for k, v in stats.items() if k != "originals"})


if __name__ == "__main__":
    main()
