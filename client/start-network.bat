@echo off
echo Starting React app on network...
echo.
echo The app will be accessible from other devices on your network.
echo.
set HOST=0.0.0.0
set REACT_APP_API_URL=http://YOUR_IP_HERE:5000
npm start

