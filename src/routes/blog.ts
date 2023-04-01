import { Router, Request, Response } from 'express';
import { PostStore } from '../models/Post';
import { CommentStore } from '../models/Comment';
import { renderMarkdown } from '../utils/markdown';
import { generateRSSFeed } from '../utils/rss';
import { config } from '../config';

const router = Router();

/**
 * GET / - Paginated list of published posts (homepage)
 */
router.get('/', (req: Request, res: Response) => {
  const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
  const { posts, pagination } = PostStore.findPublished(page, config.postsPerPage);
  const categories = PostStore.getCategories();
  const tags = PostStore.getTags();
  const recentPosts = PostStore.getRecentPublished(5);

  res.render('home', {
    title: config.siteName,
    posts,
    pagination,
    categories,
    tags,
    recentPosts,
  });
});

/**
 * GET /post/:slug - Single post page with rendered markdown and comments
 */
router.get('/post/:slug', (req: Request, res: Response) => {
  const post = PostStore.findBySlug(req.params.slug);

  if (!post || post.status !== 'published') {
    res.status(404).render('error', {
      title: 'Post Not Found',
      message: 'The post you are looking for does not exist.',
      statusCode: 404,
    });
    return;
  }

  const htmlContent = renderMarkdown(post.content);
  const comments = CommentStore.findByPost(post.id);
  const commentCount = CommentStore.countByPost(post.id);
  const recentPosts = PostStore.getRecentPublished(5).filter(p => p.id !== post.id);

  res.render('post', {
    title: post.title,
    post,
    htmlContent,
    comments,
    commentCount,
    recentPosts,
  });
});

/**
 * POST /post/:slug/comment - Submit a comment on a post (requires auth)
 */
router.post('/post/:slug/comment', (req: Request, res: Response) => {
  const post = PostStore.findBySlug(req.params.slug);

  if (!post || post.status !== 'published') {
    res.status(404).render('error', {
      title: 'Post Not Found',
      message: 'Cannot comment on a nonexistent post.',
      statusCode: 404,
    });
    return;
  }

  const user = req.session.user;
  const authorId = user ? user.id : 'anonymous';
  const authorName = user ? user.displayName : (req.body.authorName || 'Anonymous').trim();
  const content = (req.body.content || '').trim();

  if (!content || content.length < 2) {
    res.redirect(`/post/${post.slug}#comments`);
    return;
  }

  CommentStore.create(post.id, authorId, authorName, content);
  res.redirect(`/post/${post.slug}#comments`);
});

/**
 * GET /category/:name - Posts filtered by category
 */
router.get('/category/:name', (req: Request, res: Response) => {
  const categoryName = decodeURIComponent(req.params.name);
  const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
  const { posts, pagination } = PostStore.findByCategory(categoryName, page, config.postsPerPage);
  const categories = PostStore.getCategories();

  res.render('category', {
    title: `Category: ${categoryName}`,
    categoryName,
    posts,
    pagination,
    categories,
  });
});

/**
 * GET /tag/:name - Posts filtered by tag
 */
router.get('/tag/:name', (req: Request, res: Response) => {
  const tagName = decodeURIComponent(req.params.name);
  const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
  const { posts, pagination } = PostStore.findByTag(tagName, page, config.postsPerPage);
  const tags = PostStore.getTags();

  res.render('tag', {
    title: `Tag: ${tagName}`,
    tagName,
    posts,
    pagination,
    tags,
  });
});

/**
 * GET /search?q= - Full-text search across published posts
 */
router.get('/search', (req: Request, res: Response) => {
  const query = ((req.query.q as string) || '').trim();
  const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);

  if (!query) {
    res.render('search', {
      title: 'Search',
      query: '',
      posts: [],
      pagination: {
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        perPage: config.postsPerPage,
        hasNext: false,
        hasPrev: false,
      },
    });
    return;
  }

  const { posts, pagination } = PostStore.search(query, page, config.postsPerPage);

  res.render('search', {
    title: `Search: ${query}`,
    query,
    posts,
    pagination,
  });
});

/**
 * GET /rss - RSS 2.0 feed of the latest published posts
 */
router.get('/rss', (_req: Request, res: Response) => {
  const recentPosts = PostStore.getRecentPublished(20);
  const feed = generateRSSFeed(recentPosts);

  res.set('Content-Type', 'application/rss+xml; charset=utf-8');
  res.set('Cache-Control', 'public, max-age=600');
  res.send(feed);
});

export default router;
