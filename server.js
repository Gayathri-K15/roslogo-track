const express = require('express');
const cors = require('cors');
const geoip = require('geoip-lite');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const LOG_FILE = path.join(__dirname, 'visits.log');

// Enable CORS for embedding in different websites
app.use(cors({
  origin: '*',
  credentials: true
}));

/**
 * Extracts helper cookie parser.
 */
function parseCookies(cookieHeader) {
  const list = {};
  if (!cookieHeader) return list;
  cookieHeader.split(';').forEach(cookie => {
    const parts = cookie.split('=');
    list[parts.shift().trim()] = decodeURI(parts.join('='));
  });
  return list;
}

/**
 * Extracts the real client IP address.
 */
function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    const ipList = forwarded.split(',');
    return ipList[0].trim();
  }
  return req.socket.remoteAddress || req.ip;
}

/**
 * Parses user agent to retrieve browser & device.
 */
function parseUserAgent(ua) {
  if (!ua) return { browser: 'Unknown', device: 'Unknown' };

  let browser = 'Other';
  let device = 'Desktop';

  if (/android/i.test(ua)) {
    device = 'Android Device';
  } else if (/ipad|iphone|ipod/i.test(ua)) {
    device = 'iOS Device (iPhone/iPad)';
  } else if (/windows/i.test(ua)) {
    device = 'Windows Desktop';
  } else if (/macintosh|mac os x/i.test(ua)) {
    device = 'Mac Desktop';
  } else if (/linux/i.test(ua)) {
    device = 'Linux Desktop';
  }

  if (/edg/i.test(ua)) {
    browser = 'Microsoft Edge';
  } else if (/chrome|crios/i.test(ua)) {
    browser = 'Google Chrome';
  } else if (/safari/i.test(ua) && !/chrome/i.test(ua)) {
    browser = 'Apple Safari';
  } else if (/firefox|fxios/i.test(ua)) {
    browser = 'Mozilla Firefox';
  } else if (/opr/i.test(ua)) {
    browser = 'Opera';
  }

  return { browser, device };
}

// Serve logo.html and handle cookie setting & visitor tracking
app.get(['/', '/logo', '/logo.html'], (req, res) => {
  const cookies = parseCookies(req.headers.cookie);
  let visitorId = cookies.ros_visitor_id;
  let isNewVisitor = false;

  // 1. Identify or generate unique visitor ID
  if (!visitorId) {
    visitorId = crypto.randomBytes(16).toString('hex');
    isNewVisitor = true;
    
    // Set cookie: HttpOnly, Max-Age of 1 year, SameSite=None, Secure
    res.setHeader('Set-Cookie', `ros_visitor_id=${visitorId}; Max-Age=31536000; Path=/; SameSite=None; Secure`);
  }

  // 2. Track visitor if it is a new visit
  if (isNewVisitor) {
    const timestamp = new Date().toISOString();
    let clientIp = getClientIp(req);

    // Support local test IP simulation
    const isLoopback = clientIp === '::1' || clientIp === '127.0.0.1' || clientIp === '::ffff:127.0.0.1';
    if (isLoopback && req.query.test_ip) {
      clientIp = req.query.test_ip;
    }

    // Geolocation Lookup
    const geo = geoip.lookup(clientIp);
    let country = 'Unknown';
    let city = 'Unknown';

    if (geo) {
      country = geo.country || 'Unknown';
      city = geo.city || 'Unknown';
    } else if (isLoopback) {
      country = 'Local Network / Loopback';
      city = 'Local Development';
    }

    // User-Agent details
    const ua = req.headers['user-agent'];
    const { browser, device } = parseUserAgent(ua);

    // Referrer page
    const referrer = req.query.ref || req.headers.referer || req.headers.referrer || 'Direct / Unknown';

    // Construct the log entry
    const logEntry = `[${timestamp}] Visitor ID: "${visitorId}" | IP: ${clientIp} | Country: ${country} | City: ${city} | Device: ${device} | Browser: ${browser} | Referrer: ${referrer}\n`;

    // Console output
    console.log(`[New Visitor Tracked] ${logEntry.trim()}`);

    // Append to visits.log
    fs.appendFile(LOG_FILE, logEntry, (err) => {
      if (err) {
        console.error('Failed to write to visits.log:', err.message);
      }
    });
  } else {
    console.log(`[Returning Visitor] ID: "${visitorId}" - serve logo without logging.`);
  }

  // 3. Serve the standalone logo component
  res.sendFile(path.join(__dirname, 'logo.html'));
});

// Start the server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`==================================================`);
  console.log(`🚀 Standalone Rosversity Logo Tracker Server running!`);
  console.log(`   Embed Code: <iframe src="http://localhost:${PORT}/" width="400" height="400" frameborder="0"></iframe>`);
  console.log(`==================================================`);
});
