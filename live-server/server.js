const express = require('express');
const http = require('http');
const path = require('path');
const { nms, activeStreams, STREAMS_DIR } = require('./rtmp');
const setupChat = require('./chat');

const app = express();
const httpServer = http.createServer(app);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Serve HLS segments with proper CORS headers
app.use(
  '/streams',
  (req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'no-cache');
    next();
  },
  express.static(STREAMS_DIR)
);

// API: list active streams
app.get('/api/streams', (req, res) => {
  const streams = Object.keys(activeStreams).map((key) => ({
    key,
    hlsUrl: `/streams/${key}/index.m3u8`,
  }));
  res.json(streams);
});

// API: stream info
app.get('/api/streams/:key', (req, res) => {
  const stream = activeStreams[req.params.key];
  if (!stream) return res.status(404).json({ error: 'Stream not found' });
  res.json({ key: req.params.key, hlsUrl: `/streams/${req.params.key}/index.m3u8` });
});

setupChat(httpServer);
nms.run();

const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () => {
  console.log(`HTTP server: http://localhost:${PORT}`);
  console.log(`RTMP ingest: rtmp://localhost:1935/live/<your-stream-key>`);
});

