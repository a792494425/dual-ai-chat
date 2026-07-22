export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Unable to read file as a data URL.'));
        return;
      }

      const [, base64Content = ''] = reader.result.split(',');
      resolve(base64Content);
    };
    reader.onerror = (error) => reject(error);
  });
};
