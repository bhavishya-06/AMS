const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./backend/config/database');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./backend/routes/auth'));
app.use('/api/teachers', require('./backend/routes/teachers'));
app.use('/api/students', require('./backend/routes/students'));
app.use('/api/sessions', require('./backend/routes/sessions'));
app.use('/api/attendance', require('./backend/routes/attendance'));
app.use('/api/courses', require('./backend/routes/courses'));

// Global error handler
app.use((err, req, res, next) => {
  console.error('Global error handler:', err);
  console.error('Error stack:', err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// Serve static files from React app in production
if (process.env.NODE_ENV === 'production') {
  const path = require('path');
  app.use(express.static('client/build'));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/build/index.html'));
  });
}

// Function to get network IP addresses
function getNetworkIPs() {
  const os = require('os');
  const interfaces = os.networkInterfaces();
  const addresses = [];
  
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Skip internal and non-IPv4 addresses
      if (iface.family === 'IPv4' && !iface.internal) {
        addresses.push({
          interface: name,
          address: iface.address
        });
      }
    }
  }
  
  return addresses;
}

// Test database connection
db.connect()
  .then(() => {
    console.log('Database connected successfully');
    app.listen(PORT, '0.0.0.0', () => {
      console.log('\n' + '='.repeat(60));
      console.log('✅ Server is running!');
      console.log('='.repeat(60));
      console.log(`\n📡 Local Access:`);
      console.log(`   http://localhost:${PORT}`);
      console.log(`   http://127.0.0.1:${PORT}`);
      
      const networkIPs = getNetworkIPs();
      if (networkIPs.length > 0) {
        console.log(`\n🌐 Network Access (from other devices):`);
        networkIPs.forEach(({ interface: name, address }) => {
          console.log(`   http://${address}:${PORT}`);
        });
        console.log(`\n💡 Use one of the network IPs above on other devices`);
      } else {
        console.log(`\n⚠️  No network interfaces found. Server is only accessible locally.`);
      }
      
      console.log('\n' + '='.repeat(60) + '\n');
    });
  })
  .catch((err) => {
    console.error('Database connection error:', err);
    process.exit(1);
  });

