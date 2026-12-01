# niskala-render

Render Niskala pixel-art scenes on GitHub Actions (one scene per run).

- Workflow: `.github/workflows/render-scene.yml` (manual trigger,
  `scene` input, e.g. `scene-02`).
- Output: silent 720p/24fps mp4 as an artifact (`niskala-<scene>-silent`).
  Audio mux (-14 LUFS) happens on the VPS afterwards.
- Engine: lemo-opuscar (MIT) minimal root under `lemo/`; scenes under
  `scenes/`. No LemoLab credit in films.
- Music: "Precipice" by Scott Buckley (CC BY 4.0). Fonts: Cinzel +
  Cormorant Garamond (OFL).
