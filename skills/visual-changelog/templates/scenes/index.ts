import type { ComponentType } from 'react';

const sceneModules = import.meta.glob<ComponentType>('./*/index.tsx', {
  eager: true,
  import: 'default',
});

/** Every What's new scene, by its folder name, which is the id a changelog fragment names in `demo`. */
export const SCENES: Record<string, ComponentType> = Object.fromEntries(
  Object.entries(sceneModules).map(([path, scene]) => [path.split('/')[1], scene]),
);
