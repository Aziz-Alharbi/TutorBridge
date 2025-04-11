// apiService.js - updated version
import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true
});

const apiService = {
  // Get session history for students
  getSessionHistory: async () => {
    try {
      // Get all sessions instead of filtering by student ID
      const response = await apiClient.get('/sessions');
      return response.data;
    } catch (error) {
      console.error('Error fetching session history:', error);
      throw error;
    }
  },

  // Get session history for tutors
  getTutorSessionHistory: async () => {
    try {
      const tutorId = 1; // TEMPORARY: Replace with actual tutor ID later
      const response = await apiClient.get(`/sessions/tutor/${tutorId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching tutor session history:', error);
      throw error;
    }
  },

  // Submit rating
  submitRating: async (sessionId, rating, feedback) => {
    try {
      const response = await apiClient.post('/ratings', {
        sessionId,
        rating,
        feedback
      });
      return response.data;
    } catch (error) {
      console.error('Error submitting rating:', error);
      throw error;
    }
  },
};

export default apiService;