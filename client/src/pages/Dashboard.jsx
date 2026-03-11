import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

const Dashboard = () => {

    const [posts, setPosts] = useState([]);
    const [pagination, setPagination] = useState({});
    const [currentPage, setCurrentPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch posts when page changes
    useEffect(() => {
        fetchPosts(currentPage);
    }, [currentPage]);

    const fetchPosts = async (page) => {

        setIsLoading(true);
        setError("");

        try {

            const response = await api.get(`/api/posts?page=${page}&limit=10`);

            setPosts(response.data.data);
            setPagination(response.data.pagination);

        } catch (err) {

            setError("Failed to load posts");
            console.error(err);

        } finally {

            setIsLoading(false);

        }
    };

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

            {/* Error */}
            {error && <div style={errorStyle}>{error}</div>}

            {/* Posts */}
            <div>

                {posts.length === 0 ? (
                    <p>No posts found. Create your first post!</p>
                ) : (
                    posts.map((post) => (
                        <div key={post._id} style={postCardStyle}>

                            <h3>{post.title}</h3>

                            <p style={contentPreviewStyle}>
                                {post.content.substring(0, 150)}...
                            </p>

                            <div style={metaStyle}>
                                <span>{post.category}</span>
                                <span>{post.status}</span>
                                <span>{new Date(post.createdAt).toLocaleDateString()}</span>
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

const loadingStyle = {
    padding: "40px",
    textAlign: "center"
};

const errorStyle = {
    color: "red",
    marginBottom: "20px"
};

const postCardStyle = {
    padding: "20px",
    background: "white",
    borderRadius: "8px",
    marginBottom: "15px",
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

const paginationStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "20px"
};

const paginationButtonStyle = {
    padding: "8px 16px",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer"
};

const pageInfoStyle = {
    color: "#666"
};

export default Dashboard;