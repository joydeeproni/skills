---
name: visual-changelog
version: 1.2.0
description: >
  Turn a React app's release notes into an animated "What's new": every new feature gets a short
  looping faux-UI scene of itself (built with the stageshow skill), shown in an in-app What's new
  window week by week, in a carousel that announces new features, on a summary page, and as a GIF to post in Slack. Use when
  someone wants a visual or animated changelog, release notes people can see, a "what's new"
  window, animations or mock-ups of new features, a release summary or bento to share, a GIF of the
  release for Slack, or runs /visual-changelog — and each release after that
  (`/visual-changelog release`). Bundles the stageshow skill it builds the scenes with.
---

# Visual changelog

Every user-facing change gets a small changelog note. Every note that announces a feature people
can see gets a **scene**: a 10 to 14 second loop of that feature in a faux version of the product,
made with Benji Taylor's [stageshow](https://github.com/benjitaylor/skills) skill, which ships
inside this one in `stageshow/` (MIT; see `stageshow/BUNDLED.md`). The app shows the scenes in its
What's new window; a summary page lays the newest week out in soft tiles; a script records that
page as a GIF for Slack.

Once per machine: `npm install` in this skill's `stageshow/` folder (its film script drives the
installed Google Chrome), and `ffmpeg` on PATH for the GIF. Wherever these instructions say
"stageshow", read `stageshow/SKILL.md` and its `references/` in this skill's folder.

## Three modes

- **Set up** (first time in a project): build the pieces below, then make scenes for the last
  two weeks of features as the first batch.
- **One change:** write its note; if it adds something visible, make its scene in the same PR.
- **Release** (`/visual-changelog release`): find every feature since the last release without a
  scene, build them with helper agents, check them, make the GIF.

## Set up

Read the project first: its stack, design tokens, icon set, router, where release notes live and
what its CI runs. The templates assume React, Vite, TypeScript, Tailwind and shadcn token names
(`--background`, `--card`, `--muted`, `--foreground`, `--primary`…); map them to the project's own.
Copy from `templates/` and adapt; never paste a template unread.

1. **Notes.** One JSON file per change, so branches never conflict:
   `<notes dir>/<YYYY-MM-DD>-<slug>.json` with `date`, `title`, `items: [{ type: feature |
   improvement | fix, description }]`, optional `technicalNotes` (developer-only) and `demo`. A
   project with a `CHANGELOG.md` keeps it and adds the folder for new entries; the window lists the
   folder week by week above the older releases.
2. **The kit.** Copy `stageshow/kit/` from this skill into the app, in a folder whose path contains `/kit/`
   (for example `src/vendor/stageshow/kit/`) with its LICENSE beside it: stageshow's film checks
   recognise kit stylesheets by that segment. Exclude it from the linter.
3. **Notes into the browser.** `templates/whats-new-fragments.ts` is a Vite plugin serving
   `virtual:whats-new-fragments` with only `version`, `date`, `title`, `items` and `demo`, so
   developer notes never ship. Register it in `vite.config.ts` and the Vitest config, and copy the
   `.d.ts`.
4. **Grouping and the window.** `templates/releases.ts` turns notes into weeks (newest first) and a
   highlight per note with a `demo`. `feature-tiles.tsx` is the card every surface shares: a soft
   grey tile, no border, the feature's name in bold running into its description, and
   `FeatureTileGrid` lays tiles in rows that alternate a smaller and a larger count, words on top
   (scene fading out at the foot) in the rows with fewer tiles. A tile shows two lines of its note; a
   longer note gets **Read more**, which morphs the tile (a view transition, `feature-tiles.css`)
   into a full-width tile with the whole note and a bigger scene, its neighbours sliding to make
   room; **Show less** morphs it back. Not an accordion: the tile itself grows. In the carousel the
   tile keeps its size, the scene shrinks and the note scrolls. `release-list.tsx` renders each
   week's tiles (rows of one and two) above its New / Improved / Fixed lists. Load the list lazily
   from the What's new dialog (`lazy(() => import(...))` inside a `Suspense`), in a scroll area.
   The templates import shadcn parts from `@/components/ui` and icons from `lucide-react`: point
   them at the project's own.
5. **Announce new features.** `whats-new-announcer.tsx` goes in the app shell next to the What's
   new dialog (`<WhatsNewAnnouncer onOpenChangelog={…} />`). On load it compares the newest note
   with a scene (`virtual:whats-new-latest`, served by the same Vite plugin) with the date the person
   last saw (`whats-new-seen.ts`, localStorage), and if there is something newer it opens a modal
   carousel (`whats-new-carousel.tsx`, lazy): one feature tile per slide, dots, previous / Next,
   arrow keys, "See all changes" opening the dialog and "Got it" on the last slide, which records
   the date. A first visit records the date without showing anything, so new users and test
   renders are not greeted with old news. Rename the storage key to the product's.
6. **Scenes.** `templates/scenes/`: `index.ts` finds every `scenes/<id>/index.tsx` by its folder
   name; `look.css` maps the product's tokens onto stageshow's and keeps scenes dark in a light
   app; `app-window.tsx` is the product's frame (restyle its rail, title bar and page bar to the
   real app); `example/` is a complete scene to copy.
7. **The summary page.** `templates/release-bento.tsx`, on a dev-only route or query
   (`?release-bento`): a centered heading over `FeatureTileGrid` in rows of two and three. `?release-bento&scene=<id>`
   shows one scene alone, for filming. In the app's entry, before rendering, add
   `if (isReleaseBento && params.has('record')) installVirtualClock({ fps: Number(params.get('record')) || 12 })`
   (from the kit's `clock`), which the GIF script needs.
8. **CI.** Run `scripts/check-fragment-demos.mjs` on the notes a PR adds: a note with a `feature`
   item must say `"demo": "<scene id>"` or `"demo": false`. Add a test that every named `demo`
   exists in `SCENES` and that each scene renders (stub `ResizeObserver` and `IntersectionObserver`
   in jsdom).
9. **Write it down** in the project's agent instructions: notes and scenes are made with this skill.

## One change

1. Write the note for the people who use the product: what they can now do, not how it was built.
   Start each item with an emoji.
2. A visible feature gets a scene; a fix, a speed-up or plumbing gets `"demo": false`.
3. Build the scene by following `helper-brief.md` yourself, film it until the gate passes, and look
   at it in the What's new window at its real size.

## Release (`/visual-changelog release`)

1. **Find the work:** notes added since the last release
   (`git diff --name-only --diff-filter=A <release branch>...HEAD -- <notes dir>`) that have a
   `feature` item and no scene. Show the list with an estimate (20 to 40 minutes of agent time per
   scene) and ask which to make.
2. **Branch**, start the dev server, pick a scene id per note (kebab-case, after the feature).
3. **Split across three helper agents,** one product area each, so one helper varies related
   scenes. Give each `helper-brief.md` (fill in the project's paths), its `id ← note` pairs and the
   port. The brief's film lock lets them run at once.
4. **Check every scene yourself:** `scripts/film-scenes.sh <port>` films each with stageshow's
   rehearsal gate; then open the summary page and the What's new window and look. Send back
   anything that looks generated, repeats another scene, or claims more than the note says.
5. **Make the GIF:** `node scripts/make-gif.mjs --port <port> --theme-key <the app's theme storage
   key>` writes `.context/whats-new.gif` (about 1 to 3 MB), stepping down in width until it is
   under 12 MB. Look at a frame of it.
6. **Gate and review** with the project's CI command and its reviewer, then report: the GIF, a
   screenshot of the window, the scenes made, what each simplified from the real screen, the PR.
   The person posts the GIF in Slack.

## What makes a scene good

Most of it is stageshow's own rules; read `stageshow/SKILL.md` and its references. On top of them:

- The product's real labels, layout and icons, read from the screen's code. Real words only on
  what the note is about (3 to 7 strings); quiet bars everywhere else.
- Pure illustration: no app components, no data fetching, nothing that can break when the app does.
- One story per note. Scenes about one area differ in object and gesture, so a week of them does
  not look like one clip repeated.
- Leave a shipped scene as it is. It shows that week's change, not today's screen.
