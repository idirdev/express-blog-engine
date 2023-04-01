import { Router, Request, Response } from 'express';
import { PostStore } from '../models/Post';
import { CommentStore } from '../models/Comment';
import { UserStore } from '../models/User';
import { requireAdmin, requireAuthor } from '../middleware/auth';
import { upload } from '../middleware/upload';
import { config } from '../config';
import { PostCreateInput } from '../types';

const router = Router();

// All admin routes require at least author privileges
router.use(requireAuthor);

/**
 * GET /admin - Admin dashboard with site statistics
 */
router.get('/', (req: Request, res: Response) => {
  const allPosts = PostStore.findAll(1, 99999);
  const publishedPosts = PostStore.findPublished(1, 99999);
  const pendingComments = CommentStore.findAllPending();
  const allComments = CommentStore.findAll();
  const totalUsers = UserStore.count();
  const categories = PostStore.getCategories();
  const recentPosts = PostStore.getRecentPublished(5);

  res.render('admin/dashboard', {
    title: 'Admin Dashboard',
    stats: {
      totalPosts: allPosts.pagination.totalItems,
      publishedPosts: publishedPosts.pagination.totalItems,
      draftPosts: allPosts.pagination.totalItems - publishedPosts.pagination.totalItems,
      totalComments: allComments.length,
      pendingComments: pendingComments.length,
      totalUsers,
      totalCategories: categories.length,
    },
    recentPosts,
    pendingComments: pendingComments.slice(0, 5),
  });
});

/**
 * GET /admin/posts - Manage all posts (paginated list for admins)
 */
router.get('/posts', (req: Request, res: Response) => {
  const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
  const { posts, pagination } = PostStore.findAll(page, 20);

  res.render('admin/posts', {
    title: 'Manage Posts',
    posts,
    pagination,
  });
});

/**
 * GET /admin/posts/new - Form to create a new post
 */
router.get('/posts/new', (_req: Request, res: Response) => {
  const categories = PostStore.getCategories();
  const tags = PostStore.getTags();

  res.render('admin/post-editor', {
    title: 'New Post',
    post: null,
    categories,
    tags,
    isEditing: false,
  });
});

/**
 * POST /admin/posts - Create a new blog post
 */
router.post('/posts', upload.single('coverImage'), (req: Request, res: Response) => {
  const user = req.session.user;
  if (!user) {
    res.redirect('/auth/login');
    return;
  }

  const tagsRaw = (req.body.tags || '').trim();
  const tags = tagsRaw
    ? tagsRaw.split(',').map((t: string) => t.trim()).filter((t: string) => t.length > 0)
    : [];

  const input: PostCreateInput = {
    title: (req.body.title || '').trim(),
    content: (req.body.content || '').trim(),
    category: (req.body.category || 'uncategorized').trim(),
    tags,
    status: req.body.status === 'published' ? 'published' : 'draft',
    coverImage: req.file ? `/uploads/${req.file.filename}` : null,
  };

  if (!input.title || !input.content) {
    const categories = PostStore.getCategories();
    const allTags = PostStore.getTags();
    res.status(400).render('admin/post-editor', {
      title: 'New Post',
      post: input,
      categories,
      tags: allTags,
      isEditing: false,
      error: 'Title and content are required.',
    });
    return;
  }

  const post = PostStore.create(input, user.id);
  res.redirect(`/admin/posts/${post.id}/edit`);
});

/**
 * GET /admin/posts/:id/edit - Form to edit an existing post
 */
router.get('/posts/:id/edit', (req: Request, res: Response) => {
  const post = PostStore.findById(req.params.id);

  if (!post) {
    res.status(404).render('error', {
      title: 'Post Not Found',
      message: 'The post you are trying to edit does not exist.',
      statusCode: 404,
    });
    return;
  }

  const categories = PostStore.getCategories();
  const tags = PostStore.getTags();

  res.render('admin/post-editor', {
    title: `Edit: ${post.title}`,
    post,
    categories,
    tags,
    isEditing: true,
  });
});

/**
 * PUT /admin/posts/:id - Update an existing blog post
 */
router.put('/posts/:id', upload.single('coverImage'), (req: Request, res: Response) => {
  const post = PostStore.findById(req.params.id);

  if (!post) {
    res.status(404).render('error', {
      title: 'Post Not Found',
      message: 'The post you are trying to update does not exist.',
      statusCode: 404,
    });
    return;
  }

  const tagsRaw = (req.body.tags || '').trim();
  const tags = tagsRaw
    ? tagsRaw.split(',').map((t: string) => t.trim()).filter((t: string) => t.length > 0)
    : [];

  const updates: Partial<PostCreateInput> = {
    title: (req.body.title || '').trim() || undefined,
    content: (req.body.content || '').trim() || undefined,
    category: (req.body.category || '').trim() || undefined,
    tags,
    status: req.body.status === 'published' ? 'published' : 'draft',
  };

  if (req.file) {
    updates.coverImage = `/uploads/${req.file.filename}`;
  }

  const updated = PostStore.update(req.params.id, updates);

  if (!updated) {
    res.status(500).render('error', {
      title: 'Update Failed',
      message: 'Failed to update the post. Please try again.',
      statusCode: 500,
    });
    return;
  }

  res.redirect(`/admin/posts/${updated.id}/edit`);
});

/**
 * DELETE /admin/posts/:id - Delete a blog post
 */
router.delete('/posts/:id', requireAdmin, (req: Request, res: Response) => {
  const deleted = PostStore.delete(req.params.id);

  if (!deleted) {
    res.status(404).json({ error: 'Post not found' });
    return;
  }

  res.redirect('/admin/posts');
});

/**
 * GET /admin/comments - Manage all comments (pending first)
 */
router.get('/comments', (req: Request, res: Response) => {
  const filter = (req.query.filter as string) || 'all';
  let comments;

  switch (filter) {
    case 'pending':
      comments = CommentStore.findAllPending();
      break;
    default:
      comments = CommentStore.findAll();
      break;
  }

  res.render('admin/comments', {
    title: 'Manage Comments',
    comments,
    filter,
    pendingCount: CommentStore.countPending(),
  });
});

/**
 * POST /admin/comments/:id/approve - Approve a pending comment
 */
router.post('/comments/:id/approve', (req: Request, res: Response) => {
  const comment = CommentStore.approve(req.params.id);

  if (!comment) {
    res.status(404).json({ error: 'Comment not found' });
    return;
  }

  const returnTo = (req.query.returnTo as string) || '/admin/comments';
  res.redirect(returnTo);
});

/**
 * DELETE /admin/comments/:id - Delete a comment
 */
router.delete('/comments/:id', (req: Request, res: Response) => {
  const deleted = CommentStore.delete(req.params.id);

  if (!deleted) {
    res.status(404).json({ error: 'Comment not found' });
    return;
  }

  const returnTo = (req.query.returnTo as string) || '/admin/comments';
  res.redirect(returnTo);
});

export default router;
