/**
 * SLICE = one "part" of the global state + the ways to change it (Redux Toolkit).
 * This slice handles the login state. `user.permissions` comes from the backend.
 *
 * Key terms:
 *   - state    : the stored data ({ user, isCheckingSession })
 *   - reducer  : a function that CHANGES the state. Must be synchronous with no side effects
 *                (never call an API inside a reducer)
 *   - action   : a "message" sent with dispatch() that triggers a reducer
 *   - thunk    : an ASYNC action (may call APIs). Made with createAsyncThunk, it
 *                automatically produces 3 actions: pending, fulfilled, rejected
 *   - selector : a function that READS data from the state
 *
 * Usage in a component:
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

// ===== THUNKS (async actions) =====

/** Restore the session from the refresh token cookie (on app open / page reload) */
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
    // Send a clean error so the form can display it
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

  // Plain synchronous actions. Redux Toolkit uses Immer, so "mutating" the state here is fine.
  reducers: {
    sessionCleared(state) {
      state.user = null;
    },
  },

  // Reactions to the results of the thunks above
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
