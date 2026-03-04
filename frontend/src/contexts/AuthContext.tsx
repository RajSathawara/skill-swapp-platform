import React, { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { User, authHelpers } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string) => Promise<any>;
  signIn: (email: string, password: string) => Promise<any>;
  signInWithOAuth: (provider: 'google' | 'github') => Promise<any>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      try {
        const { user } = await authHelpers.getCurrentUser();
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

  const signUp = async (email: string, password: string) => {
    const result = await authHelpers.signUp(email, password);
    if (result.data?.user) {
      setUser(result.data.user);
    }
    return result;
  };

  const signIn = async (email: string, password: string) => {
    const result = await authHelpers.signIn(email, password);
    if (result.data?.user) {
      setUser(result.data.user);
    }
    return result;
  };

  const signInWithOAuth = async (provider: 'google' | 'github') => {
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
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}