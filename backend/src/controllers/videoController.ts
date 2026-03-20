import { Request, Response } from 'express';
import { db } from '../db';
import { videos } from '../db/schema';
import { eq } from 'drizzle-orm';
import { s3Service } from '../services/s3Service';

const BUCKET_NAME = process.env.R2_BUCKET_NAME || 'my-bucket';

export const videoController = {
  async create(req: Request, res: Response) {
    try {
      const { title, description, url, userId } = req.body;
      const newVideo = await db.insert(videos).values({ title, description, url, userId }).returning();
      res.status(201).json(newVideo[0]);
    } catch (error) {
      res.status(500).json({ error: 'Failed to create video' });
    }
  },

  async getAll(req: Request, res: Response) {
    try {
      const allVideos = await db.select().from(videos);
      res.json(allVideos);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch videos' });
    }
  },

  async getById(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id as string);
      const video = await db.select().from(videos).where(eq(videos.id, id));
      if (video.length === 0) return res.status(404).json({ error: 'Video not found' });
      res.json(video[0]);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch video' });
    }
  },

  async update(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id as string);
      const { title, description, url } = req.body;
      const updatedVideo = await db.update(videos).set({ title, description, url }).where(eq(videos.id, id)).returning();
      if (updatedVideo.length === 0) return res.status(404).json({ error: 'Video not found' });
      res.json(updatedVideo[0]);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update video' });
    }
  },

  async delete(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id as string);
      const deletedVideo = await db.delete(videos).where(eq(videos.id, id)).returning();
      if (deletedVideo.length === 0) return res.status(404).json({ error: 'Video not found' });
      res.json({ message: 'Video deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete video' });
    }
  },

  async getUploadUrl(req: Request, res: Response) {
    try {
      const { filename } = req.body;
      if (!filename) return res.status(400).json({ error: 'Filename is required' });

      const url = await s3Service.getUploadUrl(BUCKET_NAME, `videos/${Date.now()}_${filename}`);
      res.json({ uploadUrl: url });
    } catch (error) {
      res.status(500).json({ error: 'Failed to generate upload URL' });
    }
  }
};
