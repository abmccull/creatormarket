import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { getUnknownErrorMessage } from '@/utils/errors'

interface MatchingState {
  cards: unknown[]
  matches: unknown[]
  isLoading: boolean
  error: string | null
}

const initialState: MatchingState = {
  cards: [],
  matches: [],
  isLoading: false,
  error: null,
}

export const fetchDiscoveryCards = createAsyncThunk(
  'matching/fetchDiscoveryCards',
  async (_, { rejectWithValue }) => {
    try {
      // TODO: Implement actual API call
      return []
    } catch (error: unknown) {
      return rejectWithValue(getUnknownErrorMessage(error))
    }
  }
)

const matchingSlice = createSlice({
  name: 'matching',
  initialState,
  reducers: {
    clearError: state => {
      state.error = null
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchDiscoveryCards.pending, state => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchDiscoveryCards.fulfilled, (state, action) => {
        state.isLoading = false
        state.cards = action.payload
      })
      .addCase(fetchDiscoveryCards.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })
  },
})

export const { clearError } = matchingSlice.actions
export default matchingSlice.reducer