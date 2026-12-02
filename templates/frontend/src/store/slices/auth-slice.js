/**
 * SLICE = satu "bagian" state global + cara mengubahnya (Redux Toolkit).
 * Slice ini mengurus status login.
 *
 * Istilah penting:
 *   - state      : data yang disimpan ({ user, isCheckingSession })
 *   - reducer    : fungsi yang MENGUBAH state. Harus sinkron & tanpa efek samping
 *                  (tidak boleh panggil API di sini)
 *   - action     : "pesan" yang dikirim lewat dispatch() untuk memicu reducer
 *   - thunk      : action ASYNC (boleh panggil API). Dibuat dengan createAsyncThunk,
 *                  otomatis menghasilkan 3 action: pending, fulfilled, rejected
 *   - selector   : fungsi untuk MENGAMBIL data dari state
 *
 * Cara pakai di komponen:
 *   const user = useSelector(selectUser);
 *   const dispatch = useDispatch();
 *   await dispatch(login({ email, password })).unwrap();
 */
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { parseApiError, setAccessToken } from '../../lib/http-client';
import * as authService from '../../services/auth.service';

const initialState = {
  user: null,
  isCheckingSession: true,
};

// ===== THUNKS (action async) =====

/** Pulihkan sesi dari cookie refresh token (saat app dibuka / halaman di-refresh) */
export const restoreSession = createAsyncThunk('auth/restoreSession', async () => {
  const { user } = await authService.refreshSession();
  return user;
});

export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const { user, accessToken } = await authService.login(credentials);
    setAccessToken(accessToken);
    return user;
  } catch (error) {
    // Kirim pesan error yang sudah rapi supaya bisa ditampilkan di form
    return rejectWithValue(parseApiError(error));
  }
});

export const logout = createAsyncThunk('auth/logout', async () => {
  try {
    await authService.logout();
  } finally {
    setAccessToken(null);
  }
});

// ===== SLICE =====

const authSlice = createSlice({
  name: 'auth',
  initialState,

  // Action sinkron biasa. Redux Toolkit pakai Immer, jadi boleh "mengubah" state langsung.
  reducers: {
    sessionCleared(state) {
      state.user = null;
    },
  },

  // Reaksi terhadap hasil thunk di atas
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isCheckingSession = false;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.user = null;
        state.isCheckingSession = false;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
      })
      .addCase(logout.rejected, (state) => {
        state.user = null;
      });
  },
});

export const { sessionCleared } = authSlice.actions;
export const authReducer = authSlice.reducer;

// ===== SELECTORS =====
export const selectUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => Boolean(state.auth.user);
export const selectIsCheckingSession = (state) => state.auth.isCheckingSession;
