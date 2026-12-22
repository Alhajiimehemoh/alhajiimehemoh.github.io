"""Copy the public website into dist/ for Cloudflare Pages.

Cloudflare runs this as its build command (python3 tools/make_dist.py, output folder dist).
It copies files that are already built and committed, shortens page links
(about.html becomes about, the way Cloudflare serves them) and leaves out the Python
sources, notes and tooling so they are not served on the Cloudflare site.
Standard library only, so it runs on Cloudflare's build machine with nothing installed.
"""
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'dist')

SKIP_DIRS = {'.git', '.github', 'tools', 'dist', '__pycache__', 'node_modules'}
SKIP_EXT = {'.py', '.pyc', '.md'}
SKIP_FILES = {'.gitignore', 'notes.json', 'wrangler.jsonc'}

SKIP_FILES.add('cv.html')   # _redirects handles the old CV address


# Cloudflare serves about.html at /about and redirects /about.html there. Linking to the short
# address straight away saves that extra hop and keeps the offline copy working.
PAGES = sorted((f[:-5] for f in os.listdir(ROOT) if f.endswith('.html') and not f.startswith('google')), key=len, reverse=True)
NAMES = re.compile(r'(?<![\w-])(' + '|'.join(re.escape(p) for p in PAGES if p != 'index') + r')\.html(?![\w-])')
TEXT = {'.html', '.xml', '.xsl', '.js', '.webmanifest', '.json'}


def short_links(name, text):
    text = NAMES.sub(r'\1', text)
    if name != 'shared.js':
        text = re.sub(r'(["\'])(?:\./)?index\.html(?=["\'#?])', r'\1./', text)
    if name == '404.html':   # shown at any address, so its links must start from the top of the site
        text = re.sub(r'\b(href|src|srcset)="(?!https?:|mailto:|tel:|data:|#|/)(?:\./)?', r'\1="/', text)
    return text


if os.path.isdir(OUT):
    shutil.rmtree(OUT)
count = 0
for here, dirs, files in os.walk(ROOT):
    rel = os.path.relpath(here, ROOT)
    dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
    for f in files:
        if f in SKIP_FILES or os.path.splitext(f)[1].lower() in SKIP_EXT:
            continue
        src = os.path.join(here, f)
        dst = os.path.join(OUT, rel, f) if rel != '.' else os.path.join(OUT, f)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        if rel == '.' and os.path.splitext(f)[1].lower() in TEXT and not f.startswith('google'):
            with open(src, encoding='utf-8') as fh:
                text = fh.read()
            with open(dst, 'w', encoding='utf-8') as fh:
                fh.write(short_links(f, text))
        else:
            shutil.copy2(src, dst)
        count += 1
if not os.path.isfile(os.path.join(OUT, 'index.html')):
    sys.exit('dist/index.html is missing: build the site first (python3 build.py)')
print('copied %d files into dist/' % count)
