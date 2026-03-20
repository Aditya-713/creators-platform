import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import socket from "../services/socket";
import { toast } from "react-toastify";

const Dashboard = () => {

    const [posts, setPosts] = useState([]);
    const [pagination, setPagination] = useState({});
    const [currentPage, setCurrentPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);

    /* -------------------------
       Fetch Posts
    --------------------------*/
    useEffect(() => {
        fetchPosts(currentPage);
    }, [currentPage]);

    const fetchPosts = async (page) => {

        setIsLoading(true);

        try {
            console.log("📡 Fetching posts from /api/posts?page=" + page);

            const response = await api.get(`/api/posts?page=${page}&limit=10`);

            console.log("✅ Posts fetched successfully:", response.data);
            setPosts(response.data.data);
            setPagination(response.data.pagination);

        } catch (error) {

            console.error("❌ Error fetching posts:", {
                status: error.response?.status,
                data: error.response?.data,
                message: error.message
            });
            toast.error("Failed to fetch posts: " + (error.response?.data?.message || error.message));

        } finally {

            setIsLoading(false);

        }
    };

    /* -------------------------
       Socket Connection
    --------------------------*/
    /* -------------------------
   Socket Connection
--------------------------*/
    useEffect(() => {

        socket.connect();

        const handleConnect = () => {
            console.log("🔌 Socket connected:", socket.id);
        };

        const handleDisconnect = (reason) => {
            console.log("❌ Socket disconnected:", reason);
        };

        const handleError = (error) => {
            console.error("Socket connection error:", error.message);
        };

        // ⭐ NEW EVENT
        const handleNewPost = (data) => {
            console.log("📢 New post event received:", data);

            toast.info(data.message);

            // Add new post to dashboard instantly
            setPosts(prevPosts => [data.post, ...prevPosts]);
        };

        socket.on("connect", handleConnect);
        socket.on("disconnect", handleDisconnect);
        socket.on("connect_error", handleError);
        socket.on("newPost", handleNewPost);   // ⭐ listen here

        return () => {
            socket.off("connect", handleConnect);
            socket.off("disconnect", handleDisconnect);
            socket.off("connect_error", handleError);
            socket.off("newPost", handleNewPost);  // ⭐ cleanup
            socket.disconnect();
        };

    }, []);

    /* -------------------------
       Delete Post
    --------------------------*/
    const handleDelete = async (postId) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this post? This action cannot be undone."
        );

        if (!confirmed) return;

        try {

            const response = await api.delete(`/api/posts/${postId}`);

            if (response.data.success) {

                setPosts(posts.filter(post => post._id !== postId));

                setPagination(prev => ({
                    ...prev,
                    total: prev.total - 1
                }));

                toast.success("Post deleted successfully");

            }

        } catch (error) {

            console.error("Delete error:", error);

            toast.error(
                error.response?.data?.message || "Failed to delete post"
            );
        }
    };

    /* -------------------------
       Pagination
    --------------------------*/
    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    if (isLoading) {
        return <div style={loadingStyle}>Loading posts...</div>;
    }

    return (
        <div style={containerStyle}>

            {/* Header */}
            <div style={headerStyle}>
                <h1>Your Posts</h1>

                <Link to="/create">
                    <button style={createButtonStyle}>
                        + Create New Post
                    </button>
                </Link>
            </div>

            {/* Posts */}
            <div style={postsContainerStyle}>

                {posts.length === 0 ? (
                    <p>No posts found.</p>
                ) : (

                    posts.map((post) => (
                        <div key={post._id} style={postCardStyle}>

                            {/* Render cover image if available */}
                            {post.coverImage && (
                                <img
                                    src={post.coverImage}
                                    alt={`Cover image for ${post.title}`}
                                    style={{
                                        width: '100%',
                                        maxHeight: '200px',
                                        objectFit: 'cover',
                                        borderRadius: '5px',
                                        marginBottom: '15px'
                                    }}
                                />
                            )}

                            <h3>{post.title}</h3>

                            <p style={contentPreviewStyle}>
                                {post.content.substring(0, 150)}...
                            </p>

                            <div style={metaStyle}>
                                <span>{post.category}</span>
                                <span>{post.status}</span>
                                <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                            </div>

                            {/* Action Buttons */}
                            <div style={actionsStyle}>

                                <Link to={`/edit/${post._id}`}>
                                    <button style={editButtonStyle}>
                                        Edit
                                    </button>
                                </Link>

                                <button
                                    onClick={() => handleDelete(post._id)}
                                    style={deleteButtonStyle}
                                >
                                    Delete
                                </button>

                            </div>

                        </div>
                    ))

                )}

            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
                <div style={paginationStyle}>

                    <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={!pagination.hasPrevPage}
                        style={paginationButtonStyle}
                    >
                        Previous
                    </button>

                    <span style={pageInfoStyle}>
                        Page {pagination.page} of {pagination.totalPages}
                    </span>

                    <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={!pagination.hasNextPage}
                        style={paginationButtonStyle}
                    >
                        Next
                    </button>

                </div>
            )}

        </div>
    );
};

/* -------------------------
   Styles
--------------------------*/

const containerStyle = {
    padding: "40px"
};

const headerStyle = {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "20px"
};

const createButtonStyle = {
    padding: "10px 16px",
    backgroundColor: "#28a745",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer"
};

const postsContainerStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "15px"
};

const postCardStyle = {
    padding: "20px",
    backgroundColor: "white",
    borderRadius: "8px",
    boxShadow: "0 2px 5px rgba(0,0,0,0.1)"
};

const contentPreviewStyle = {
    color: "#666",
    margin: "10px 0"
};

const metaStyle = {
    display: "flex",
    gap: "10px",
    fontSize: "14px",
    color: "#999"
};

const actionsStyle = {
    display: "flex",
    gap: "10px",
    marginTop: "10px"
};

const editButtonStyle = {
    padding: "8px 14px",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer"
};

const deleteButtonStyle = {
    padding: "8px 14px",
    backgroundColor: "#dc3545",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer"
};

const paginationStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "20px"
};

const paginationButtonStyle = {
    padding: "8px 14px",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer"
};

const pageInfoStyle = {
    color: "#666"
};

const loadingStyle = {
    padding: "40px",
    textAlign: "center"
};

export default Dashboard;