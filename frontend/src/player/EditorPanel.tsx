import { useEffect, useState } from 'react';
import { service } from '../data/service';
import { useStore } from '../lib/store';
import { Icon } from '../components/Icon';
import type { Module, Slide, Tier, Transition } from '../types';

export function EditorPanel({ module, slide, onGo, onPreview, onClose }: { module: Module; slide: Slide; onGo: (id: string) => void; onPreview: () => void; onClose: () => void }) {
  const { patch, run, reload } = useStore();
  const [d, setD] = useState(slide), [drag, setDrag] = useState<string | null>(null), [confirm, setConfirm] = useState(false);
  useEffect(() => { setD(slide); setConfirm(false); }, [slide]);
  const dirty = JSON.stringify(d) !== JSON.stringify(slide), ids = module.slides.map((s) => s.id);
  const set = (x: Partial<Slide>) => setD({ ...d, ...x });
  const order = (next: string[]) => run(async () => { await service.reorder(module.id, next); await reload(); }, 'Order saved');
  const move = (id: string, to: number) => { const n = ids.filter((x) => x !== id); n.splice(Math.max(0, to), 0, id); void order(n); };
  const add = () => {
    const s: Slide = { id: `slide-${crypto.randomUUID().slice(0, 8)}`, title: 'New slide', steps: [{ text: 'First point' }], visual: { type: 'scene', scene: 'plenum', camera: 'hero', layers: ['architecture', 'structure', 'mechanical', 'electrical', 'plumbing', 'fire', 'elv'] }, takeaway: '', notes: '', duration: 30, transition: 'fade', animate: true, visibility: 'admin' };
    void run(async () => { await service.addSlide(module.id, s); onGo(s.id); await reload(); }, 'Slide added as Admin only');
  };
  const remove = () => { const near = ids[ids.indexOf(slide.id) + 1] ?? ids[ids.indexOf(slide.id) - 1]; void run(async () => { onGo(near); await service.removeSlide(slide.id); await reload(); }, 'Slide deleted'); };
  return (
    <aside className="editor" aria-label="Slide editor">
      <header><h2>Edit slide</h2><button className="icon-btn" aria-label="Close editor" onClick={onClose}><Icon name="close" /></button></header>
      <div className="editor-body">
        <label>Title<input value={d.title} onChange={(e) => set({ title: e.target.value })} /></label>
        <fieldset><legend>Steps</legend>
          {d.steps.map((s, i) => <div className="step-row" key={i}><textarea rows={2} aria-label={`Step ${i + 1}`} value={s.text} onChange={(e) => set({ steps: d.steps.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)) })} /><button className="icon-btn" aria-label={`Delete step ${i + 1}`} onClick={() => set({ steps: d.steps.filter((_, j) => j !== i) })}><Icon name="trash" size={16} /></button></div>)}
          <button className="btn small" onClick={() => set({ steps: [...d.steps, { text: '' }] })}>Add step</button>
        </fieldset>
        <label>Key takeaway<textarea rows={2} value={d.takeaway} onChange={(e) => set({ takeaway: e.target.value })} /></label>
        <label>Speaker notes<textarea rows={5} value={d.notes} onChange={(e) => set({ notes: e.target.value })} /></label>
        <div className="two">
          <label>Duration (seconds)<input type="number" min={5} max={600} value={d.duration} onChange={(e) => set({ duration: Number(e.target.value) })} onBlur={() => set({ duration: Math.min(600, Math.max(5, d.duration || 30)) })} /></label>
          <label>Transition<select value={d.transition} onChange={(e) => set({ transition: e.target.value as Transition })}><option value="fade">Fade</option><option value="push">Push</option><option value="zoom">Zoom</option><option value="none">None</option></select></label>
          <label>Visible to<select value={d.visibility} onChange={(e) => set({ visibility: e.target.value as Tier })}><option value="public">Public</option><option value="member">Member only</option><option value="admin">Admin only</option></select></label>
          <label className="check"><input type="checkbox" checked={d.animate} onChange={(e) => set({ animate: e.target.checked })} />Reveal step by step</label>
        </div>
        <div className="row"><button className="btn primary" disabled={!dirty || d.duration < 5} onClick={() => { const { id: _id, ...data } = d; void patch('slides', slide.id, data); }}>Save slide</button><button className="btn" disabled={!dirty} onClick={() => setD(slide)}>Discard</button><button className="btn" onClick={onPreview} title="Plays the saved version">Preview transition</button></div>
        <h3>Slides in this module</h3>
        <ol className="order">{module.slides.map((s, i) => (
          <li key={s.id} draggable className={`${s.id === slide.id ? 'cur' : ''} ${drag === s.id ? 'drag' : ''}`} onDragStart={(e) => { setDrag(s.id); e.dataTransfer.effectAllowed = 'move'; }} onDragEnd={() => setDrag(null)} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (drag && drag !== s.id) move(drag, i); setDrag(null); }}>
            <Icon name="grip" size={16} /><button className="name" onClick={() => onGo(s.id)}>{s.title}</button>
            <button className="icon-btn" aria-label={`Move ${s.title} up`} disabled={!i} onClick={() => move(s.id, i - 1)}><Icon name="up" size={16} /></button><button className="icon-btn" aria-label={`Move ${s.title} down`} disabled={i === ids.length - 1} onClick={() => move(s.id, i + 1)}><Icon name="down" size={16} /></button>
          </li>))}</ol>
        <div className="row"><button className="btn" onClick={add}>Add slide</button>{confirm ? <><button className="btn danger" onClick={remove}>Delete this slide</button><button className="btn" onClick={() => setConfirm(false)}>Keep it</button></> : <button className="btn" disabled={ids.length < 2} onClick={() => setConfirm(true)}>Delete slide</button>}</div>
      </div>
    </aside>
  );
}
