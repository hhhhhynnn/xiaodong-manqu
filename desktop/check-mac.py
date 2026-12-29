# 检查 Mac 包（在 Windows 上能查的部分）：python desktop/check-mac.py <原版 electron-darwin zip> <xx_Mac版.zip>
import sys, zipfile, plistlib, struct, json
a, b = zipfile.ZipFile(sys.argv[1]), zipfile.ZipFile(sys.argv[2]); bad = 0; A = {e.filename: e for e in a.infolist()}; B = {e.filename: e for e in b.infolist()}; app = next(n for n in B if '.app/' in n).split('/')[0] + '/'
def ok(n, v, o=''):
    global bad; bad += not v; print('  通过' if v else '  失败', n, o)
print(sys.argv[2].split('/')[-1], b.testzip() or '压缩包完整'); d = plistlib.loads(b.read(app + 'Contents/Info.plist')); exe = app + 'Contents/MacOS/' + d['CFBundleExecutable']; ok('主程序存在', exe in B, d['CFBundleExecutable']); ok('名字、版本、图标', d['CFBundleName'] + '.app/' == app and app + 'Contents/Resources/' + d['CFBundleIconFile'] in B, f"{d['CFBundleName']} {d['CFBundleShortVersionString']} 最低系统 {d.get('LSMinimumSystemVersion')}")
link = lambda e: (e.external_attr >> 28) == 0xA; L = {n: b.read(n).decode() for n, e in B.items() if link(e)}; m = same = 0; lk = lb = 0
def real(n):  # 快捷方式可能一层套一层，逐段展开到真实文件
    import posixpath
    for _ in range(20):
        q = n.split('/'); hit = next((i for i in range(1, len(q) + 1) if '/'.join(q[:i]) in L), None)
        if hit is None: return any(x == n or x.startswith(n + '/') for x in B)
        k = '/'.join(q[:hit]); n = posixpath.normpath('/'.join([k.rsplit('/', 1)[0], L[k]] + q[hit:]))
    return False
for n, e in B.items():
    if not n.startswith(app): continue
    o = A.get('Electron.app/' + n[len(app):]) or (A['Electron.app/Contents/MacOS/Electron'] if n == exe else None)
    if link(e): lk += 1; t = b.read(n).decode(); p = n.rsplit('/', 1)[0] + '/' + t; lb += not real(n); same_t = t == a.read(A['Electron.app/' + n[len(app):]]).decode(); lb += not same_t; continue
    if e.file_size > 1000 and b.open(e).read(4) == b'\xcf\xfa\xed\xfe': m += 1; same += o is not None and a.read(o) == b.read(e) and (e.external_attr >> 16) & 0o111 != 0
ok('程序文件和官方一模一样、可执行', m == same and m == 15, f'{same}/{m}'); ok('快捷方式都指得到', lk == sum(map(link, A.values())) and not lb, f'{lk} 个，断的 {lb} 个'); R = app + 'Contents/Resources/app/'; pk = json.loads(b.read(R + 'package.json')); ok('游戏文件齐全', all(R + f in B for f in ('main.cjs', 'preload.cjs', 'index.html', 'font/pixel-sc.woff2', 'font/pixel-latin.woff2', 'font/LICENSE.txt')), pk['productName']); ic = b.read(app + 'Contents/Resources/icon.icns'); ok('图标格式', ic[:4] == b'icns' and struct.unpack('>I', ic[4:8])[0] == len(ic)); ok('没有多余的 ElectronAsarIntegrity', 'ElectronAsarIntegrity' not in d); print('有问题' if bad else '全部通过'); sys.exit(bool(bad))
