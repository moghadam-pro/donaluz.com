# donaluz — Coming soon landing

Zero-dependency Node.js server (no `npm install` needed).

- Start:      `node server.js`  (PORT=3022, HOST=127.0.0.1 by default)
- With PM2:   `pm2 start ecosystem.config.js && pm2 save`
- Health:     `GET /healthz`
- Subscribe:  `POST /api/subscribe {"email": "..."}` → saved to `data/subscribers.jsonl`

Edit content in `public/index.html`, styles in `public/assets/styles.css`, motion in `public/assets/app.js`.

## Repository organization

The latest supplied website snapshot is `archive/donaluz-site-v3.zip`. Its homepage source is imported here; the GTA VI campaign is owned by `../landing/gta-vi/public/` rather than duplicated in this directory. V1 and V2 packages are preserved in `archive/`.

To preview the V3 website and GTA VI together from the repository root, stage a local copy of the campaign (ignored by Git) before starting Node:

```sh
mkdir -p website/public/landing/gta-vi
cp -R landing/gta-vi/public/. website/public/landing/gta-vi/
cd website
node server.js
```

Open http://127.0.0.1:3022/ and http://127.0.0.1:3022/landing/gta-vi/. This is a historical snapshot, not a deployment or migration of the live website. Do not copy the archives or source images to the document root; keep existing live campaign directories intact.
