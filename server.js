const express = require('express');
const compression = require('compression');
const path = require('path');

const app = express();
const port = Number(process.env.PORT) || 3000;
const publicDir = path.join(__dirname, 'public');

app.disable('x-powered-by');
app.use(compression());
app.use(express.static(publicDir, {
  etag: true,
  maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0,
  setHeaders(response, filePath) {
    if (filePath.endsWith('projects.json')) {
      response.setHeader('Cache-Control', 'no-cache');
    }
  }
}));

app.use((request, response) => response.status(404).sendFile(path.join(publicDir, '404.html')));

app.listen(port, () => {
  console.log(`Portfolio is available at http://localhost:${port}`);
});
