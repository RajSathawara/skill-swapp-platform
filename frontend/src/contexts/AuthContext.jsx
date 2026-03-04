import React, { createContext, useContext, useEffect, useState } from 'react';
import { authHelpers } from '../lib/supabase';
const AuthContext = createContext(undefined);
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
export function AuthProvider({
  children
}) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      try {
        const {
          user
        } = await authHelpers.getCurrentUser();
        setUser(user);
      } catch (error) {
        console.error('Error getting initial session:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    getInitialSession();
  }, []);
  const signUp = async (email, password) => {
    const result = await authHelpers.signUp(email, password);
    if (result.data?.user) {
      setUser(result.data.user);
    }
    return result;
  };
  const signIn = async (email, password) => {
    const result = await authHelpers.signIn(email, password);
    if (result.data?.user) {
      setUser(result.data.user);
    }
    return result;
  };
  const signInWithOAuth = async provider => {
    const result = await authHelpers.signInWithOAuth(provider);
    if (result.data?.user) {
      setUser(result.data.user);
    }
    return result;
  };
  const signOut = async () => {
    try {
      await authHelpers.signOut();
      setUser(null);
    } catch (error) {
      console.error('Error signing out:', error);
      setUser(null);
    }
  };
  const value = {
    user,
    loading,
    signUp,
    signIn,
    signInWithOAuth,
    signOut
  };
  return <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>;
}