import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchInteractions as apiFetch,
  createInteraction as apiCreate,
  updateInteraction as apiUpdate,
  deleteInteraction as apiDelete,
} from "../services/api";

export const loadInteractions = createAsyncThunk(
  "interactions/load",
  async (params = {}, { rejectWithValue }) => {
    try {
      const res = await apiFetch(params);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || "Failed to load interactions");
    }
  }
);

export const addInteraction = createAsyncThunk(
  "interactions/add",
  async (data, { rejectWithValue }) => {
    try {
      const res = await apiCreate(data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || "Failed to create interaction");
    }
  }
);

export const editInteraction = createAsyncThunk(
  "interactions/edit",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await apiUpdate(id, data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || "Failed to update interaction");
    }
  }
);

export const removeInteraction = createAsyncThunk(
  "interactions/remove",
  async (id, { rejectWithValue }) => {
    try {
      await apiDelete(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || "Failed to delete interaction");
    }
  }
);

const interactionSlice = createSlice({
  name: "interactions",
  initialState: {
    list: [],
    loading: false,
    creating: false,
    error: null,
  },
  reducers: {
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      // Load
      .addCase(loadInteractions.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(loadInteractions.fulfilled, (state, action) => { state.loading = false; state.list = action.payload; })
      .addCase(loadInteractions.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      // Add
      .addCase(addInteraction.pending, (state) => { state.creating = true; })
      .addCase(addInteraction.fulfilled, (state, action) => {
        state.creating = false;
        state.list.unshift(action.payload);
      })
      .addCase(addInteraction.rejected, (state, action) => { state.creating = false; state.error = action.payload; })
      // Edit
      .addCase(editInteraction.fulfilled, (state, action) => {
        const idx = state.list.findIndex((i) => i.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      // Remove
      .addCase(removeInteraction.fulfilled, (state, action) => {
        state.list = state.list.filter((i) => i.id !== action.payload);
      });
  },
});

export const { clearError } = interactionSlice.actions;
export default interactionSlice.reducer;
