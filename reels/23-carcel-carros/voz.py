"""Narración con la voz clonada de Jhei (ElevenLabs, clave inyectada por el proxy). Uso: python3 voz.py"""
import json, subprocess
E = json.load(open("escenas.json"))
texto = "\n\n".join(e["voz"] for e in E).replace("Está lloviendo. Otra vez.", "Está lloviendo... Otra vez.")
body = {"model_id": "eleven_v4", "text": texto, "voice_settings": {"stability": 0.5, "similarity_boost": 0.85}}
r = subprocess.run(["curl", "-s", "-o", "voz/voz.mp3", "-w", "%{http_code}", "-X", "POST",
    "https://api.elevenlabs.io/v1/text-to-speech/dY6cO2NALKfkIeJtSrj5?output_format=mp3_44100_128",
    "-H", "xi-api-key: proxy-injected", "-H", "Content-Type: application/json", "-d", json.dumps(body)], capture_output=True, text=True)
print(r.stdout, len(texto))
