const { WebSocketServer } = require('ws');

class WsHub {
  constructor() {
    this.wss = null;
    this.clients = new Set();
  }

  attach(server) {
    this.wss = new WebSocketServer({ server, path: '/ws' });

    this.wss.on('connection', (ws) => {
      this.clients.add(ws);
      ws.isAlive = true;

      ws.on('pong', () => {
        ws.isAlive = true;
      });

      ws.on('close', () => {
        this.clients.delete(ws);
      });

      ws.on('error', () => {
        this.clients.delete(ws);
      });

      this.send(ws, {
        type: 'hello',
        payload: {
          connectedClients: this.clients.size,
          serverTime: new Date().toISOString(),
        },
      });
    });

    const interval = setInterval(() => {
      for (const ws of this.clients) {
        if (ws.isAlive === false) {
          this.clients.delete(ws);
          ws.terminate();
          continue;
        }
        ws.isAlive = false;
        ws.ping();
      }
    }, 25000);

    this.wss.on('close', () => clearInterval(interval));
  }

  send(ws, data) {
    if (ws.readyState === 1) {
      ws.send(JSON.stringify(data));
    }
  }

  broadcast(data) {
    const serialized = JSON.stringify(data);
    for (const ws of this.clients) {
      if (ws.readyState === 1) {
        ws.send(serialized);
      }
    }
  }

  clientCount() {
    return this.clients.size;
  }
}

module.exports = new WsHub();
