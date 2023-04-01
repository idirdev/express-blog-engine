import express, { Request, Response, NextFunction } from 'express';
import session from 'express-session';
import path from 'path';
import { config } from './config';
import blogRoutes from './routes/blog';
import adminRoutes from './routes/admin';
import authRoutes from './routes/auth';
import { UserStore } from './models/User';

const app = express();

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/uploads', express.static(config.uploadDir));

// Session
app.use(session({
  secret: config.sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: config.nodeEnv === 'production',
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
  },
}));

// Make session user available in all views
app.use((req: Request, res: Response, next: NextFunction) => {
  res.locals.currentUser = (req.session as any).user || null;
  res.locals.siteName = 'Express Blog Engine';
  res.locals.siteDescription = 'A TypeScript-powered blog CMS';
  next();
});

// Routes
app.use('/', blogRoutes);
app.use('/admin', adminRoutes);
app.use('/auth', authRoutes);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).render('error', {
    title: 'Page Not Found',
    message: 'The page you are looking for does not exist.',
    statusCode: 404,
  });
});

// Global error handler
app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
  console.error(`[${new Date().toISOString()}] Error:`, err.message);
  console.error(err.stack);

  const statusCode = (err as any).statusCode || 500;
  res.status(statusCode).render('error', {
    title: 'Server Error',
    message: config.nodeEnv === 'production'
      ? 'Something went wrong.'
      : err.message,
    statusCode,
  });
});

// Seed default admin user
async function seedAdmin(): Promise<void> {
  const existing = UserStore.findByUsername('admin');
  if (!existing) {
    await UserStore.create('admin', 'admin@blog.local', 'changeme', 'admin');
    console.log('Default admin user created (admin / changeme)');
  }
}

// Start server
seedAdmin().then(() => {
  app.listen(config.port, () => {
    console.log(`Blog engine running at http://localhost:${config.port}`);
    console.log(`Environment: ${config.nodeEnv}`);
  });
}).catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

export default app;
