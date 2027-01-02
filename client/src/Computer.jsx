import { useEffect, useState } from 'react';
import { work } from './content.js';
import './computer.css';

const isVideo = f => f.endsWith('.mp4');
const names = Object.keys(work);

export default function Computer({ onBack }) {
  const [folder, setFolder] = useState(null);
  const [view, setView] = useState(null);
  const [missing, setMissing] = useState({});
  const [n, setN] = useState(0);
  const [added, setAdded] = useState([]);
  useEffect(() => { fetch('/api/works').then(r => (r.ok ? r.json() : [])).then(setAdded).catch(() => {}); }, []);
  const skip = file => setMissing(m => ({ ...m, [file]: true }));

  const all = names.flatMap(k => [...added.filter(w => w.category === k), ...work[k]].map(w => ({ ...w, cat: k }))).filter(w => !missing[w.file]);
  const now = all.length ? all[n % all.length] : null;
  const next = () => setN(i => i + 1);
  const items = folder ? all.filter(w => w.cat === folder) : [];
  const back = () => (view ? setView(null) : folder ? setFolder(null) : onBack());

  // photos change after 4 seconds, videos change when they end
  useEffect(() => {
    if (!now || isVideo(now.file) || folder || view) return;
    const t = setTimeout(next, 4000);
    return () => clearTimeout(t);
  }, [n, now?.file, folder, view]);

  return (
    <div className="pc">
      <button className="pc-back" onClick={back}>&larr; {view || folder ? 'Back' : 'Room'}</button>
      <div className="pc-screen">
        <div className="pc-boot"><img src="/logo.png" alt="" /><i /></div>
        <div className="pc-bg"><b /><b /><b /><img src="/hero.webp" alt="" onError={e => e.target.remove()} /></div>

        <header>
          <img src="/logo.png" alt="Davenix" />
          <nav>
            <button className={!folder ? 'on' : ''} onClick={() => { setFolder(null); setView(null); }}>Home</button>
            {names.map(k => <button key={k} className={folder === k ? 'on' : ''} onClick={() => { setFolder(k); setView(null); }}>{k}</button>)}
          </nav>
        </header>

        {!folder && (
          <main className="pc-home">
            {now && (
              <div className="pc-top">
                <div className="pc-player" key={now.file + n} onClick={() => setView(now)}>
                  {isVideo(now.file)
                    ? <video src={now.file} autoPlay muted playsInline loop={all.length === 1} onEnded={next} onError={() => skip(now.file)} />
                    : <img src={now.file} alt="" onError={() => skip(now.file)} />}
                  <span>{now.cat} &middot; {now.title}</span>
                </div>
                <ul>
                  {all.slice(0, 8).map((w, i) => (
                    <li key={w.file}><button className={w.file === now.file ? 'on' : ''} onClick={() => setN(i)}>{w.title}<small>{w.cat}</small></button></li>
                  ))}
                </ul>
              </div>
            )}
            <div className="pc-rail">
              <div>
                {[...names, ...names].map((k, i) => (
                  <button key={i} onClick={() => setFolder(k)}>
                    <img src={`/work/covers/${k.toLowerCase()}.jpg`} alt="" onError={e => e.target.remove()} />
                    {k}
                  </button>
                ))}
              </div>
            </div>
          </main>
        )}

        {folder && (
          <main className="pc-grid" key={folder}>
            {items.length === 0 && <p>New work coming soon</p>}
            {items.map((w, i) => (
              <button key={w.file} style={{ animationDelay: `${i * 0.08}s` }} onClick={() => setView(w)}>
                {isVideo(w.file)
                  ? <video src={w.file} autoPlay muted loop playsInline onError={() => skip(w.file)} />
                  : <img src={w.file} alt="" onError={() => skip(w.file)} />}
                {w.title}
              </button>
            ))}
          </main>
        )}

        {view && (
          <div className="pc-view">
            {isVideo(view.file) ? <video src={view.file} controls autoPlay playsInline /> : <img src={view.file} alt={view.title} />}
          </div>
        )}
      </div>
    </div>
  );
}

