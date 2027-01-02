import { useEffect, useState } from 'react';
import './admin.css';

const cats = ['Reels', 'Edits', 'Motion', 'PPT', 'Cards', 'Designs'];
const stages = ['New', 'In progress', 'Review', 'Done'];

function Dashboard({ data }) {
  const { works, leads, projects } = data;
  const months = [...Array(6)].map((_, i) => {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 5 + i);
    return [d.toLocaleString('en', { month: 'short' }), leads.filter(l => new Date(l.createdAt).toDateString().slice(4, 7) === d.toDateString().slice(4, 7) && new Date(l.createdAt).getFullYear() === d.getFullYear()).length];
  });
  const byService = cats.map(c => [c, leads.filter(l => l.service === c).length]).filter(x => x[0] !== 'Reels');
  const top = list => Math.max(1, ...list.map(x => x[1]));
  const done = projects.filter(p => p.status === 'Done').length;
  const pct = projects.length ? Math.round(done / projects.length * 100) : 0;
  return (<>
    <div className="stats">
      {[['Works', works.length], ['Enquiries', leads.length], ['Not replied', leads.filter(l => !l.replied).length], ['Ongoing', projects.length - done]].map(([t, n]) => <div className="box" key={t}><small>{t}</small><strong>{n}</strong></div>)}
    </div>
    <div className="charts">
      <div className="box"><b>Enquiries, last 6 months</b><div className="cols">{months.map(([m, n]) => <div key={m}><span>{n}</span><i style={{ height: `${n / top(months) * 100}px` }} />{m}</div>)}</div></div>
      <div className="box"><b>By service</b>{byService.map(([c, n]) => <div className="bar" key={c}><span>{c}</span><i style={{ width: `${n / top(byService) * 60}%` }} />{n}</div>)}</div>
      <div className="box"><b>Projects completed</b><div className="donut" style={{ '--p': `${pct}%` }}><span>{pct}%</span></div></div>
    </div>
  </>);
}

function Lead({ l, run, remove, setMsg }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('Thank you for reaching out. ');
  const [items, setItems] = useState([]);
  const [notes, setNotes] = useState('50% advance to start. Valid for 15 days.');
  const [busy, setBusy] = useState(false);
  const edit = (i, k, v) => setItems(items.map((it, n) => (n === i ? { ...it, [k]: v } : it)));
  const total = items.reduce((s, i) => s + i.qty * i.rate, 0);
  async function send() {
    if (!window.confirm(`Send this email to ${l.email}?`)) return;
    setBusy(true); setMsg('Sending...');
    if (await run({ action: 'reply', id: l._id, message, items, notes })) { setMsg('Reply sent to ' + l.email); setOpen(false); }
    setBusy(false);
  }
  return (
    <div className="box">
      <b>{l.name} &middot; {l.service} <em className={l.replied ? 'tag ok' : 'tag'}>{l.replied ? 'Replied' : 'New'}</em></b>
      <small>{new Date(l.createdAt).toLocaleString()} &middot; {l.email} {l.phone}</small>
      <p>{l.message}</p>
      {l.replies?.map(r => <p className="sent" key={r.at}>{r.message} {r.quoted && '(quotation attached)'}</p>)}
      {open && (<>
        <textarea rows="4" value={message} onChange={e => setMessage(e.target.value)} />
        {items.map((it, i) => (
          <div className="item" key={i}>
            <input placeholder="Item" value={it.name} onChange={e => edit(i, 'name', e.target.value)} />
            <input type="number" min="1" placeholder="Qty" value={it.qty} onChange={e => edit(i, 'qty', e.target.value)} />
            <input type="number" min="0" placeholder="Rate" value={it.rate} onChange={e => edit(i, 'rate', e.target.value)} />
          </div>
        ))}
        <button onClick={() => setItems([...items, { name: '', qty: 1, rate: '' }])}>+ Quotation item</button>
        {items.length > 0 && <><input value={notes} onChange={e => setNotes(e.target.value)} /><b>Total: Rs. {total}</b></>}
        <button disabled={busy} onClick={send}>Send email</button>
      </>)}
      <div className="row">
        <button onClick={() => setOpen(!open)}>{open ? 'Close' : 'Reply'}</button>
        <button onClick={() => run({ action: 'saveProject', title: `${l.service} for ${l.name}`, client: l.name, status: 'New', notes: l.message })}>Make project</button>
        <button className="ghost" onClick={() => remove('deleteLead', l._id)}>Delete</button>
      </div>
    </div>
  );
}

export default function Admin() {
  const [token, setToken] = useState(sessionStorage.getItem('t') || '');
  const [data, setData] = useState({ works: [], leads: [], projects: [] });
  const [tab, setTab] = useState('Dashboard');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function api(body) {
    const r = await fetch('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, token }) });
    const j = await r.json();
    if (r.status === 401 && body.action !== 'login') { sessionStorage.clear(); setToken(''); }
    if (!r.ok) throw new Error(j.error);
    return j;
  }
  const load = () => api({ action: 'list' }).then(setData).catch(e => setMsg(e.message));
  const run = body => api(body).then(() => { load(); return true; }).catch(e => { setMsg(e.message); return false; });
  useEffect(() => { if (token) load(); }, [token]);
  const values = e => { e.preventDefault(); return Object.fromEntries(new FormData(e.target)); };

  async function login(e) {
    const { password } = values(e);
    try {
      const { token: t } = await api({ action: 'login', password });
      sessionStorage.setItem('t', t);
      setMsg('');
      setToken(t);
    } catch (err) { setMsg(err.message); }
  }

  async function upload(e) {
    const form = e.target;
    const { title, category, media } = values(e);
    setBusy(true);
    setMsg('Uploading...');
    try {
      const s = await api({ action: 'sign' });
      const fd = new FormData();
      Object.entries({ file: media, api_key: s.key, timestamp: s.timestamp, folder: s.folder, signature: s.signature }).forEach(([k, v]) => fd.append(k, v));
      const up = await (await fetch(`https://api.cloudinary.com/v1_1/${s.cloud}/auto/upload`, { method: 'POST', body: fd })).json();
      if (up.error) throw new Error(up.error.message);
      const file = up.resource_type === 'video' ? up.secure_url.replace(/\.\w+$/, '.mp4') : up.secure_url;
      await api({ action: 'addWork', title, category, file, publicId: up.public_id, type: up.resource_type });
      form.reset();
      setMsg('Uploaded. It is now on your website.');
      load();
    } catch (err) { setMsg(err.message); }
    setBusy(false);
  }

  const remove = (action, id) => window.confirm('Delete this?') && run({ action, id });

  if (!token) return (
    <div className="adm"><form className="box login" onSubmit={login}>
      <img src="/logo.png" alt="Davenix" />
      <input name="password" type="password" placeholder="Admin password" required />
      <button>Log in</button><p>{msg}</p>
    </form></div>
  );

  return (
    <div className="adm">
      <nav>{['Dashboard', 'Works', 'Enquiries', 'Projects'].map(t => <button key={t} className={t === tab ? 'on' : ''} onClick={() => { setTab(t); setMsg(''); load(); }}>{t}</button>)}</nav>
      <p>{msg}</p>

      {tab === 'Works' && (<>
        <form className="box" onSubmit={upload}>
          <input name="title" placeholder="Title" required />
          <select name="category">{cats.map(c => <option key={c}>{c}</option>)}</select>
          <input name="media" type="file" accept="image/*,video/*" required />
          <button disabled={busy}>Upload</button>
        </form>
        <div className="grid">{data.works.map(w => (
          <div className="box" key={w._id}>
            {w.type === 'video' ? <video src={w.file} controls preload="metadata" /> : <img src={w.file} alt="" />}
            <b>{w.title}</b><small>{w.category}</small>
            <button onClick={() => remove('deleteWork', w._id)}>Delete</button>
          </div>))}
        </div>
      </>)}

      {tab === 'Enquiries' && data.leads.map(l => <Lead key={l._id} l={l} run={run} remove={remove} setMsg={setMsg} />)}

      {tab === 'Dashboard' && <Dashboard data={data} />}

      {tab === 'Projects' && (<>
        <form className="box" onSubmit={e => { const v = values(e); run({ action: 'saveProject', ...v }); e.target.reset(); }}>
          <input name="title" placeholder="Project name" required />
          <input name="client" placeholder="Client" />
          <select name="status">{stages.map(s => <option key={s}>{s}</option>)}</select>
          <input name="due" type="date" />
          <input name="notes" placeholder="Notes" />
          <button>Add project</button>
        </form>
        {data.projects.map(p => (
          <div className="box" key={p._id}>
            <b>{p.title}</b><small>{p.client} {p.due && `· due ${p.due}`}</small>
            <p>{p.notes}</p><progress max="100" value={p.progress || 0} /><input type="range" step="10" defaultValue={p.progress || 0} onPointerUp={e => run({ ...p, action: 'saveProject', id: p._id, progress: e.target.value })} />
            <select value={p.status} onChange={e => run({ ...p, action: 'saveProject', id: p._id, status: e.target.value, token })}>{stages.map(s => <option key={s}>{s}</option>)}</select>
            <button onClick={() => remove('deleteProject', p._id)}>Delete</button>
          </div>))}
      </>)}
    </div>
  );
}

