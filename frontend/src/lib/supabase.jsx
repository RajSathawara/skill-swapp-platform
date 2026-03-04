export const MOCK_USER = {
  id: 'mock-user-123',
  email: 'test@example.com',
  user_metadata: {
    name: 'Test User'
  }
};

// Mock Auth Helpers
export const authHelpers = {
  signUp: async (email, password) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: email.split('@')[0],
          email,
          password
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to register');
      localStorage.setItem('auth_token', data.token);
      return {
        data: {
          user: data.user
        },
        error: null
      };
    } catch (error) {
      return {
        data: {
          user: null
        },
        error: error.message
      };
    }
  },
  signIn: async (email, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          password
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to login');
      localStorage.setItem('auth_token', data.token);
      return {
        data: {
          user: data.user
        },
        error: null
      };
    } catch (error) {
      return {
        data: {
          user: null
        },
        error: error.message
      };
    }
  },
  signInWithOAuth: async provider => {
    localStorage.setItem('mock_session', 'true');
    return {
      data: {
        user: MOCK_USER
      },
      error: null
    };
  },
  signOut: async () => {
    localStorage.removeItem('auth_token');
    return {
      error: null
    };
  },
  getCurrentUser: async () => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return {
          user: {
            id: payload.id,
            email: payload.email,
            name: payload.name
          },
          error: null
        };
      } catch (e) {
        return {
          user: null,
          error: null
        };
      }
    }
    return {
      user: null,
      error: null
    };
  }
};

// Mock Database Helpers
export const dbHelpers = {
  // User profile operations
  createProfile: async profileData => ({
    data: [profileData],
    error: null
  }),
  getProfile: async userId => ({
    data: {
      id: userId,
      name: 'Test User',
      skills: []
    },
    error: null
  }),
  updateProfile: async (userId, updates) => ({
    data: [{
      id: userId,
      ...updates
    }],
    error: null
  }),
  // Skills operations
  createSkill: async skillData => ({
    data: [skillData],
    error: null
  }),
  getSkills: async filters => ({
    data: [],
    error: null
  }),
  getUserSkills: async userId => ({
    data: [],
    error: null
  }),
  // Matches operations
  createMatch: async matchData => ({
    data: [matchData],
    error: null
  }),
  getUserMatches: async userId => ({
    data: [],
    error: null
  }),
  updateMatchStatus: async (matchId, status) => ({
    data: [{
      id: matchId,
      status
    }],
    error: null
  }),
  // Messages operations
  sendMessage: async messageData => ({
    data: [messageData],
    error: null
  }),
  getMessages: async matchId => ({
    data: [],
    error: null
  }),
  // Tasks operations
  createTask: async taskData => ({
    data: [taskData],
    error: null
  }),
  getTasks: async matchId => ({
    data: [],
    error: null
  }),
  updateTaskStatus: async (taskId, status) => ({
    data: [{
      id: taskId,
      status
    }],
    error: null
  }),
  // Reviews operations
  createReview: async reviewData => ({
    data: [reviewData],
    error: null
  }),
  getReviews: async userId => ({
    data: [],
    error: null
  })
};