import { Post } from '../types';
import { config } from '../config';

/**
 * Generate an RSS 2.0 XML feed from a list of posts.
 */
export function generateRSSFeed(posts: Post[]): string {
  const items = posts.map(post => {
    const pubDate = post.publishedAt
      ? post.publishedAt.toUTCString()
      : post.createdAt.toUTCString();
    const link = `${config.siteUrl}/post/${post.slug}`;

    return `    <item>
      <title><![CDATA[${post.title}]]></title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <description><![CDATA[${post.excerpt}]]></description>
      <category>${escapeXml(post.category)}</category>
      <pubDate>${pubDate}</pubDate>
      <author>${escapeXml(post.authorId)}</author>
    </item>`;
  });

  const lastBuildDate = posts.length > 0
    ? (posts[0].publishedAt || posts[0].createdAt).toUTCString()
    : new Date().toUTCString();

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(config.siteName)}</title>
    <link>${config.siteUrl}</link>
    <description>${escapeXml(config.siteDescription)}</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${config.siteUrl}/rss" rel="self" type="application/rss+xml"/>
    <generator>Express Blog Engine</generator>
${items.join('\n')}
  </channel>
</rss>`;
}

/**
 * Escape special XML characters to prevent injection.
 */
function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
