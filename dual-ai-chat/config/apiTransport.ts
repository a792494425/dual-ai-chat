export const API_TRANSPORTS = {
  Browser: 'browser',
  ServerProxy: 'server-proxy',
} as const;

export type ApiTransport = typeof API_TRANSPORTS[keyof typeof API_TRANSPORTS];

export const resolveApiTransport = (value: string | undefined): ApiTransport => {
  return value === API_TRANSPORTS.ServerProxy
    ? API_TRANSPORTS.ServerProxy
    : API_TRANSPORTS.Browser;
};

export const getApiTransport = (): ApiTransport => resolveApiTransport(import.meta.env.VITE_API_TRANSPORT);

export const isServerProxyTransport = (transport: ApiTransport = getApiTransport()): boolean => {
  return transport === API_TRANSPORTS.ServerProxy;
};
