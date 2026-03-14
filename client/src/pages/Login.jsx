import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function Login() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();

        console.log("LOGIN BUTTON CLICKED");

        try {
            const response = await api.post("/api/auth/login", {
                email,
                password
            });

            console.log("FULL RESPONSE:", response);
            console.log("DATA:", response.data);

            const data = response.data;

            if (!data.user || !data.token) {
                console.error("Invalid response structure:", data);
                return;
            }

            console.log("Calling login with:", { user: data.user, token: data.token });
            login(data.user, data.token);

            console.log("Navigating to /dashboard");
            navigate("/dashboard");

        } catch (error) {
            console.error("LOGIN ERROR:", error?.response?.data || error.message);
        }
    };

    return (
        <form onSubmit={handleLogin}>

            <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
            />

            <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
            />

            <button type="submit">
                Login
            </button>

        </form>
    );
}

export default Login;