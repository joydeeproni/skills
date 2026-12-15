import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

const MODULE_ID = 'virtual:whats-new-fragments';
const RESOLVED_ID = `\0${MODULE_ID}`;
const LATEST_ID = 'virtual:whats-new-latest';
const RESOLVED_LATEST_ID = `\0${LATEST_ID}`;

/**
 * What's new reads the changelog fragments in the browser. This module hands it only the fields it
 * shows, so a fragment's developer-only `technicalNotes` never ship in the client bundle.
 * `virtual:whats-new-latest` is just the newest date with a scene, small enough for the app shell
 * to decide on load whether to announce an update without pulling in every fragment.
 */
export function whatsNewFragments(root: string): Plugin {
  const dir = path.join(root, 'src/data/changelog.d');
  return {
    name: 'whats-new-fragments',
    resolveId: (id) =>
      id === MODULE_ID ? RESOLVED_ID : id === LATEST_ID ? RESOLVED_LATEST_ID : null,
    load(id) {
      if (id !== RESOLVED_ID && id !== RESOLVED_LATEST_ID) return null;
      const fragments = readdirSync(dir)
        .filter((file) => file.endsWith('.json'))
        .map((file) => {
          this.addWatchFile(path.join(dir, file));
          const { date, title, items, demo } = JSON.parse(
            readFileSync(path.join(dir, file), 'utf8'),
          );
          return {
            version: file.slice(0, -'.json'.length),
            date,
            title,
            items: items.map(({ type, description }: { type: string; description: string }) => ({
              type,
              description,
            })),
            ...(demo === undefined ? {} : { demo }),
          };
        });
      if (id === RESOLVED_LATEST_ID) {
        const dates = fragments.filter((f) => f.demo).map((f) => f.date as string);
        const latest = dates.length ? dates.sort().at(-1) : null;
        return `export default ${JSON.stringify(latest)};`;
      }
      return `export default ${JSON.stringify(fragments)};`;
    },
  };
}
