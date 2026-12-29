import { configureStore, combineReducers } from '@reduxjs/toolkit'
import { persistStore, persistReducer } from 'redux-persist'
import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux'

// Import reducers
import authReducer from './slices/authSlice'
import matchingReducer from './slices/matchingSlice'
import chatReducer from './slices/chatSlice'

// Web storage for persistence
const storage = {
  getItem: (key: string) => {
    return Promise.resolve(localStorage.getItem(key))
  },
  setItem: (key: string, value: string) => {
    return Promise.resolve(localStorage.setItem(key, value))
  },
  removeItem: (key: string) => {
    return Promise.resolve(localStorage.removeItem(key))
  },
}

// Redux Persist configuration
const persistConfig = {
  key: 'root',
  storage,
  whitelist: [], // Auth is persisted by the nested auth reducer, which omits error and loading
  blacklist: ['matching', 'chat'], // Don't persist matching and chat (real-time data)
}

const authPersistConfig = {
  key: 'auth',
  storage,
  blacklist: ['isLoading', 'error'], // Don't persist loading and error states
}

const rootReducer = combineReducers({
  auth: persistReducer(authPersistConfig, authReducer),
  matching: matchingReducer,
  chat: chatReducer,
})

const persistedReducer = persistReducer(persistConfig, rootReducer)

export const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
        ignoredPaths: ['register'],
      },
    }),
  devTools: import.meta.env.DEV, // Enable Redux DevTools in development
})

export const persistor = persistStore(store)

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

// Typed hooks for use throughout the app
export const useAppDispatch = () => useDispatch<AppDispatch>()
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector