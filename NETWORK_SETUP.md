# Network Setup Guide

This guide explains how to access the Attendance Management System from other devices on your network.

## 📱 Quick Mobile Access (For Scanning QR Codes)

**Want to access from your phone to scan QR codes?** See [MOBILE_ACCESS.md](./MOBILE_ACCESS.md) for detailed mobile setup guide.

**Quick Steps:**
1. Start backend: `npm start` → Note the IP shown (e.g., `192.168.1.100`)
2. Update `client/src/config/api.js` with that IP
3. Start frontend: `cd client && npm run start:network`
4. On phone: Open `http://YOUR_IP:3000` in browser
5. Login as student → Scan QR code!

## Quick Setup

### Step 1: Start the Backend Server

```bash
npm start
```

The server will automatically display all available network IPs! Look for:
```
🌐 Network Access (from other devices):
   http://192.168.1.100:5000
```

**Note:** The server now listens on `0.0.0.0`, making it accessible from the network automatically!

### Step 2: Configure Frontend for Network Access

**Option A: Update API Config (Recommended)**

1. Start the backend and note the network IP shown (e.g., `192.168.1.100`)
2. Open `client/src/config/api.js`
3. Uncomment and update this line:
   ```javascript
   const API_BASE_URL = 'http://192.168.1.100:5000'; // Replace with your IP
   ```
4. Save the file

**Option B: Use Environment Variable**

1. Create `.env` file in `client` folder:
   ```
   REACT_APP_API_URL=http://192.168.1.100:5000
   ```
2. Replace `192.168.1.100` with your actual IP from server console

### Step 3: Start Frontend on Network

**Windows:**
```bash
cd client
npm run start:network
```

**Mac/Linux:**
```bash
cd client
HOST=0.0.0.0 npm start
```

Or use the script:
```bash
cd client
chmod +x start-network.sh
./start-network.sh
```

The frontend will show:
```
On Your Network: http://192.168.1.100:3000
```

### Step 4: Access from Other Devices

On any device on the same network:
1. Open browser
2. Go to: `http://YOUR_IP:3000` (the IP shown in frontend console)
3. The app should load!

**Example:** If your IP is `192.168.1.100`, use `http://192.168.1.100:3000`

**Option B: Use Environment Variable**

1. Create `.env` file in `client` folder:
   ```
   REACT_APP_API_URL=http://192.168.1.100:5000
   ```
2. Replace `192.168.1.100` with your actual IP
3. Restart frontend

### Step 4: Access from Other Devices

On any device connected to the same network:

1. Open a web browser
2. Navigate to: `http://YOUR_IP_ADDRESS:3000`
   - Replace `YOUR_IP_ADDRESS` with the IP shown in server console
   - Example: `http://192.168.1.100:3000`

## Troubleshooting

### Can't Access from Other Devices?

1. **Check Firewall:**
   - Windows: Allow Node.js through Windows Firewall
   - Mac: System Preferences → Security → Firewall
   - Linux: Check iptables/ufw rules

2. **Check Network:**
   - Ensure all devices are on the same Wi-Fi network
   - Try using the IP address instead of localhost

3. **Check Ports:**
   - Backend: Port 5000 must be open
   - Frontend: Port 3000 must be open

4. **Verify IP Address:**
   - Run `ipconfig` (Windows) or `ifconfig` (Mac/Linux) again
   - Make sure you're using the correct network adapter IP

### Firewall Configuration

**Windows:**
1. Open Windows Defender Firewall
2. Click "Allow an app through firewall"
3. Find Node.js and check both Private and Public
4. Or manually allow ports 3000 and 5000

**Mac:**
1. System Preferences → Security & Privacy → Firewall
2. Click "Firewall Options"
3. Add Node.js or allow incoming connections

**Linux:**
```bash
# Ubuntu/Debian
sudo ufw allow 3000
sudo ufw allow 5000

# CentOS/RHEL
sudo firewall-cmd --add-port=3000/tcp --permanent
sudo firewall-cmd --add-port=5000/tcp --permanent
sudo firewall-cmd --reload
```

## Development vs Production

### Development Mode:
- Backend: `http://0.0.0.0:5000` (accessible from network)
- Frontend: `http://0.0.0.0:3000` (accessible from network)
- Uses proxy in `package.json` for API calls

### Production Mode:
- Build frontend: `npm run build` in client folder
- Backend serves static files
- Access via: `http://YOUR_IP:5000`

## Example Network Setup

```
Server Computer:
  IP: 192.168.1.100
  Backend: http://192.168.1.100:5000
  Frontend: http://192.168.1.100:3000

Other Device (Phone/Tablet/Laptop):
  Access: http://192.168.1.100:3000
```

## Quick Test

1. Start backend: `npm start` (root folder)
2. Start frontend: `cd client && npm start`
3. Check server console for network IPs
4. On your phone/tablet, open: `http://YOUR_IP:3000`
5. You should see the login page!

## Notes

- The server automatically displays all available network IPs on startup
- Use the IP shown in the server console for best results
- Make sure both devices are on the same Wi-Fi network
- If IP changes, restart the server to see the new IP

