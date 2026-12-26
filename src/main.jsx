import { createRoot } from 'react-dom/client';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/700.css';
import App from './App.jsx';
import './index.css';

// iOS ignoriert user-scalable=no beim Zwei-Finger-Zoom.
document.addEventListener('gesturestart', (e) => e.preventDefault());
createRoot(document.getElementById('root')).render(<App />);
