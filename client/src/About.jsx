import { email, instagram } from './content.js';
import './about.css';

const skills = [
  ['Edits', 'Reels, shorts and videos with clean cuts and sound'],
  ['Motion', 'Logo intros and moving graphics'],
  ['PPT', 'Slides that explain and impress'],
  ['Cards', 'Invites for weddings, birthdays and events'],
  ['Designs', 'Posts, posters and brand creatives'],
];

export default function About({ onBack }) {
  return (
    <div className="ab">
      <button className="pc-back ab-back" onClick={onBack}>&larr; Room</button>
      <div className="ab-board">
        <article>
          <h2>Hello, we are Davenix!</h2>
          <p className="ab-tag">~ Where Ideas Rise ~</p>
          <p>We are a creative studio for people with something to say. You bring the idea, even a rough one, and we shape it into visuals people stop and watch.</p>
          <h3>What we make</h3>
          <dl>{skills.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
          <h3>How we work</h3>
          <p className="ab-steps">Idea &rarr; Design &rarr; Edit &rarr; Deliver</p>
          <p>We listen first, share a draft, take your feedback and then polish every frame.</p>
          <h3>Say hello</h3>
          <p><a href={`mailto:${email}`}>{email}</a></p>
          <p><a href={`https://instagram.com/${instagram}`} target="_blank" rel="noreferrer">@{instagram}</a></p>
          <p className="ab-sign">Let&rsquo;s create something together &#9825;</p>
        </article>
      </div>
    </div>
  );
}
