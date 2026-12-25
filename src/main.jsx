// Titik awal aplikasi: file pertama yang dijalankan browser.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import '@fontsource-variable/inter';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/pages.css';
import './styles/learning.css';
import App from './App.jsx';
import { AccountProvider } from './context/AccountContext.jsx';
import { AppDataProvider } from './context/AppDataContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AppDataProvider>
        <AccountProvider>
          <App />
        </AccountProvider>
      </AppDataProvider>
    </BrowserRouter>
  </StrictMode>,
);
