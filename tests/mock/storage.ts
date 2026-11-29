export const getStorage = () => ({}); export const connectStorageEmulator = () => {};
export const ref = (_s: any, path: string) => ({ path });
export const getDownloadURL = async (r: any) => 'data:application/pdf;base64,JVBERi0=' + '#' + r.path;
export const deleteObject = async () => {};
export const uploadBytesResumable = (r: any, file: File) => {
  const snapshot = { ref: r, bytesTransferred: 0, totalBytes: file.size };
  return { snapshot, on: (_e: string, prog: any, _err: any, done: any) => { setTimeout(() => { snapshot.bytesTransferred = file.size; prog(snapshot); done(); }, 200); } };
};
