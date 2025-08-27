const API_BASE_URL = 'http://localhost:5000/api';

async function apiCall(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API call failed:', error);
    return { success: false, message: 'Network error' };
  }
}

export const api = {
  login: (credentials) => apiCall('/login', {
    method: 'POST',
    body: JSON.stringify(credentials)
  }),

  register: (userData) => apiCall('/register', {
    method: 'POST',
    body: JSON.stringify(userData)
  }),

  getRewards: () => apiCall('/rewards'),

  redeemReward: (data) => apiCall('/redeem', {
    method: 'POST',
    body: JSON.stringify(data)
  }),

  getUser: (userId) => apiCall(`/user/${userId}`)
};