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
        image: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Handle upload from ImageUpload component
    const handleUpload = (imageFormData) => {
        // In Lesson 4.7, you'll send this imageFormData to the backend
        // For now, just log it to confirm it works
        console.log('FormData ready:', imageFormData.get('image'));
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

                <button type="submit" disabled={loading}>
                    {loading ? "Creating..." : "Create Post"}
                </button>

            </form>
        </div>
    );
}

export default CreatePost;