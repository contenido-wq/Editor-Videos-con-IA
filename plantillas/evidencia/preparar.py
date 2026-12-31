"""Prepara un video nuevo. Uso: python3 preparar.py video.mp4
Deja public/aroll.mp4, out/voz.wav y src/words.json, y pone fps y duración en src/guion.json."""
import json, os, subprocess, sys
video = os.path.abspath(sys.argv[1]); here = os.path.dirname(os.path.abspath(__file__)); os.chdir(here)
os.makedirs("out", exist_ok=True); os.makedirs("public/cut", exist_ok=True)
run = lambda *a: subprocess.run(a, check=True, capture_output=True, text=True).stdout
run("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", video, "-vf", "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920", "-an", "-c:v", "libx264", "-crf", "17", "-g", "24", "-pix_fmt", "yuv420p", "public/aroll.mp4")
run("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", video, "-vn", "-ac", "1", "-ar", "48000", "out/voz.wav")
run("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", video, "-vn", "-ac", "1", "-ar", "16000", "out/voz16k.wav")
run(sys.executable, os.path.join(here, "../../scripts/transcribe.py"), "out/voz16k.wav", "out/transcripcion.json")
W = [{"w": w["w"], "s": w["start"] / 1000, "e": w["end"] / 1000} for w in json.load(open("out/transcripcion.json"))]
json.dump(W, open("src/words.json", "w"), ensure_ascii=False)
info = json.loads(run("ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate:format=duration", "-of", "json", "public/aroll.mp4"))
g = json.load(open("src/guion.json"))
g["fps"] = [int(x) for x in info["streams"][0]["r_frame_rate"].split("/")]
g["duracion"] = round(float(info["format"]["duration"]) - 0.05, 2)
json.dump(g, open("src/guion.json", "w"), ensure_ascii=False, indent=1)
for i, w in enumerate(W): print(f"{w['s']:7.2f} {w['w']}")
print("Listo. Revisa los nombres propios en src/words.json y escribe las escenas en src/guion.json.")
