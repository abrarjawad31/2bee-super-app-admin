import { io, type Socket } from 'socket.io-client';
import { SOCKET_URL, USE_MOCK } from './config';

export interface AdminSocketHandlers {
  onConnect?: () => void;
  onDisconnect?: () => void;
  onSosNew?: (incident: unknown) => void;
  onKycSubmitted?: (applicant: unknown) => void;
  onOrderUpdated?: (order: unknown) => void;
  onRiderLocation?: (payload: { riderId: string; lat: number; lng: number; isOnline?: boolean }) => void;
}

export function connectAdminSocket(
  adminJwt: string | null,
  handlers: AdminSocketHandlers
): Socket | null {
  if (USE_MOCK || !adminJwt) {
    return null;
  }

  const socket = io(SOCKET_URL, {
    transports: ['websocket', 'polling'],
    auth: { token: adminJwt },
  });

  socket.on('connect', () => {
    socket.emit('join:admin', { token: adminJwt });
    handlers.onConnect?.();
  });

  socket.on('disconnect', () => {
    handlers.onDisconnect?.();
  });

  socket.on('admin:sos:new', (data) => handlers.onSosNew?.(data));
  socket.on('admin:kyc:submitted', (data) => handlers.onKycSubmitted?.(data));
  socket.on('admin:order:updated', (data) => handlers.onOrderUpdated?.(data));
  socket.on('admin:rider:location', (data) => handlers.onRiderLocation?.(data));

  return socket;
}
