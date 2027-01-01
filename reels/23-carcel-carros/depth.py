"""Mapas de profundidad (Depth Anything V2 small, ONNX) para el movimiento 2.5D.
Modelo: github.com/fabio-sim/Depth-Anything-ONNX, release v2.0.0. Uso: python3 -I depth.py MODELO.onnx"""
import sys, numpy as np, cv2, onnxruntime as ort
s = ort.InferenceSession(sys.argv[1], providers=["CPUExecutionProvider"])
for n in range(1, 19):
    im = cv2.cvtColor(cv2.imread(f"img/e{n:02d}.jpg"), cv2.COLOR_BGR2RGB)
    x = cv2.resize(im, (518, 518), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255
    x = ((x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]).transpose(2, 0, 1)[None].astype(np.float32)
    d = np.squeeze(s.run(None, {s.get_inputs()[0].name: x})[0]).astype(np.float32)
    d = (d - d.min()) / (d.max() - d.min() + 1e-6)
    cv2.imwrite(f"depth/d{n:02d}.png", (cv2.resize(d, (540, 960)) * 255).astype(np.uint8))
    print(n, end=" ", flush=True)
