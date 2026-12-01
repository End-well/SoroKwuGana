import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';

export function useStats() {
  return useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => api.get('/admin/stats').then(r => r.data),
    staleTime: 1000 * 60,
  });
}

export function useRecentActivity() {
  return useQuery({
    queryKey: ['admin', 'recent'],
    queryFn: () => api.get('/admin/recent').then(r => r.data),
    staleTime: 1000 * 60,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: () => api.get('/categories').then(r => r.data?.categories ?? r.data),
    staleTime: 1000 * 60 * 5,
  });
}

export function useSubscriberStats() {
  return useQuery({
    queryKey: ['admin', 'subscriber-stats'],
    queryFn: () => api.get('/newsletter/stats').then(r => r.data), // { total, active, inactive }
    staleTime: 1000 * 60 * 5,
  });
}
