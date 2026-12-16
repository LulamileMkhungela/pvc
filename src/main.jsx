import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import App from './App.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { SchoolProvider } from './context/SchoolContext.jsx';
import './styles/global.css';

const Router = import.meta.env.VITE_GITHUB_PAGES === 'true' ? HashRouter : BrowserRouter;

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Router>
      <SchoolProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </SchoolProvider>
    </Router>
  </React.StrictMode>
);
