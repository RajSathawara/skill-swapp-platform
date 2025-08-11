import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, authHelpers } from '../lib/supabase';
import toast from 'react-hot-toast';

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
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          console.warn('Session error:', error.message);
          // Clear any stale auth data
          await supabase.auth.signOut();
        }
        setUser(session?.user ?? null);
      } catch (error) {
        console.error('Error getting initial session:', error);
        // Clear any corrupted auth state
        await supabase.auth.signOut();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state change:', event, session?.user?.email);
        
        if (event === 'TOKEN_REFRESHED') {
          console.log('Token refreshed successfully');
        }
        
        if (event === 'SIGNED_OUT') {
          console.log('User signed out');
        }
        
        // Handle auth errors
        if (event === 'SIGNED_OUT' && session === null) {
          // Clear any stale data
          localStorage.removeItem('supabase.auth.token');
        }
        
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string) => {
    return authHelpers.signUp(email, password);
  };

  const signIn = async (email: string, password: string) => {
    return authHelpers.signIn(email, password);
  };

  const signInWithOAuth = async (provider: 'google' | 'github') => {
    return authHelpers.signInWithOAuth(provider);
  };

  const signOut = async () => {
    try {
      const { error } = await authHelpers.signOut();
      if (error) throw error;
      
      // Clear any remaining auth data
      localStorage.removeItem('supabase.auth.token');
      setUser(null);
    } catch (error) {
      console.error('Error signing out:', error);
      // Force clear auth state even if signOut fails
      setUser(null);
      localStorage.removeItem('supabase.auth.token');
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