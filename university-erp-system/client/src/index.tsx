import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Remove loading class when React loads
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    const root = document.getElementById('root');
    if (root) {
      root.classList.add('loaded');
    }
  }, 100);
});

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);