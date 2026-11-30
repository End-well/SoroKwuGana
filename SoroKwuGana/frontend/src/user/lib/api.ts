import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

// ── Posts ──────────────────────────────────────────────────────────────────────
export const getPosts = (params?: Record<string, string | number>) =>
  api.get('/posts', { params }).then(r => r.data);

export const getPostBySlug = (slug: string) =>
  api.get(`/posts/${slug}`).then(r => r.data);

export const getPostsByCategory = (category: string, params?: Record<string, string | number>) =>
  api.get('/posts', { params: { category, ...params } }).then(r => r.data);

export const getTrendingPosts = () =>
  api.get('/posts', { params: { limit: 8, sort: 'views', status: 'published' } }).then(r => r.data);

// ── Categories ─────────────────────────────────────────────────────────────────
export const getCategories = () =>
  api.get('/categories').then(r => r.data);

// ── Comments ───────────────────────────────────────────────────────────────────
export const getCommentsByPost = (postId: string) =>
  api.get(`/comments?post=${postId}&status=approved`).then(r => r.data);

export const submitComment = (data: {
  post: string;
  author: string;
  content: string;
  rating?: number;
}) => api.post('/comments', data).then(r => r.data);

// ── Newsletter ─────────────────────────────────────────────────────────────────
export const subscribeNewsletter = (email: string) =>
  api.post('/subscribers', { email }).then(r => r.data);

// ── Reviews ────────────────────────────────────────────────────────────────────
export const getReviews = (params?: Record<string, string | number>) =>
  api.get('/reviews', { params }).then(r => r.data);

// ── Adverts ────────────────────────────────────────────────────────────────────
export const submitAdvert = (data: Record<string, unknown>) =>
  api.post('/adverts', data).then(r => r.data);
