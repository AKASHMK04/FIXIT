import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { setSessionToken } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [professionalProfile, setProfessionalProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setProfessionalProfile(data.professionalProfile || null);
    } catch {
      setSessionToken(null);
      setUser(null);
      setProfessionalProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    if (data.token) setSessionToken(data.token);
    setUser(data.user);
    setProfessionalProfile(data.professionalProfile || null);
    return data;
  };

  const login = async (payload) => {
    const { data } = await api.post('/auth/login', payload);
    if (data.token) setSessionToken(data.token);
    setUser(data.user);
    setProfessionalProfile(data.professionalProfile || null);
    return data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setSessionToken(null);
      setUser(null);
      setProfessionalProfile(null);
    }
  };

  const updateUserState = (updatedUser, updatedProProfile) => {
    if (updatedUser) setUser(updatedUser);
    if (updatedProProfile !== undefined) setProfessionalProfile(updatedProProfile);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        professionalProfile,
        loading,
        register,
        login,
        logout,
        refreshAuth: fetchCurrentUser,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
