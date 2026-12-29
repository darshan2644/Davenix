import { useState } from 'react';

const services = ['Edits', 'Motion', 'PPT', 'Cards', 'Designs'];

export default function Welcome({ onEnter }) {
  const [leaving, setLeaving] = useState(false);

  function enter() {
    setLeaving(true);
    setTimeout(onEnter, 700);
  }

  return (
    <section className="welcome">
      <div className="content">
        <img className="logo" src="/logo.png" alt="Davenix, where ideas rise" />
        <h1>We turn your ideas into scroll-stopping visuals.</h1>
        <button className="tap" onClick={enter}>See our work</button>
      </div>

      <div className="art">
        <div className="lens" />
        <img className="hero" src="/hero.webp" alt="Davenix comic character" />
      </div>

      <div className="ticker" aria-label={services.join(', ')}>
        <div aria-hidden="true">
          {[...services, ...services, ...services, ...services].map((s, i) => (
            <span key={i}>{s}</span>
          ))}
        </div>
      </div>

      {leaving && <div className="shutter" />}
    </section>
  );
}