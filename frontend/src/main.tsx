import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Admin } from './components/Admin';
import { Catalog } from './components/Catalog';
import { Enroll } from './components/Enroll';
import { About, Corporate, Explore, Home, Login } from './components/Pages';
import { Shell } from './components/Shell';
import { useRoute } from './lib/router';
import { StoreProvider, useStore } from './lib/store';
import { Player } from './player/Player';
import './styles.css';

function App() {
  const { parts, query } = useRoute(), { toast } = useStore(), page = parts[0] ?? '';
  useEffect(() => { if (page !== 'courses') scrollTo(0, 0); document.title = `${({ courses: 'Courses | ', explore: 'Building explorer | ', about: 'About | ', corporate: 'Corporate training | ', enroll: 'Enrol | ', admin: 'Dashboard | ', login: 'Sign in | ', present: 'Presentation | ' } as Record<string, string>)[page] ?? ''}Umbracullam Academy`; }, [page]);
  const view = { '': <Home />, courses: <Catalog query={query} openId={parts[1]} />, explore: <Explore />, about: <About />, corporate: <Corporate />, enroll: <Enroll key={query.toString()} query={query} />, admin: <Admin />, login: <Login /> }[page];
  return <>{page === 'present' && parts[1] ? <Player key={parts[1]} courseId={parts[1]} slideId={parts[2]} /> : <Shell page={page}>{view ?? <div className="center"><h1>This page does not exist</h1><p>The link may be old or mistyped.</p><a className="btn primary" href="#/">Go to the home page</a></div>}</Shell>}<div className="toast" role="status">{toast && <span>{toast}</span>}</div></>;
}
createRoot(document.getElementById('root')!).render(<StrictMode><StoreProvider><App /></StoreProvider></StrictMode>);
