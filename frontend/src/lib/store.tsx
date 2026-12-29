import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { service } from '../data/service';
import type { Content, EntityKind, Tier } from '../types';

interface Store {
  content: Content; granted: Tier; role: Tier; setRole: (r: Tier) => void; editing: boolean;
  reload: () => Promise<void>; patch: (kind: EntityKind, id: string, data: object) => Promise<boolean>;
  run: (work: () => Promise<unknown>, done?: string) => Promise<boolean>; signIn: (e: string, p: string) => Promise<void>; signOut: () => void; toast: string;
}
const Ctx = createContext<Store | null>(null);
export const useStore = () => { const s = useContext(Ctx); if (!s) throw new Error('Store is missing'); return s; };

export function StoreProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<Content | null>(null);
  const [granted, setGranted] = useState<Tier>('public');
  const [role, setRoleState] = useState<Tier>('public');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const fetchAs = useCallback(async (r: Tier) => { setContent(await service.load(r)); setRoleState(r); }, []);
  const start = useCallback(async () => {
    setError('');
    try { const g = await service.session(); setGranted(g); await fetchAs(g); } catch (e) { setError((e as Error).message); }
  }, [fetchAs]);
  useEffect(() => { void start(); }, [start]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 3200); return () => clearTimeout(t); }, [toast]);

  const run = useCallback(async (work: () => Promise<unknown>, done?: string) => {
    try { await work(); if (done) setToast(done); return true; } catch (e) { setToast((e as Error).message); return false; }
  }, []);
  const reload = useCallback(() => fetchAs(role), [fetchAs, role]);
  const value = useMemo<Store | null>(() => content && ({
    content, granted, role, editing: role === 'admin', reload, run, toast,
    setRole: (r) => { void run(() => fetchAs(r)); },
    patch: (kind, id, data) => run(async () => { await service.patch(kind, id, data); await reload(); }, 'Saved'),
    signIn: async (e, p) => { const g = await service.login(e, p); setGranted(g); await fetchAs(g); },
    signOut: () => { service.logout(); setGranted('public'); void run(() => fetchAs('public'), 'Signed out'); },
  }), [content, granted, role, reload, run, toast, fetchAs]);

  if (error) return <main className="center"><h1>The academy could not load</h1><p>{error}</p><button className="btn primary" onClick={() => void start()}>Try again</button></main>;
  if (!value) return <main className="center" aria-busy="true"><p>Loading courses…</p></main>;
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
