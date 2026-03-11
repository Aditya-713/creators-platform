import express from 'express';
import { protect } from '../middleware/auth.js';

import {
    createPost,
    getPosts,
    getPostById,
    updatePost,
    deletePost
} from '../controllers/postController.js';

const router = express.Router();

// Create post
// POST /api/posts
router.post('/', protect, createPost);

// Get posts with pagination
// GET /api/posts?page=1&limit=10
router.get('/', protect, getPosts);

// Get single post
// GET /api/posts/:id
router.get('/:id', protect, getPostById);

// Update post
// PUT /api/posts/:id
router.put('/:id', protect, updatePost);

// Delete post
// DELETE /api/posts/:id
router.delete('/:id', protect, deletePost);

export default router;