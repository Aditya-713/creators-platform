const Dashboard = () => {
    return (
        <div style={containerStyle}>
            <div style={headerStyle}>
                <h1>Dashboard</h1>
                <p>Welcome back to CreatorHub!</p>
            </div>

            <div style={contentStyle}>
                <div style={placeholderStyle}>
                    <h2>Your Creator Dashboard</h2>
                    <p>This page will display:</p>
                    <ul style={listStyle}>
                        <li>Your created content</li>
                        <li>Statistics & analytics</li>
                        <li>Create / edit / delete actions</li>
                        <li>Recent activity</li>
                    </ul>

                    <p style={noteStyle}>
                        This will be built after authentication is implemented.
                    </p>
                </div>
            </div>
        </div>
    );
};

const containerStyle = {
    minHeight: '80vh',
    padding: '2rem',
};

const headerStyle = {
    maxWidth: '1200px',
    margin: '0 auto 2rem',
};

const contentStyle = {
    maxWidth: '1200px',
    margin: '0 auto',
};

const placeholderStyle = {
    backgroundColor: '#f3f4f6',
    padding: '2rem',
    borderRadius: '8px',
};

const listStyle = {
    paddingLeft: '1.5rem',
    marginTop: '1rem',
};

const noteStyle = {
    marginTop: '1rem',
    fontStyle: 'italic',
    color: '#666',
};

export default Dashboard;