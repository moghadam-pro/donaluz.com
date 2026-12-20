# DONALUZ Yalda 1405 — Changelog

Versioning: SemVer per campaign, independently of other DONALUZ projects.
`VERSION` is the canonical release version; the build writes it into HTML and
`public/version.json`. Earlier versions are assigned retrospectively to preserve
the deployment history.

## 1.1.0 — 2026-12-20
- New Hafez fortune section between the seven prompts and music: 495 locally stored
  ghazals, random no-repeat draw cycle, five opening couplets on an antique paper
  with the full poem available in an expandable panel.
- Client-side 1080×1920 PNG story export, same five couplets and campaign branding.
  Mobile image preview for saving where in-app download behavior is restricted.
- Converted the supplied and publication-approved wm_Dabir Jadoo TTF into WOFF;
  preserved its font metadata; original TTF is not committed.
- Exact user-supplied copy SVG for all seven cards and full-text modal, preserved
  during copy feedback; closing CTA: «ارسال برای دوستانم».
- Local poem data attributed to Ganjoor via the CC BY 4.0 archive; only poem text
  and number extracted, no contemporary commentary, recitations or user data.
- New tests, public deployment byte verification, SemVer manifest, source and
  conversation decision log; documented limitations of browser policies.

## 1.0.3 — 2026-12-20
Commit: `81e4594a3f78b23ec347a418e6745e4cc39c1a12`.
Pomegranate portrait as responsive hero, dedicated social cover, woven garden
story illustration and full-width Dawn prompt. CSS cache bust.

## 1.0.2 — 2026-12-20
Commit: `bce9193f1a542cd79d2c98465bb5f419b1763682`.
Owner-approved public Abar webfont pair bundled; simplified one-command deploy.

## 1.0.1 — 2026-12-20
Commit: `68d7f2ed032f1a16920db1722ac4f4fab3947610`.
Autoplay after critical loader with browser-gesture fallback, persistent manual
pause, and Abar support (initially private font installation).

## 1.0.0 — 2026-12-20
Commit: `192fea1c4132f03855f814e442dfaf296bcf788a`.
Initial Persian Yalda campaign, seven prompts, original MP3 streaming and download,
responsive visual storytelling, OG metadata, social sharing, verified independent
deployment under `landing/yalda-1405/`.
