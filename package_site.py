"""Package only public runtime assets. Do not traverse the surrounding workspace."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import sys

root = Path(__file__).resolve().parent
target = Path(sys.argv[1]) if len(sys.argv)>1 else root / 'noel.zip'
files = ['index.html','THIRD_PARTY.txt','noel.mp3','vision/LICENSE',
         'vision/vision_bundle.mjs','vision/hand.task',
         'reel/ice.jpg','reel/rose.jpg','reel/heart.jpg','reel/starfall.mp4']
for name in ('vision_wasm_internal','vision_wasm_nosimd_internal'):
    files.extend('vision/'+name+ext for ext in ['.js','.wasm'])
html = (root/'index.html').read_text()
for marker in ('github.io','/gh/Kurumi-Tao','x-noel-issuer','id="files"','id="edit"','/Users/'):
    if marker in html:
        raise ValueError('Unexpected reference in public build: '+marker)
with ZipFile(target,'w',ZIP_DEFLATED,compresslevel=7) as archive:
    for file in files:
        archive.write(root/file,file)
    archive.writestr('_headers','''/*
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(self), microphone=(), geolocation=()
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
/
  Cache-Control: public, max-age=0, must-revalidate
/vision/*
  Cache-Control: public, max-age=604800
/vision/vision_bundle.mjs
  Content-Type: application/javascript
/reel/*
  Cache-Control: public, max-age=604800
/noel.mp3
  Cache-Control: public, max-age=604800
''')
print(target, target.stat().st_size)
