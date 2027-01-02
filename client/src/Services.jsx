import { email } from './content.js';
import './services.css';

const notes = [
  ['Edits', 'Cuts that keep people watching', ['Reels and Shorts', 'YouTube videos', 'Colour and sound']],
  ['Motion', 'Bring your brand to life', ['Logo intros', 'Animated text', 'Promo videos']],
  ['PPT', 'Slides that tell your story', ['Pitch decks', 'College projects', 'Business reports']],
  ['Cards', 'Invites worth saving', ['Wedding invites', 'Birthday cards', 'Video invitations']],
  ['Designs', 'Posts that stand out', ['Social media posts', 'Posters and banners', 'Thumbnails']],
];

export default function Services({ onBack }) {
  return (
    <div className="sv">
      <button className="pc-back sv-back" onClick={onBack}>&larr; Room</button>
      <div className="sv-board">
        <h2>What we do</h2>
        <div className="sv-notes">
          {notes.map(([name, line, list], i) => (
            <div className="sv-note" key={name} style={{ '--d': `${0.5 + i * 0.25}s`, '--r': `${[-4, 3, -2, 4, -3][i]}deg`, backgroundImage: `url(/notes/note${i + 1}.png)` }}>
              <h3>{name}</h3>
              <p>{line}</p>
              <ul>{list.map(x => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </div>
        <a className="sv-cta" href={`mailto:${email}`}>Have an idea? Start a project &rarr;</a>
      </div>
    </div>
  );
}
