// VuePress derives paths from the source tree. Titles are display text only.
export function orderChapters<T extends {path:string}>(pages:T[]) {
  return pages
    .filter(({path}) => /^\/guide\/ch\d{2,}\/(?:[^/]+\.html)?$/.test(path))
    .sort((a, b) => a.path.localeCompare(b.path, 'zh', { numeric: true }))
}
