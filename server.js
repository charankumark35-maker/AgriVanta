const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT_DIR = process.cwd();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf'
};

function handler(req, res) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Normalize URL
  let parsedUrl = (req.url || '/').split('?')[0];
  if (parsedUrl === '/' || parsedUrl === '') {
    parsedUrl = '/index.html';
  }

  // Sanitize path to prevent directory traversal
  const safePath = path.normalize(parsedUrl).replace(/^(\.\.[\/\\])+/, '');
  let filePath = path.join(ROOT_DIR, safePath);

  // If directory, look for index.html
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`
          <!DOCTYPE html>
          <html>
          <head><title>404 Not Found - AgriVanta</title></head>
          <body style="font-family: sans-serif; text-align: center; padding: 50px;">
            <h1 style="color: #2d6a4f;">404 - Page Not Found</h1>
            <p>The requested file <code>${parsedUrl}</code> does not exist.</p>
            <p><a href="/" style="color: #2d6a4f; font-weight: bold;">Return to Home</a></p>
          </body>
          </html>
        `);
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(`500 Server Error: ${err.message}`);
      }
      return;
    }

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
}

const server = http.createServer(handler);

// Only listen on port when executed directly (e.g. node server.js locally)
if (require.main === module) {
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`=======================================================`);
    console.log(`🌾 AgriVanta Platform Live Server Running!`);
    console.log(`📡 Local:   http://localhost:${PORT}`);
    console.log(`📡 Network: http://127.0.0.1:${PORT}`);
    console.log(`=======================================================`);
    console.log(`Explore Portals:`);
    console.log(` - Landing Page:        http://localhost:${PORT}/index.html`);
    console.log(` - Farmer Dashboard:    http://localhost:${PORT}/farmer-dashboard.html`);
    console.log(` - Farm Finance Hub:    http://localhost:${PORT}/farm-finance.html`);
    console.log(` - AI Crop Advisor:     http://localhost:${PORT}/crop-recommendation.html`);
    console.log(` - AI Disease Lab:      http://localhost:${PORT}/disease-detection.html`);
    console.log(` - Farmer Login:        http://localhost:${PORT}/login.html`);
    console.log(` - Farmer Register:     http://localhost:${PORT}/register.html`);
    console.log(`=======================================================`);
  });
}

module.exports = handler;
