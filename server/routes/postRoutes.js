import express from 'express';
import { protect } from '../middleware/auth.js';

import {
    createPost,
    getPosts,
    getPostById,
    updatePost,
    deletePost
} from '../controllers/postController.js';

const postRoutes = (io) => {

    const router = express.Router();

    // middleware to make io available in controllers
    router.use((req, res, next) => {
        req.io = io;
        next();
    });

    // Create post
    router.post('/', protect, createPost);

    // Get posts with pagination
    router.get('/', protect, getPosts);

    // Get single post
    router.get('/:id', protect, getPostById);

    // Update post
    router.put('/:id', protect, updatePost);

    // Delete post
    router.delete('/:id', protect, deletePost);

    return router;
};

export default postRoutes;