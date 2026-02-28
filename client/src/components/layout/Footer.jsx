const Footer = () => {
    return (
        <footer style={footerStyle}>
            <div style={containerStyle}>
                <p>&copy; {new Date().getFullYear()} CreatorHub. All rights reserved.</p>
                <p>Built by Aditya Nagane</p>
            </div>
        </footer>
    );
};

const footerStyle = {
    backgroundColor: '#1f2937',  // matching header color
    color: 'white',
    padding: '2rem 0',
    marginTop: 'auto',
    textAlign: 'center',
};

const containerStyle = {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 2rem',
};

export default Footer;