require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

// Initialize Database then start server
// Boot Sequence: Express starts immediately to handle web requests 
// Database connection happens asynchronously to prevent hanging the whole node
app.listen(PORT, () => {
    console.log(`🚀 Server strictly running on port ${PORT}`);
    console.log(`🔗 Health check available at http://localhost:${PORT}/api/health`);
    
    // Attempt Database Connection asynchronously
    connectDB();
});
