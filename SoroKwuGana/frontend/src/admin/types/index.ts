export type Role = 'AUTHOR' | 'ADMIN' | 'SUPER_ADMIN';

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  createdAt: string;
}

export interface Post {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  coverImage?: string;
  tiktokUrl?: string;
  category?: { _id: string; name: string; slug: string; parent?: string };
  tags?: string[];
  author?: { _id: string; name: string };
  published: boolean;
  views?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  parent?: string;
  icon?: string;
  description?: string;
  _count?: { posts: number };
}

export interface Comment {
  _id: string;
  post: { _id: string; title: string; slug: string } | string;
  author: string;
  content: string;
  status: 'pending' | 'approved' | 'rejected';
  rating?: number;
  createdAt: string;
}

export interface Subscriber {
  _id: string;
  email: string;
  createdAt: string;
  confirmed?: boolean;
}

export interface Advert {
  _id: string;
  businessName: string;
  contactName: string;
  email: string;
  phone: string;
  adTitle: string;
  adDescription?: string;
  adImageUrl?: string;
  adLink?: string;
  plan: '1month' | '6months' | '1year';
  amount: number;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  startDate?: string;
  endDate?: string;
  createdAt: string;
}

export interface AdvertMessage {
  _id: string;
  advert: string;
  sender: 'admin' | 'advertiser';
  text: string;
  imageUrl?: string;
  isSystem?: boolean;
  createdAt: string;
}
