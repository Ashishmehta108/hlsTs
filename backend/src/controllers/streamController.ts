import { Request, Response } from 'express';
import { db } from '../db';
import { streams } from '../db/schema';
import { eq } from 'drizzle-orm';
import crypto from 'crypto';

export const streamController = {
  async create(req: Request, res: Response) {
    try {
      const { title, userId } = req.body;
      const streamKey = crypto.randomBytes(16).toString('hex'); // Simple secure random string generator
      const newStream = await db.insert(streams).values({ title, streamKey, userId }).returning();
      res.status(201).json(newStream[0]);
    } catch (error) {
      res.status(500).json({ error: 'Failed to create stream' });
    }
  },

  async getAll(req: Request, res: Response) {
    try {
      const allStreams = await db.select().from(streams);
      res.json(allStreams);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch streams' });
    }
  },

  async getById(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id as string);
      const stream = await db.select().from(streams).where(eq(streams.id, id));
      if (stream.length === 0) return res.status(404).json({ error: 'Stream not found' });
      res.json(stream[0]);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch stream' });
    }
  },

  async update(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id as string);
      const { title, isLive } = req.body;
      const updatedStream = await db.update(streams).set({ title, isLive }).where(eq(streams.id, id)).returning();
      if (updatedStream.length === 0) return res.status(404).json({ error: 'Stream not found' });
      res.json(updatedStream[0]);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update stream' });
    }
  },

  async delete(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id as string);
      const deletedStream = await db.delete(streams).where(eq(streams.id, id)).returning();
      if (deletedStream.length === 0) return res.status(404).json({ error: 'Stream not found' });
      res.json({ message: 'Stream deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete stream' });
    }
  }
};
