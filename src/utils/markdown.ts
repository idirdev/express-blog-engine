import { marked } from 'marked';
import hljs from 'highlight.js';

// Configure marked with syntax highlighting
marked.setOptions({
  gfm: true,
  breaks: true,
});

// Custom renderer for code blocks with highlight.js
const renderer = new marked.Renderer();

renderer.code = function (code: string, language: string | undefined): string {
  let highlighted: string;
  if (language && hljs.getLanguage(language)) {
    try {
      highlighted = hljs.highlight(code, { language }).value;
    } catch {
      highlighted = hljs.highlightAuto(code).value;
    }
  } else {
    highlighted = hljs.highlightAuto(code).value;
  }
  const langClass = language ? ` class="language-${language}"` : '';
  return `<pre><code${langClass}>${highlighted}</code></pre>`;
};

marked.use({ renderer });

/**
 * Convert markdown content to HTML with syntax-highlighted code blocks.
 */
export function renderMarkdown(content: string): string {
  return marked.parse(content) as string;
}

/**
 * Generate a plain-text excerpt from markdown content.
 * Strips all HTML tags and truncates to the specified length.
 */
export function generateExcerpt(content: string, maxLength: number = 200): string {
  // Render markdown to HTML, then strip tags
  const html = marked.parse(content) as string;
  const plainText = html
    .replace(/<[^>]+>/g, '')    // Strip HTML tags
    .replace(/\s+/g, ' ')       // Collapse whitespace
    .trim();

  if (plainText.length <= maxLength) return plainText;

  // Truncate at word boundary
  const truncated = plainText.substring(0, maxLength);
  const lastSpace = truncated.lastIndexOf(' ');
  return (lastSpace > 0 ? truncated.substring(0, lastSpace) : truncated) + '...';
}

/**
 * Calculate estimated reading time in minutes based on word count.
 * Average reading speed: 200 words per minute.
 */
export function calculateReadingTime(content: string): number {
  const wordCount = content
    .replace(/```[\s\S]*?```/g, '')  // Ignore code blocks
    .replace(/[#*_~`>|\-\[\]()]/g, '') // Strip markdown syntax
    .split(/\s+/)
    .filter(word => word.length > 0)
    .length;

  const minutes = Math.ceil(wordCount / 200);
  return Math.max(1, minutes);
}
