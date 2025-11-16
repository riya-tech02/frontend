const API_BASE_URL = 'http://localhost:5001/api';

const getAuthToken = () => localStorage.getItem('accessToken');

const apiCall = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers: any = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `HTTP ${response.status}`);
  }

  return response.json();
};

const api = {
  post: async <T,>(endpoint: string, data?: any): Promise<{ data: T }> => {
    const result = await apiCall(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return { data: result };
  },

  get: async <T,>(endpoint: string): Promise<{ data: T }> => {
    const result = await apiCall(endpoint, { method: 'GET' });
    return { data: result };
  },

  put: async <T,>(endpoint: string, data?: any): Promise<{ data: T }> => {
    const result = await apiCall(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return { data: result };
  },

  delete: async <T,>(endpoint: string): Promise<{ data: T }> => {
    const result = await apiCall(endpoint, { method: 'DELETE' });
    return { data: result };
  },
};

export default api;
