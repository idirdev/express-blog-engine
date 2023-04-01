import slugify from 'slugify';
import { Post, Pagination, PostCreateInput } from '../types';
import { calculateReadingTime, generateExcerpt } from '../utils/markdown';

const posts: Map<string, Post> = new Map();
let idCounter = 0;

function generateId(): string {
  idCounter += 1;
  return `post_${Date.now()}_${idCounter}`;
}

function makeSlug(title: string): string {
  let base = slugify(title, { lower: true, strict: true });
  let slug = base;
  let suffix = 1;
  const existingSlugs = Array.from(posts.values()).map(p => p.slug);
  while (existingSlugs.includes(slug)) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  return slug;
}

export const PostStore = {
  create(input: PostCreateInput, authorId: string): Post {
    const id = generateId();
    const slug = makeSlug(input.title);
    const now = new Date();
    const post: Post = {
      id,
      title: input.title,
      slug,
      content: input.content,
      excerpt: generateExcerpt(input.content),
      coverImage: input.coverImage || null,
      authorId,
      category: input.category || 'uncategorized',
      tags: input.tags || [],
      status: input.status || 'draft',
      readingTime: calculateReadingTime(input.content),
      createdAt: now,
      updatedAt: now,
      publishedAt: input.status === 'published' ? now : null,
    };
    posts.set(id, post);
    return post;
  },

  findById(id: string): Post | undefined {
    return posts.get(id);
  },

  findBySlug(slug: string): Post | undefined {
    return Array.from(posts.values()).find(p => p.slug === slug);
  },

  update(id: string, input: Partial<PostCreateInput>): Post | undefined {
    const post = posts.get(id);
    if (!post) return undefined;
    if (input.title) {
      post.title = input.title;
      post.slug = makeSlug(input.title);
    }
    if (input.content) {
      post.content = input.content;
      post.excerpt = generateExcerpt(input.content);
      post.readingTime = calculateReadingTime(input.content);
    }
    if (input.category) post.category = input.category;
    if (input.tags) post.tags = input.tags;
    if (input.status) {
      if (input.status === 'published' && post.status !== 'published') {
        post.publishedAt = new Date();
      }
      post.status = input.status;
    }
    if (input.coverImage !== undefined) post.coverImage = input.coverImage || null;
    post.updatedAt = new Date();
    posts.set(id, post);
    return post;
  },

  delete(id: string): boolean {
    return posts.delete(id);
  },

  findPublished(page: number, perPage: number): { posts: Post[]; pagination: Pagination } {
    const published = Array.from(posts.values())
      .filter(p => p.status === 'published')
      .sort((a, b) => (b.publishedAt?.getTime() || 0) - (a.publishedAt?.getTime() || 0));
    return paginate(published, page, perPage);
  },

  findAll(page: number, perPage: number): { posts: Post[]; pagination: Pagination } {
    const all = Array.from(posts.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return paginate(all, page, perPage);
  },

  findByCategory(category: string, page: number, perPage: number): { posts: Post[]; pagination: Pagination } {
    const filtered = Array.from(posts.values())
      .filter(p => p.status === 'published' && p.category.toLowerCase() === category.toLowerCase())
      .sort((a, b) => (b.publishedAt?.getTime() || 0) - (a.publishedAt?.getTime() || 0));
    return paginate(filtered, page, perPage);
  },

  findByTag(tag: string, page: number, perPage: number): { posts: Post[]; pagination: Pagination } {
    const filtered = Array.from(posts.values())
      .filter(p => p.status === 'published' && p.tags.some(t => t.toLowerCase() === tag.toLowerCase()))
      .sort((a, b) => (b.publishedAt?.getTime() || 0) - (a.publishedAt?.getTime() || 0));
    return paginate(filtered, page, perPage);
  },

  search(query: string, page: number, perPage: number): { posts: Post[]; pagination: Pagination } {
    const q = query.toLowerCase();
    const filtered = Array.from(posts.values())
      .filter(p => p.status === 'published' && (
        p.title.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q))
      ))
      .sort((a, b) => (b.publishedAt?.getTime() || 0) - (a.publishedAt?.getTime() || 0));
    return paginate(filtered, page, perPage);
  },

  getCategories(): { name: string; slug: string; postCount: number }[] {
    const counts: Record<string, number> = {};
    for (const post of posts.values()) {
      if (post.status !== 'published') continue;
      const cat = post.category;
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return Object.entries(counts).map(([name, postCount]) => ({
      name,
      slug: slugify(name, { lower: true, strict: true }),
      postCount,
    }));
  },

  getTags(): { name: string; slug: string; postCount: number }[] {
    const counts: Record<string, number> = {};
    for (const post of posts.values()) {
      if (post.status !== 'published') continue;
      for (const tag of post.tags) {
        counts[tag] = (counts[tag] || 0) + 1;
      }
    }
    return Object.entries(counts).map(([name, postCount]) => ({
      name,
      slug: slugify(name, { lower: true, strict: true }),
      postCount,
    }));
  },

  getRecentPublished(limit: number = 5): Post[] {
    return Array.from(posts.values())
      .filter(p => p.status === 'published')
      .sort((a, b) => (b.publishedAt?.getTime() || 0) - (a.publishedAt?.getTime() || 0))
      .slice(0, limit);
  },
};

function paginate(items: Post[], page: number, perPage: number): { posts: Post[]; pagination: Pagination } {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
  const currentPage = Math.max(1, Math.min(page, totalPages));
  const start = (currentPage - 1) * perPage;
  const paginatedPosts = items.slice(start, start + perPage);

  return {
    posts: paginatedPosts,
    pagination: {
      currentPage,
      totalPages,
      totalItems,
      perPage,
      hasNext: currentPage < totalPages,
      hasPrev: currentPage > 1,
    },
  };
}
