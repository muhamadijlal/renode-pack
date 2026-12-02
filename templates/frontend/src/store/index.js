/**
 * STORE = the single container for ALL global state (Redux Toolkit).
 * New slices only need to be added to `reducer` below.
 *
 *   state.auth  -> from slices/auth-slice.js
 *   state.cart  -> example, if you later add slices/cart-slice.js
 *
 * Debugging tip: install the "Redux DevTools" Chrome extension to see every
 * dispatched action and how the state changed.
 */
import { configureStore } from '@reduxjs/toolkit';
import { setSessionExpiredHandler } from '../lib/http-client';
import { authReducer, sessionCleared } from './slices/auth-slice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
});

// When the refresh token fails mid-session (session ended), clear the login state
setSessionExpiredHandler(() => store.dispatch(sessionCleared()));
