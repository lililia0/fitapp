import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authApi } from '../../api';

export const login = createAsyncThunk('auth/login', async (data: any) => {
  const res = await authApi.login(data);
  localStorage.setItem('accessToken', res.data.accessToken);
  localStorage.setItem('refreshToken', res.data.refreshToken);
  return res.data.user;
});

export const register = createAsyncThunk('auth/register', async (data: any) => {
  const res = await authApi.register(data);
  localStorage.setItem('accessToken', res.data.accessToken);
  localStorage.setItem('refreshToken', res.data.refreshToken);
  return res.data.user;
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null as any,
    loading: false,
    error: null as string | null,
    isAuth: !!localStorage.getItem('accessToken'),
  },
  reducers: {
    logout(state) {
      state.user = null;
      state.isAuth = false;
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    },
  },
  extraReducers: (b) => {
    b.addCase(login.pending, (s) => { s.loading = true; s.error = null; });
    b.addCase(login.fulfilled, (s, a) => { s.loading = false; s.user = a.payload; s.isAuth = true; });
    b.addCase(login.rejected, (s, a) => { s.loading = false; s.error = a.error.message || 'Ошибка входа'; });
    b.addCase(register.pending, (s) => { s.loading = true; s.error = null; });
    b.addCase(register.fulfilled, (s, a) => { s.loading = false; s.user = a.payload; s.isAuth = true; });
    b.addCase(register.rejected, (s, a) => { s.loading = false; s.error = a.error.message || 'Ошибка регистрации'; });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
