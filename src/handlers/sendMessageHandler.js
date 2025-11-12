import { store } from '../store/index.js';
import { socketClient } from '../config/socketClient.js';
import { WS_EVENTS_TYPES } from '../constants/index.js';

const sendMessageHandler = async (ws, data) => {
  const { roomId, author, text } = data;

  try {
    const message = store.addMessage(roomId, {
      author: author,
      text: text,
      time: new Date().toISOString(),
    });

    const room = store.getRoomById(roomId);

    if (room) {
      room.members.forEach((memberUuid) => {
        socketClient.sendMessageToClient(memberUuid, {
          type: WS_EVENTS_TYPES.MESSAGE_SENT,
          data: {
            roomId: roomId,
            message: message,
          },
        });
      });
    }
  } catch (error) {
    console.error('Error sending message:', error.message);
  }
};

export { sendMessageHandler };
