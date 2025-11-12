import { store } from '../store/index.js';
import { socketClient } from '../config/socketClient.js';
import { WS_EVENTS_TYPES } from '../constants/index.js';

const joinRoomHandler = async (ws, data) => {
  const { roomId, userUuid } = data;

  try {
    const room = store.addUserToRoom(roomId, userUuid);
    const messages = store.getMessagesByRoomId(roomId);

    socketClient.sendMessageToClient(userUuid, {
      type: WS_EVENTS_TYPES.ROOM_JOINED,
      data: {
        roomId: room.id,
        roomName: room.name,
        messages: messages,
      },
    });
  } catch (error) {
    console.error('Error joining room:', error.message);
  }
};

export { joinRoomHandler };
