import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";

const EditPost = () => {

    const { id } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: "",
        content: "",
        category: "",
        status: ""
    });

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchPost();
    }, [id]);

    const fetchPost = async () => {

        try {

            const response = await api.get(`/api/posts/${id}`);

            const post = response.data.data;

            setFormData({
                title: post.title,
                content: post.content,
                category: post.category,
                status: post.status
            });

            setIsLoading(false);

        } catch (err) {

            console.error("Fetch error:", err);
            setError(err.response?.data?.message || "Failed to load post");
            setIsLoading(false);

        }
    };

    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });

    };

    const handleSubmit = async (e) => {

        e.preventDefault();
        setError("");
        setIsSaving(true);

        try {

            const response = await api.put(`/api/posts/${id}`, formData);

            if (response.data.success) {
                navigate("/dashboard");
            }

        } catch (err) {

            setError(err.response?.data?.message || "Failed to update post");
            setIsSaving(false);

        }

    };

    if (isLoading) {
        return <div>Loading post...</div>;
    }

    return (
        <div style={containerStyle}>

            <h1>Edit Post</h1>

            {error && <p style={errorStyle}>{error}</p>}

            <form onSubmit={handleSubmit} style={formStyle}>

                <div style={fieldStyle}>
                    <label>Title</label>
                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div style={fieldStyle}>
                    <label>Content</label>
                    <textarea
                        name="content"
                        value={formData.content}
                        onChange={handleChange}
                        rows="8"
                        required
                    />
                </div>

                <div style={fieldStyle}>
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

                <div style={fieldStyle}>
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

                <div style={buttonGroupStyle}>

                    <button
                        type="button"
                        onClick={() => navigate("/dashboard")}
                        style={cancelButtonStyle}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={isSaving}
                        style={submitButtonStyle}
                    >
                        {isSaving ? "Saving..." : "Update Post"}
                    </button>

                </div>

            </form>

        </div>
    );
};

const containerStyle = {
    padding: "40px"
};

const formStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
    maxWidth: "600px"
};

const fieldStyle = {
    display: "flex",
    flexDirection: "column"
};

const buttonGroupStyle = {
    display: "flex",
    gap: "10px"
};

const submitButtonStyle = {
    padding: "10px 16px",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "5px"
};

const cancelButtonStyle = {
    padding: "10px 16px",
    backgroundColor: "#6c757d",
    color: "white",
    border: "none",
    borderRadius: "5px"
};

const errorStyle = {
    color: "red"
};

export default EditPost;