"""
Makes an article's picture from an Unsplash photo and records where it came
from. Only `photo-` addresses on images.unsplash.com (the free Unsplash
License; `premium_photo-` ones are paid).

  python3 -I scripts/photo-cover.py --look <photo-id> [<photo-id> ...]
      downloads candidates and prints their paths, to be looked at first
  python3 -I scripts/photo-cover.py <slug> <photo-id>
      saves public/article-images/<slug>.webp

A photo id looks like 1484480974693-6ca0a78fb36b.
"""

import pathlib
import re
import subprocess
import sys
import tempfile

from PIL import Image

LIST = pathlib.Path("docs/ARTICLE-PHOTOS.md")


def fetch(photo: str) -> pathlib.Path:
    if not re.fullmatch(r"\d+-[0-9a-f]+", photo):
        sys.exit(f"not a photo id: {photo}")
    path = pathlib.Path(tempfile.mkdtemp()) / f"{photo}.jpg"
    url = f"https://images.unsplash.com/photo-{photo}?w=1200&h=750&fit=crop&q=80&fm=jpg"
    subprocess.run(["curl", "-sfL", "-o", str(path), url], check=True, timeout=60)
    return path


if sys.argv[1] == "--look":
    for photo in sys.argv[2:]:
        try:
            print(fetch(photo))
        except subprocess.CalledProcessError:
            print(f"{photo}: not found")
    sys.exit()

slug, photo = sys.argv[1:]
listed = LIST.read_text().splitlines()
if any(line.endswith(photo) and not line.startswith(f"- {slug}:") for line in listed):
    sys.exit(f"{photo} is already used on another article")
Image.open(fetch(photo)).convert("RGB").resize((1200, 750)).save(f"public/article-images/{slug}.webp", "WEBP", quality=72)
listed = [line for line in listed if not line.startswith(f"- {slug}:")]
listed.append(f"- {slug}: https://images.unsplash.com/photo-{photo}")
LIST.write_text("\n".join(listed) + "\n")
print("saved", slug)
