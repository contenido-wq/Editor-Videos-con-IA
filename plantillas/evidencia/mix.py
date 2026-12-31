"""Mezcla voz + música + efectos del guion. Uso: python3 mix.py voz.wav musica.mp3  -> out/mix.wav"""
import sys, json, subprocess, numpy as np, wave
SR = 48000
g = json.load(open("src/guion.json")); N = int(SR * g["duracion"])
def load(p):
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def fit(x): return np.pad(x[:N], (0, max(0, N - len(x))))
db = lambda d: 10 ** (d / 20)
voz = fit(load(sys.argv[1]))
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 0.01] ** 2))
voz *= db(-18) / rms(voz)
mus = fit(load(sys.argv[2])); mus *= db(-18) / rms(mus)
env = np.convolve(np.abs(voz), np.ones(int(SR * .25)) / int(SR * .25), "same")
duck = np.clip((env - .01) / .04, 0, 1)
mus *= db(-17) * (1 - duck) + db(-22) * duck
mix = voz + mus
for name, t, gain in g["sfx"]:
    s = load(f"public/sfx/{name}.wav") * gain * 0.32; i = int(t * SR); n = min(len(s), N - i)
    if n > 0: mix[i:i + n] += s[:n]
mix[-int(SR * .15):] *= np.linspace(1, 0, int(SR * .15))
mix = np.clip(mix, -0.97, 0.97)
w = wave.open("out/mix.wav", "w"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
print("out/mix.wav")
