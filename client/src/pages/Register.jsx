import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

const Register = () => {

    // ==============================
    // 1️⃣ Form State
    // ==============================
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [apiError, setApiError] = useState('');

    const navigate = useNavigate();

    // ==============================
    // 2️⃣ Handle Input Change
    // ==============================
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    // ==============================
    // 3️⃣ Validation
    // ==============================
    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Name is required';
        } else if (formData.name.trim().length < 2) {
            newErrors.name = 'Name must be at least 2 characters';
        } else if (formData.name.trim().length > 50) {
            newErrors.name = 'Name cannot exceed 50 characters';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email address';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }

        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your password';
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // ==============================
    // 4️⃣ Handle Form Submit
    // ==============================
    const handleSubmit = async (e) => {
        e.preventDefault();

        setSuccessMessage('');
        setApiError('');

        if (!validateForm()) return;

        setIsLoading(true);

        try {
            const registrationData = {
                name: formData.name.trim(),
                email: formData.email.trim().toLowerCase(),
                password: formData.password
            };

            console.log("📝 Registering user:", registrationData);

            const response = await api.post('/api/auth/register', registrationData);

            console.log("✅ Registration successful:", response.data);

            if (response.data.success) {
                setSuccessMessage('Account created successfully! Redirecting to login...');

                setFormData({
                    name: '',
                    email: '',
                    password: '',
                    confirmPassword: ''
                });

                setTimeout(() => {
                    navigate('/login');
                }, 2000);

            } else {
                setApiError(response.data.message || 'Registration failed. Please try again.');
            }

        } catch (error) {
            console.error('❌ Registration error:', error?.response?.data || error.message);
            setApiError(error?.response?.data?.message || 'Unable to connect to server. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    // ==============================
    // 5️⃣ UI
    // ==============================
    return (
        <div style={containerStyle}>
            <div style={formContainerStyle}>
                <h1 style={titleStyle}>Create Your Account</h1>
                <p style={subtitleStyle}>
                    Join CreatorHub and start creating today
                </p>

                {successMessage && (
                    <div style={successStyle}>{successMessage}</div>
                )}

                {apiError && (
                    <div style={errorMessageStyle}>{apiError}</div>
                )}

                <form onSubmit={handleSubmit} style={formStyle}>

                    {/* Name */}
                    <div style={fieldStyle}>
                        <label style={labelStyle}>Name *</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            style={errors.name ? inputErrorStyle : inputStyle}
                            disabled={isLoading}
                        />
                        {errors.name && <span style={errorTextStyle}>{errors.name}</span>}
                    </div>

                    {/* Email */}
                    <div style={fieldStyle}>
                        <label style={labelStyle}>Email *</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            style={errors.email ? inputErrorStyle : inputStyle}
                            disabled={isLoading}
                        />
                        {errors.email && <span style={errorTextStyle}>{errors.email}</span>}
                    </div>

                    {/* Password */}
                    <div style={fieldStyle}>
                        <label style={labelStyle}>Password *</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            style={errors.password ? inputErrorStyle : inputStyle}
                            disabled={isLoading}
                        />
                        {errors.password && <span style={errorTextStyle}>{errors.password}</span>}
                    </div>

                    {/* Confirm Password */}
                    <div style={fieldStyle}>
                        <label style={labelStyle}>Confirm Password *</label>
                        <input
                            type="password"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            style={errors.confirmPassword ? inputErrorStyle : inputStyle}
                            disabled={isLoading}
                        />
                        {errors.confirmPassword && (
                            <span style={errorTextStyle}>{errors.confirmPassword}</span>
                        )}
                    </div>

                    <button
                        type="submit"
                        style={isLoading ? buttonDisabledStyle : buttonStyle}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Creating Account...' : 'Sign Up'}
                    </button>

                </form>

                <p style={linkTextStyle}>
                    Already have an account?{' '}
                    <Link to="/login" style={linkStyle}>
                        Login here
                    </Link>
                </p>
            </div>
        </div>
    );
};

// ==============================
// Styles
// ==============================

const containerStyle = {
    minHeight: '80vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '2rem',
    backgroundColor: '#f8f9fa',
};

const formContainerStyle = {
    maxWidth: '450px',
    width: '100%',
    padding: '2.5rem',
    backgroundColor: 'white',
    borderRadius: '10px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
};

const titleStyle = { textAlign: 'center', marginBottom: '0.5rem' };
const subtitleStyle = { textAlign: 'center', color: '#666', marginBottom: '2rem' };
const formStyle = { display: 'flex', flexDirection: 'column', gap: '1.5rem' };
const fieldStyle = { display: 'flex', flexDirection: 'column' };
const labelStyle = { marginBottom: '0.5rem', fontWeight: '500' };

const inputStyle = {
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '5px',
};

const inputErrorStyle = { ...inputStyle, borderColor: '#dc3545' };

const errorTextStyle = {
    color: '#dc3545',
    fontSize: '0.85rem',
    marginTop: '0.25rem',
};

const buttonStyle = {
    padding: '0.875rem',
    fontWeight: 'bold',
    color: 'white',
    backgroundColor: '#007bff',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
};

const buttonDisabledStyle = {
    ...buttonStyle,
    backgroundColor: '#6c757d',
    cursor: 'not-allowed',
};

const successStyle = {
    padding: '1rem',
    backgroundColor: '#d4edda',
    color: '#155724',
    borderRadius: '5px',
    marginBottom: '1rem',
};

const errorMessageStyle = {
    padding: '1rem',
    backgroundColor: '#f8d7da',
    color: '#721c24',
    borderRadius: '5px',
    marginBottom: '1rem',
};

const linkTextStyle = { textAlign: 'center', marginTop: '1.5rem' };
const linkStyle = { color: '#007bff', textDecoration: 'none', fontWeight: '500' };

export default Register;