'use client';

import { createContext, useContext, useEffect, useReducer, useCallback } from 'react';
import { getSession, logout as logoutService } from '@/services/auth.service';

// ─── State ────────────────────────────────────────────────────────────────────
const initialState = { user: null, token: null, loading: true, error: null };

function reducer(state, action) {
  switch (action.type) {
    case 'SET_USER':    return { ...state, user: action.user, token: action.token, loading: false, error: null };
    case 'LOGOUT':      return { ...initialState, loading: false };
    case 'SET_LOADING': return { ...state, loading: action.value };
    case 'SET_ERROR':   return { ...state, error: action.error, loading: false };
    default:            return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Rehydrate session on mount
  useEffect(() => {
    const session = getSession();
    if (session) {
      dispatch({ type: 'SET_USER', user: session.user, token: session.token });
    } else {
      dispatch({ type: 'SET_LOADING', value: false });
    }
  }, []);

  const setUser = useCallback((user, token) => {
    dispatch({ type: 'SET_USER', user, token });
  }, []);

  const logout = useCallback(() => {
    logoutService();
    dispatch({ type: 'LOGOUT' });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
