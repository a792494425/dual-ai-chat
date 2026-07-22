import { afterEach, describe, expect, it, vi } from 'vitest';
import { API_TRANSPORTS, getApiTransport, isServerProxyTransport, resolveApiTransport } from './apiTransport';

describe('api transport config', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('defaults to browser transport for static deployments', () => {
    expect(resolveApiTransport(undefined)).toBe(API_TRANSPORTS.Browser);
    expect(resolveApiTransport('')).toBe(API_TRANSPORTS.Browser);
    expect(resolveApiTransport('anything-else')).toBe(API_TRANSPORTS.Browser);
  });

  it('enables the Docker server proxy only when explicitly configured', () => {
    expect(resolveApiTransport('server-proxy')).toBe(API_TRANSPORTS.ServerProxy);
    expect(isServerProxyTransport(API_TRANSPORTS.ServerProxy)).toBe(true);
    expect(isServerProxyTransport(API_TRANSPORTS.Browser)).toBe(false);
  });

  it('reads the active transport from the current Vite environment', () => {
    expect(getApiTransport()).toBe(API_TRANSPORTS.Browser);

    vi.stubEnv('VITE_API_TRANSPORT', 'server-proxy');

    expect(getApiTransport()).toBe(API_TRANSPORTS.ServerProxy);
    expect(isServerProxyTransport()).toBe(true);
  });
});
