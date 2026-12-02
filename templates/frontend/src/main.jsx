import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import './index.css';
import { AppRouter } from './routes/app-router';
import { store } from './store';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Provider membuat store Redux bisa diakses semua komponen */}
    <Provider store={store}>
      <AppRouter />
    </Provider>
  </StrictMode>,
);
