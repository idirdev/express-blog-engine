> **Archived** — Kept for reference. Not part of the current portfolio. See [auth-audit-api](https://github.com/idirdev/auth-audit-api) instead.

# Express Blog Engine

![Express](https://img.shields.io/badge/Express-4.18-000000?logo=express&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?logo=typescript&logoColor=white)
![EJS](https://img.shields.io/badge/EJS-3.1-B4CA65?logo=ejs&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

A full-featured blog CMS engine built with Express.js, EJS templates, and TypeScript. Includes markdown rendering with syntax highlighting, RSS feed generation, an admin panel, image uploads, and session-based authentication.

## Features

- **Markdown Blog Posts** - Write posts in Markdown with full GFM support and syntax-highlighted code blocks (highlight.js)
- **RSS Feed** - Auto-generated RSS 2.0 feed at `/rss` for subscribers
- **Admin Panel** - Dashboard with site statistics, post management (create, edit, delete), and comment moderation
- **Authentication** - Session-based auth with bcrypt password hashing, login, register, and profile pages
- **Categories & Tags** - Organize posts by category and multiple tags, with dedicated archive pages
- **Full-Text Search** - Search across post titles, content, and tags
- **Image Uploads** - Multer-powered file uploads for post cover images (JPEG, PNG, GIF, WebP, SVG)
- **Pagination** - Configurable posts-per-page across all listing views
- **Reading Time** - Auto-calculated estimated reading time for each post
- **Comment System** - Reader comments with admin approval workflow

## Routes

### Public Routes

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Homepage with paginated published posts |
| GET | `/post/:slug` | Single post with rendered markdown and comments |
| POST | `/post/:slug/comment` | Submit a comment on a post |
| GET | `/category/:name` | Posts filtered by category |
| GET | `/tag/:name` | Posts filtered by tag |
| GET | `/search?q=` | Full-text search results |
| GET | `/rss` | RSS 2.0 XML feed |

### Auth Routes

| Method | Path | Description |
|--------|------|-------------|
| GET | `/auth/login` | Login form |
| POST | `/auth/login` | Validate credentials, create session |
| GET | `/auth/register` | Registration form |
| POST | `/auth/register` | Create account with hashed password |
| POST | `/auth/logout` | Destroy session |
| GET | `/auth/profile` | Current user profile |

### Admin Routes (requires author/admin role)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/admin` | Dashboard with site statistics |
| GET | `/admin/posts` | Paginated post management list |
| GET | `/admin/posts/new` | New post editor form |
| POST | `/admin/posts` | Create a new post |
| GET | `/admin/posts/:id/edit` | Edit post form |
| PUT | `/admin/posts/:id` | Update an existing post |
| DELETE | `/admin/posts/:id` | Delete a post (admin only) |
| GET | `/admin/comments` | Comment management list |
| POST | `/admin/comments/:id/approve` | Approve a pending comment |
| DELETE | `/admin/comments/:id` | Delete a comment |

## Project Structure

```
express-blog-engine/
├── src/
│   ├── server.ts              # Express app setup, middleware, route mounting
│   ├── config.ts              # Environment-based configuration
│   ├── types.ts               # TypeScript interfaces (Post, User, Comment, etc.)
│   ├── routes/
│   │   ├── blog.ts            # Public blog routes (home, post, category, tag, search, RSS)
│   │   ├── admin.ts           # Admin panel routes (dashboard, CRUD posts, manage comments)
│   │   └── auth.ts            # Authentication routes (login, register, logout, profile)
│   ├── models/
│   │   ├── Post.ts            # In-memory post store with pagination and search
│   │   ├── User.ts            # In-memory user store with bcrypt hashing
│   │   └── Comment.ts         # In-memory comment store with approval workflow
│   ├── middleware/
│   │   ├── auth.ts            # requireAuth, requireAdmin, requireAuthor guards
│   │   └── upload.ts          # Multer file upload configuration
│   └── utils/
│       ├── markdown.ts        # Markdown-to-HTML rendering with highlight.js
│       └── rss.ts             # RSS 2.0 feed generation
├── views/                     # EJS templates (not included in this repo)
├── public/                    # Static assets (CSS, JS, images)
├── uploads/                   # User-uploaded images (gitignored)
├── package.json
├── tsconfig.json
└── .env.example
```

## Getting Started

### Prerequisites

- Node.js 16+ and npm

### Installation

```bash
git clone <repo-url> express-blog-engine
cd express-blog-engine
npm install
```

### Configuration

```bash
cp .env.example .env
# Edit .env with your preferred settings
```

### Development

```bash
npm run dev
```

This runs the TypeScript compiler in watch mode and starts the server with nodemon. The blog will be available at `http://localhost:3000`.

### Production

```bash
npm run build
npm start
```

### Default Admin Account

On first startup, a default admin user is created automatically:

- **Username:** `admin`
- **Password:** `changeme`

Change the password immediately after your first login.

## License

MIT

---

## 🇫🇷 Documentation en français

### Description
**Express Blog Engine** est un moteur de blog complet construit avec Express.js et TypeScript. Il propose la gestion des articles, l'authentification des utilisateurs, les commentaires et une API REST. Ce projet illustre une architecture MVC classique avec Node.js.

### Installation
```bash
npm install
```

### Utilisation
```bash
npm run dev    # Serveur de développement
npm run build  # Compilation TypeScript
npm start      # Démarrage en production
```
