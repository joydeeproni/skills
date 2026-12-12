# Bundled: stageshow

This folder is Benji Taylor's [stageshow](https://github.com/benjitaylor/skills) skill, MIT
licensed (see `LICENSE` and `NOTICE.md`), bundled so `visual-changelog` installs with everything it
needs. It is copied from upstream commit `299140fafd08df55a9c234e610c3f64af3f45531`, unmodified,
minus `node_modules/` and `assets/app-icons.ts` (artwork from other companies' apps, which the MIT
license does not cover; the `phones`, `bento` and `parts` examples import it and don't build here).

Run `npm install` once in this folder before filming. To update, copy a newer upstream skill over
this folder with the same exclusions.
