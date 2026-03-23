import { createContext, useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';

// 1️⃣ Create the context
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    // 2️⃣ Authentication state
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();

    // 3️⃣ Check localStorage on mount
    useEffect(() => {
        const initializeAuth = () => {
            const storedToken = localStorage.getItem('token');
            const storedUser = localStorage.getItem('user');

            console.log('🔐 AuthContext Init - Token:', storedToken ? 'exists' : 'none', 'User:', storedUser ? 'exists' : 'none');

            if (storedToken && storedUser) {
                try {
                    const parsedUser = JSON.parse(storedUser);
                    setToken(storedToken);
                    setUser(parsedUser);
                    console.log('✅ User restored from localStorage:', parsedUser);
                } catch (error) {
                    console.error('❌ Error parsing user data:', error);
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                }
            } else {
                console.log('⚠️ No user or token in localStorage');
            }

            setLoading(false);
        };

        initializeAuth();
    }, []);

    // 4️⃣ Login function
    const login = (userData, userToken) => {
        console.log('🔓 Login called with user:', userData);

        // Store in localStorage first (before state updates)
        localStorage.setItem('token', userToken);
        localStorage.setItem('user', JSON.stringify(userData));

        // Then update state
        setToken(userToken);
        setUser(userData);

        console.log('✅ Login successful - user and token stored');
    };

    // 5️⃣ Logout function
    const logout = () => {
        setUser(null);
        setToken(null);

        localStorage.removeItem('token');
        localStorage.removeItem('user');

        navigate('/login');
    };

    // 6️⃣ Check authentication helper
    const isAuthenticated = () => {
        const authenticated = !!token && !!user;
        console.log('🔍 isAuthenticated check:', authenticated, '- user:', !!user, 'token:', !!token);
        return authenticated;
    };

    // 7️⃣ Context value
    const value = {
        user,
        token,
        loading,
        login,
        logout,
        isAuthenticated
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

// 8️⃣ Custom hook
export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }

    return context;
};