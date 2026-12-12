import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

const MODULE_ID = 'virtual:whats-new-fragments';
const RESOLVED_ID = `\0${MODULE_ID}`;

/**
 * What's new reads the changelog fragments in the browser. This module hands it only the fields it
 * shows, so a fragment's developer-only `technicalNotes` never ship in the client bundle.
 */
export function whatsNewFragments(root: string): Plugin {
  const dir = path.join(root, 'src/data/changelog.d');
  return {
    name: 'whats-new-fragments',
    resolveId: (id) => (id === MODULE_ID ? RESOLVED_ID : null),
    load(id) {
      if (id !== RESOLVED_ID) return null;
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
      return `export default ${JSON.stringify(fragments)};`;
    },
  };
}
