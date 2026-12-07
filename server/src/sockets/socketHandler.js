let ioInstance = null;

export const initSockets = (io) => {
  ioInstance = io;

  io.on('connection', (socket) => {
    // Join business queue room
    socket.on('join_business_queue', (businessId) => {
      if (businessId) {
        const room = `business_${businessId}`;
        socket.join(room);
      }
    });

    socket.on('leave_business_queue', (businessId) => {
      if (businessId) {
        socket.leave(`business_${businessId}`);
      }
    });

    // Join individual token tracking room
    socket.on('join_token_track', (tokenId) => {
      if (tokenId) {
        const room = `token_${tokenId}`;
        socket.join(room);
      }
    });

    socket.on('leave_token_track', (tokenId) => {
      if (tokenId) {
        socket.leave(`token_${tokenId}`);
      }
    });

    // Join user notifications room strictly for this user
    socket.on('join_user_notifications', (userId) => {
      if (userId) {
        // Leave any previous user notification rooms to prevent cross-user leakage
        for (const room of socket.rooms) {
          if (room.startsWith('user_') && room !== `user_${userId}`) {
            socket.leave(room);
          }
        }
        socket.join(`user_${userId}`);
      }
    });

    socket.on('leave_user_notifications', (userId) => {
      if (userId) {
        socket.leave(`user_${userId}`);
      } else {
        // Leave all user rooms
        for (const room of socket.rooms) {
          if (room.startsWith('user_')) {
            socket.leave(room);
          }
        }
      }
    });

    socket.on('disconnect', () => {
      // Clean disconnect
    });
  });
};

export const getIO = () => {
  return ioInstance;
};

// Emit queue update to everyone watching the business (dashboard + waiting customers)
export const emitQueueUpdate = (businessId, payload) => {
  if (ioInstance && businessId) {
    ioInstance.to(`business_${businessId}`).emit('queue_updated', payload);
  }
};

// Emit status update to a specific token (customer tracking page)
export const emitTokenUpdate = (tokenId, payload) => {
  if (ioInstance && tokenId) {
    ioInstance.to(`token_${tokenId}`).emit('token_status_changed', payload);
  }
};

// Emit user in-app notification strictly to that user's private room
export const emitUserNotification = (userId, notification) => {
  if (ioInstance && userId) {
    const rawNotif = notification.toObject ? notification.toObject() : notification;
    const payload = {
      ...rawNotif,
      userId: userId.toString()
    };
    ioInstance.to(`user_${userId.toString()}`).emit('new_notification', payload);
  }
};

// Emit platform-wide admin stats update
export const emitPlatformStats = (payload) => {
  if (ioInstance) {
    ioInstance.emit('platform_stats_updated', payload);
  }
};
