import axios from 'axios';
import { AuthResponse } from '../types';

// Base API URL
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

export const authService = {
  login: async (data: { email: string; password: string }): Promise<AuthResponse> => {
    const res = await axios.post(`${API_URL}/auth/login`, data);
    // Backend returns { success, message, data: { user, accessToken, refreshToken } }
    return res.data.data as AuthResponse;
  },

  signup: async (data: any): Promise<AuthResponse> => {
    const res = await axios.post(`${API_URL}/auth/signup`, data);
    // Backend returns { success, message, data: { user, accessToken, refreshToken } }
    return res.data.data as AuthResponse;
  },

  getMe: async (): Promise<any> => {
    const token = localStorage.getItem('accessToken');
    const res = await axios.get(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    // Return either the full response or just data depending on backend format
    return res.data.data || res.data;
  },
};