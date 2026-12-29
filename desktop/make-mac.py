# 打包 Mac 版（在 Windows 上就能做）：python desktop/make-mac.py <electron-darwin-arm64.zip> <临时目录> [xiaodong|manqu]
# 直接从压缩包改到压缩包，不解压：Mac 程序里的快捷方式和“可执行”标记，在 Windows 上一解压就丢了
import sys, os, json, plistlib, subprocess, zipfile, re
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here); src, tmp = sys.argv[1], sys.argv[2]; skin = sys.argv[3] if len(sys.argv) > 3 else 'xiaodong'
line = next(l for l in open(os.path.join(here, 'make.mjs'), encoding='utf8') if 'const SKIN' in l); name, data, ver = re.search(r"id: '%s', name: '([^']+)', dir: '([^']+)', ver: '([^']+)'" % skin, line).groups()  # 名字和版本号跟 Windows 版共用
os.makedirs(tmp, exist_ok=True); icns = os.path.join(tmp, skin + '.icns'); subprocess.run(['node', os.path.join(here, 'icon.mjs'), os.path.join(tmp, 'i.ico'), os.path.join(tmp, 'i.png'), skin, 'green', icns], check=True)
out = os.path.join(root, f'{name}_Mac版.zip'); APP = name + '.app/'; rd = lambda *p: open(os.path.join(*p), 'rb').read()
zin = zipfile.ZipFile(src); zout = zipfile.ZipFile(out + '.tmp', 'w', zipfile.ZIP_DEFLATED, compresslevel=9)
def put(path, data, attr=0o100644):
    i = zipfile.ZipInfo(path, (2026, 1, 1, 0, 0, 0)); i.create_system = 3; i.external_attr = attr << 16; i.compress_type = zipfile.ZIP_DEFLATED; zout.writestr(i, data)
KEEP = ('zh_CN', 'en', 'en_US', 'Base'); n = 0
for e in zin.infolist():
    p = e.filename
    if not p.startswith('Electron.app/'): continue
    q = p[len('Electron.app/'):]
    if q in ('Contents/Resources/default_app.asar', 'Contents/Resources/electron.icns'): continue
    m = re.search(r'/([\w@-]+)\.lproj/', '/' + q)
    if m and m.group(1).replace('-', '_') not in KEEP: continue  # 只留中文和英文，省体积
    b = zin.read(e)
    if q == 'Contents/Info.plist':
        d = plistlib.loads(b); d.pop('ElectronAsarIntegrity', None)
        d.update(CFBundleName=name, CFBundleDisplayName=name, CFBundleExecutable=data, CFBundleIdentifier='fan.made.' + data.lower(), CFBundleIconFile='icon.icns', CFBundleShortVersionString=ver, CFBundleVersion=ver, LSApplicationCategoryType='public.app-category.games', NSHumanReadableCopyright='粉丝自制，非官方', CFBundleDevelopmentRegion='zh_CN', CFBundleLocalizations=['zh_CN', 'en'])
        for k in ('NSCameraUsageDescription', 'NSMicrophoneUsageDescription', 'NSBluetoothAlwaysUsageDescription', 'NSBluetoothPeripheralUsageDescription', 'NSAudioCaptureUsageDescription'): d.pop(k, None)  # 游戏用不到
        b = plistlib.dumps(d)
    if q == 'Contents/MacOS/Electron': q = 'Contents/MacOS/' + data
    i = zipfile.ZipInfo(APP + q, e.date_time); i.create_system = 3; i.external_attr = e.external_attr; i.compress_type = zipfile.ZIP_STORED if e.is_dir() or (e.external_attr >> 28) == 0xA else zipfile.ZIP_DEFLATED; zout.writestr(i, b); n += 1
R = APP + 'Contents/Resources/'; put(R + 'icon.icns', rd(icns)); html = rd(root, name + '.html').decode('utf8'); assert html.count('</style>') == 1
FONT = ''.join(f"@font-face{{font-family:XDPixel;src:url(font/{f}) format('woff2');unicode-range:{r}}}" for f, r in (('pixel-latin.woff2', 'U+0000-024F'), ('pixel-sc.woff2', 'U+2000-10FFFF')))
put(R + 'app/index.html', html.replace('</style>', FONT + '</style>').encode())
for f in ('pixel-latin.woff2', 'pixel-sc.woff2', 'LICENSE.txt'): put(R + 'app/font/' + f, rd(here, 'font', f))
for f in ('main.cjs', 'preload.cjs'): put(R + 'app/' + f, rd(here, f))
put(R + 'app/package.json', json.dumps(dict(name=data.lower(), productName=name, dataDir=data, version=ver, main='main.cjs'), ensure_ascii=False).encode())
for f in ('LICENSE', 'LICENSES.chromium.html'): put(APP + 'Contents/Resources/licenses/' + f, zin.read(f))  # 运行环境的许可证，分发时必须带上
put('第一次打不开看这里.txt', rd(here, 'mac-readme.txt').decode('utf8').replace('@NAME@', name).replace('\r\n', '\n').encode())
zout.close(); os.replace(out + '.tmp', out); print(os.path.basename(out), f'{os.path.getsize(out) / 1048576:.1f} MB', n, '个文件')
