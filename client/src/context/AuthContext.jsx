import React, { createContext, useContext, useEffect, useReducer } from 'react';
import api from '../services/api';

const AuthContext = createContext();

const initialState = { user: null, loading: true };

function reducer(state, action) {
  switch(action.type) {
    case 'SET_USER': return { ...state, user: action.payload, loading: false };
    case 'CLEAR_USER': return { user: null, loading: false };
    case 'LOADING': return { ...state, loading: true };
    default: return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    // Try to restore session
    (async () => {
      try {
        const res = await api.get('/auth/me');
        dispatch({ type: 'SET_USER', payload: res.data.user });
      } catch(err) {
        dispatch({ type: 'CLEAR_USER' });
      }
    })();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    dispatch({ type: 'SET_USER', payload: res.data.user });
  };

  const register = async (name, email, password, age, address, phoneNumber) => {
    const res = await api.post('/auth/register', { name, email, password, age, address, phoneNumber });
    // optionally log in after register by calling /auth/login or /auth/me
    return res.data;
  };

  const logout = async () => {
    await api.post('/auth/logout');
    dispatch({ type: 'CLEAR_USER' });
  };

  return (
    <AuthContext.Provider value={{ user: state.user, loading: state.loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
