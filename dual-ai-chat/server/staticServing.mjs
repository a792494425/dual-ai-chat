import path from 'node:path';

export const decodeRequestPath = (urlPath) => {
  try {
    return decodeURIComponent((urlPath || '/').split('?')[0] || '/');
  } catch {
    return '/';
  }
};

export const resolveStaticFilePath = (distDir, urlPath) => {
  const decodedPath = decodeRequestPath(urlPath);
  const normalizedPath = decodedPath === '/' ? '/index.html' : decodedPath;
  const filePath = path.resolve(distDir, `.${normalizedPath}`);

  if (!filePath.startsWith(`${distDir}${path.sep}`) && filePath !== distDir) {
    return path.join(distDir, 'index.html');
  }

  return filePath;
};

export const shouldServeSpaFallback = (urlPath) => {
  const decodedPath = decodeRequestPath(urlPath);
  if (decodedPath === '/' || decodedPath === '') return true;
  if (decodedPath === '/api' || decodedPath.startsWith('/api/')) return false;
  return path.extname(decodedPath) === '';
};
