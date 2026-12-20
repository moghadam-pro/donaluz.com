#!/usr/bin/env python3
"""Build, validate and package the static Yalda directory for ordinary hosting."""
from pathlib import Path
import subprocess, sys, zipfile
ROOT=Path(__file__).resolve().parents[1]
for script, args in [('build_yalda.py',[]),('restore_audio.py',[]),('validate_yalda.py',['--release'])]:
    subprocess.run([sys.executable,str(ROOT/'scripts'/script),*args],check=True)
out=ROOT/'dist/yalda-1405.zip'
out.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for path in sorted((ROOT/'public').rglob('*')):
        if path.is_file(): z.write(path,Path('landing/yalda-1405') / path.relative_to(ROOT/'public'))
with zipfile.ZipFile(out) as z:
    assert z.testzip() is None
print(out, out.stat().st_size, 'bytes')
