/**
 * STORE = wadah tunggal untuk SEMUA state global (Redux Toolkit).
 * Slice baru cukup didaftarkan di `reducer` di bawah.
 *
 *   state.auth  -> dari slices/auth-slice.js
 *   state.cart  -> contoh kalau nanti tambah slices/cart-slice.js
 *
 * Tips debugging: install extension "Redux DevTools" di Chrome untuk melihat
 * setiap action yang di-dispatch dan perubahan state-nya.
 */
import { configureStore } from '@reduxjs/toolkit';
import { setSessionExpiredHandler } from '../lib/http-client';
import { authReducer, sessionCleared } from './slices/auth-slice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
});

// Kalau refresh token gagal di tengah jalan (sesi habis), kosongkan state login
setSessionExpiredHandler(() => store.dispatch(sessionCleared()));
