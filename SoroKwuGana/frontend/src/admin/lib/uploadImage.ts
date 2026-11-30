import api from './api';

/**
 * Uploads an image to the backend /api/upload endpoint (ImgBB proxy).
 * Returns the hosted image URL.
 */
export async function uploadImage(file: File): Promise<string> {
  if (file.size > 20 * 1024 * 1024) {
    throw new Error('File is too large (max 20 MB).');
  }
  const form = new FormData();
  form.append('image', file);
  const { data } = await api.post('/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  if (!data?.url) throw new Error('Upload succeeded but no URL was returned.');
  return data.url as string;
}
