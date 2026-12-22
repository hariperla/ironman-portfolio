"""Joins the source files into index.html, one self-contained page."""
import base64, pathlib
d = pathlib.Path(__file__).parent
r = lambda n: (d / n).read_text()
img = 'data:image/jpeg;base64,' + base64.b64encode((d / 'hari.jpg').read_bytes()).decode()
page = r('page.html').replace('/*CSS*/', r('style.css')).replace('/*IMG*/', img).replace('/*JS*/', '\n'.join(map(r, ['scenes.js', 'content.js', 'app.js'])))
(d / 'index.html').write_text(page)
