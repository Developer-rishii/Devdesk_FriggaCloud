import React from 'react';
import { useCallback, useEffect, useState } from 'react';
import {
  fetchCurrentUser,
  linkGoogleAccountRequest,
  loginUser,
  logoutUser,
  registerUser,
  updateUserProfile,
  verifyRegistrationCode,
  verifyLoginCode,
} from '../services/authService.js';
import { AuthContext } from './authContext.js';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      const data = await fetchCurrentUser();
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const register = useCallback(async (credentials) => {
    return registerUser(credentials);
  }, []);

  const verifyRegistration = useCallback(async (challenge) => {
    const data = await verifyRegistrationCode(challenge);
    setUser(data.user);
    return data;
  }, []);

  const login = useCallback(async (credentials) => {
    return loginUser(credentials);
  }, []);

  const verifyLogin = useCallback(async (challenge) => {
    const data = await verifyLoginCode(challenge);
    setUser(data.user);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
    }
  }, []);

  const updateProfile = useCallback(async (payload) => {
    const data = await updateUserProfile(payload);
    setUser(data.user);
    return data;
  }, []);

  const linkGoogleAccount = useCallback(async (password) => {
    const data = await linkGoogleAccountRequest(password);
    setUser(data.user);
    return data;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        register,
        verifyRegistration,
        login,
        verifyLogin,
        linkGoogleAccount,
        logout,
        updateProfile,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
