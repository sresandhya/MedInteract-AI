import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { sendChatMessage as apiChat } from "../services/api";

export const sendMessage = createAsyncThunk(
  "chat/send",
  async ({ message, hcp_id, interaction_id }, { rejectWithValue }) => {
    try {
      const res = await apiChat({ message, hcp_id, interaction_id });
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || "Chat request failed");
    }
  }
);

const chatSlice = createSlice({
  name: "chat",
  initialState: {
    messages: [],
    loading: false,
    error: null,
  },
  reducers: {
    addUserMessage: (state, action) => {
      state.messages.push({ role: "user", content: action.payload });
    },
    clearChat: (state) => {
      state.messages = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendMessage.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.loading = false;
        state.messages.push({
          role: "assistant",
          content: action.payload.response,
          tool_calls: action.payload.tool_calls || [],
          interaction_data: action.payload.interaction_data,
        });
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.messages.push({ role: "assistant", content: `Error: ${action.payload}` });
      });
  },
});

export const { addUserMessage, clearChat } = chatSlice.actions;
export default chatSlice.reducer;
