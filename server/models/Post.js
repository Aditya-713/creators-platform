import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Title is required"],
            trim: true,
            maxlength: [100, "Title cannot exceed 100 characters"]
        },

        content: {
            type: String,
            required: [true, "Content is required"],
            minlength: [10, "Content must be at least 10 characters"]
        },

        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        category: {
            type: String,
            enum: ["Technology", "Lifestyle", "Education", "Entertainment"],
            default: "Technology"
        },

        status: {
            type: String,
            enum: ["draft", "published"],
            default: "draft"
        },

        coverImage: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Create indexes for frequently queried fields
postSchema.index({ author: 1 }); // Index on author for user's post queries
postSchema.index({ createdAt: -1 }); // Index on createdAt for sorting posts by newest first
postSchema.index({ author: 1, status: 1 }); // Compound index for filtering user's published posts

const Post = mongoose.model("Post", postSchema);

export default Post;