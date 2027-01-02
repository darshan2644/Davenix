import Contact from './Contact.jsx';
import Services from './Services.jsx';
import About from './About.jsx';
import Computer from './Computer.jsx';
import { useState } from 'react';
import { work, about, services, email, instagram } from './content.js';

export default function Panel({ id, onBack }) {
  const [tab, setTab] = useState('Work');
  if (id === 'work') return <Computer onBack={onBack} />;

  if (id === 'about') return <About onBack={onBack} />;

  if (id === 'services') return <Services onBack={onBack} />;

  if (id === 'contact') return <Contact onBack={onBack} />;

  return (
    <div className="panel">
      <button className="back" onClick={onBack}>&larr; Back</button>
      <div className="sheet">
        {id === 'work' && (<>
          <div className="tabs">
            {Object.keys(work).map(t => <button key={t} className={t === tab ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}
          </div>
          <div className="items">
            {work[tab].length === 0 && <p>Coming soon</p>}
            {work[tab].map(w => (
              <figure key={w.file}>
                {w.file.endsWith('.mp4')
                  ? <video src={w.file} controls playsInline preload="metadata" />
                  : <img src={w.file} alt={w.title} />}
                <figcaption>{w.title}</figcaption>
              </figure>
            ))}
          </div>
        </>)}
        {id === 'about' && <><h2>About me</h2><p>{about}</p></>}
        {id === 'services' && <><h2>Services</h2>{services.map(s => <p className="note" key={s}>{s}</p>)}</>}
        {id === 'contact' && (<>
          <h2>Contact</h2>
          <a href={`mailto:${email}`}>{email}</a>
          <a href={`https://instagram.com/${instagram}`} target="_blank" rel="noreferrer">Instagram: {instagram}</a>
        </>)}
      </div>
    </div>
  );
}




