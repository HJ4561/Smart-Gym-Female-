// Import React strict mode and the DOM renderer.
// Language first: it sets the page direction and turns the text modules into Arabic before anything reads them.
import './i18n/boot';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Import the global stylesheet with the Tailwind theme.
import './index.css';
// Import the root component.
import App from './App';

// Mount the application into the root element defined in index.html.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
