import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import './index.css';
import { AppRouter } from './routes/app-router';
import { store } from './store';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Provider makes the Redux store available to every component */}
    <Provider store={store}>
      <AppRouter />
    </Provider>
  </StrictMode>,
);
