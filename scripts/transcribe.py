import json, sys
from faster_whisper import WhisperModel
m = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8")
import wave, numpy as np
wf=wave.open(sys.argv[1]); audio=np.frombuffer(wf.readframes(wf.getnframes()),dtype=np.int16).astype(np.float32)/32768
segs, info = m.transcribe(audio, language="es", word_timestamps=True, vad_filter=False, beam_size=5)
words=[]
for s in segs:
    for w in s.words:
        words.append({"w":w.word.strip(),"start":round(w.start*1000),"end":round(w.end*1000),"p":round(w.probability,3)})
json.dump(words, open(sys.argv[2],"w"), ensure_ascii=False, indent=0)
print(len(words), " ".join(x["w"] for x in words))
