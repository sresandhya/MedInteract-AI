import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchHCPs as apiFetchHCPs, fetchProducts as apiFetchProducts } from "../services/api";

export const loadHCPs = createAsyncThunk("hcps/load", async (_, { rejectWithValue }) => {
  try {
    const res = await apiFetchHCPs();
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || "Failed to load HCPs");
  }
});

export const loadProducts = createAsyncThunk("hcps/loadProducts", async (_, { rejectWithValue }) => {
  try {
    const res = await apiFetchProducts();
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || "Failed to load products");
  }
});

const hcpSlice = createSlice({
  name: "hcps",
  initialState: {
    list: [],
    products: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadHCPs.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(loadHCPs.fulfilled, (state, action) => { state.loading = false; state.list = action.payload; })
      .addCase(loadHCPs.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(loadProducts.fulfilled, (state, action) => { state.products = action.payload; });
  },
});

export default hcpSlice.reducer;
