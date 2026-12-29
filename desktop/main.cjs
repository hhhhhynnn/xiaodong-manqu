// 电脑版外壳：一个窗口放小屋，一个透明小窗给走到桌面上的小冻
const { app, BrowserWindow, ipcMain, Menu, nativeTheme, screen } = require('electron'), path = require('path'), PK = require('./package.json'), NAME = PK.productName;
app.setName(NAME); app.setPath('userData', process.env.XIAODONG_DATA || path.join(app.getPath('appData'), PK.dataDir)); if (!app.requestSingleInstanceLock()) app.quit();
const MAC = process.platform === 'darwin'; let win = null, pet = null; const prefs = { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false };
function create() {
  // Mac 的菜单栏在屏幕顶上，没有菜单就没法用 Cmd+Q、复制粘贴，所以给一份精简的
  Menu.setApplicationMenu(MAC ? Menu.buildFromTemplate([{ label: NAME, submenu: [{ role: 'about', label: '关于' + NAME }, { type: 'separator' }, { role: 'hide', label: '隐藏' + NAME }, { role: 'hideOthers', label: '隐藏其他' }, { role: 'unhide', label: '全部显示' }, { type: 'separator' }, { role: 'quit', label: '退出' + NAME }] }, { label: '编辑', submenu: [{ role: 'undo', label: '撤销' }, { role: 'cut', label: '剪切' }, { role: 'copy', label: '复制' }, { role: 'paste', label: '粘贴' }, { role: 'selectAll', label: '全选' }] }, { label: '窗口', submenu: [{ role: 'minimize', label: '最小化' }, { role: 'togglefullscreen', label: '全屏' }, { role: 'close', label: '关闭' }] }]) : null); nativeTheme.themeSource = 'light';
  win = new BrowserWindow({ width: 1280, height: 840, minWidth: 560, minHeight: 460, title: NAME, ...(MAC ? {} : { icon: path.join(__dirname, 'icon.ico') }), backgroundColor: '#b9d9e6', show: false, webPreferences: prefs });
  win.once('ready-to-show', () => win.show()); win.loadFile(path.join(__dirname, 'index.html'));
  win.webContents.setWindowOpenHandler(({ frameName }) => frameName === 'pet' ? { action: 'allow', overrideBrowserWindowOptions: { width: 260, height: 300, frame: false, transparent: true, backgroundColor: '#00000000', resizable: false, movable: false, minimizable: false, maximizable: false, hasShadow: false, skipTaskbar: true, focusable: false, acceptFirstMouse: true, alwaysOnTop: true, thickFrame: false, webPreferences: { ...prefs, backgroundThrottling: false } } } : { action: 'deny' });
  win.webContents.on('did-create-window', w => { pet = w; w.setAlwaysOnTop(true, 'floating'); w.setIgnoreMouseEvents(true); if (MAC) w.setVisibleOnAllWorkspaces(true, { skipTransformProcessType: true }); w.on('closed', () => { if (pet === w) pet = null; }); });
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && k.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } else if (k.type === 'keyDown' && k.key === 'Escape' && win.isFullScreen()) win.setFullScreen(false); });
  win.on('closed', () => { win = null; app.quit(); });
}
const mine = e => win && e.sender === win.webContents;
ipcMain.on('pet-move', (e, x, y, w, h) => { if (mine(e) && pet && !pet.isDestroyed() && [x, y, w, h].every(Number.isFinite)) { pet.setBounds({ x, y, width: w, height: h }); const q = screen.getCursorScreenPoint(); e.sender.send('cursor', q.x, q.y); } });
ipcMain.on('pet-ignore', (e, on) => { if (mine(e) && pet && !pet.isDestroyed()) pet.setIgnoreMouseEvents(!!on); });
ipcMain.on('house', e => { e.returnValue = mine(e) && !win.isMinimized() && win.isVisible() ? win.getContentBounds() : null; });
ipcMain.on('house-focus', e => { if (mine(e)) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } }); app.on('window-all-closed', () => app.quit()); app.whenReady().then(create);
