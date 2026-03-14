import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    console.log("ProtectedRoute check - loading:", loading, "user:", user);

    // Show spinner while checking authentication
    if (loading) {
        return <LoadingSpinner message="Checking authentication..." />;
    }

    // If not authenticated, redirect to login
    if (!user) {
        console.log("User not authenticated, redirecting to login from:", location.pathname);
        return (
            <Navigate
                to="/login"
                state={{ from: location }}
                replace
            />
        );
    }

    console.log("User authenticated, rendering children");
    return children;
};

export default ProtectedRoute;