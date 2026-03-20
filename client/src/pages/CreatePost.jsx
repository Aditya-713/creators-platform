import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { toast } from "react-toastify";
import ImageUpload from "../components/ImageUpload";

function CreatePost() {

    const [formData, setFormData] = useState({
        title: "",
        content: "",
        category: "Technology",
        status: "draft",
        coverImage: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState("");

    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Handle upload from ImageUpload component
    const handleUpload = async (imageFormData) => {
        setUploading(true);
        setUploadError("");

        try {
            const response = await api.post("/api/upload", imageFormData);
            // response.data should be: { success: true, url: "...", publicId: "..." }

            // TODO: If user selects a different image after initial upload,
            // the old image URL on Cloudinary becomes orphaned (not deleted).
            // Future improvement: call /api/delete to remove old publicId
            // before setting new coverImage URL.

            setFormData((prev) => ({
                ...prev,
                coverImage: response.data.url
            }));
            toast.success("Image uploaded successfully!");
        } catch (error) {
            const message = error.response?.data?.message || "Image upload failed";
            setUploadError(message);
            toast.error(message);
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await api.post("/api/posts", formData);

            if (response.data.success) {
                toast.success("Post created successfully!");
                navigate("/dashboard");
            }

        } catch (err) {
            const message = err.response?.data?.message || "Failed to create post";
            toast.error(message);
            setError(message);

        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: "40px" }}>
            <h1>Create Post</h1>

            {error && <p style={{ color: "red" }}>{error}</p>}
            {uploadError && <p style={{ color: "red" }}>{uploadError}</p>}

            <form onSubmit={handleSubmit}>

                <div>
                    <label>Title</label>
                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div>
                    <label>Content</label>
                    <textarea
                        name="content"
                        value={formData.content}
                        onChange={handleChange}
                        rows="6"
                        required
                    />
                </div>

                <div>
                    <label>Category</label>
                    <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                    >
                        <option value="Technology">Technology</option>
                        <option value="Lifestyle">Lifestyle</option>
                        <option value="Travel">Travel</option>
                        <option value="Food">Food</option>
                    </select>
                </div>

                <div>
                    <label>Status</label>
                    <select
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                    >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                    </select>
                </div>

                <ImageUpload onUpload={handleUpload} />

                {uploading && <p>Uploading image, please wait...</p>}

                <button type="submit" disabled={loading || uploading}>
                    {loading ? "Creating..." : "Create Post"}
                </button>

            </form>
        </div>
    );
}

export default CreatePost;