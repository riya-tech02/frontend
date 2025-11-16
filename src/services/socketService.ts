/**
 * A lightweight socket service wrapper for the browser.
 *
 * Usage:
 * import socketService from '../services/socketService';
 * socketService.connect(token);
 * socketService.on('message', handler);
 * socketService.emit('myEvent', payload);
 * socketService.disconnect();
 */

type EventHandler = (data: any) => void;

class SocketService {
  private socket: WebSocket | null = null;
  private handlers: Map<string, Set<EventHandler>> = new Map();
  private reconnectTimer: number | null = null;

  /**
   * Builds the socket URL. Prefer REACT_APP_SOCKET_URL, else derive from current origin.
   */
  private getSocketUrl(): string {
    const env = (process.env as any).REACT_APP_SOCKET_URL;
    if (env) return env;
    // convert http(s)://host -> ws(s)://host + /socket (adjust if your backend uses a different path)
    const loc = window.location;
    const protocol = loc.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${protocol}//${loc.host}/socket`;
  }

  connect(token?: string) {
    try {
      if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
        return;
      }

      const url = this.getSocketUrl();
      // Option: attach token as query param if backend expects it that way
      const connectUrl = token ? `${url}?token=${encodeURIComponent(token)}` : url;

      this.socket = new WebSocket(connectUrl);

      this.socket.onopen = () => {
        console.info('Socket connected');
        // clear any reconnect timers
        if (this.reconnectTimer) {
          window.clearTimeout(this.reconnectTimer);
          this.reconnectTimer = null;
        }
      };

      this.socket.onmessage = (ev) => {
        try {
          const payload = JSON.parse(ev.data);
          // expect structure like { event: 'name', data: ... }
          if (payload && payload.event) {
            const set = this.handlers.get(payload.event);
            if (set) {
              set.forEach((h) => {
                try { h(payload.data); } catch (e) { console.error('Handler error', e); }
              });
            }
          } else {
            // If your backend sends raw events, call a generic handler
            const set = this.handlers.get('message');
            if (set) {
              set.forEach((h) => {
                try { h(payload); } catch (e) { console.error('Handler error', e); }
              });
            }
          }
        } catch (err) {
          console.warn('Socket: could not parse message', ev.data);
        }
      };

      this.socket.onclose = (ev) => {
        console.warn('Socket closed', ev.reason);
        // attempt simple reconnect after a delay
        if (!this.reconnectTimer) {
          this.reconnectTimer = window.setTimeout(() => {
            this.reconnectTimer = null;
            console.info('Attempting socket reconnect...');
            this.connect(token);
          }, 3000);
        }
      };

      this.socket.onerror = (err) => {
        console.error('Socket error', err);
        // let onclose handle reconnect
      };
    } catch (e) {
      console.error('Socket connect failed', e);
    }
  }

  disconnect() {
    if (this.socket) {
      try {
        this.socket.close();
      } catch (e) {
        console.warn('Socket close error', e);
      }
      this.socket = null;
    }
    if (this.reconnectTimer) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  emit(event: string, data?: any) {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      console.warn('Socket not open. Cannot emit:', event);
      return;
    }
    const payload = JSON.stringify({ event, data });
    this.socket.send(payload);
  }

  on(event: string, handler: EventHandler) {
    const set = this.handlers.get(event) ?? new Set<EventHandler>();
    set.add(handler);
    this.handlers.set(event, set);
  }

  off(event: string, handler?: EventHandler) {
    const set = this.handlers.get(event);
    if (!set) return;
    if (!handler) {
      this.handlers.delete(event);
    } else {
      set.delete(handler);
      if (set.size === 0) this.handlers.delete(event);
    }
  }
}

const socketService = new SocketService();
export default socketService;
