import { useEffect, useState, type ReactNode } from 'react';
import { service } from '../data/service';
import { go } from '../lib/router';
import { useStore } from '../lib/store';
import type { Tier } from '../types';
import { Icon } from './Icon';

export const TIER: Record<Tier, string> = { public: 'Public', member: 'Member only', admin: 'Admin only' };
const order: Tier[] = ['public', 'member', 'admin'];
/** Admins can change who sees an item, wherever that item appears. */
export function VisibilityTag({ value, onChange, name }: { value: Tier; onChange: (t: Tier) => void; name: string }) {
  const { editing } = useStore(); if (!editing) return null;
  return <label className={`vis v-${value}`}><span className="sr">Who can see {name}</span><select value={value} onChange={(e) => onChange(e.target.value as Tier)} onClick={(e) => e.stopPropagation()}>{order.map((t) => <option key={t} value={t}>{TIER[t]}</option>)}</select></label>;
}
const Mark = () => <svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M3 15C5 7 10.5 4 16 4s11 3 13 11z" fill="var(--accent)" stroke="none" /><path d="M16 15v13M9 28h14M9.5 15L16 21l6.5-6" /></svg>;
export function Shell({ children, page }: { children: ReactNode; page: string }) {
  const { content, granted, role, setRole, signOut } = useStore();
  const [open, setOpen] = useState(false), [q, setQ] = useState('');
  useEffect(() => { setOpen(false); }, [page]);
  const links: [string, string][] = [['courses', 'Courses'], ['explore', 'Building explorer'], ['corporate', 'Corporate training'], ['about', 'About']];
  const search = () => go(`courses${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  return <>
    <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
    {granted === 'admin' && <div className="rolebar"><span>{service.live ? 'Signed in as Admin' : 'Admin workspace, saved in this browser'}</span>
      <div role="group" aria-label="Preview the site as">{[...order].reverse().map((r) => <button key={r} aria-pressed={r === role} onClick={() => setRole(r)}>Preview as {r[0].toUpperCase() + r.slice(1)}</button>)}</div>
      {role === 'admin' && <a href="#/admin">Dashboard</a>}</div>}
    <header className="nav">
      <a className="brand" href="#/"><Mark /><span>Umbracullam Academy</span></a>
      <button className="icon-btn burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name={open ? 'close' : 'menu'} /></button>
      <nav className={open ? 'open' : ''} aria-label="Main">
        {links.map(([h, l]) => <a key={h} href={`#/${h}`} aria-current={page === h ? 'page' : undefined}>{l}</a>)}
        <select aria-label="Go to a discipline" value="" onChange={(e) => go(`courses?discipline=${e.target.value}`)}><option value="" disabled>Disciplines</option>{content.disciplines.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
        <span className="nav-search"><Icon name="search" size={16} /><input type="search" placeholder="Search courses" aria-label="Search courses" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') search(); }} /></span>
        {service.live && (granted === 'public' ? <a href="#/login">Sign in</a> : <button className="linkish" onClick={signOut}>Sign out</button>)}
        <a className="btn primary" href="#/enroll">Book a free demo</a>
      </nav>
    </header>
    <main id="main" tabIndex={-1}>{children}</main>
    <footer className="foot"><div><strong>Umbracullam Academy</strong><p>BIM training by discipline, on coordinated building models.</p></div><div><a href="#/courses">Courses</a><a href="#/explore">Building explorer</a><a href="#/corporate">Corporate training</a></div><div><a href="#/about">About</a><a href="#/enroll">Enrol or book a demo</a></div>
      <p className="fine">Autodesk, Revit, Navisworks, AutoCAD, BIM 360 and Dynamo are trademarks of Autodesk, Inc. Umbracullam Academy does not claim affiliation or endorsement.</p></footer>
  </>;
}
