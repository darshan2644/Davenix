import { useState } from 'react';
import { email, instagram } from './content.js';
import './contact.css';

const services = ['Edits', 'Motion', 'PPT', 'Cards', 'Designs'];

export default function Contact({ onBack }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', service: 'Edits', message: '', website: '' });
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');
  const set = key => e => setForm({ ...form, [key]: e.target.value });

  async function send(e) {
    e.preventDefault();
    setState('sending');
    setError('');
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setState('done');
    } catch (err) {
      setError(`${err.message}`);
      setState('idle');
    }
  }

  return (
    <div className="ct">
      <button className="pc-back ct-back" onClick={onBack}>&larr; Room</button>
      <div className="ct-card">
        <aside>
          <img src="/logo.png" alt="Davenix" />
          <h2>Let&rsquo;s create something.</h2>
          <p>Tell us your idea. We usually start with a quick chat.</p>
          <a href={`mailto:${email}`}>{email}</a>
          <a href={`https://instagram.com/${instagram}`} target="_blank" rel="noreferrer">@{instagram}</a>
        </aside>
        {state === 'done' ? (
          <div className="ct-done">
            <h3>Message sent &#10003;</h3>
            <p>Thank you {form.name}. We will contact you soon.</p>
          </div>
        ) : (
          <form onSubmit={send}>
            <input required maxLength={80} placeholder="Your name" value={form.name} onChange={set('name')} />
            <input required type="email" placeholder="Email" value={form.email} onChange={set('email')} />
            <input type="tel" maxLength={20} placeholder="Phone (optional)" value={form.phone} onChange={set('phone')} />
            <div className="ct-chips">
              {services.map(s => <button type="button" key={s} className={form.service === s ? 'on' : ''} onClick={() => setForm({ ...form, service: s })}>{s}</button>)}
            </div>
            <textarea required maxLength={1500} rows="4" placeholder="Your idea" value={form.message} onChange={set('message')} />
            <input className="ct-trap" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
            {error && <p className="ct-error">{error}</p>}
            <button className="ct-send" disabled={state === 'sending'}>{state === 'sending' ? 'Sending...' : 'Send message'}</button>
          </form>
        )}
      </div>
    </div>
  );
}
