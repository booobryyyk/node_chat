import { store } from '../store/index.js';
import { socketClient } from '../config/socketClient.js';
import { WS_EVENTS_TYPES } from '../constants/index.js';

const listRoomHandler = async (ws, data) => {
  const { userUuid } = data;

  try {
    const rooms = store.getAllRooms();

    socketClient.sendMessageToClient(userUuid, {
      type: WS_EVENTS_TYPES.LIST_ROOM,
      data: {
        rooms: rooms,
      },
    });
  } catch (error) {
    console.error('Error listing rooms:', error.message);
  }
};

export { listRoomHandler };
