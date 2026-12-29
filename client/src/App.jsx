import { useState } from 'react';
import Welcome from './Welcome.jsx';

export default function App() {
  const [entered, setEntered] = useState(false);
  const [muted, setMuted] = useState(true);

  if (!entered) return <Welcome onEnter={() => setEntered(true)} />;

  const tall = window.matchMedia('(orientation: portrait)').matches;

  return (
    <main className="intro">
      <video src={tall ? '/intro-tall.mp4' : '/intro-wide.mp4'} autoPlay muted={muted} playsInline />
      <button onClick={() => setMuted(!muted)}>{muted ? 'Sound on' : 'Sound off'}</button>
    </main>
  );
}