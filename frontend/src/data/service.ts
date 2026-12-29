import { filterContent } from '../../../shared/visibility.mjs';
import { API, SITE_TIER } from '../lib/env';
import type { Content, CourseStats, EntityKind, Inquiry, InquiryInput, InquiryStatus, Slide, Tier } from '../types';

export interface DataService {
  readonly live: boolean;
  session(): Promise<Tier>;
  login(email: string, password: string): Promise<Tier>;
  logout(): void;
  load(role: Tier): Promise<Content>;
  patch(kind: EntityKind, id: string, data: object): Promise<void>;
  reorder(moduleId: string, slideIds: string[]): Promise<void>;
  addSlide(moduleId: string, slide: Slide): Promise<void>;
  removeSlide(id: string): Promise<void>;
  submitInquiry(data: InquiryInput): Promise<void>;
  inquiries(): Promise<Inquiry[]>;
  setInquiryStatus(id: string, status: InquiryStatus): Promise<void>;
  progress(courseId: string, percent: number, launch: boolean): Promise<void>;
  stats(): Promise<CourseStats[]>;
  reset(): Promise<void>;
}

const read = <T,>(k: string, fallback: T): T => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; } };
const memory = new Map<string, unknown>();
const write = (k: string, v: unknown) => { memory.set(k, v); try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* Storage is full or blocked. The value stays in memory for this visit. */ } };
const get = <T,>(k: string, fallback: T): T => (memory.has(k) ? (memory.get(k) as T) : read(k, fallback));

/** Static mode. Everything lives in this browser. */
class LocalService implements DataService {
  readonly live = false;
  private content: Content | null = null;
  private async all() {
    if (!this.content) {
      const saved = get<Content | null>('ua-content', null);
      const seed = (await import('./seed.json')).default as unknown as Content;
      this.content = saved?.version === seed.version ? saved : structuredClone(seed);
    }
    return this.content;
  }
  private save() { write('ua-content', this.content); }
  async session() { return SITE_TIER; }
  async login(): Promise<Tier> { throw new Error('Sign-in needs the backend. This site is running in static demo mode.'); }
  logout() { /* No session in static mode. */ }
  async load(role: Tier) { return structuredClone(filterContent(await this.all(), role)); }
  async patch(kind: EntityKind, id: string, data: object) {
    const c = await this.all(), mods = c.courses.flatMap((x) => x.modules);
    const list: { id: string }[] = kind === 'courses' ? c.courses : kind === 'sections' ? c.sections : kind === 'modules' ? mods : mods.flatMap((m) => m.slides);
    const item = list.find((x) => x.id === id); if (!item) throw new Error('That item no longer exists. Reload the page.');
    Object.assign(item, data); this.save();
  }
  private async module(id: string) { const m = (await this.all()).courses.flatMap((x) => x.modules).find((x) => x.id === id); if (!m) throw new Error('That module no longer exists.'); return m; }
  async reorder(moduleId: string, ids: string[]) { const m = await this.module(moduleId); m.slides.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)); this.save(); }
  async addSlide(moduleId: string, slide: Slide) { (await this.module(moduleId)).slides.push(slide); this.save(); }
  async removeSlide(id: string) { (await this.all()).courses.forEach((c) => c.modules.forEach((m) => { m.slides = m.slides.filter((s) => s.id !== id); })); this.save(); }
  async submitInquiry(data: InquiryInput) { write('ua-inquiries', [{ ...data, id: crypto.randomUUID(), status: 'new', createdAt: new Date().toISOString() }, ...get<Inquiry[]>('ua-inquiries', [])]); }
  async inquiries() { return get<Inquiry[]>('ua-inquiries', []); }
  async setInquiryStatus(id: string, status: InquiryStatus) { write('ua-inquiries', get<Inquiry[]>('ua-inquiries', []).map((i) => (i.id === id ? { ...i, status } : i))); }
  async progress(courseId: string, percent: number, launch: boolean) {
    const p = get<Record<string, { launches: number; best: number }>>('ua-progress', {}), c = p[courseId] ?? { launches: 0, best: 0 };
    write('ua-progress', { ...p, [courseId]: { launches: c.launches + (launch ? 1 : 0), best: Math.max(c.best, percent) } });
  }
  async stats() { return Object.entries(get<Record<string, { launches: number; best: number }>>('ua-progress', {})).map(([courseId, v]) => ({ courseId, launches: v.launches, averageProgress: v.best })); }
  async reset() { for (const k of ['ua-content', 'ua-inquiries', 'ua-progress']) { memory.delete(k); try { localStorage.removeItem(k); } catch { /* ignore */ } } this.content = null; }
}

/** Live mode. The server decides what each role may read or change. */
class ApiService implements DataService {
  readonly live = true;
  private token = read<string | null>('ua-token', null);
  private client = get<string>('ua-client', '') || crypto.randomUUID();
  constructor() { write('ua-client', this.client); }
  private async call<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
    let r: Response;
    try {
      r = await fetch(`${API}/api${path}`, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    } catch { throw new Error('The server cannot be reached. Check your connection and try again.'); }
    const data = r.status === 204 ? null : await r.json().catch(() => null);
    if (!r.ok) throw new Error((data as { error?: string } | null)?.error || `Request failed (${r.status}).`);
    return data as T;
  }
  async session(): Promise<Tier> { if (!this.token) return 'public'; try { return (await this.call<{ role: Tier }>('/auth/me')).role; } catch { this.logout(); return 'public'; } }
  async login(email: string, password: string) { const r = await this.call<{ token: string; role: Tier }>('/auth/login', 'POST', { email, password }); this.token = r.token; write('ua-token', r.token); return r.role; }
  logout() { this.token = null; memory.delete('ua-token'); try { localStorage.removeItem('ua-token'); } catch { /* ignore */ } }
  load(role: Tier) { return this.call<Content>(`/content?as=${role}`); }
  patch(kind: EntityKind, id: string, data: object) { return this.call<void>(`/${kind}/${id}`, 'PATCH', data); }
  reorder(moduleId: string, slideIds: string[]) { return this.call<void>(`/modules/${moduleId}/order`, 'PUT', { slideIds }); }
  addSlide(moduleId: string, slide: Slide) { return this.call<void>(`/modules/${moduleId}/slides`, 'POST', slide); }
  removeSlide(id: string) { return this.call<void>(`/slides/${id}`, 'DELETE'); }
  submitInquiry(data: InquiryInput) { return this.call<void>('/inquiries', 'POST', data); }
  inquiries() { return this.call<Inquiry[]>('/inquiries'); }
  setInquiryStatus(id: string, status: InquiryStatus) { return this.call<void>(`/inquiries/${id}`, 'PATCH', { status }); }
  progress(courseId: string, percent: number, launch: boolean) { return this.call<void>('/progress', 'POST', { clientId: this.client, courseId, percent, launch }); }
  stats() { return this.call<CourseStats[]>('/stats'); }
  async reset() { throw new Error('Reset the live database with “npm run seed -- --force” on the server.'); }
}
export const service: DataService = API ? new ApiService() : new LocalService();
