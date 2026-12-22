"""Makes images/og-image.jpg, the picture shown when the site is shared (needs playwright and Pillow)."""
import base64, io, os
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
b64 = lambda p: base64.b64encode(open(os.path.join(ROOT, p), 'rb').read()).decode()
bars = [34, 31, 29, 33, 12, 30, 28, 31]
dots = ''.join('<circle cx="%.1f" cy="%.1f" r="4.6" fill="%s"/>' % (6 + a * 50 + (q % 3) * 13, 150 - (q // 3) * 13, '#FFB84D' if a == 4 else '#5ECDD6')
               for a, n in enumerate(bars) for q in range(n))
html = f'''<style>
@font-face{{font-family:B;font-weight:200 800;src:url(data:font/woff2;base64,{b64('fonts/bricolage-grotesque-latin-var.woff2')})}}
@font-face{{font-family:D;font-weight:100 1000;src:url(data:font/woff2;base64,{b64('fonts/dm-sans-latin-var.woff2')})}}
*{{margin:0;box-sizing:border-box}}body{{width:1200px;height:630px;background:#00244E;color:#fff;font-family:D;position:relative;overflow:hidden}}
img{{position:absolute;right:0;top:0;width:430px;height:630px;object-fit:cover;object-position:center 12%}}
.t{{position:absolute;left:70px;top:62px;width:660px}}h1{{font:700 63px/1.03 B;letter-spacing:-.034em}}
p{{font-size:25px;color:#B4C6D8;margin-top:22px;line-height:1.4}}svg{{position:absolute;left:70px;bottom:52px}}</style>
<div class="t"><h1>I help health programmes turn field data into decisions.</h1><p>Alhaji Ibrahim Mehemoh, Bo, Sierra Leone.<br>Data and M&amp;E, software, websites and IT.</p></div>
<svg width="400" height="160">{dots}</svg><img src="data:image/webp;base64,{b64('images/hero-portrait.webp')}">'''
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1200, 'height': 630})
    pg.set_content(html)
    pg.wait_for_timeout(600)
    Image.open(io.BytesIO(pg.screenshot())).convert('RGB').save(os.path.join(ROOT, 'images/og-image.jpg'), quality=88)
    b.close()
print('og image made')
