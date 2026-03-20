import { useState, useEffect } from "react";
import axios from "axios";

const UploadImage = () => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);

    // Handle file selection
    const handleChange = (e) => {
        const selectedFile = e.target.files[0];
        setFile(selectedFile);
    };

    // Generate preview
    useEffect(() => {
        if (!file) return;

        const objectUrl = URL.createObjectURL(file);
        setPreview(objectUrl);

        return () => URL.revokeObjectURL(objectUrl); // cleanup
    }, [file]);

    // Upload to backend
    const handleUpload = async () => {
        if (!file) return alert("Select a file first");

        try {
            const formData = new FormData();
            formData.append("image", file); // MUST match backend

            const token = localStorage.getItem("token");

            const res = await axios.post(
                "http://localhost:5000/api/upload",
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            console.log("Uploaded:", res.data);
            alert("Upload successful!");
        } catch (error) {
            console.error(error);
            alert("Upload failed");
        }
    };

    return (
        <div>
            <h2>Upload Image</h2>

            <input type="file" accept="image/*" onChange={handleChange} />

            {preview && (
                <div>
                    <h4>Preview:</h4>
                    <img src={preview} alt="preview" width="200" />
                </div>
            )}

            <button onClick={handleUpload}>Upload</button>
        </div>
    );
};

export default UploadImage;