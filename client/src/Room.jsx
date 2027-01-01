import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import './room.css';
import './hot.css';
import Panel from './Panel.jsx';

// x, y = position on room.jpg (2576 x 1288 grid), view = zoom width in degrees
const SPOTS = [
  { id: 'work', label: 'My work', x: 1287, y: 672, view: 40 },
  { id: 'about', label: 'About me', x: 897, y: 685, view: 32 },
  { id: 'services', label: 'Services', x: 1880, y: 610, view: 48 },
  { id: 'contact', label: 'Contact', x: 1950, y: 830, view: 40 },
].map(s => ({ ...s, yaw: Math.PI / 2 - (s.x / 2576 - 0.5) * Math.PI * 2, pitch: (0.5 - s.y / 1288) * Math.PI }));

export default function Room() {
  const box = useRef(null);
  const stage = useRef('welcome');
  const [screen, setScreen] = useState('welcome');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [panel, setPanel] = useState(null);
  const spots = useRef({});
  const api = useRef({});

  function enter() {
    stage.current = 'flying';
    setScreen('flying');
  }

  useEffect(() => {
    const el = box.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 1000);
    camera.rotation.order = 'YXZ';
    const geometry = new THREE.SphereGeometry(500, 64, 48);
    geometry.scale(-1, 1, 1);
    const texture = new THREE.TextureLoader().load('/room.jpg', () => setReady(true), undefined, () => setError(true));
    texture.colorSpace = THREE.SRGBColorSpace;
    const material = new THREE.MeshBasicMaterial({ map: texture });
    scene.add(new THREE.Mesh(geometry, material));

    const DESK = { yaw: Math.PI / 2, pitch: -0.08 };
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const mix = THREE.MathUtils.lerp;
    let yaw = DESK.yaw + Math.PI, pitch = 0.15, toYaw = yaw, toPitch = pitch;
    let last = null, flight = null, baseFov = 65;

    const resize = () => {
      camera.aspect = el.clientWidth / el.clientHeight;
      baseFov = camera.aspect < 1 ? 80 : 65;
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    const down = e => {
      if (stage.current !== 'room' || e.target.closest('button')) return;
      last = [e.clientX, e.clientY];
      el.setPointerCapture(e.pointerId);
    };
    const move = e => {
      if (!last) return;
      const speed = THREE.MathUtils.degToRad(camera.fov) / el.clientHeight;
      toYaw += (e.clientX - last[0]) * speed;
      toPitch = THREE.MathUtils.clamp(toPitch + (e.clientY - last[1]) * speed, -0.7, 0.6);
      last = [e.clientX, e.clientY];
    };
    const up = () => { last = null; };

    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    window.addEventListener('resize', resize);
    resize();

    let zoom = null, home = null;
    const point = new THREE.Vector3();
    const go = (to, done) => {
      const turn = Math.atan2(Math.sin(to.yaw - yaw), Math.cos(to.yaw - yaw));
      zoom = { from: { yaw, pitch, fov: camera.fov }, to: { ...to, yaw: yaw + turn }, start: performance.now(), done };
      stage.current = 'zoom';
      last = null;
      setScreen('zoom');
    };
    api.current.open = s => {
      home = { yaw, pitch, fov: baseFov };
      const wide = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(s.view) / 2) / camera.aspect);
      const fov = Math.min(Math.max(THREE.MathUtils.radToDeg(wide), 28), 70);
      go({ yaw: s.yaw, pitch: s.pitch, fov }, () => { stage.current = 'panel'; setPanel(s.id); });
    };
    api.current.back = () => {
      setPanel(null);
      go(home, () => { toYaw = yaw; toPitch = pitch; stage.current = 'room'; setScreen('room'); });
    };

    renderer.setAnimationLoop(time => {
      let fov = baseFov;
      if (stage.current === 'welcome') {
        if (!calm) yaw += 0.0012;
        fov = baseFov + 30;
      } else if (stage.current === 'flying') {
        if (!flight) {
          // one full turn that ends facing the desk
          const turns = Math.ceil((yaw - DESK.yaw) / (Math.PI * 2)) + 1;
          flight = { start: time, yaw, pitch, end: DESK.yaw + turns * Math.PI * 2 };
        }
        const t = calm ? 1 : Math.min((time - flight.start) / 3200, 1);
        yaw = mix(flight.yaw, flight.end, ease(t));
        pitch = mix(flight.pitch, DESK.pitch, ease(t));
        fov = baseFov + 30 * (1 - ease(t));
        if (t === 1) {
          toYaw = yaw;
          toPitch = pitch;
          stage.current = 'room';
          setScreen('room');
        }
      } else if (stage.current === 'zoom') {
        const k = calm ? 1 : Math.min(Math.max((time - zoom.start) / 1200, 0), 1);
        yaw = mix(zoom.from.yaw, zoom.to.yaw, ease(k));
        pitch = mix(zoom.from.pitch, zoom.to.pitch, ease(k));
        fov = mix(zoom.from.fov, zoom.to.fov, ease(k));
        if (k === 1) zoom.done();
      } else if (stage.current === 'panel') {
        fov = zoom.to.fov;
      } else {
        yaw += (toYaw - yaw) * 0.15;
        pitch += (toPitch - pitch) * 0.15;
      }
      camera.fov = fov;
      camera.updateProjectionMatrix();
      const t2 = flight && stage.current === 'flying' ? Math.min((time - flight.start) / 3200, 1) : 0;
      const sway = calm ? 0 : 1;
      camera.rotation.set(
        pitch + sway * Math.sin(time / 1700) * 0.008,
        yaw + sway * Math.sin(time / 2600) * 0.012,
        Math.sin(Math.PI * t2) * 0.09
      );
      renderer.render(scene, camera);
      SPOTS.forEach(s => {
        const b = spots.current[s.id];
        if (!b) return;
        point.set(-Math.sin(s.yaw) * Math.cos(s.pitch), Math.sin(s.pitch), -Math.cos(s.yaw) * Math.cos(s.pitch)).project(camera);
        const show = stage.current === 'room' && point.z < 1;
        b.style.display = show ? 'block' : 'none';
        if (show) b.style.transform = `translate(${(point.x + 1) / 2 * el.clientWidth}px, ${(1 - point.y) / 2 * el.clientHeight}px) translate(-50%, -50%)`;
      });
    });

    return () => {
      renderer.setAnimationLoop(null);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      window.removeEventListener('resize', resize);
      geometry.dispose(); material.dispose(); texture.dispose(); renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div className="room" ref={box}>
      {screen === 'welcome' && (
        <div className="rw">
          <img className="rw-logo" src="/logo.png" alt="Davenix" />
          <div className="rw-title">Welcome to my studio</div>
          <button className="rw-btn" onClick={enter} disabled={!ready}>
            {error ? 'Room could not load' : ready ? 'Enter studio' : 'Loading...'}
          </button>
        </div>
      )}
      {screen === 'room' && <div className="rw-hint">Drag to look around</div>}
      {SPOTS.map(s => (
        <button key={s.id} className="spot" ref={b => { spots.current[s.id] = b; }} onClick={() => api.current.open(s)}>{s.label}</button>
      ))}
      {panel && <Panel id={panel} onBack={() => api.current.back()} />}
    </div>
  );
}



