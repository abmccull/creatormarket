import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

interface ChatState {
  threads: any[]
  messages: Record<string, any[]>
  activeThread: string | null
  isLoading: boolean
  error: string | null
}

const initialState: ChatState = {
  threads: [],
  messages: {},
  activeThread: null,
  isLoading: false,
  error: null,
}

export const fetchChatThreads = createAsyncThunk(
  'chat/fetchChatThreads',
  async (_, { rejectWithValue }) => {
    try {
      // TODO: Implement actual API call
      return []
    } catch (error: any) {
      return rejectWithValue(error.message)
    }
  }
)

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    clearError: state => {
      state.error = null
    },
    setActiveThread: (state, action) => {
      state.activeThread = action.payload
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchChatThreads.pending, state => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchChatThreads.fulfilled, (state, action) => {
        state.isLoading = false
        state.threads = action.payload
      })
      .addCase(fetchChatThreads.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })
  },
})

export const { clearError, setActiveThread } = chatSlice.actions
export default chatSlice.reducer