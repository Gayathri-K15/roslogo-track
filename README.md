# roslogo-tracker

A standalone Node.js server that serves the **dynamic Rosversity Canvas logo** as an embeddable HTML page and tracks unique visitors using browser cookies.

---

## Features

- **Dynamic Canvas Logo** - Animated Rosversity logo (Hilbert curve, 3x3 sphere grid, glowing ring) via HTML5 Canvas
- **Cookie-Based Unique Visitor Tracking** - Assigns a unique ID per visitor. Returning visitors are not double-counted
- **Server-Side Geolocation** - Resolves country and city via offline GeoIP database. No GPS prompts
- **Browser and Device Detection** - Extracted from User-Agent header
- **Referrer Logging** - Records the embedding page via `?ref=` param or HTTP Referer header
- **Embeddable via iframe** - Drop into any webpage with one line
- **File Logging** - All unique visits appended to `visits.log`

---

## Folder Structure

```
roslogo-tracker/
+-- logo.html        # Standalone animated Rosversity logo page
+-- server.js        # Express server with cookie tracking and GeoIP
+-- package.json     # Node.js dependencies
+-- visits.log       # Auto-generated visit log (created on first visit)
+-- node_modules/    # Installed dependencies
```

---

## Requirements

- Node.js v16 or higher
- npm

---

## Setup and Run

```bash
# 1. Navigate to the folder
cd roslogo-tracker

# 2. Install dependencies (only needed once)
npm install

# 3. Start the server
node server.js
```

Server starts on http://localhost:3000

---

## Embedding the Logo

```html
<iframe
  src="http://localhost:3000/"
  width="400"
  height="400"
  frameborder="0">
</iframe>
```

Pass referrer info to the tracker:

```html
<iframe src="http://localhost:3000/?ref=https://yourwebsite.com" width="400" height="400" frameborder="0"></iframe>
```

---

## Visit Log Format

```
[2026-06-18T10:53:13.356Z] Visitor ID: "c615311b..." | IP: 203.x.x.x | Country: IN | City: Kochi | Device: Android Device | Browser: Google Chrome | Referrer: https://rosversity.com
```

---

## Exposing to the Internet

To share with others outside your network:

```bash
ssh -o ServerAliveInterval=60 -R 80:127.0.0.1:3000 localhost.run
```

Outputs a public URL like `https://xxxxxx.lhr.life`.

> Note: Requires an SSH key pair. Generate one with: ssh-keygen -t rsa -b 2048

---

## How Cookie Tracking Works

1. First visit - server generates a unique visitor ID, sets cookie, logs the visit
2. Return visit - cookie is detected, visit is skipped (no duplicate count)
3. Incognito or cleared cookies - treated as a new unique visitor

---

## Configuration

Change the port via environment variable:

```bash
PORT=4000 node server.js
```

---

## Tech Stack

| Package | Purpose |
|---------|---------|
| express | HTTP web server |
| cors | Cross-Origin headers |
| geoip-lite | Offline IP geolocation |
| crypto (built-in) | Unique visitor ID generation |
