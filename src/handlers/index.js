import { WS_EVENTS_TYPES } from '../constants/index.js';
import { connectHandler } from './connectHandler.js';
import { createRoomHandler } from './createRoomHandler.js';
import { renameRoomHandler } from './renameRoomHandler.js';
import { joinRoomHandler } from './joinRoomHandler.js';
import { deleteRoomHandler } from './deleteRoomHandler.js';
import { sendMessageHandler } from './sendMessageHandler.js';
import { listRoomHandler } from './listRoomHandler.js';

const eventsHandlers = async (message, ws) => {
  const parsedMessage =
    message instanceof Buffer ? message.toString() : message;

  const parsedData = JSON.parse(parsedMessage);

  switch (parsedData.type) {
    case WS_EVENTS_TYPES.CONNECT:
      await connectHandler(ws, parsedData.data);
      break;

    case WS_EVENTS_TYPES.CREATE_ROOM:
      await createRoomHandler(ws, parsedData.data);
      break;

    case WS_EVENTS_TYPES.RENAME_ROOM:
      await renameRoomHandler(ws, parsedData.data);
      break;

    case WS_EVENTS_TYPES.JOIN_ROOM:
      await joinRoomHandler(ws, parsedData.data);
      break;

    case WS_EVENTS_TYPES.DELETE_ROOM:
      await deleteRoomHandler(ws, parsedData.data);
      break;

    case WS_EVENTS_TYPES.SEND_MESSAGE:
      await sendMessageHandler(ws, parsedData.data);
      break;

    case WS_EVENTS_TYPES.LIST_ROOM:
      await listRoomHandler(ws, parsedData.data);
      break;

    default:
      console.error(`Websocket message with type ${parsedData.type} not exist`);
  }
};

export { eventsHandlers };
