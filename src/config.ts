import path from 'path';

interface Config {
  port: number;
  nodeEnv: string;
  sessionSecret: string;
  dbUrl: string;
  uploadDir: string;
  postsPerPage: number;
  siteName: string;
  siteUrl: string;
  siteDescription: string;
}

export const config: Config = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  sessionSecret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  dbUrl: process.env.DB_URL || 'postgresql://localhost:5432/blog',
  uploadDir: path.resolve(process.env.UPLOAD_DIR || './uploads'),
  postsPerPage: parseInt(process.env.POSTS_PER_PAGE || '10', 10),
  siteName: process.env.SITE_NAME || 'Express Blog Engine',
  siteUrl: process.env.SITE_URL || 'http://localhost:3000',
  siteDescription: process.env.SITE_DESCRIPTION || 'A TypeScript-powered blog CMS built with Express and EJS',
};
