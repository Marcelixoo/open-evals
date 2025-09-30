import { StrictMode } from 'react';
import { BrowserRouter } from 'react-router';
import { createRoot } from 'react-dom/client';

import './index.css';

import { App } from '@/App.tsx';
import { ThemeProvider, THEME_STORAGE_KEY } from '@/components/theme-provider.tsx';

import { UsernameProvider } from '@/context/username';

const basename = import.meta.env.VITE_BASE_PATH || '/workspace/';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={basename}>
      <ThemeProvider defaultTheme="dark" storageKey={THEME_STORAGE_KEY}>
        <UsernameProvider>
          <App />
        </UsernameProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>
);
