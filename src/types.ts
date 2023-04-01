export interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  coverImage: string | null;
  authorId: string;
  category: string;
  tags: string[];
  status: 'draft' | 'published';
  readingTime: number;
  createdAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;
}

export interface User {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'author' | 'reader';
  displayName: string;
  bio: string;
  avatarUrl: string | null;
  createdAt: Date;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  content: string;
  approved: boolean;
  createdAt: Date;
}

export interface Category {
  name: string;
  slug: string;
  postCount: number;
}

export interface Tag {
  name: string;
  slug: string;
  postCount: number;
}

export interface Pagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  perPage: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface SessionUser {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'author' | 'reader';
  displayName: string;
}

export interface PostCreateInput {
  title: string;
  content: string;
  category: string;
  tags: string[];
  status: 'draft' | 'published';
  coverImage?: string | null;
}
