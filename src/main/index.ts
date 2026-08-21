import { app, ipcMain, BrowserWindow } from 'electron';
import { createMainWindow } from './services/windowManager.js';

function init(): void {
  app.whenReady().then(() => {
    ipcMain.handle('app:get-version', (): string => app.getVersion());

    createMainWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow();
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}

init();