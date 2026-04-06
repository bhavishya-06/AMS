// API Configuration
// 
// For Local Development (default):
// - Uses localhost:5000
//
// For Network Access:
// 1. Start the backend server (npm start in root folder)
// 2. Check the server console - it will show your network IP
// 3. Set environment variable: REACT_APP_API_URL=http://YOUR_IP:5000
//    OR uncomment and update the line below

// Default to localhost for local development
// Change this to your network IP if accessing from other devices
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
// const API_BASE_URL = 'http://10.62.214.121:5000'; // Uncomment for network access

export default API_BASE_URL;

