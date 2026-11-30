export interface Category {
  _id: string;
  name: string;
  slug: string;
  parent?: string;
  icon?: string;
  description?: string;
}

export interface Author {
  _id: string;
  name: string;
  avatar?: string;
}

export interface Post {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  coverImage?: string;
  category?: Category;
  tags?: string[];
  author?: Author;
  published: boolean;
  views?: number;
  likes?: number;
  createdAt: string;
  updatedAt: string;
  readTime?: number;
  tiktokUrl?: string;
}

export interface Comment {
  _id: string;
  post: string;
  author: string;
  content: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  rating?: number;
}

export interface Review {
  _id: string;
  post: string;
  author: string;
  rating: number;
  content: string;
  createdAt: string;
}
