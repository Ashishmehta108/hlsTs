const { Server } = require('socket.io');

function setupChat(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: '*' },
  });

  const viewers = new Map(); // socketId → username

  io.on('connection', (socket) => {
    console.log(`[Chat] User connected: ${socket.id}`);

    socket.on('join', ({ username, streamKey }) => {
      viewers.set(socket.id, username);
      socket.join(streamKey);
      io.to(streamKey).emit('system', {
        msg: `${username} joined the stream`,
        viewers: viewers.size,
      });
    });

    socket.on('message', ({ streamKey, text }) => {
      const username = viewers.get(socket.id) || 'Anonymous';
      io.to(streamKey).emit('message', {
        username,
        text,
        ts: new Date().toISOString(),
      });
    });

    socket.on('disconnect', () => {
      const username = viewers.get(socket.id);
      viewers.delete(socket.id);
      if (username) {
        socket.broadcast.emit('system', {
          msg: `${username} left`,
          viewers: viewers.size,
        });
      }
    });
  });

  return io;
}

module.exports = setupChat;

