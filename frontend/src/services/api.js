import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

// Attach token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
};

// Courses
export const courseAPI = {
  getAll: (params) => API.get('/courses', { params }),
  getById: (id) => API.get(`/courses/${id}`),
  getAllAdmin: () => API.get('/courses/admin/all'),
  create: (data) => API.post('/courses', data),
  update: (id, data) => API.put(`/courses/${id}`, data),
  patch: (id, data) => API.patch(`/courses/${id}`, data),
  delete: (id) => API.delete(`/courses/${id}`),
};

// Enrollments
export const enrollmentAPI = {
  enroll: (courseId) => API.post('/enrollments', { courseId }),
  getMyEnrollments: () => API.get('/enrollments/my'),
  unenroll: (courseId) => API.delete(`/enrollments/${courseId}`),
  getAllAdmin: () => API.get('/enrollments/admin/all'),
  getAllStudents: () => API.get('/enrollments/admin/students'),
};

export default API;
