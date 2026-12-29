import { useSyncExternalStore } from 'react';
/** Hash routes work on GitHub Pages without any server rewrite. */
const sub = (f: () => void) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); };
export function useRoute() {
  const hash = useSyncExternalStore(sub, () => location.hash);
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?');
  return { parts: path.split('/').filter(Boolean), query: new URLSearchParams(query) };
}
export const go = (path: string) => { location.hash = '#/' + path; };
