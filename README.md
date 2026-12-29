# 一颗小冻 · 一条满区

两只像素小宠物，同一间小屋。做饭、洗澡、写信、画画、听收音机；电脑版还能把它拖出窗口，放到真正的桌面上玩。

| 一颗小冻 | 一条满区 |
|---|---|
| 把果冻液倒进模具，放冰箱冻一分钟就出生，颜色随机 | 把面团放进烤箱，烤一分钟就出生，走路全靠蠕动 |

## 下载

到右侧的 **Releases（发布页）** 下载，不用装别的，也不用联网：

| 系统 | 一颗小冻 | 一条满区 |
|---|---|---|
| Windows 10 / 11（64 位） | `YiKeXiaoDong-Windows.exe` | `YiTiaoManQu-Windows.exe` |
| Mac（M1 及以后，系统 11 以上） | `YiKeXiaoDong-Mac-arm64.zip` | `YiTiaoManQu-Mac-arm64.zip` |
| 其他（浏览器打开） | `YiKeXiaoDong-Web.html` | `YiTiaoManQu-Web.html` |

- **Windows** 提示“已保护你的电脑”：点“更多信息” → “仍要运行”。程序没有花钱买签名，所以会提示。
- **Mac** 提示“已损坏”或“无法验证”：先把游戏拖进“应用程序”，再打开“终端”运行一次 `xattr -cr "/Applications/一条满区.app"`（小冻版换成 `一颗小冻.app`）。Mac 版还没有在真机上充分测试，遇到问题欢迎提 Issue。
- 存档只保存在你自己的电脑上，两个游戏、各个平台之间互不相通。

## 怎么玩

- **点一点、拖一拖**就行，屋里大部分东西都能互动。
- 冰箱每天会换新食材：放砧板上切、下锅煎、进烤箱烤，装盘放在地上，它会自己来吃。
- 太久不洗澡会变脏，太久不喂饭会出事。
- 满区吃满三顿熟的饭会**结茧**。把茧放到屋里不同的地方，一分钟后会**进化**成不同的样子，有十几种，还有隐藏款，自己试试看。
- 电脑版把它**拖出窗口**，它会落到桌面上自己玩；左键戳它，右键或拖回窗口就回家。
- Windows 按 F11 全屏。

## 自己打包

需要 Node.js，不用安装任何依赖。画面全部由代码画出来，没有图片素材。

```
node build.mjs                 生成两个网页版
node build.mjs manqu           只生成一条满区（xiaodong 是一颗小冻）
node desktop/make.mjs 临时目录 manqu                     打包 Windows 版
python desktop/make-mac.py electron的mac包.zip 临时目录 manqu   打包 Mac 版
```

Windows 打包用到本机缓存里的 Electron 33.4.11、NSIS 和 rcedit（装过 electron-builder 就有）；Mac 打包需要先下载官方的 `electron-v33.4.11-darwin-arm64.zip`。

| 文件夹 | 内容 |
|---|---|
| `art/` | 用代码画房间、家具、食物 |
| `src/` | 游戏本体；`jelly.js` 是小冻，`manqu.js` 是满区，`forms.js` 是满区的各种进化，`theme-*.js` 是各自的名字和文案 |
| `desktop/` | 电脑版外壳和打包、检查脚本 |

## 说明

- 这是**粉丝自制、非官方**的作品，仅供学习交流，请勿商用。
- 玩法和小冻的形象致敬 B 站视频里的《一颗小冻》（BV1vT2EzVEMx），相关权利归原作者。
- 满区的形象参考自网络表情贴纸，相关权利归原作者。如果你是作者，对使用方式有意见，请提 Issue，会尽快处理。
- Mac 版内嵌了开源像素字体 [Fusion Pixel Font](https://github.com/TakWolf/fusion-pixel-font)（SIL OFL 1.1，许可证见 `desktop/font/LICENSE.txt`）。
- 电脑版基于 [Electron](https://www.electronjs.org/)（MIT）。
