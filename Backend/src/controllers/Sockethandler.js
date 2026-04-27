/**
 * Socket.io Handler
 * Manages real-time connections for:
 * - Notifications (match updates, payment, delivery status)
 * - In-app chat between sender and traveler
 * - Live delivery tracking
 */

const socketHandler = (io) => {
  // Track online users: userId → socketId
  const onlineUsers = new Map();

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // ── User joins their personal room ──────────────────────────────────────
    socket.on('join', (userId) => {
      if (!userId) return;
      socket.join(userId);
      onlineUsers.set(userId, socket.id);
      console.log(`👤 User ${userId} joined their room`);

      // Broadcast online status to relevant users
      socket.broadcast.emit('user_online', { userId });
    });

    // ── Join a match chat room ───────────────────────────────────────────────
    socket.on('join_match', (matchId) => {
      socket.join(`match_${matchId}`);
      console.log(`💬 Socket ${socket.id} joined match room: match_${matchId}`);
    });

    // ── Leave match room ─────────────────────────────────────────────────────
    socket.on('leave_match', (matchId) => {
      socket.leave(`match_${matchId}`);
    });

    // ── In-app chat message ──────────────────────────────────────────────────
    socket.on('send_message', ({ matchId, senderId, message }) => {
      if (!matchId || !senderId || !message?.trim()) return;

      const payload = {
        matchId,
        senderId,
        message: message.trim(),
        timestamp: new Date().toISOString(),
      };

      // Broadcast to everyone in the match room
      io.to(`match_${matchId}`).emit('receive_message', payload);
    });

    // ── Typing indicator ─────────────────────────────────────────────────────
    socket.on('typing', ({ matchId, userId }) => {
      socket.to(`match_${matchId}`).emit('user_typing', { userId });
    });

    socket.on('stop_typing', ({ matchId, userId }) => {
      socket.to(`match_${matchId}`).emit('user_stop_typing', { userId });
    });

    // ── Live location sharing (optional) ────────────────────────────────────
    socket.on('share_location', ({ matchId, latitude, longitude }) => {
      socket.to(`match_${matchId}`).emit('traveler_location', {
        latitude,
        longitude,
        timestamp: new Date().toISOString(),
      });
    });

    // ── Disconnect ────────────────────────────────────────────────────────────
    socket.on('disconnect', () => {
      console.log(`❌ Socket disconnected: ${socket.id}`);

      // Remove from online map
      for (const [userId, sId] of onlineUsers.entries()) {
        if (sId === socket.id) {
          onlineUsers.delete(userId);
          socket.broadcast.emit('user_offline', { userId });
          break;
        }
      }
    });
  });
};

export default socketHandler;