# FunnelNode — free edition source

Source code of the compiled JavaScript/CSS in `assets/dist/free/` of the
[FunnelNode](https://wordpress.org/plugins/funnelnode/) WordPress plugin
(version 1.2.0).

```sh
npm ci
npm run build   # → assets/dist/free/builder.js, renderer.js (+ CSS, fonts)
```

Imports into `src/pro/` (FunnelNode Pro, not part of this repository) are
resolved to an empty stub by the free build (see `vite.config.ts`).

License: GPLv2 or later.
