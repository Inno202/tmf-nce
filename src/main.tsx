import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import App from './App';
import { RouteError } from './components/RouteError';
import { startUpdateChecks } from './lib/updates';
import './index.css';

const basename = import.meta.env.BASE_URL.replace(/\/$/, '');

// Clickjacking guard: GitHub Pages cannot send the header that forbids framing,
// so the published site refuses to start inside another website's frame.
const framed = import.meta.env.PROD && (() => { try { return window.top !== window.self; } catch { return true; } })();

// A data router, so editors can be warned before leaving unsaved changes.
const router = createBrowserRouter([{ path: '*', element: <App />, errorElement: <RouteError /> }], { basename });
startUpdateChecks();

if (framed) {
  document.body.textContent = 'For your security, this site does not open inside another website. Open it in its own tab.';
} else {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  );
}
