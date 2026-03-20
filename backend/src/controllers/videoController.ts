import { Request, Response } from 'express';
import { db } from '../db';
import { videos } from '../db/schema';
import { eq } from 'drizzle-orm';
import multer, { Multer } from 'multer';
import { imagekitService } from '../services/imagekitService';

const upload: Multer = multer();

export const videoUploadMiddleware = upload.single('file');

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

  async upload(req: Request & { file?: any }, res: Response) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'File is required' });
      }

      const url = await imagekitService.uploadVideo(req.file.buffer, req.file.originalname);
      return res.json({ url });
    } catch (error) {
      return res.status(500).json({ error: 'Failed to upload video' });
    }
  }
};
