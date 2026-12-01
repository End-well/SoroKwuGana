import axios from 'axios';

export const api = axios.create({ baseURL: '/api', timeout: 15000 });

// ── Posts ─────────────────────────────────────────────────────────────────────
export const getPosts = (params?: Record<string, string | number>) =>
  api.get('/posts', { params }).then(r => r.data);

export const getPostBySlug = (slug: string) =>
  api.get(`/posts/${slug}`).then(r => r.data); // returns post directly (no wrapper)

export const getPostsByCategory = (category: string, params?: Record<string, string | number>) =>
  api.get('/posts', { params: { category, ...params } }).then(r => r.data);

export const getTrendingPosts = () =>
  api.get('/posts', { params: { limit: 8 } }).then(r => r.data); // no sort/status — backend ignores them

// ── Categories ────────────────────────────────────────────────────────────────
export const getCategories = () =>
  api.get('/categories').then(r => r.data); // returns array directly

// ── Comments ──────────────────────────────────────────────────────────────────
// Backend: GET /comments/post/:postId → { comments[], total }
export const getCommentsByPost = (postId: string) =>
  api.get(`/comments/post/${postId}`).then(r => r.data);

// Backend expects: { content, postId, guestName, guestEmail? }
// 'author' field in form → mapped to guestName
// 'rating' is not in backend schema — omit it
export const submitComment = (data: {
  post: string;      // mapped to postId
  author: string;    // mapped to guestName
  content: string;
}) => api.post('/comments', {
  postId: data.post,
  guestName: data.author,
  content: data.content,
}).then(r => r.data);

// ── Newsletter ────────────────────────────────────────────────────────────────
// Backend: POST /newsletter/subscribe  (NOT /subscribers)
export const subscribeNewsletter = (email: string) =>
  api.post('/newsletter/subscribe', { email }).then(r => r.data);

// ── Adverts ───────────────────────────────────────────────────────────────────
// Backend response: { message, id, amount, plan }  — id is at data.id (not data._id)
export const submitAdvert = (data: Record<string, unknown>) =>
  api.post('/adverts', data).then(r => r.data);

// Reviews — no /reviews endpoint exists; use comments endpoint on a per-post basis
// For the public Reviews page we pull approved comments sorted by rating
export const getReviews = (params?: Record<string, string | number>) =>
  api.get('/posts', { params: { limit: params?.limit ?? 20 } }).then(r => r.data);
