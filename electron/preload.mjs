import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('vibe', {
  system: {
    getRuntimeInfo: () => ipcRenderer.invoke('system:get-runtime-info'),
  },
  professors: {
    list: (filters) => ipcRenderer.invoke('professors:list', filters),
    create: (draft) => ipcRenderer.invoke('professors:create', draft),
    update: (id, draft) => ipcRenderer.invoke('professors:update', id, draft),
    trash: (id) => ipcRenderer.invoke('professors:trash', id),
    restore: (id) => ipcRenderer.invoke('professors:restore', id),
    purge: (id) => ipcRenderer.invoke('professors:purge', id),
  },
  timeline: {
    list: (professorId) => ipcRenderer.invoke('timeline:list', professorId),
    create: (draft) => ipcRenderer.invoke('timeline:create', draft),
  },
  templates: {
    list: () => ipcRenderer.invoke('templates:list'),
  },
  drafts: {
    list: () => ipcRenderer.invoke('drafts:list'),
    save: (id, input) => ipcRenderer.invoke('drafts:save', id, input),
  },
  mailAccounts: {
    list: () => ipcRenderer.invoke('mail-accounts:list'),
    save: (id, input) => ipcRenderer.invoke('mail-accounts:save', id, input),
  },
  mail: {
    send: (payload) => ipcRenderer.invoke('mail:send', payload),
    listLogs: () => ipcRenderer.invoke('mail:logs'),
  },
});
