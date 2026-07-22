export const generateUniqueId = (): string => (
  Date.now().toString() + Math.random().toString(36).slice(2, 11)
);
