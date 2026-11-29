import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { nutritionApi } from '../../api';

export const fetchDailySummary = createAsyncThunk('nutrition/daily', async (date: string) => {
  const res = await nutritionApi.getDailySummary(date);
  return res.data;
});

const nutritionSlice = createSlice({
  name: 'nutrition',
  initialState: {
    summary: null as any,
    loading: false,
  },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchDailySummary.pending, (s) => { s.loading = true; });
    b.addCase(fetchDailySummary.fulfilled, (s, a) => { s.loading = false; s.summary = a.payload; });
    b.addCase(fetchDailySummary.rejected, (s) => { s.loading = false; });
  },
});

export default nutritionSlice.reducer;
