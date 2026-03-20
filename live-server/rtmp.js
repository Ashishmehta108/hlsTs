const NodeMediaServer = require('node-media-server');
const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs');

const STREAMS_DIR = path.join(__dirname, 'streams');
const RECORDINGS_DIR = path.join(__dirname, 'recordings');

fs.mkdirSync(STREAMS_DIR, { recursive: true });
fs.mkdirSync(RECORDINGS_DIR, { recursive: true });

const nmsConfig = {
  rtmp: {
    port: 1935,
    chunk_size: 60000,
    gop_cache: true,
    ping: 30,
    ping_timeout: 60,
  },
  http: {
    port: 8000, // internal NMS HTTP (not exposed to viewers)
    allow_origin: '*',
  },
};

const nms = new NodeMediaServer(nmsConfig);

// Active FFmpeg processes keyed by streamPath
const activeStreams = {};
console.log("activeStreams", activeStreams);

nms.on('prePublish', (id, streamPath, args) => {
  console.log(`[RTMP] Stream starting: ${streamPath}`);
  const streamKey = streamPath.replace(/^\/live\//, '');
  const hlsDir = path.join(STREAMS_DIR, streamKey);
  const recordPath = path.join(RECORDINGS_DIR, `${streamKey}_${Date.now()}.mp4`);

  fs.mkdirSync(hlsDir, { recursive: true });

  // FFmpeg: RTMP → HLS segments + MP4 recording
  const proc = ffmpeg(`rtmp://127.0.0.1:1935${streamPath}`)
    .addOptions([
      // HLS output
      '-c:v', 'libx264',
      '-c:a', 'aac',
      '-preset', 'veryfast',
      '-tune', 'zerolatency',
      '-g', '30',
      '-sc_threshold', '0',
      '-f', 'hls',
      '-hls_time', '2',
      '-hls_list_size', '10',
     '-hls_flags', 'delete_segments+append_list',  // ← add append_list flag
      `-hls_segment_filename`, path.join(hlsDir, 'seg%03d.ts'),
    ])
    .output(path.join(hlsDir, 'index.m3u8'))
    // MP4 recording (same source, tee-muxed)
    .addOptions(['-c:v', 'libx264', '-c:a', 'aac'])
    .output(recordPath)
    .on('start', () => console.log(`[FFmpeg] Transcoding ${streamKey}`))
    .on('error', (err) => console.error(`[FFmpeg] Error:`, err.message))
    .on('end', () => {
      console.log(`[FFmpeg] Stream ended: ${streamKey}`);
      delete activeStreams[streamKey];
    });

  proc.run();
  activeStreams[streamKey] = { proc, hlsDir, recordPath };
});

nms.on('donePublish', (id, streamPath) => {
  const streamKey = streamPath.replace('/', '').replace(/\//g, '_');
  if (activeStreams[streamKey]) {
    activeStreams[streamKey].proc.kill('SIGINT');
  }
});

module.exports = { nms, activeStreams, STREAMS_DIR };

