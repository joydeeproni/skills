declare module 'virtual:whats-new-fragments' {
  const fragments: import('./releases').Fragment[];
  export default fragments;
}

declare module 'virtual:whats-new-latest' {
  const latestSceneDate: string | null;
  export default latestSceneDate;
}
