import { store } from '../store/index.js';
import { socketClient } from '../config/socketClient.js';
import { WS_EVENTS_TYPES } from '../constants/index.js';

const createRoomHandler = async (ws, data) => {
  const { roomId, roomName } = data;

  try {
    const room = store.createRoom(roomId, roomName);

    socketClient.clients.forEach((client, clientId) => {
      socketClient.sendMessageToClient(clientId, {
        type: WS_EVENTS_TYPES.ROOM_CREATED,
        data: {
          roomId: room.id,
          roomName: room.name,
        },
      });
    });
  } catch (error) {
    console.error('Error creating room:', error.message);
  }
};

export { createRoomHandler };
