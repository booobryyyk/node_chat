class Store {
  constructor() {
    this.rooms = new Map();
    this.users = new Map();
  }

  createRoom(roomId, roomName) {
    if (this.rooms.has(roomId)) {
      throw new Error('Room already exists');
    }

    this.rooms.set(roomId, {
      id: roomId,
      name: roomName,
      members: new Set(),
      messages: [],
    });

    return this.rooms.get(roomId);
  }

  getRoomById(roomId) {
    return this.rooms.get(roomId);
  }

  renameRoom(roomId, newName) {
    const room = this.rooms.get(roomId);

    if (!room) {
      throw new Error('Room not found');
    }

    room.name = newName;

    return room;
  }

  deleteRoom(roomId) {
    const room = this.rooms.get(roomId);

    if (!room) {
      throw new Error('Room not found');
    }

    room.members.forEach((userUuid) => {
      const user = this.users.get(userUuid);

      if (user && user.currentRoomId === roomId) {
        user.currentRoomId = null;
      }
    });

    return this.rooms.delete(roomId);
  }

  addUserToRoom(roomId, userUuid) {
    const room = this.rooms.get(roomId);

    if (!room) {
      throw new Error('Room not found');
    }

    room.members.add(userUuid);

    const user = this.users.get(userUuid);

    if (user) {
      user.currentRoomId = roomId;
    }

    return room;
  }

  removeUserFromRoom(roomId, userUuid) {
    const room = this.rooms.get(roomId);

    if (!room) {
      throw new Error('Room not found');
    }

    room.members.delete(userUuid);

    const user = this.users.get(userUuid);

    if (user && user.currentRoomId === roomId) {
      user.currentRoomId = null;
    }

    return room;
  }

  addMessage(roomId, message) {
    const room = this.rooms.get(roomId);

    if (!room) {
      throw new Error('Room not found');
    }

    const messageData = {
      author: message.author,
      text: message.text,
      time: message.time || new Date().toISOString(),
    };

    room.messages.push(messageData);

    return messageData;
  }

  getMessagesByRoomId(roomId) {
    const room = this.rooms.get(roomId);

    if (!room) {
      throw new Error('Room not found');
    }

    return room.messages;
  }

  addUser(userUuid, username) {
    this.users.set(userUuid, {
      username,
      currentRoomId: null,
    });

    return this.users.get(userUuid);
  }

  getUserByUuid(userUuid) {
    return this.users.get(userUuid);
  }

  getAllRooms() {
    return Array.from(this.rooms.values()).map((room) => ({
      id: room.id,
      name: room.name,
      membersCount: room.members.size,
    }));
  }
}

const store = new Store();

export { store };
