import { socketClient } from '../config/socketClient.js';

const connectHandler = async (ws, data) => {
  const { userUuid } = data;
  socketClient.connectClient(userUuid, ws);
};

export { connectHandler };
