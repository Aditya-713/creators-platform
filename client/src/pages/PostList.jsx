import api from "../services/api";

const handleDelete = async (id) => {
    try {
        await api.delete(`/api/posts/${id}`);
        console.log("Deleted successfully");
    } catch (error) {
        console.error("Delete failed:", error);
    }
};