import bcrypt from 'bcryptjs';
import { User, SessionUser } from '../types';

const users: Map<string, User> = new Map();
let idCounter = 0;

function generateId(): string {
  idCounter += 1;
  return `user_${Date.now()}_${idCounter}`;
}

export const UserStore = {
  async create(
    username: string,
    email: string,
    password: string,
    role: 'admin' | 'author' | 'reader' = 'reader'
  ): Promise<User> {
    const id = generateId();
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const user: User = {
      id,
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      passwordHash,
      role,
      displayName: username,
      bio: '',
      avatarUrl: null,
      createdAt: new Date(),
    };
    users.set(id, user);
    return user;
  },

  findById(id: string): User | undefined {
    return users.get(id);
  },

  findByUsername(username: string): User | undefined {
    return Array.from(users.values()).find(
      u => u.username === username.toLowerCase()
    );
  },

  findByEmail(email: string): User | undefined {
    return Array.from(users.values()).find(
      u => u.email === email.toLowerCase()
    );
  },

  async verifyPassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.passwordHash);
  },

  toSessionUser(user: User): SessionUser {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      displayName: user.displayName,
    };
  },

  findAll(): User[] {
    return Array.from(users.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  },

  update(id: string, updates: Partial<Pick<User, 'displayName' | 'bio' | 'avatarUrl' | 'role'>>): User | undefined {
    const user = users.get(id);
    if (!user) return undefined;
    if (updates.displayName !== undefined) user.displayName = updates.displayName;
    if (updates.bio !== undefined) user.bio = updates.bio;
    if (updates.avatarUrl !== undefined) user.avatarUrl = updates.avatarUrl;
    if (updates.role !== undefined) user.role = updates.role;
    users.set(id, user);
    return user;
  },

  delete(id: string): boolean {
    return users.delete(id);
  },

  count(): number {
    return users.size;
  },
};
