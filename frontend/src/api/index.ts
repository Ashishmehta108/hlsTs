import axios from 'axios';

const api = axios.create({
  // Use relative path so Nginx proxy handles it
  baseURL: (import.meta as any).env?.VITE_API_URL || '/api',
});

// Users API
export const getUsers = () => api.get('/users').then(res => res.data);
export const getUser = (id: number) => api.get(`/users/${id}`).then(res => res.data);
export const createUser = (data: { name: string; email: string }) => api.post('/users', data).then(res => res.data);
export const updateUser = (id: number, data: { name: string; email: string }) => api.put(`/users/${id}`, data).then(res => res.data);
export const deleteUser = (id: number) => api.delete(`/users/${id}`).then(res => res.data);

// Videos API
export const getVideos = () => api.get('/videos').then(res => res.data);
export const getVideo = (id: number) => api.get(`/videos/${id}`).then(res => res.data);
export const createVideo = (data: { title: string; description: string; url: string; userId: number }) => api.post('/videos', data).then(res => res.data);
export const updateVideo = (id: number, data: { title: string; description: string; url: string }) => api.put(`/videos/${id}`, data).then(res => res.data);
export const deleteVideo = (id: number) => api.delete(`/videos/${id}`).then(res => res.data);

// ImageKit upload
export const uploadVideoFile = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  const res = await api.post('/videos/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data as { url: string };
};

// Streams API
export const getStreams = () => api.get('/streams').then(res => res.data);
export const getStream = (id: number) => api.get(`/streams/${id}`).then(res => res.data);
export const createStream = (data: { title: string; userId: number }) => api.post('/streams', data).then(res => res.data);
export const updateStream = (id: number, data: { title: string; isLive: number }) => api.put(`/streams/${id}`, data).then(res => res.data);
export const deleteStream = (id: number) => api.delete(`/streams/${id}`).then(res => res.data);

export default api;
 