import { store } from '../store/index.js';
import { socketClient } from '../config/socketClient.js';
import { WS_EVENTS_TYPES } from '../constants/index.js';

const deleteRoomHandler = async (ws, data) => {
  const { roomId } = data;

  try {
    store.deleteRoom(roomId);

    socketClient.clients.forEach((client, clientId) => {
      socketClient.sendMessageToClient(clientId, {
        type: WS_EVENTS_TYPES.ROOM_DELETED,
        data: {
          roomId: roomId,
        },
      });
    });
  } catch (error) {
    console.error('Error deleting room:', error.message);
  }
};

export { deleteRoomHandler };
