import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import Admin from './Admin.jsx';

createRoot(document.getElementById('root')).render(window.location.pathname.startsWith('/admin') ? <Admin /> : <App />);
