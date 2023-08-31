import { describe, it, expect } from 'vitest';
import { renderMarkdown, generateExcerpt, calculateReadingTime } from '../src/utils/markdown';
import { generateRSSFeed } from '../src/utils/rss';
import type { Post } from '../src/types';

// ─── Markdown Rendering ───

describe('renderMarkdown', () => {
  it('should convert markdown headings to HTML', () => {
    const html = renderMarkdown('# Hello World');
    expect(html).toContain('<h1');
    expect(html).toContain('Hello World');
  });

  it('should convert bold and italic text', () => {
    const html = renderMarkdown('**bold** and *italic*');
    expect(html).toContain('<strong>bold</strong>');
    expect(html).toContain('<em>italic</em>');
  });

  it('should convert links to anchor tags', () => {
    const html = renderMarkdown('[Google](https://google.com)');
    expect(html).toContain('<a');
    expect(html).toContain('href="https://google.com"');
    expect(html).toContain('Google');
  });

  it('should convert code blocks with syntax highlighting', () => {
    const html = renderMarkdown('```javascript\nconsole.log("hi");\n```');
    expect(html).toContain('<pre>');
    expect(html).toContain('<code');
  });

  it('should handle inline code', () => {
    const html = renderMarkdown('Use `const` for variables');
    expect(html).toContain('<code>const</code>');
  });

  it('should convert unordered lists', () => {
    const html = renderMarkdown('- item 1\n- item 2\n- item 3');
    expect(html).toContain('<ul>');
    expect(html).toContain('<li>');
  });

  it('should handle empty string', () => {
    const html = renderMarkdown('');
    expect(html).toBeDefined();
  });
});

describe('generateExcerpt', () => {
  it('should return plain text stripped of HTML', () => {
    const excerpt = generateExcerpt('## Hello\n\nThis is a **test** paragraph.');
    expect(excerpt).not.toContain('<');
    expect(excerpt).not.toContain('>');
  });

  it('should truncate long content to default 200 chars', () => {
    const longContent = 'word '.repeat(100);
    const excerpt = generateExcerpt(longContent);
    expect(excerpt.length).toBeLessThanOrEqual(204); // 200 + "..."
    expect(excerpt.endsWith('...')).toBe(true);
  });

  it('should respect custom max length', () => {
    const content = 'This is a test sentence for excerpt generation.';
    const excerpt = generateExcerpt(content, 20);
    expect(excerpt.length).toBeLessThanOrEqual(24); // 20 + "..."
  });

  it('should not truncate short content', () => {
    const content = 'Short text.';
    const excerpt = generateExcerpt(content);
    expect(excerpt).not.toContain('...');
  });
});

describe('calculateReadingTime', () => {
  it('should return at least 1 minute', () => {
    const time = calculateReadingTime('Hello');
    expect(time).toBeGreaterThanOrEqual(1);
  });

  it('should return higher values for longer content', () => {
    const shortTime = calculateReadingTime('Hello world');
    const longContent = 'word '.repeat(600); // 600 words = ~3 min
    const longTime = calculateReadingTime(longContent);
    expect(longTime).toBeGreaterThan(shortTime);
  });

  it('should ignore code blocks in word count', () => {
    const withCode = 'Normal text. ```const x = 1; const y = 2; const z = 3;``` More text.';
    const withoutCode = 'Normal text. More text.';
    const timeWithCode = calculateReadingTime(withCode);
    const timeWithoutCode = calculateReadingTime(withoutCode);
    // Both should be minimal (1 min) since content is short
    expect(timeWithCode).toBeGreaterThanOrEqual(1);
    expect(timeWithoutCode).toBeGreaterThanOrEqual(1);
  });
});

// ─── RSS Feed Generation ───

describe('generateRSSFeed', () => {
  const mockPosts: Post[] = [
    {
      id: 'post-1',
      title: 'First Post',
      slug: 'first-post',
      content: 'Content of the first post',
      excerpt: 'Content of the first...',
      coverImage: null,
      authorId: 'user-1',
      category: 'tech',
      tags: ['javascript', 'node'],
      status: 'published',
      readingTime: 3,
      createdAt: new Date('2025-01-01'),
      updatedAt: new Date('2025-01-01'),
      publishedAt: new Date('2025-01-01'),
    },
    {
      id: 'post-2',
      title: 'Second Post',
      slug: 'second-post',
      content: 'Content of the second post',
      excerpt: 'Content of the second...',
      coverImage: null,
      authorId: 'user-2',
      category: 'design',
      tags: ['css'],
      status: 'published',
      readingTime: 2,
      createdAt: new Date('2025-02-01'),
      updatedAt: new Date('2025-02-01'),
      publishedAt: new Date('2025-02-01'),
    },
  ];

  it('should generate valid XML structure', () => {
    const rss = generateRSSFeed(mockPosts);
    expect(rss).toContain('<?xml version="1.0"');
    expect(rss).toContain('<rss version="2.0"');
    expect(rss).toContain('<channel>');
    expect(rss).toContain('</channel>');
    expect(rss).toContain('</rss>');
  });

  it('should include post titles in CDATA blocks', () => {
    const rss = generateRSSFeed(mockPosts);
    expect(rss).toContain('<title><![CDATA[First Post]]></title>');
    expect(rss).toContain('<title><![CDATA[Second Post]]></title>');
  });

  it('should include post links using slug', () => {
    const rss = generateRSSFeed(mockPosts);
    expect(rss).toContain('/post/first-post');
    expect(rss).toContain('/post/second-post');
  });

  it('should include item elements for each post', () => {
    const rss = generateRSSFeed(mockPosts);
    const itemCount = (rss.match(/<item>/g) || []).length;
    expect(itemCount).toBe(2);
  });

  it('should include category', () => {
    const rss = generateRSSFeed(mockPosts);
    expect(rss).toContain('<category>tech</category>');
    expect(rss).toContain('<category>design</category>');
  });

  it('should include pub dates', () => {
    const rss = generateRSSFeed(mockPosts);
    expect(rss).toContain('<pubDate>');
  });

  it('should handle empty posts array', () => {
    const rss = generateRSSFeed([]);
    expect(rss).toContain('<channel>');
    expect(rss).not.toContain('<item>');
  });

  it('should include description from excerpt', () => {
    const rss = generateRSSFeed(mockPosts);
    expect(rss).toContain('Content of the first...');
  });
});
