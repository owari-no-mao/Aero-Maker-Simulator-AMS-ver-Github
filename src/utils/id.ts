let globalCounter = 0;

export const generateUniqueId = (prefix = 'item'): string => {
  globalCounter += 1;
  const rand = Math.random().toString(36).substring(2, 8);
  const time = Date.now();
  return `${prefix}_${time}_${globalCounter}_${rand}`;
};
