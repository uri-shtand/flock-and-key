"""Render original, short Lost & Found cues using only the Python standard library."""
import math
from pathlib import Path
import struct
import wave

RATE = 22050
DESTINATION = Path(__file__).resolve().parents[1] / "public" / "audio"
CUES = {
    "return": (523.25, 659.25, 783.99),
    "correct": (440.00, 587.33),
}


def render(notes):
    for index in range(round(RATE * .52)):
        time = index / RATE
        sample = 0
        for offset, frequency in enumerate(notes):
            age = time - offset * .085
            if 0 <= age < .32:
                envelope = min(age / .012, 1) * (1 - age / .32) ** 3
                sample += math.sin(2 * math.pi * frequency * age) * envelope * .26
        yield struct.pack("<h", round(sample * 32767))


for name, notes in CUES.items():
    with wave.open(str(DESTINATION / f"lost-found-{name}.wav"), "wb") as clip:
        clip.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
        clip.writeframes(b"".join(render(notes)))
