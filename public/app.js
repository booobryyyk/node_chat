const WS_EVENTS_TYPES = {
  CONNECT: 'connect',
  CREATE_ROOM: 'create-room',
  RENAME_ROOM: 'rename-room',
  JOIN_ROOM: 'join-room',
  DELETE_ROOM: 'delete-room',
  LIST_ROOM: 'list-room',
  SEND_MESSAGE: 'send-message',
  ROOM_CREATED: 'room-created',
  ROOM_RENAMED: 'room-renamed',
  ROOM_DELETED: 'room-deleted',
  ROOM_JOINED: 'room-joined',
  MESSAGE_SENT: 'message-sent',
};

class ChatClient {
  constructor() {
    this.ws = null;
    this.userUuid = this.generateUUID();
    this.username = localStorage.getItem('username') || '';
    this.currentRoom = null;
    this.rooms = [];

    this.initializeElements();
    this.attachEventListeners();

    if (this.username) {
      this.showChatScreen();
      this.connect();
    }
  }

  generateUUID() {
    return window.crypto.randomUUID();
  }

  initializeElements() {
    this.loginScreen = document.getElementById('login-screen');
    this.chatScreen = document.getElementById('chat-screen');
    this.usernameInput = document.getElementById('username-input');
    this.loginBtn = document.getElementById('login-btn');
    this.currentUsernameEl = document.getElementById('current-username');
    this.newRoomNameInput = document.getElementById('new-room-name');
    this.createRoomBtn = document.getElementById('create-room-btn');
    this.listRoomsBtn = document.getElementById('list-rooms-btn');
    this.roomsList = document.getElementById('rooms-list');
    this.currentRoomNameEl = document.getElementById('current-room-name');
    this.messagesEl = document.getElementById('messages');
    this.messageForm = document.getElementById('message-form');
    this.messageInput = document.getElementById('message-input');
  }

  attachEventListeners() {
    this.loginBtn.addEventListener('click', () => this.login());
    this.usernameInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.login();
    });

    this.createRoomBtn.addEventListener('click', () => this.createRoom());
    this.listRoomsBtn.addEventListener('click', () => this.listRooms());

    this.messageForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.sendMessage();
    });
  }

  login() {
    const username = this.usernameInput.value.trim();
    if (!username) {
      alert('Please enter a username');
      return;
    }

    this.username = username;
    localStorage.setItem('username', username);
    this.showChatScreen();
    this.connect();
  }

  showChatScreen() {
    this.loginScreen.style.display = 'none';
    this.chatScreen.style.display = 'flex';
    this.currentUsernameEl.textContent = this.username;
  }

  connect() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;

    this.ws = new WebSocket(wsUrl);

    this.ws.onopen = () => {
      console.log('Connected to server');
      this.sendEvent(WS_EVENTS_TYPES.CONNECT, {
        userUuid: this.userUuid,
      });
      this.listRooms();
    };

    this.ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      this.handleMessage(message);
    };

    this.ws.onclose = () => {
      console.log('Disconnected from server');
      setTimeout(() => this.connect(), 3000);
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  }

  sendEvent(type, data) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type, data }));
    }
  }

  handleMessage(message) {
    switch (message.type) {
      case WS_EVENTS_TYPES.LIST_ROOM:
        this.updateRoomsList(message.data.rooms);
        break;

      case WS_EVENTS_TYPES.ROOM_CREATED:
        this.listRooms();
        break;

      case WS_EVENTS_TYPES.ROOM_RENAMED:
        this.listRooms();
        if (this.currentRoom && this.currentRoom.id === message.data.roomId) {
          this.currentRoomNameEl.textContent = message.data.roomName;
        }
        break;

      case WS_EVENTS_TYPES.ROOM_DELETED:
        this.listRooms();
        if (this.currentRoom && this.currentRoom.id === message.data.roomId) {
          this.currentRoom = null;
          this.currentRoomNameEl.textContent = 'Select a room';
          this.messagesEl.innerHTML = '';
          this.messageForm.classList.add('hidden');
        }
        break;

      case WS_EVENTS_TYPES.ROOM_JOINED:
        this.currentRoom = {
          id: message.data.roomId,
          name: message.data.roomName,
        };
        this.currentRoomNameEl.textContent = message.data.roomName;
        this.displayMessages(message.data.messages);
        this.messageForm.classList.remove('hidden');
        break;

      case WS_EVENTS_TYPES.MESSAGE_SENT:
        if (this.currentRoom && this.currentRoom.id === message.data.roomId) {
          this.addMessage(message.data.message);
        }
        break;

      default:
        console.log('Unhandled message type:', message.type);
    }
  }

  createRoom() {
    const roomName = this.newRoomNameInput.value.trim();
    if (!roomName) {
      alert('Please enter a room name');
      return;
    }

    const roomId = this.generateUUID();
    this.sendEvent(WS_EVENTS_TYPES.CREATE_ROOM, {
      roomId,
      roomName,
      userUuid: this.userUuid,
    });

    this.newRoomNameInput.value = '';
  }

  listRooms() {
    this.sendEvent(WS_EVENTS_TYPES.LIST_ROOM, {
      userUuid: this.userUuid,
    });
  }

  updateRoomsList(rooms) {
    this.rooms = rooms;
    this.roomsList.innerHTML = '';

    rooms.forEach((room) => {
      const roomItem = document.createElement('div');
      roomItem.className = 'room-item';
      if (this.currentRoom && this.currentRoom.id === room.id) {
        roomItem.classList.add('active');
      }

      const roomInfo = document.createElement('div');
      roomInfo.textContent = `${room.name} (${room.membersCount})`;
      roomInfo.style.cursor = 'pointer';
      roomInfo.addEventListener('click', () => this.joinRoom(room.id));

      const roomActions = document.createElement('div');
      roomActions.className = 'room-actions';

      const renameBtn = document.createElement('button');
      renameBtn.textContent = 'Rename';
      renameBtn.className = 'rename-btn';
      renameBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.renameRoom(room.id);
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.textContent = 'Delete';
      deleteBtn.className = 'delete-btn';
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.deleteRoom(room.id);
      });

      roomActions.appendChild(renameBtn);
      roomActions.appendChild(deleteBtn);

      roomItem.appendChild(roomInfo);
      roomItem.appendChild(roomActions);

      this.roomsList.appendChild(roomItem);
    });
  }

  joinRoom(roomId) {
    this.sendEvent(WS_EVENTS_TYPES.JOIN_ROOM, {
      roomId,
      userUuid: this.userUuid,
    });
  }

  renameRoom(roomId) {
    const newName = prompt('Enter new room name:');
    if (newName && newName.trim()) {
      this.sendEvent(WS_EVENTS_TYPES.RENAME_ROOM, {
        roomId,
        newRoomName: newName.trim(),
      });
    }
  }

  deleteRoom(roomId) {
    if (confirm('Are you sure you want to delete this room?')) {
      this.sendEvent(WS_EVENTS_TYPES.DELETE_ROOM, {
        roomId,
      });
    }
  }

  displayMessages(messages) {
    this.messagesEl.innerHTML = '';
    messages.forEach((message) => this.addMessage(message));
  }

  addMessage(message) {
    const messageEl = document.createElement('div');
    messageEl.className = 'message';

    const authorEl = document.createElement('div');
    authorEl.className = 'message-author';
    authorEl.textContent = message.author;

    const timeEl = document.createElement('span');
    timeEl.className = 'message-time';
    timeEl.textContent = new Date(message.time).toLocaleString();

    authorEl.appendChild(timeEl);

    const textEl = document.createElement('div');
    textEl.className = 'message-text';
    textEl.textContent = message.text;

    messageEl.appendChild(authorEl);
    messageEl.appendChild(textEl);

    this.messagesEl.appendChild(messageEl);
    this.messagesEl.scrollTop = this.messagesEl.scrollHeight;
  }

  sendMessage() {
    const text = this.messageInput.value.trim();
    if (!text || !this.currentRoom) {
      return;
    }

    this.sendEvent(WS_EVENTS_TYPES.SEND_MESSAGE, {
      roomId: this.currentRoom.id,
      author: this.username,
      text: text,
    });

    this.messageInput.value = '';
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new ChatClient();
});
