import { Request, Response } from 'express';
import { db } from '../db';
import { users } from '../db/schema';
import { eq } from 'drizzle-orm';

export const userController = {
  async create(req: Request, res: Response) {
    try {
      const { name, email } = req.body;
      const newUser = await db.insert(users).values({ name, email }).returning();
      res.status(201).json(newUser[0]);
    } catch (error) {
      res.status(500).json({ error: 'Failed to create user' });
    }
  },

  async getAll(req: Request, res: Response) {
    try {
      const allUsers = await db.select().from(users);
      res.json(allUsers);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch users' });
    }
  },

  async getById(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id as string);
      const user = await db.select().from(users).where(eq(users.id, id));
      if (user.length === 0) return res.status(404).json({ error: 'User not found' });
      res.json(user[0]);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch user' });
    }
  },

  async update(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id as string);
      const { name, email } = req.body;
      const updatedUser = await db.update(users).set({ name, email }).where(eq(users.id, id)).returning();
      if (updatedUser.length === 0) return res.status(404).json({ error: 'User not found' });
      res.json(updatedUser[0]);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update user' });
    }
  },

  async delete(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id as string);
      const deletedUser = await db.delete(users).where(eq(users.id, id)).returning();
      if (deletedUser.length === 0) return res.status(404).json({ error: 'User not found' });
      res.json({ message: 'User deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete user' });
    }
  }
};
