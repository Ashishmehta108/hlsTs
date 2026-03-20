import { Router } from 'express';
import { userController } from '../controllers/userController';
import { videoController, videoUploadMiddleware } from '../controllers/videoController';
import { streamController } from '../controllers/streamController';

const router = Router();

// Users
router.post('/users', userController.create);
router.get('/users', userController.getAll);
router.get('/users/:id', userController.getById);
router.put('/users/:id', userController.update);
router.delete('/users/:id', userController.delete);

// Videos
router.post('/videos', videoController.create);
router.get('/videos', videoController.getAll);
router.get('/videos/:id', videoController.getById);
router.put('/videos/:id', videoController.update);
router.delete('/videos/:id', videoController.delete);
router.post('/videos/upload', videoUploadMiddleware, videoController.upload);

// Streams
router.post('/streams', streamController.create);
router.get('/streams', streamController.getAll);
router.get('/streams/:id', streamController.getById);
router.put('/streams/:id', streamController.update);
router.delete('/streams/:id', streamController.delete);

export default router;
