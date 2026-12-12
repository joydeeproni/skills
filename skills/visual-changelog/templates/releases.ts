import { CHANGELOG } from '@/changelog';

export type ItemType = 'feature' | 'improvement' | 'fix';
export type HighlightKind = 'new' | 'changed' | 'fixed';

export type Highlight = {
  key: string;
  kind: HighlightKind;
  title: string;
  note: string;
  /** An id in `SCENES`. */
  demo: string;
};

export type ReleaseItem = { key: string; type?: ItemType; text: string };

export type Release = {
  key: string;
  title: string;
  /** ISO date the release is filed under: a fragment week's Monday, or a release's own date. */
  date: string;
  highlights: Highlight[];
  items: ReleaseItem[];
};

export type Fragment = {
  version: string;
  date: string;
  title: string;
  items: { type: ItemType; description: string }[];
  /** The scene's id in `SCENES`, or false for a feature with nothing to show. */
  demo?: string | false;
};

const ITEM_ORDER: ItemType[] = ['feature', 'improvement', 'fix'];
const KIND_OF: Record<ItemType, HighlightKind> = {
  feature: 'new',
  improvement: 'changed',
  fix: 'fixed',
};

const longDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
export const formatDate = (isoDate: string) => longDate.format(new Date(`${isoDate}T00:00:00Z`));

export function weekOf(isoDate: string): string {
  const day = new Date(`${isoDate}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  return day.toISOString().slice(0, 10);
}

function newestFirst(a: Fragment, b: Fragment): number {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return a.version < b.version ? 1 : -1;
}

function highlightOf(fragment: Fragment): Highlight | null {
  if (!fragment.demo) return null;
  const lead = fragment.items.find((item) => item.type === 'feature') ?? fragment.items[0];
  return {
    key: fragment.version,
    kind: KIND_OF[lead.type],
    title: fragment.title,
    note: lead.description,
    demo: fragment.demo,
  };
}

/** Fragments grouped into one release per week, newest week first. */
export function fragmentWeeks(fragments: Fragment[]): Release[] {
  const weeks = new Map<string, Fragment[]>();
  for (const fragment of [...fragments].sort(newestFirst)) {
    const week = weekOf(fragment.date);
    weeks.set(week, [...(weeks.get(week) ?? []), fragment]);
  }
  return [...weeks].map(([week, inWeek]) => ({
    key: week,
    title: `Week of ${formatDate(week)}`,
    date: week,
    highlights: inWeek.map(highlightOf).filter((h): h is Highlight => h !== null),
    items: ITEM_ORDER.flatMap((type) =>
      inWeek.flatMap((f) =>
        f.items.flatMap((item, i) =>
          item.type === type ? [{ key: `${f.version}-${i}`, type, text: item.description }] : [],
        ),
      ),
    ),
  }));
}

export function earlierReleases(): Release[] {
  return CHANGELOG.map((entry) => ({
    key: entry.version,
    title: `v${entry.version}${entry.title ? ` — ${entry.title}` : ''}`,
    date: entry.date,
    highlights: [],
    items: entry.changes.map((text, i) => ({ key: `${entry.version}-${i}`, text })),
  }));
}
