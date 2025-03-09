// src/services/apiService.js
import axios from 'axios';

// Create an axios instance with default configuration
const apiClient = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true // Include credentials for auth cookies
});

// API service methods
const apiService = {
  // Fetch session history for the current student
  getSessionHistory: async () => {
    try {
      const response = await apiClient.get('/sessions/history');
      return response.data;
    } catch (error) {
      console.error('Error fetching session history:', error);
      throw error;
    }
  },

  // Submit a rating for a session
  submitRating: async (sessionId, rating, feedbackReason) => {
    try {
      const response = await apiClient.post('/ratings/submit', {
        sessionId,
        rating,
        feedbackReason: rating <= 2 ? feedbackReason : null
      });
      return response.data;
    } catch (error) {
      console.error('Error submitting rating:', error);
      throw error;
    }
  },

  // Get tutor rating information
  getTutorRating: async (tutorId) => {
    try {
      const response = await apiClient.get(`/ratings/tutor/${tutorId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching tutor rating:', error);
      throw error;
    }
  }
};

export default apiService;