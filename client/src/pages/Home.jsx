import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <div style={containerStyle}>

            {/* Hero Section */}
            <div style={heroStyle}>
                <h1 style={titleStyle}>Empower Your Creativity with CreatorHub</h1>
                <p style={subtitleStyle}>
                    A platform for creators to showcase their work, grow their audience,
                    and connect with a vibrant community.
                </p>

                <div style={ctaStyle}>
                    <Link to="/register" style={buttonStyle}>
                        Get Started
                    </Link>
                    <Link to="/login" style={secondaryButtonStyle}>
                        Login
                    </Link>
                </div>
            </div>

            {/* Features Section */}
            <div style={featuresStyle}>
                <h2>Why Choose CreatorHub?</h2>

                <div style={featureGridStyle}>
                    <div style={featureCardStyle}>
                        <h3>Showcase Your Work</h3>
                        <p>Upload and present your creative projects beautifully.</p>
                    </div>

                    <div style={featureCardStyle}>
                        <h3>Grow Your Audience</h3>
                        <p>Build your community and connect with followers.</p>
                    </div>

                    <div style={featureCardStyle}>
                        <h3>Collaborate & Connect</h3>
                        <p>Network with other creators and collaborate on projects.</p>
                    </div>
                </div>
            </div>

        </div>
    );
};

const containerStyle = {
    minHeight: '100vh',
};

const heroStyle = {
    textAlign: 'center',
    padding: '5rem 2rem',
    backgroundColor: '#f3f4f6',
};

const titleStyle = {
    fontSize: '3rem',
    marginBottom: '1rem',
    color: '#1f2937',
};

const subtitleStyle = {
    fontSize: '1.25rem',
    color: '#4b5563',
    marginBottom: '2rem',
    maxWidth: '700px',
    margin: '0 auto 2rem auto',
};

const ctaStyle = {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center',
};

const buttonStyle = {
    backgroundColor: '#2563eb',
    color: 'white',
    padding: '0.75rem 2rem',
    borderRadius: '6px',
    textDecoration: 'none',
    fontWeight: 'bold',
};

const secondaryButtonStyle = {
    backgroundColor: 'white',
    color: '#2563eb',
    padding: '0.75rem 2rem',
    borderRadius: '6px',
    textDecoration: 'none',
    fontWeight: 'bold',
    border: '2px solid #2563eb',
};

const featuresStyle = {
    padding: '4rem 2rem',
    textAlign: 'center',
};

const featureGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '2rem',
    marginTop: '2rem',
    maxWidth: '1200px',
    margin: '2rem auto',
};

const featureCardStyle = {
    padding: '2rem',
    backgroundColor: 'white',
    borderRadius: '10px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
};

export default Home;