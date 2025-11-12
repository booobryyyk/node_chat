import { store } from '../store/index.js';
import { socketClient } from '../config/socketClient.js';
import { WS_EVENTS_TYPES } from '../constants/index.js';

const renameRoomHandler = async (ws, data) => {
  const { roomId, newRoomName } = data;

  try {
    const room = store.renameRoom(roomId, newRoomName);

    socketClient.clients.forEach((client, clientId) => {
      socketClient.sendMessageToClient(clientId, {
        type: WS_EVENTS_TYPES.ROOM_RENAMED,
        data: {
          roomId: room.id,
          roomName: room.name,
        },
      });
    });
  } catch (error) {
    console.error('Error renaming room:', error.message);
  }
};

export { renameRoomHandler };
