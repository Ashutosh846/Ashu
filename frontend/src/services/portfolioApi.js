import { apiClient } from './api.js';

export const publicApi = {
  getBootstrap: () => apiClient.get('/portfolio').then((r) => r.data.data),
  getProjects: (params) => apiClient.get('/projects', { params }).then((r) => r.data),
  getProjectBySlug: (slug) => apiClient.get(`/projects/${slug}`).then((r) => r.data.data),
  submitContact: (payload) => apiClient.post('/contact', payload).then((r) => r.data),
};

export const authApi = {
  login: (payload) => apiClient.post('/auth/login', payload).then((r) => r.data),
  logout: () => apiClient.post('/auth/logout').then((r) => r.data),
  getMe: () => apiClient.get('/auth/me').then((r) => r.data.admin),
  changePassword: (payload) => apiClient.put('/auth/change-password', payload).then((r) => r.data),
};

export const adminApi = {
  getOverview: () => apiClient.get('/dashboard/overview').then((r) => r.data.data),

  getProfile: () => apiClient.get('/profile').then((r) => r.data.data),
  saveProfile: (payload) => apiClient.put('/profile', payload).then((r) => r.data),

  getHero: () => apiClient.get('/hero').then((r) => r.data.data),
  saveHero: (payload) => apiClient.put('/hero', payload).then((r) => r.data),

  getAbout: () => apiClient.get('/about').then((r) => r.data.data),
  saveAbout: (payload) => apiClient.put('/about', payload).then((r) => r.data),

  getSettings: () => apiClient.get('/settings').then((r) => r.data.data),
  saveSettings: (payload) => apiClient.put('/settings', payload).then((r) => r.data),

  getSkills: () => apiClient.get('/skills/admin/all').then((r) => r.data.data),
  createSkill: (payload) => apiClient.post('/skills', payload).then((r) => r.data),
  updateSkill: (id, payload) => apiClient.put(`/skills/${id}`, payload).then((r) => r.data),
  deleteSkill: (id) => apiClient.delete(`/skills/${id}`).then((r) => r.data),

  getProjects: () => apiClient.get('/projects/admin/all').then((r) => r.data.data),
  createProject: (payload) => apiClient.post('/projects', payload).then((r) => r.data),
  updateProject: (id, payload) => apiClient.put(`/projects/${id}`, payload).then((r) => r.data),
  deleteProject: (id) => apiClient.delete(`/projects/${id}`).then((r) => r.data),

  getExperience: () => apiClient.get('/experience/admin/all').then((r) => r.data.data),
  createExperience: (payload) => apiClient.post('/experience', payload).then((r) => r.data),
  updateExperience: (id, payload) => apiClient.put(`/experience/${id}`, payload).then((r) => r.data),
  deleteExperience: (id) => apiClient.delete(`/experience/${id}`).then((r) => r.data),

  getEducation: () => apiClient.get('/education/admin/all').then((r) => r.data.data),
  createEducation: (payload) => apiClient.post('/education', payload).then((r) => r.data),
  updateEducation: (id, payload) => apiClient.put(`/education/${id}`, payload).then((r) => r.data),
  deleteEducation: (id) => apiClient.delete(`/education/${id}`).then((r) => r.data),

  getCertifications: () => apiClient.get('/certifications/admin/all').then((r) => r.data.data),
  createCertification: (payload) => apiClient.post('/certifications', payload).then((r) => r.data),
  updateCertification: (id, payload) =>
    apiClient.put(`/certifications/${id}`, payload).then((r) => r.data),
  deleteCertification: (id) => apiClient.delete(`/certifications/${id}`).then((r) => r.data),

  getServices: () => apiClient.get('/services/admin/all').then((r) => r.data.data),
  createService: (payload) => apiClient.post('/services', payload).then((r) => r.data),
  updateService: (id, payload) => apiClient.put(`/services/${id}`, payload).then((r) => r.data),
  deleteService: (id) => apiClient.delete(`/services/${id}`).then((r) => r.data),

  getSocialLinks: () => apiClient.get('/social-links/admin/all').then((r) => r.data.data),
  createSocialLink: (payload) => apiClient.post('/social-links', payload).then((r) => r.data),
  updateSocialLink: (id, payload) =>
    apiClient.put(`/social-links/${id}`, payload).then((r) => r.data),
  deleteSocialLink: (id) => apiClient.delete(`/social-links/${id}`).then((r) => r.data),

  getMessages: (params) => apiClient.get('/messages', { params }).then((r) => r.data),
  updateMessageStatus: (id, status) =>
    apiClient.patch(`/messages/${id}/status`, { status }).then((r) => r.data),
  deleteMessage: (id) => apiClient.delete(`/messages/${id}`).then((r) => r.data),

  getMedia: (params) => apiClient.get('/media', { params }).then((r) => r.data.data),
  uploadMedia: (formData) =>
    apiClient
      .post('/media/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
  uploadMultipleMedia: (formData) =>
    apiClient
      .post('/media/upload-multiple', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
  deleteMedia: (id, force = false) =>
    apiClient.delete(`/media/${id}${force ? '?force=true' : ''}`).then((r) => r.data),
};
