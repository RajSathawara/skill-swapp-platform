import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase environment variables. Please check your .env file.');
  console.error('Required variables: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY');
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    flowType: 'pkce'
  }
});

// Database helper functions
export const authHelpers = {
  signUp: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });
    return { data, error };
  },

  signIn: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  },

  signInWithOAuth: async (provider: 'google' | 'github') => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });
    return { data, error };
  },

  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  getCurrentUser: async () => {
    const { data: { user }, error } = await supabase.auth.getUser();
    return { user, error };
  },
};

export const dbHelpers = {
  // User profile operations
  createProfile: async (profileData: any) => {
    const { data, error } = await supabase
      .from('users')
      .insert(profileData)
      .select();
    return { data, error };
  },

  getProfile: async (userId: string) => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .limit(1);
    
    if (data && data.length === 0) {
      return { data: null, error: null };
    }
    
    return { data: data ? data[0] : null, error };
  },

  updateProfile: async (userId: string, updates: any) => {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)
      .select();
    return { data, error };
  },

  // Skills operations
  createSkill: async (skillData: any) => {
    const { data, error } = await supabase
      .from('skills')
      .insert(skillData)
      .select();
    return { data, error };
  },

  getSkills: async (filters?: any) => {
    let query = supabase
      .from('skills')
      .select('*, users(name, profile_img)')
      .order('created_at', { ascending: false });

    if (filters?.type) {
      query = query.eq('type', filters.type);
    }
    if (filters?.category) {
      query = query.eq('category', filters.category);
    }
    if (filters?.search) {
      query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
    }

    const { data, error } = await query;
    return { data, error };
  },

  getUserSkills: async (userId: string) => {
    const { data, error } = await supabase
      .from('skills')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return { data, error };
  },

  // Matches operations
  createMatch: async (matchData: any) => {
    const { data, error } = await supabase
      .from('matches')
      .insert(matchData)
      .select();
    return { data, error };
  },

  getUserMatches: async (userId: string) => {
    const { data, error } = await supabase
      .from('matches')
      .select(`
        *,
        skill_offers:skills!matches_skill_offer_id_fkey(*, users(name)),
        skill_requests:skills!matches_skill_request_id_fkey(*, users(name))
      `)
      .filter('or', `(skill_offers.user_id.eq.${userId},skill_requests.user_id.eq.${userId})`)
      .order('created_at', { ascending: false });
    return { data, error };
  },

  updateMatchStatus: async (matchId: string, status: string) => {
    const { data, error } = await supabase
      .from('matches')
      .update({ status })
      .eq('id', matchId)
      .select();
    return { data, error };
  },

  // Messages operations
  sendMessage: async (messageData: any) => {
    const { data, error } = await supabase
      .from('messages')
      .insert(messageData)
      .select();
    return { data, error };
  },

  getMessages: async (matchId: string) => {
    const { data, error } = await supabase
      .from('messages')
      .select('*, users(name, profile_img)')
      .eq('match_id', matchId)
      .order('created_at', { ascending: true });
    return { data, error };
  },

  // Tasks operations
  createTask: async (taskData: any) => {
    const { data, error } = await supabase
      .from('tasks')
      .insert(taskData)
      .select();
    return { data, error };
  },

  getTasks: async (matchId: string) => {
    const { data, error } = await supabase
      .from('tasks')
      .select('*, assigned_user:users(name)')
      .eq('match_id', matchId)
      .order('created_at', { ascending: false });
    return { data, error };
  },

  updateTaskStatus: async (taskId: string, status: string) => {
    const { data, error } = await supabase
      .from('tasks')
      .update({ status })
      .eq('id', taskId)
      .select();
    return { data, error };
  },

  // Reviews operations
  createReview: async (reviewData: any) => {
    const { data, error } = await supabase
      .from('reviews')
      .insert(reviewData)
      .select();
    return { data, error };
  },

  getReviews: async (userId: string) => {
    const { data, error } = await supabase
      .from('reviews')
      .select('*, reviewer:users(name, profile_img)')
      .eq('reviewed_user_id', userId)
      .order('created_at', { ascending: false });
    return { data, error };
  },
};