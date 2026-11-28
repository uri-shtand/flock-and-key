"""Render the original Café Shift loop and cues with Python's standard library."""

import math
import random
import wave
from array import array
from pathlib import Path
from sys import byteorder

RATE = 22050
BEAT = 60 / 94
TARGET = Path(__file__).resolve().parents[1] / "public" / "audio"
TAU = math.tau


def note(track, start, seconds, midi, volume, voice="keys", wrap=False):
    frequency = 440 * 2 ** ((midi - 69) / 12)
    start_sample = round(start * RATE)
    for sample in range(round(seconds * RATE)):
        index = start_sample + sample
        if index >= len(track) and not wrap:
            break
        t = sample / RATE
        envelope = min(1, t / 0.014, (seconds - t) / 0.065)
        phase = TAU * frequency * t
        if voice == "bass":
            tone = math.sin(phase) + 0.23 * math.sin(phase * 2) * math.exp(-11 * t)
            decay = math.exp(-4.7 * t)
        else:
            tone = math.sin(phase) + 0.26 * math.sin(phase * 2) * math.exp(-8 * t)
            tone += 0.12 * math.sin(phase * 3.01) * math.exp(-19 * t)
            decay = math.exp(-5.1 * t)
        track[index % len(track)] += volume * tone * decay * envelope


def brush(track, start, volume, rng):
    previous = 0.0
    for i in range(round(0.13 * RATE)):
        t = i / RATE
        noise = rng.uniform(-1, 1)
        high = noise - previous
        previous = noise
        track[(round(start * RATE) + i) % len(track)] += high * min(1, t / .018) * math.exp(-36 * t) * volume


def save(label, track):
    pcm = array("h", (round(max(-1, min(1, sample)) * 32767) for sample in track))
    peak = max(abs(sample) for sample in pcm) / 32767
    if byteorder == "big":
        pcm.byteswap()
    with wave.open(str(TARGET / f"cafe-shift-{label}.wav"), "wb") as output:
        output.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
        output.writeframes(pcm.tobytes())
    print(f"{label}: {len(track) / RATE:.3f}s, peak {20 * math.log10(peak):.1f} dBFS, PCM mono {RATE} Hz")


def make_loop():
    # Sixteen bars with varied melody, syncopated chord placements and a turnaround.
    chords = [
        (48, 55, (64, 67, 71)), (45, 52, (60, 64, 67)), (50, 57, (65, 69, 72)), (43, 50, (65, 69, 71)),
        (48, 55, (64, 67, 74)), (40, 47, (62, 67, 71)), (41, 48, (64, 69, 72)), (43, 50, (65, 67, 71)),
        (45, 52, (64, 67, 72)), (44, 51, (63, 67, 72)), (43, 50, (62, 65, 71)), (42, 49, (64, 69, 72)),
        (41, 48, (64, 69, 72)), (45, 52, (63, 67, 73)), (50, 57, (65, 69, 72)), (43, 50, (65, 69, 71)),
    ]
    melodies = [
        (76, 79, 81), (79, 76, 72), (74, 77, 81), (79, 77, 74),
        (76, 79, 83), (81, 79, 76), (77, 76, 72), (74, 77, 79),
        (84, 81, 79), (80, 79, 75), (74, 77, 79), (81, 76, 74),
        (72, 76, 77), (79, 76, 73), (74, 77, 81), (79, 74, 71),
    ]
    track = [0.0] * round(len(chords) * 4 * BEAT * RATE)
    rng = random.Random(5186)
    for bar, (root, fifth, harmony) in enumerate(chords):
        start = bar * 4 * BEAT
        for beat, pitch in ((0, root), (1.7, fifth), (2.7, root)):
            note(track, start + beat * BEAT, .53, pitch, .14, "bass", wrap=True)
        for beat in (.68, 2.18):
            for index, pitch in enumerate(harmony):
                note(track, start + beat * BEAT + .013 * index, .61, pitch, .049, wrap=True)
        for index, (beat, pitch) in enumerate(zip((.22, 1.48, 3.06) if bar % 2 else (.4, 1.24, 2.55), melodies[bar])):
            note(track, start + beat * BEAT, .68 if index == 2 else .44, pitch, .105 if index == 0 else .084, wrap=True)
        for beat, volume in ((1, .034), (2.54, .015), (3, .039), (3.62, .013)):
            brush(track, start + beat * BEAT, volume, rng)
    save("loop", track)


def make_cues():
    shapes = {
        "add": ((0, 72, .13), (.035, 76, .07)),
        "remove": ((0, 67, .13), (.035, 64, .072)),
        "prep": ((0, 60, .11), (.05, 67, .095)),
        "serve": ((0, 67, .14), (.065, 72, .12), (.13, 76, .12)),
        "correct": ((0, 65, .10), (.08, 67, .085)),
    }
    for cue, pitches in shapes.items():
        track = [0.0] * round((pitches[-1][0] + .22) * RATE)
        for start, pitch, volume in pitches:
            note(track, start, .22, pitch, volume)
        save(cue, track)


if __name__ == "__main__":
    make_loop()
    make_cues()
