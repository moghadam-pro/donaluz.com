# DONALUZ

Repository for DONALUZ campaigns, the main website, creative products, prompt collections and their documentation.

## Campaigns

| Campaign | Language | URL | Status |
| --- | --- | --- | --- |
| Yalda — یلدا، به روایت تو | Persian (RTL) | [donaluz.com/yalda/](https://donaluz.com/yalda/) | Static build; deployment to the existing host is a separate step |

The existing live website and earlier landing pages are not replaced by this repository.

## Repository layout

| Directory | Purpose |
| --- | --- |
| `yalda/` | Generated static campaign page, scripts, styles, images and local fonts |
| `templates/yalda/` | Editable static HTML template |
| `prompts/yalda/` | Original prompt text and seven editable campaign prompt records |
| `media/yalda/` | Exact original music file split into binary parts and checksum manifest |
| `scripts/` | Content build, audio restoration, validation and deploy-package tools |
| `docs/` | Campaign design, implementation and deployment documentation |

## Build Yalda

Python 3.11+ (standard library only). No runtime dependencies or package install.

```sh
python3 scripts/package_yalda.py
```

This builds the static HTML, reassembles and verifies the original MP3, validates the generated page, and creates `dist/yalda.zip`. Extract the generated package into the confirmed web server document root to host it at `/yalda/`.

For local preview after building:

```sh
python3 -m http.server 8080
```

Visit http://localhost:8080/yalda/.

[Full Persian campaign documentation and deployment checklist](docs/yalda.md) · [Editable prompt collection](prompts/yalda/prompts.json) · [Instagram](https://www.instagram.com/donaluz_hs/)
