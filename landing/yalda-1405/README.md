# یلدا، به روایت تو | DONALUZ 1405

Production URL: https://donaluz.com/landing/yalda-1405/

A self-contained RTL static landing page. All project data, images, music, scripts and documentation live in this directory.

| Directory | Purpose |
| --- | --- |
| `public/` | Deployable static HTML, CSS, JavaScript, fonts and images |
| `templates/` | Editable HTML template |
| `prompts/` | Original and normalized seven prompts |
| `media/` | Original audio chunks and checksum manifest |
| `scripts/` | Build, validation, audio reconstruction and packaging |
| `docs/` | Persian campaign and deployment guide |
| `deploy.sh` | Safe server deployment |

## Deploy from GitHub

One-time prerequisite: securely place the licensed `Abar-VF.woff2` and `Abar-VF.woff` in `$HOME/donaluz-fonts` on the server (or pass `--font-dir /private/path`). The deployment script installs and verifies these files locally; they must never be committed to this public repository. Subsequent updates can reuse the previously installed pair. A public CI build uses the bundled Noto fallback.

Download the script and run it on the existing host:

```sh
curl -fL https://raw.githubusercontent.com/moghadam-pro/donaluz.com/main/landing/yalda-1405/deploy.sh -o /tmp/donaluz-yalda-deploy.sh
sudo bash /tmp/donaluz-yalda-deploy.sh
```

The script identifies the web root by finding the existing `landing/gta-vi` path. If automatic discovery is ambiguous, pass the known document root explicitly:

```sh
sudo bash /tmp/donaluz-yalda-deploy.sh --web-root /path/to/donaluz/document-root
```

No web-server config, certificate, existing landing page, or root index is modified. Missing Git/Python/curl tools may be installed using the host package manager. A copy of the previous Yalda deploy, when present, is backed up before replacement. Public HTTP checks must pass before claiming full success.

## Build locally

From this project directory (Python 3.8+, standard library only):

```sh
python3 scripts/package_yalda.py
```

Output: `dist/yalda-1405.zip` containing `landing/yalda-1405/` with static files and the restored original MP3.

For local preview, first build, then run `python3 -m http.server 8080 --directory public` and open http://localhost:8080/.

[Full Persian campaign documentation](docs/yalda.md) · [Editable prompt collection](prompts/prompts.json)
