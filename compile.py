import mimetypes,json,base64
from pathlib import Path
exec(Path('build.py').read_text())
images={f.name:[mimetypes.guess_type(f.name)[0] or 'application/octet-stream',base64.b64encode(f.read_bytes()).decode()] for f in Path('media').iterdir()}
Path('worker').mkdir(exist_ok=True)
Path('worker/index.js').write_text(read('server.mjs').replace('__MEDIA__',json.dumps(images)).replace('__EDITOR__',json.dumps(s,ensure_ascii=False)))
