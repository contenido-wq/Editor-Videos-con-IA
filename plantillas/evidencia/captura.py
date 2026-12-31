"""Captura una página real como prueba. Uso: captura.py URL nombre  (revisa que no salgan datos privados)."""
import sys
from playwright.sync_api import sync_playwright
url, name = sys.argv[1:3]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/opt/pw-browsers/chromium"); g = b.new_page(viewport={"width": 430, "height": 932}, device_scale_factor=2.5, is_mobile=True)
    g.goto(url, wait_until="networkidle", timeout=60000); g.wait_for_timeout(2500)
    g.screenshot(path=f"public/obj/{name}.jpg", quality=88, type="jpeg"); b.close()
print(name)
