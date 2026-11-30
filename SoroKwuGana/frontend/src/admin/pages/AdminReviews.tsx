import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import { formatDate } from '../../user/lib/utils';

interface Review {
  _id: string;
  post?: { _id: string; title: string; slug: string };
  author: string;
  rating: number;
  content: string;
  status?: string;
  createdAt: string;
}

export default function AdminReviews() {
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: () => api.get('/reviews?limit=100&adminView=true').then(r => r.data),
  });

  const reviews: Review[] = data?.reviews ?? data ?? [];

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/reviews/${id}`).then(r => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-reviews'] }),
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">Reviews</h1>
        <p className="text-sm text-gray-500 mt-1">{reviews.length} reader reviews</p>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse bg-white rounded-2xl border border-gray-100 p-5 h-32" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <p className="text-center text-gray-400 py-16">No reviews yet.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {reviews.map(r => (
            <div key={r._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-black text-gray-900">{r.author}</p>
                  <p className="text-xs text-gray-400">{formatDate(r.createdAt)}</p>
                </div>
                <span className="text-amber-400 text-sm flex-shrink-0">
                  {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                </span>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed line-clamp-3 flex-1">"{r.content}"</p>
              {r.post && (
                <p className="text-xs text-gray-400 italic line-clamp-1">on: {r.post.title}</p>
              )}
              <button
                onClick={() => { if (confirm('Delete review?')) deleteMutation.mutate(r._id); }}
                className="text-xs font-bold text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors self-end"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
