import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const PublicRoute = ({ children }) => {
    const { user, loading } = useAuth();

    // Show loading while auth is being checked
    if (loading) {
        return (
            <div style={loadingStyle}>
                Loading...
            </div>
        );
    }

    // If user already logged in → redirect to dashboard
    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    // If not logged in → allow access
    return children;
};

const loadingStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '80vh',
};

export default PublicRoute;