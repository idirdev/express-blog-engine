import { Comment } from '../types';

const comments: Map<string, Comment> = new Map();
let idCounter = 0;

function generateId(): string {
  idCounter += 1;
  return `comment_${Date.now()}_${idCounter}`;
}

export const CommentStore = {
  create(postId: string, authorId: string, authorName: string, content: string): Comment {
    const id = generateId();
    const comment: Comment = {
      id,
      postId,
      authorId,
      authorName,
      content,
      approved: false,
      createdAt: new Date(),
    };
    comments.set(id, comment);
    return comment;
  },

  findById(id: string): Comment | undefined {
    return comments.get(id);
  },

  findByPost(postId: string): Comment[] {
    return Array.from(comments.values())
      .filter(c => c.postId === postId && c.approved)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  },

  findPendingByPost(postId: string): Comment[] {
    return Array.from(comments.values())
      .filter(c => c.postId === postId && !c.approved)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  },

  findAllPending(): Comment[] {
    return Array.from(comments.values())
      .filter(c => !c.approved)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  },

  findAll(): Comment[] {
    return Array.from(comments.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  },

  approve(id: string): Comment | undefined {
    const comment = comments.get(id);
    if (!comment) return undefined;
    comment.approved = true;
    comments.set(id, comment);
    return comment;
  },

  delete(id: string): boolean {
    return comments.delete(id);
  },

  countByPost(postId: string): number {
    return Array.from(comments.values())
      .filter(c => c.postId === postId && c.approved)
      .length;
  },

  countPending(): number {
    return Array.from(comments.values())
      .filter(c => !c.approved)
      .length;
  },
};
