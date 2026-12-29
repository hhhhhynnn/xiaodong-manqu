const { contextBridge, ipcRenderer: r } = require('electron'); let cur = null; r.on('cursor', (e, x, y) => { cur = { x, y }; });
contextBridge.exposeInMainWorld('deskApi', { move: (x, y, w, h) => r.send('pet-move', x, y, w, h), ignore: on => r.send('pet-ignore', on), cursor: () => cur, house: () => r.sendSync('house'), focus: () => r.send('house-focus') });
