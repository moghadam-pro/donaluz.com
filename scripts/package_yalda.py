#!/usr/bin/env python3
"""Build, validate and package the static Yalda directory for ordinary hosting."""
from pathlib import Path
import subprocess, sys, zipfile
ROOT=Path(__file__).resolve().parents[1]
for script, args in [('build_yalda.py',[]),('restore_audio.py',[]),('validate_yalda.py',['--release'])]:
    subprocess.run([sys.executable,str(ROOT/'scripts'/script),*args],check=True)
out=ROOT/'dist/yalda.zip'
out.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for path in sorted((ROOT/'yalda').rglob('*')):
        if path.is_file(): z.write(path,path.relative_to(ROOT))
with zipfile.ZipFile(out) as z:
    assert z.testzip() is None
print(out, out.stat().st_size, 'bytes')
