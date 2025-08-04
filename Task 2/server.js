// server.js
const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8080 });

const clients = new Set();
const messageHistory = [];

wss.on('connection', (ws) => {
  clients.add(ws);

  // Send history to new client
  ws.send(JSON.stringify({ type: 'history', data: messageHistory }));

  ws.on('message', (message) => {
    try {
      const parsed = JSON.parse(message);
      const msgObj = {
        name: parsed.name,
        text: parsed.text,
        timestamp: Date.now(),
      };

      messageHistory.push(msgObj);

      for (const client of clients) {
        if (client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify({ type: 'message', data: msgObj }));
        }
      }
    } catch (e) {
      console.error("Invalid message:", message);
    }
  });

  ws.on('close', () => {
    clients.delete(ws);
  });
});

console.log("WebSocket server running on ws://localhost:8080");
