import { Router, Request, Response } from 'express';
import { UserStore } from '../models/User';
import { requireAuth } from '../middleware/auth';

const router = Router();

/**
 * GET /auth/login - Display the login form
 */
router.get('/login', (req: Request, res: Response) => {
  if (req.session.user) {
    res.redirect('/admin');
    return;
  }

  const returnTo = (req.query.returnTo as string) || '/admin';
  res.render('auth/login', {
    title: 'Login',
    returnTo,
    error: null,
  });
});

/**
 * POST /auth/login - Validate credentials and create a session
 */
router.post('/login', async (req: Request, res: Response) => {
  const { username, password, returnTo } = req.body;
  const redirectTarget = returnTo || '/admin';

  if (!username || !password) {
    res.status(400).render('auth/login', {
      title: 'Login',
      returnTo: redirectTarget,
      error: 'Username and password are required.',
    });
    return;
  }

  const user = UserStore.findByUsername(username.trim());

  if (!user) {
    res.status(401).render('auth/login', {
      title: 'Login',
      returnTo: redirectTarget,
      error: 'Invalid username or password.',
    });
    return;
  }

  const isValid = await UserStore.verifyPassword(user, password);

  if (!isValid) {
    res.status(401).render('auth/login', {
      title: 'Login',
      returnTo: redirectTarget,
      error: 'Invalid username or password.',
    });
    return;
  }

  // Create session
  req.session.user = UserStore.toSessionUser(user);
  req.session.save((err) => {
    if (err) {
      console.error('Session save error:', err);
      res.status(500).render('error', {
        title: 'Server Error',
        message: 'Failed to create session. Please try again.',
        statusCode: 500,
      });
      return;
    }
    res.redirect(redirectTarget);
  });
});

/**
 * GET /auth/register - Display the registration form
 */
router.get('/register', (req: Request, res: Response) => {
  if (req.session.user) {
    res.redirect('/admin');
    return;
  }

  res.render('auth/register', {
    title: 'Register',
    error: null,
  });
});

/**
 * POST /auth/register - Create a new user account with hashed password
 */
router.post('/register', async (req: Request, res: Response) => {
  const { username, email, password, confirmPassword } = req.body;

  // Validation
  if (!username || !email || !password) {
    res.status(400).render('auth/register', {
      title: 'Register',
      error: 'All fields are required.',
    });
    return;
  }

  if (password.length < 6) {
    res.status(400).render('auth/register', {
      title: 'Register',
      error: 'Password must be at least 6 characters long.',
    });
    return;
  }

  if (password !== confirmPassword) {
    res.status(400).render('auth/register', {
      title: 'Register',
      error: 'Passwords do not match.',
    });
    return;
  }

  // Check for existing user
  const existingByUsername = UserStore.findByUsername(username.trim());
  if (existingByUsername) {
    res.status(409).render('auth/register', {
      title: 'Register',
      error: 'Username is already taken.',
    });
    return;
  }

  const existingByEmail = UserStore.findByEmail(email.trim());
  if (existingByEmail) {
    res.status(409).render('auth/register', {
      title: 'Register',
      error: 'Email address is already registered.',
    });
    return;
  }

  // Create user (default role: reader)
  const user = await UserStore.create(username.trim(), email.trim(), password, 'reader');

  // Auto-login after registration
  req.session.user = UserStore.toSessionUser(user);
  req.session.save((err) => {
    if (err) {
      console.error('Session save error:', err);
      res.redirect('/auth/login');
      return;
    }
    res.redirect('/');
  });
});

/**
 * POST /auth/logout - Destroy the user session
 */
router.post('/logout', (req: Request, res: Response) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Session destroy error:', err);
    }
    res.redirect('/');
  });
});

/**
 * GET /auth/profile - Display the current user's profile
 */
router.get('/profile', requireAuth, (req: Request, res: Response) => {
  const user = req.session.user;
  if (!user) {
    res.redirect('/auth/login');
    return;
  }

  const fullUser = UserStore.findById(user.id);
  if (!fullUser) {
    req.session.destroy(() => {});
    res.redirect('/auth/login');
    return;
  }

  res.render('auth/profile', {
    title: 'My Profile',
    user: fullUser,
  });
});

export default router;
