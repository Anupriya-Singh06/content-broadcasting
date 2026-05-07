import httpClient from '@/lib/httpClient';

/**
 * Content service.
 * Handles all content CRUD operations.
 */
const contentService = {
  /**
   * Upload new content (multipart/form-data).
   * @param {FormData} formData
   * @param {Function} onUploadProgress - progress callback (optional)
   */
  uploadContent: async (formData, onUploadProgress) => {
    const { data } = await httpClient.post('/content', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    });
    return data;
  },

  /**
   * Get content uploaded by the current teacher.
   * @param {Object} params - { page, limit, status }
   */
  getMyContent: async (params = {}) => {
    const { data } = await httpClient.get('/content/my', { params });
    return data; // { items: [], total, page, limit }
  },

  /**
   * Get a single content item by ID.
   */
  getContentById: async (id) => {
    const { data } = await httpClient.get(`/content/${id}`);
    return data;
  },

  /**
   * Get all content (principal view).
   * @param {Object} params - { page, limit, status, search }
   */
  getAllContent: async (params = {}) => {
    const { data } = await httpClient.get('/content', { params });
    return data;
  },

  /**
   * Get content pending approval (principal view).
   */
  getPendingContent: async (params = {}) => {
    const { data } = await httpClient.get('/content/pending', { params });
    return data;
  },

  /**
   * Get active/live content for a teacher's public page.
   * No auth required.
   */
  getLiveContent: async (teacherId) => {
    const { data } = await httpClient.get(`/content/live/${teacherId}`);
    return data;
  },

  /**
   * Delete content by ID.
   */
  deleteContent: async (id) => {
    const { data } = await httpClient.delete(`/content/${id}`);
    return data;
  },

  /**
   * Get dashboard stats for the current user.
   */
  getDashboardStats: async () => {
    const { data } = await httpClient.get('/content/stats');
    return data; // { total, pending, approved, rejected }
  },
};

export default contentService;
