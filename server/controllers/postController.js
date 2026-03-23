import Post from '../models/Post.js';

// @desc    Create new post
// @route   POST /api/posts
// @access  Private
export const createPost = async (req, res) => {
    try {
        const { title, content, category, status, coverImage } = req.body;

        // Validate required fields
        if (!title || !content) {
            return res.status(400).json({
                success: false,
                message: 'Please provide title and content'
            });
        }

        // Create post
        const post = await Post.create({
            title,
            content,
            category,
            status,
            coverImage: coverImage || null,
            author: req.user._id
        });

        /* -----------------------
           Emit real-time event
        ----------------------- */
        if (req.io) {
            req.io.emit("newPost", {
                message: `New post created by ${req.user.name}`,
                post: {
                    _id: post._id,
                    title: post.title,
                    author: req.user.name
                }
            });
        }

        res.status(201).json({
            success: true,
            message: 'Post created successfully',
            data: post
        });

    } catch (error) {
        console.error('Create post error:', error);

        res.status(500).json({
            success: false,
            message: 'Error creating post',
            error: error.message
        });
    }
};


// @desc    Get posts with pagination
// @route   GET /api/posts?page=1&limit=10
// @access  Private
export const getPosts = async (req, res) => {
    try {

        // Query parameters
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;

        const skip = (page - 1) * limit;

        // ⚡ Optimization: Run query and count in parallel using Promise.all()
        // This runs both queries simultaneously instead of sequentially
        const [posts, total] = await Promise.all([
            Post.find({ author: req.user._id })
                .select('title content author category status coverImage createdAt') // Only return needed fields
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate('author', 'name email')
                .lean(), // Lean: Returns plain objects (faster for read-only)
            Post.countDocuments({ author: req.user._id })
        ]);

        const totalPages = Math.ceil(total / limit);

        res.status(200).json({
            success: true,
            data: posts,
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1
            }
        });

    } catch (error) {

        console.error('Get posts error:', error);

        res.status(500).json({
            success: false,
            message: 'Error fetching posts',
            error: error.message
        });
    }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
// @access  Private
export const deletePost = async (req, res) => {
    try {

        const post = await Post.findById(req.params.id);

        // Check if post exists
        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        // Ownership check (security)
        if (post.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to delete this post"
            });
        }

        // Delete post
        await post.deleteOne();

        res.status(200).json({
            success: true,
            message: "Post deleted successfully",
            data: { id: req.params.id }
        });

    } catch (error) {

        console.error("Delete post error:", error);

        res.status(500).json({
            success: false,
            message: "Error deleting post",
            error: error.message
        });
    }
};

// @desc    Update post
// @route   PUT /api/posts/:id
// @access  Private
export const updatePost = async (req, res) => {
    try {

        const post = await Post.findById(req.params.id);

        // Check if post exists
        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        // Ownership check
        if (post.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to update this post"
            });
        }

        const { title, content, category, status } = req.body;

        if (title) post.title = title;
        if (content) post.content = content;
        if (category) post.category = category;
        if (status) post.status = status;

        const updatedPost = await post.save();

        res.status(200).json({
            success: true,
            message: "Post updated successfully",
            data: updatedPost
        });

    } catch (error) {

        console.error("Update post error:", error);

        res.status(500).json({
            success: false,
            message: "Error updating post",
            error: error.message
        });
    }
};


// @desc    Get single post by ID
// @route   GET /api/posts/:id
// @access  Private
export const getPostById = async (req, res) => {
    try {

        const post = await Post.findById(req.params.id)
            .select('title content author category status coverImage createdAt updatedAt')
            .populate("author", "name email")
            .lean();

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        // Ownership check
        if (post.author._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to view this post"
            });
        }

        res.status(200).json({
            success: true,
            data: post
        });

    } catch (error) {

        console.error("Get post error:", error);

        res.status(500).json({
            success: false,
            message: "Error fetching post",
            error: error.message
        });
    }
};