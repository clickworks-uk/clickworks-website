"""
Records Felix's voice into public/voice, so a call plays real audio files
instead of relying on the visitor's device to speak.

Run it again whenever his wording, the services or the articles change. A
sentence with no recording is still spoken, by the device's own voice.

It uses Kokoro (Apache 2.0), a free speech model:
  pip install kokoro-onnx lameenc
  download kokoro-v1.0.onnx and voices-v1.0.bin from
  github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0)
  npx tsx scripts/voice-lines.ts > lines.json
  python -I scripts/voice.py <model-folder> lines.json [voice]
"""

import hashlib
import json
import pathlib
import re
import sys

import lameenc
import numpy as np
from kokoro_onnx import Kokoro

# Spelt out for the voice only; what is shown on screen is unchanged.
SAY = [
    (r"\bSEO\b", "S E O"), (r"\bGEO\b", "G E O"), (r"\bCRM\b", "C R M"), (r"\bAPI\b", "A P I"), (r"\bROI\b", "R O I"), (r"&", "and"),
    (r"CLICKWORKS LTD", "Clickworks Limited"), (r"URprint", "U R print"),
    (r"86-90", "86 to 90"), (r"EC2A 4NE", "E C 2 A, 4 N E"), (r"17597304", "1 7 5 9 7 3 0 4"),
]

models = pathlib.Path(sys.argv[1])
lines = json.loads(pathlib.Path(sys.argv[2]).read_text())
voice = sys.argv[3] if len(sys.argv) > 3 else "bm_george"
out = pathlib.Path("public/voice")
out.mkdir(parents=True, exist_ok=True)

kokoro = Kokoro(str(models / "kokoro-v1.0.onnx"), str(models / "voices-v1.0.bin"))
try:
    done = json.loads((out / "index.json").read_text())
except FileNotFoundError:
    done = {}
index = {}
for line in lines:
    named = hashlib.sha1(f"{voice}:{line}".encode()).hexdigest()[:12] + ".mp3"
    if line in done and done[line][0] == named and (out / named).exists():
        index[line] = done[line]
        continue
    text = line
    for pattern, replacement in SAY:
        text = re.sub(pattern, replacement, text)
    samples, rate = kokoro.create(text, voice=voice, speed=1.0, lang="en-gb")
    pcm = (np.clip(samples, -1, 1) * 32767).astype(np.int16)

    encoder = lameenc.Encoder()
    encoder.set_bit_rate(32)
    encoder.set_in_sample_rate(rate)
    encoder.set_channels(1)
    encoder.set_quality(2)
    name = hashlib.sha1(f"{voice}:{line}".encode()).hexdigest()[:12] + ".mp3"
    (out / name).write_bytes(bytes(encoder.encode(pcm.tobytes())) + bytes(encoder.flush()))

    # Loudness every 50ms, 0 to 9, which is what moves his mouth.
    step = rate // 20
    loud = np.array([np.sqrt(np.mean(samples[i : i + step] ** 2)) for i in range(0, len(samples), step)])
    loud = np.clip(loud / (np.percentile(loud, 95) + 1e-9) * 9, 0, 9)
    index[line] = [name, "".join(str(int(round(v))) for v in loud)]

wanted = {entry[0] for entry in index.values()}
for old in out.glob("*.mp3"):
    if old.name not in wanted:
        old.unlink()
(out / "index.json").write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")))
print(len(index), "sentences recorded")
