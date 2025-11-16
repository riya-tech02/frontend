import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

export const userService = {
  getUser: async (username: string) => {
    const res = await axios.get(`${API_URL}/users/${username}`);
    return res.data.data;
  },

  followUser: async (userId: string) => {
    const res = await axios.post(
      `${API_URL}/users/${userId}/follow`,
      {},
      { headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` } }
    );
    return res.data;
  },

  unfollowUser: async (userId: string) => {
    const res = await axios.post(
      `${API_URL}/users/${userId}/unfollow`,
      {},
      { headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` } }
    );
    return res.data;
  },
};
