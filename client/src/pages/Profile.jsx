import api from "../services/api";

const updateProfile = async (name, bio) => {
    try {
        const response = await api.put("/api/profile", {
            name,
            bio
        });

        console.log("Updated:", response.data);
    } catch (error) {
        console.error("Update failed:", error);
    }
};