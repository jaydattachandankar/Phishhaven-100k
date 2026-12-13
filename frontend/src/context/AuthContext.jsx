import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabase';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isConfigured] = useState(isSupabaseConfigured());

  // Local demo session state when Supabase credentials are not yet supplied
  const [demoRole, setDemoRole] = useState(null); // 'user' | 'admin' | null

  // Fetch or create profile from Supabase
  const fetchProfile = useCallback(async (userId, userEmail, userMetaName) => {
    if (!isConfigured || !userId) return null;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error && error.code === 'PGRST116') {
        // Profile record not created yet, create it now
        const newProfile = {
          id: userId,
          full_name: userMetaName || userEmail?.split('@')[0] || 'PhishHaven User',
          email: userEmail,
          role: 'user',
          is_suspended: false,
        };
        const { data: inserted, error: insertErr } = await supabase
          .from('profiles')
          .insert([newProfile])
          .select()
          .single();

        if (!insertErr && inserted) {
          setProfile(inserted);
          return inserted;
        }
      } else if (!error && data) {
        setProfile(data);
        return data;
      }
    } catch (err) {
      console.warn('Error fetching Supabase profile:', err);
    }
    return null;
  }, [isConfigured]);

  // Sync auth state
  useEffect(() => {
    let subscription = null;

    if (isConfigured) {
      // 1. Get initial session
      supabase.auth.getSession().then(({ data: { session } }) => {
        setSession(session);
        setUser(session?.user ?? null);
        if (session?.user) {
          fetchProfile(
            session.user.id,
            session.user.email,
            session.user.user_metadata?.full_name
          );
        }
        setLoading(false);
      }).catch(() => {
        setLoading(false);
      });

      // 2. Listen for auth state changes
      const { data: authListener } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          setSession(session);
          setUser(session?.user ?? null);

          if (session?.user) {
            await fetchProfile(
              session.user.id,
              session.user.email,
              session.user.user_metadata?.full_name
            );
          } else {
            setProfile(null);
          }
          setLoading(false);
        }
      );
      subscription = authListener?.subscription;
    } else {
      // Supabase is not configured yet. Check localStorage for demo state
      const savedDemo = localStorage.getItem('phishhaven_demo_role');
      if (savedDemo === 'admin' || savedDemo === 'user') {
        setDemoRole(savedDemo);
        setUser({
          id: savedDemo === 'admin' ? 'demo-admin-id' : 'demo-user-id',
          email: savedDemo === 'admin' ? 'admin@phishhaven.sec' : 'user@phishhaven.sec',
          user_metadata: {
            full_name: savedDemo === 'admin' ? 'Security Operations Lead' : 'Cyber Analyst User',
          },
        });
        setProfile({
          id: savedDemo === 'admin' ? 'demo-admin-id' : 'demo-user-id',
          full_name: savedDemo === 'admin' ? 'Security Operations Lead' : 'Cyber Analyst User',
          email: savedDemo === 'admin' ? 'admin@phishhaven.sec' : 'user@phishhaven.sec',
          role: savedDemo,
          is_suspended: false,
          created_at: new Date(Date.now() - 30 * 86400000).toISOString(),
        });
      }
      setLoading(false);
    }

    return () => {
      if (subscription) subscription.unsubscribe();
    };
  }, [isConfigured, fetchProfile]);

  // Sign Up
  const signUp = async (email, password, fullName) => {
    if (!isConfigured) {
      // Demo signup
      const newUser = {
        id: `demo-${Date.now()}`,
        email,
        user_metadata: { full_name: fullName },
      };
      const newProf = {
        id: newUser.id,
        full_name: fullName,
        email,
        role: 'user',
        is_suspended: false,
        created_at: new Date().toISOString(),
      };
      setUser(newUser);
      setProfile(newProf);
      setDemoRole('user');
      localStorage.setItem('phishhaven_demo_role', 'user');
      return { user: newUser, error: null };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });
      if (error) throw error;
      return { user: data.user, session: data.session, error: null };
    } catch (err) {
      return { user: null, error: err };
    }
  };

  // Sign In
  const signIn = async (email, password, rememberMe = true) => {
    if (!isConfigured) {
      const isAdmin = email.toLowerCase().includes('admin');
      const role = isAdmin ? 'admin' : 'user';
      const demoUser = {
        id: isAdmin ? 'demo-admin-id' : 'demo-user-id',
        email,
        user_metadata: {
          full_name: isAdmin ? 'Security Operations Lead' : 'Cyber Analyst User',
        },
      };
      const demoProf = {
        id: demoUser.id,
        full_name: isAdmin ? 'Security Operations Lead' : 'Cyber Analyst User',
        email,
        role,
        is_suspended: false,
        created_at: new Date(Date.now() - 30 * 86400000).toISOString(),
      };
      setUser(demoUser);
      setProfile(demoProf);
      setDemoRole(role);
      localStorage.setItem('phishhaven_demo_role', role);
      return { user: demoUser, error: null };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      return { user: data.user, session: data.session, error: null };
    } catch (err) {
      return { user: null, error: err };
    }
  };

  // Sign Out
  const signOut = async () => {
    if (!isConfigured) {
      setUser(null);
      setProfile(null);
      setDemoRole(null);
      localStorage.removeItem('phishhaven_demo_role');
      return;
    }
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  };

  // Reset Password
  const resetPassword = async (email) => {
    if (!isConfigured) {
      return { error: null };
    }
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      return { error };
    } catch (err) {
      return { error: err };
    }
  };

  // Update Profile
  const updateProfile = async ({ fullName }) => {
    if (!isConfigured) {
      if (profile) {
        const updated = { ...profile, full_name: fullName };
        setProfile(updated);
      }
      return { error: null };
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({ full_name: fullName })
        .eq('id', user.id)
        .select()
        .single();

      if (error) throw error;
      setProfile(data);
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err };
    }
  };

  // Switch demo role (useful for testing Admin and User dashboards when Supabase credentials are pending)
  const switchDemoRole = (role) => {
    if (role === null) {
      signOut();
      return;
    }
    setDemoRole(role);
    const demoUser = {
      id: role === 'admin' ? 'demo-admin-id' : 'demo-user-id',
      email: role === 'admin' ? 'admin@phishhaven.sec' : 'analyst@phishhaven.sec',
      user_metadata: {
        full_name: role === 'admin' ? 'Security Operations Lead' : 'Cyber Threat Analyst',
      },
    };
    const demoProf = {
      id: demoUser.id,
      full_name: role === 'admin' ? 'Security Operations Lead' : 'Cyber Threat Analyst',
      email: demoUser.email,
      role,
      is_suspended: false,
      created_at: new Date(Date.now() - 30 * 86400000).toISOString(),
    };
    setUser(demoUser);
    setProfile(demoProf);
    localStorage.setItem('phishhaven_demo_role', role);
  };

  const isAdmin = profile?.role === 'admin' && !profile?.is_suspended;

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        session,
        loading,
        isAdmin,
        isConfigured,
        signUp,
        signIn,
        signOut,
        resetPassword,
        updateProfile,
        refreshProfile: () => fetchProfile(user?.id, user?.email),
        switchDemoRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
