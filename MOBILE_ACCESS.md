# 📱 Mobile Access Guide - Scan QR Codes on Phone

This guide shows you how to access the Attendance Management System on your mobile phone/tablet to scan QR codes.

## 🚀 Quick Steps

### Step 1: Make Sure Both Devices Are on Same Network

- ✅ **Computer (Server)**: Connected to Wi-Fi
- ✅ **Mobile Phone**: Connected to **SAME Wi-Fi network**

⚠️ **Important**: Both devices must be on the same Wi-Fi network!

### Step 2: Find Your Computer's IP Address

**What is this IP?** 
- This is **YOUR LAPTOP'S IP ADDRESS** on the WiFi network
- It's assigned by your WiFi router automatically
- Your phone uses this IP to connect to your laptop
- See `IP_EXPLANATION.md` for more details

**Easiest Method - Use the Server Console:**

1. Start your backend server:
   ```bash
   npm start
   ```

2. Look at the server console output. You'll see:
   ```
   🌐 Network Access (from other devices):
      http://192.168.1.100:5000
   ```
   **Copy this IP address!** (e.g., `192.168.1.100`)
   
   ⚠️ **This is your laptop's IP on the WiFi network** - NOT the router's IP!

**Alternative - Manual Method:**

**Windows:**
```bash
ipconfig
```
Look for "IPv4 Address" under your Wi-Fi adapter (usually `192.168.x.x` or `10.x.x.x`)
- This shows your laptop's IP address on the network

**Mac/Linux:**
```bash
ifconfig
```
Look for "inet" address under your Wi-Fi interface
- This shows your laptop's IP address on the network

### Step 3: Configure Frontend for Network Access

1. Open `client/src/config/api.js`
2. Find your IP from Step 2 (e.g., `192.168.1.100`)
3. Update the file:
   ```javascript
   // Uncomment this line and replace with your IP:
   const API_BASE_URL = 'http://192.168.1.100:5000'; // Your IP here
   ```
4. Save the file

### Step 4: Start Frontend on Network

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

The frontend will show:
```
On Your Network: http://192.168.1.100:3000
```

### Step 5: Access on Mobile Phone

1. **Open your phone's browser** (Chrome, Safari, Firefox, etc.)

2. **Type the URL** in the address bar:
   ```
   http://192.168.1.100:3000
   ```
   *(Replace `192.168.1.100` with YOUR IP from Step 2)*

3. **Press Enter** - The login page should load! 🎉

4. **Login as Student** to scan QR codes

## 📋 Complete Example

Let's say your computer's IP is `192.168.1.100`:

**On Computer:**
- Backend: `http://192.168.1.100:5000` (starts automatically)
- Frontend: `http://192.168.1.100:3000` (after running `npm run start:network`)

**On Mobile Phone:**
- Open browser → `http://192.168.1.100:3000`
- Login as Student
- Go to "Mark Attendance" → Scan QR Code!

## 🔧 Troubleshooting

### ❌ Can't Access from Phone?

**1. Check Network Connection:**
- ✅ Both devices on same Wi-Fi?
- ✅ Wi-Fi password correct?
- ✅ Try disconnecting and reconnecting both devices

**2. Check Firewall:**
- Windows: Allow Node.js through Windows Firewall
- Mac: System Preferences → Security → Firewall → Allow Node.js
- Linux: `sudo ufw allow 3000` and `sudo ufw allow 5000`

**3. Check IP Address:**
- Make sure you're using the correct IP (not `localhost` or `127.0.0.1`)
- IP should start with `192.168.` or `10.` (not `127.`)

**4. Try Different Browser:**
- Chrome, Safari, Firefox, Edge all work
- Clear browser cache if needed

**5. Check Server Status:**
- Backend server running? (Check terminal)
- Frontend server running? (Check terminal)
- Any error messages?

### ❌ QR Scanner Not Working?

**1. Camera Permission:**
- Phone browser needs camera permission
- When prompted, click "Allow" or "Grant"
- Check browser settings if camera is blocked

**2. Use HTTPS (if needed):**
- Some browsers require HTTPS for camera access
- For production, use HTTPS certificate
- For testing, try Chrome or Safari (more lenient)

**3. Manual Entry:**
- If camera doesn't work, use "Or Enter QR Code Manually"
- Teacher can provide the QR code data string
- Copy-paste from teacher's session detail page

## 📱 Mobile-Specific Tips

### Best Browsers for QR Scanning:
- ✅ **Chrome** (Android) - Best compatibility
- ✅ **Safari** (iOS) - Best for iPhone/iPad
- ✅ **Firefox** - Also works well
- ⚠️ **Edge** - May have camera issues

### For iPhone/iPad:
- Use Safari browser (not Chrome)
- Make sure camera permission is granted
- iOS 11+ required for camera access in browser

### For Android:
- Chrome browser works best
- Grant camera permission when asked
- Android 6+ required

## 🎯 Quick Test

1. **Start backend**: `npm start` (in root folder)
2. **Note the IP** shown in console (e.g., `192.168.1.100`)
3. **Update** `client/src/config/api.js` with that IP
4. **Start frontend**: `cd client && npm run start:network`
5. **On phone**: Open `http://YOUR_IP:3000`
6. **Login** as student
7. **Test QR scan** - Go to "Mark Attendance" → "Start Scanning"

## 💡 Pro Tips

1. **Bookmark on Phone**: Save the URL as bookmark for easy access
2. **Add to Home Screen**: 
   - iOS: Safari → Share → Add to Home Screen
   - Android: Chrome → Menu → Add to Home Screen
3. **Keep Server Running**: Keep both backend and frontend running while using
4. **Check IP Changes**: If Wi-Fi disconnects, your IP might change - restart server to see new IP

## 🔐 Security Note

- This setup is for **local network use only**
- Don't expose ports to public internet
- Use only on trusted networks
- For production, use proper HTTPS and security measures

