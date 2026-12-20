# یلدا، به روایت تو | DONALUZ 1405

Production URL: https://donaluz.com/landing/yalda-1405/

**Current release:** 1.1.0 — Hafez fortune and story export. See [changelog](CHANGELOG.md) and [project decision log](docs/conversation-log.md).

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

The Abar webfont pair and the converted Dabir Jadoo WOFF supplied by the campaign owner and confirmed for public redistribution are bundled in the campaign. Deployment verifies both files automatically; no separate font upload is required. For any other privately licensed version, use the optional `--font-dir /private/path` override without committing those files.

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

[Full Persian campaign documentation](docs/yalda.md) · [Hafez feature and data provenance](docs/fal-hafez.md) · [Editable prompt collection](prompts/prompts.json)
