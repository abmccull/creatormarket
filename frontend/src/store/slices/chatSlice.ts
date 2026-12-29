import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { getUnknownErrorMessage } from '@/utils/errors'

interface ChatState {
  threads: unknown[]
  messages: Record<string, unknown[]>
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
    } catch (error: unknown) {
      return rejectWithValue(getUnknownErrorMessage(error))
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