# roslogo-tracker

A standalone Node.js application that serves the dynamic Rosversity logo and tracks unique visitors using browser cookies.

## Features

* Dynamic Rosversity Canvas Logo
* Cookie-based unique visitor tracking
* IP, device/browser, location, and referrer logging
* Embeddable via iframe
* Visit logs stored in `visits.log`

## Setup

```bash
cd roslogo-tracker
npm install
node server.js
```

Server runs at:

```text
http://localhost:3000
```

## Embed

```html
<iframe
  src="http://localhost:3000/"
  width="400"
  height="400"
  frameborder="0">
</iframe>
```

## Current Status

* ✅ Dynamic logo loads successfully.
* ✅ Visitor information is logged on laptops/desktops.
* ⚠️ Mobile visitor tracking is currently not working and requires investigation.

## Tech Stack

* Node.js
* Express
* HTML5 Canvas
* geoip-lite
* Cookie-based visitor tracking
