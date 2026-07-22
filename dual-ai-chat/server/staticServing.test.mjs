import { describe, expect, it } from 'vitest';
import { decodeRequestPath, resolveStaticFilePath, shouldServeSpaFallback } from './staticServing.mjs';

describe('staticServing', () => {
  it('decodes request paths safely', () => {
    expect(decodeRequestPath('/foo%20bar?x=1')).toBe('/foo bar');
    expect(decodeRequestPath('/%E0%A4%A')).toBe('/');
  });

  it('falls back to index.html for route-like URLs but not api paths', () => {
    expect(shouldServeSpaFallback('/')).toBe(true);
    expect(shouldServeSpaFallback('/chat')).toBe(true);
    expect(shouldServeSpaFallback('/api/ai/generate')).toBe(false);
    expect(shouldServeSpaFallback('/assets/app.js')).toBe(false);
  });

  it('keeps static files inside the dist directory', () => {
    const filePath = resolveStaticFilePath('/app/dist', '/../../etc/passwd');
    expect(filePath).toBe('/app/dist/index.html');
  });
});
