import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import api, { auth, setAccessToken, getAccessToken } from '@/lib/api';

type AppRole = 'developer' | 'investor' | 'broker' | 'admin';

interface User {
  id: string;
  email: string;
}

interface Profile {
  id: string;
  name: string;
  email: string;
  company_name: string | null;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

interface AuthContextType {
  user: User | null;
  session: { access_token: string } | null;
  role: AppRole | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, metadata?: { name?: string; company_name?: string; phone?: string; role?: AppRole }) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<{ access_token: string } | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session on mount
    const token = getAccessToken();
    if (token) {
      setSession({ access_token: token });
      fetchUserData();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUserData = async () => {
    try {
      const { data, error } = await auth.getSession();
      
      if (error || !data?.user) {
        setUser(null);
        setProfile(null);
        setRole(null);
        setSession(null);
        setAccessToken(null);
      } else {
        setUser(data.user);
        setProfile(data.profile);
        setRole(data.role as AppRole);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      setUser(null);
      setProfile(null);
      setRole(null);
      setSession(null);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await auth.signIn(email, password);
    
    if (error) {
      return { error };
    }
    
    if (data) {
      setUser(data.user);
      setProfile(data.profile);
      setRole(data.role as AppRole);
      setSession({ access_token: data.access_token });
    }
    
    return { error: null };
  };

  const signUp = async (
    email: string, 
    password: string, 
    metadata?: { name?: string; company_name?: string; phone?: string; role?: AppRole }
  ) => {
    const { data, error } = await auth.signUp(email, password, metadata);
    
    if (error) {
      return { error };
    }
    
    if (data) {
      setUser(data.user);
      setProfile(data.profile);
      setRole(data.role as AppRole);
      setSession({ access_token: data.access_token });
    }
    
    return { error: null };
  };

  const signOut = async () => {
    await auth.signOut();
    setUser(null);
    setSession(null);
    setRole(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, session, role, profile, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
