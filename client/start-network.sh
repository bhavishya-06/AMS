#!/bin/bash
echo "Starting React app on network..."
echo ""
echo "The app will be accessible from other devices on your network."
echo ""
export HOST=0.0.0.0
export REACT_APP_API_URL=http://YOUR_IP_HERE:5000
npm start

