#!/usr/bin/env python3
"""Restore the exact user-supplied MP3 from Git-safe binary parts."""
from pathlib import Path
import hashlib, json, os, tempfile
ROOT = Path(__file__).resolve().parents[1]
manifest = json.loads((ROOT/'media/manifest.json').read_text())
destination = ROOT / 'public/assets/audio/yalda.mp3'
def sha(path):
    with path.open('rb') as f:
        h = hashlib.sha256()
        for chunk in iter(lambda: f.read(1024 * 1024), b''):
            h.update(chunk)
        return h.hexdigest()
if destination.exists() and destination.stat().st_size == manifest['size'] and sha(destination) == manifest['sha256']:
    print('Audio verified:', destination)
else:
    destination.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=destination.parent, delete=False) as out:
        temp = Path(out.name)
        try:
            for part in manifest['parts']:
                segment = ROOT / 'media' / part['name']
                if segment.stat().st_size != part['size'] or sha(segment) != part['sha256']:
                    raise ValueError(f"Invalid audio part: {segment.name}")
                with segment.open('rb') as src:
                    while chunk := src.read(1024 * 1024):
                        out.write(chunk)
            out.flush()
            if temp.stat().st_size != manifest['size'] or sha(temp) != manifest['sha256']:
                raise ValueError('Restored audio does not match original')
        except BaseException:
            temp.unlink(missing_ok=True)
            raise
    os.replace(temp, destination)
    print('Restored audio:', destination)
