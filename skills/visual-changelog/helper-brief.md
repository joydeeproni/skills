# Helper brief: What's new scenes

Fill in the `<…>` paths for the project before handing this out.

Hand this file to each helper agent in a release batch, with its list of `id ← fragment` pairs.
The repository is the current workspace. Do not commit, push, rebase or switch branches: other
helpers work in the same tree at the same time.

## What you build

Each note you are given in `<notes dir>` gets one **animated faux-UI scene** made with
the bundled stageshow skill. What's new shows the scene above the fragment's text, as a card about 340px
wide (the scene is designed at 400×300 and scaled down).

## Read first, in full

1. `stageshow/SKILL.md` in the visual-changelog skill's folder, then its `references/framing.md`, `craft.md`, `motion.md`,
   `kit.md` and `rehearse.md`. Its gold examples are in its `examples/` folder.
2. The shared look every scene uses:
   - `<scenes dir>/look.css` (the product's dark tokens on the kit)
   - `<scenes dir>/app-window.tsx` and `.css` (the product in a browser: icon rail, page title,
     page bar)
   - the reference scene the caller names
   - one existing scene closest to your story, as your starting point
3. The note's JSON, and the real screen's code (`grep -ril "<feature name>" src`), so the faux UI
   uses the app's own labels, buttons and layout.

## Rules

- One folder per scene: `<scenes dir>/<id>/index.tsx` (default export) and
  `scene.css`. The folder name is the id; `scenes/index.ts` finds it on its own.
- Then add `"demo": "<id>"` as the last field of that note's JSON. Touch no other note.
- `Stage width={400} height={300} theme="dark" className="app-scene dark <prefix>"`, with `look.css`
  imported. Use `AppWindow` unless the story happens elsewhere (an AI assistant's chat, a
  standalone page). Prefix every class and nest the CSS under the prefix.
- Kit imports from `<kit path>`; icons from the product's own icon set. Never edit the kit, `look.css` or
  `app-window.*`: report what they need instead.
- Pure illustration: no real app components, nothing that fetches.
- Real words only on what the story is about (3 to 7 strings); `Bar` or quiet shapes elsewhere. No
  sparkles or purple for AI.
- A loop of 10 to 14 seconds, a `poster` on the payoff, a reset that is caused or hidden.
- Several scenes about one area each tell their own note's point, with a different object and a
  different gesture, so a week of them doesn't look like one clip repeated.
- Follow the project's own code rules (comments, file size, naming).

## Film and iterate

The preview runs already (the caller tells you the port). Film one scene at a time across all
helpers, holding the lock:

```bash
until mkdir .context/scenes/.film.lock 2>/dev/null; do sleep 3; done
<path to this skill>/scripts/film-scenes.sh <port> <id>
rmdir .context/scenes/.film.lock
```

Always release the lock, even after a failure. Read every contact sheet it writes
(`.context/scenes/<id>-loop.png`). A scene is done when the gate ends `rehearsal passed` **and** the
contact sheet holds up next to the reference scene's. At most 6 films per scene.

## Before you report

- The project's linter on your scene folders and notes, and its typecheck once at the end.

Report per scene: id, note, the story in one line, the gate result, the contact sheet's path,
and anything you could not get right or simplified from the real screen.
