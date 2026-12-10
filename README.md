# VNESR Cards Collection

本仓库用于收集各位开发者基于 **VNES&CP（VNES_CP）项目** 开发的游戏卡带（`.card` / `.extracard`）。

> **什么是 VNES&CP 项目？**
> [VNES_CP（Virtual NES & Cards Project）](https://github.com/GhostFox9102/VNES_CP) 是一个以"卡带"为核心的伪复古（neo-retro）虚拟主机项目：游戏被打包为单一卡带文件，即插即玩，同一张卡带可在桌面端运行器（VNESR_PC）与网页端播放器中无修改运行。项目包含卡带标准与运行时 **CardSDK**、桌面工作台 **VNESR_PC**、程序化世界生成编辑器 **HexGenEditor** 等。关于卡带格式（`manifest.json`、`.card`、`.extracard`、CID 白名单握手等）的完整规范，请参阅 [VNES_CP 项目仓库](https://github.com/GhostFox9102/VNES_CP)。

## 仓库结构

```
VNESRCards/
└── Neondodge/                          # 示例卡带：霓虹避弹 (Neon Dodge)
    ├── sourcecode/
    │   ├── neondodge/                  # 主卡带源码
    │   │   ├── manifest.json           # 卡带元数据（作者：GhostFox9102）
    │   │   └── game.js                 # 游戏入口
    │   └── neondodge_dlc_missiles/     # DLC 扩展包源码
    │       ├── extra-manifest.json     # 扩展包元数据（作者：GhostFox9102）
    │       └── assets/
    │           └── dlc_missiles.json   # 扩展包资源
    └── output/                         # 打包产物
        ├── neondodge.card              # 主卡带
        └── neondodge_dlc_missiles.extracard  # 扩展包
```

## 收录卡带

| 卡带 | 类型 | 版本 | 作者 | 说明 |
| --- | --- | --- | --- | --- |
| [霓虹避弹 (Neon Dodge)](Neondodge/output/neondodge.card) | 主卡带 `.card` | 2.1.0 | GhostFox9102 | CRT 扫描线滤镜 + 合成音频的弹幕躲避游戏 |
| [异变飞弹扩展包](Neondodge/output/neondodge_dlc_missiles.extracard) | 扩展包 `.extracard` | 2.0.0 | GhostFox9102 | 为 Neon Dodge 添加弹跳、分裂飞弹 |

## 卡带打包方式

`.card` / `.extracard` 本质是 zip 包，包内文件位于压缩包根目录：

- 主卡带：`manifest.json` + 游戏入口（如 `game.js`）及资源
- 扩展包：`extra-manifest.json` + 资源文件（如 `assets/`）

以本仓库为例，在 `Neondodge/sourcecode/neondodge` 目录下执行：

```bash
zip -r -X neondodge.card manifest.json game.js
```

扩展包同理，在 `Neondodge/sourcecode/neondodge_dlc_missiles` 目录下打包 `extra-manifest.json` 与 `assets/`。

## 如何贡献你的卡带

1. 按 [VNES_CP](https://github.com/GhostFox9102/VNES_CP) 中 CardSDK 的卡带规范开发游戏；
2. 在卡带 `manifest.json`（及扩展包 `extra-manifest.json`）的 `author` 字段填写你自己的开发者署名；
3. Fork 本仓库，新建 `YourCard/` 目录，放入 `sourcecode/`（源码）与 `output/`（打包产物），并在上方"收录卡带"表格中登记一行；
4. 提交 Pull Request。

## 许可说明

各卡带均为独立作品，许可由开发者在各自 `manifest.json` 的 `license` 字段中声明（本仓库现有卡带为 MIT）。VNES_CP 运行时本身采用 AGPL-3.0-only 许可，详见 [VNES_CP 项目仓库](https://github.com/GhostFox9102/VNES_CP)。
