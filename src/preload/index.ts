import { contextBridge, ipcRenderer } from 'electron';

export const electronAPI = {
  getVersion: (): Promise<string> => ipcRenderer.invoke('app:get-version'),
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);