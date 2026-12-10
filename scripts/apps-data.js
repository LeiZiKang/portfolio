// Single-source-of-truth app catalog synced from ./apps.json via `node scripts/sync-profile.mjs`.
// APPS_DATA:START
var APPS_DATA = [
  {
    "id": "linger",
    "num": "01",
    "platforms": [
      "macOS"
    ],
    "name": {
      "en": "Linger",
      "zh": "Linger 余音"
    },
    "cat": {
      "en": "macOS · Menu bar",
      "zh": "macOS · 菜单栏"
    },
    "tag": {
      "en": "Floating desktop lyrics · Swift 6 · Metal + XDR HDR",
      "zh": "桌面悬浮歌词 · Swift 6 · Metal 流光 + XDR HDR"
    },
    "year": "2026",
    "meta": {
      "en": "v2.0.1 · macOS 14+ · Apple Silicon & Intel · 14-day trial / $4.99 one-time",
      "zh": "v2.0.1 · macOS 14+ · Apple 芯片与 Intel · 14 天试用 / $4.99 买断"
    },
    "icon": "assets/icons/linger.png",
    "img": "assets/linger.jpg",
    "alt": {
      "en": "Linger floating lyrics window",
      "zh": "Linger 悬浮歌词窗口"
    },
    "desc": {
      "en": "Floating desktop lyrics companion for Apple Music, Spotify, and macOS Now Playing. Extracts live palettes from album art to drive a low-GPU Metal aurora backdrop, syllable-synced XDR HDR glow, and click-through window ergonomics.",
      "zh": "面向 Apple Music、Spotify 与 macOS 媒体播放器的原生悬浮桌面歌词。实时提取专辑封面主色驱动低功耗 Metal 流光背景、逐字 XDR HDR 发光高亮与鼠标穿透交互。"
    },
    "tech": [
      "Swift 6",
      "AppKit",
      "Metal",
      "XDR HDR",
      "Sparkle",
      "Ed25519",
      "Cloudflare Workers",
      "Stripe"
    ],
    "notes": {
      "en": [
        "Built in Swift 6 with strict concurrency (~2.6% CPU / GPU during active playback): custom Metal fragment shaders render album-art aurora gradients while an EDR-capable layer drives syllable-level XDR HDR highlights and pause-dissolve transitions without stealing focus.",
        "Distributed directly outside the Mac App Store: Developer ID signing, Apple notarization, silent background Sparkle updates with an in-app What's New viewer, and a zero-fixed-cost Cloudflare Workers + D1 + Stripe license backend with 14-day self-service refunds."
      ],
      "zh": [
        "基于 Swift 6 严格并发构建（播放期 CPU/GPU 占用约 2.6%）：自定义 Metal 片段着色器实时渲染封面流光渐变，配合 EDR 图层实现逐字 XDR HDR 发光高亮、暂停溶解与全穿透不抢焦点交互。",
        "独立于 Mac App Store 直装分发：Developer ID 签名与 Apple 公证、无弹窗后台静默 Sparkle 更新与内置 What's new 更新日志，搭配零固定成本的 Cloudflare Workers + D1 + Stripe 授权后端与 14 天自助全额退款。"
      ]
    },
    "links": [
      {
        "label": {
          "en": "Website & 14-day trial ↗",
          "zh": "官网与 14 天免费试用 ↗"
        },
        "href": "https://linger.levicraft.app/",
        "primary": true
      },
      {
        "label": {
          "en": "Releases ↗",
          "zh": "更新日志 ↗"
        },
        "href": "https://linger.levicraft.app/releases/"
      },
      {
        "label": {
          "en": "User Guide ↗",
          "zh": "使用指南 ↗"
        },
        "href": "https://linger.levicraft.app/guide/"
      },
      {
        "label": {
          "en": "Engineering post ↗",
          "zh": "技术复盘 ↗"
        },
        "href": "https://levi-blog.pages.dev/blog/linger-macos-metal-hdr-lyrics-en/"
      }
    ]
  },
  {
    "id": "sugarwatt",
    "num": "02",
    "platforms": [
      "iOS",
      "watchOS",
      "macOS"
    ],
    "name": {
      "en": "SugarWatt",
      "zh": "SugarWatt"
    },
    "cat": {
      "en": "iOS · watchOS · macOS",
      "zh": "iOS · watchOS · macOS"
    },
    "tag": {
      "en": "Smart charger telemetry & control · iOS / watchOS / macOS",
      "zh": "智能充电器三端功耗监测与控制 · iOS / watchOS / macOS"
    },
    "year": "2026",
    "meta": {
      "en": "iOS & watchOS v1.3 (App Store) · macOS v2.0 (in review)",
      "zh": "iOS & watchOS v1.3（App Store 已上架）· macOS v2.0（审核中）"
    },
    "icon": "assets/icons/sugarwatt.png",
    "img": "assets/sugarwatt.jpg",
    "alt": {
      "en": "SugarWatt live telemetry dashboard",
      "zh": "SugarWatt 实时功耗监测界面"
    },
    "desc": {
      "en": "Cross-platform Apple ecosystem app for CANDYSIGN smart chargers—live circular load ring, per-port wattage telemetry, port controls, and draggable WidgetKit boards across iOS, watchOS, and macOS (succeeding archived open-source KangCharge).",
      "zh": "面向制糖工厂智能充电器的苹果全平台原生应用：环形实时功率仪表、分口功耗遥测、端口控制与可拖拽 WidgetKit 小组件，覆盖 iOS、watchOS 与 macOS（接替已归档的开源项目 KangCharge）。"
    },
    "tech": [
      "SwiftUI",
      "AppKit",
      "WidgetKit",
      "iOS",
      "watchOS",
      "MCP",
      "XcodeGen"
    ],
    "notes": {
      "en": [
        "Built on a shared Swift Core monorepo targeting iOS, watchOS, and macOS with live per-port wattage telemetry, 8-segment LED pressure meters, and hardware port control over official MCP."
      ],
      "zh": [
        "基于共享 Swift Core Monorepo 同步覆盖 iOS、watchOS 与 macOS，通过官方 MCP 协议实现分口实时功耗遥测、8 段硬件负载指示与端口控制。"
      ]
    },
    "links": [
      {
        "label": {
          "en": "iOS & watchOS App Store ↗",
          "zh": "iOS / watchOS App Store ↗"
        },
        "href": "https://apps.apple.com/app/id6838418277",
        "primary": true
      },
      {
        "label": {
          "en": "Website ↗",
          "zh": "官网 ↗"
        },
        "href": "https://sugarwatt.levicraft.app/"
      },
      {
        "label": {
          "en": "Source ↗",
          "zh": "源码 ↗"
        },
        "href": "https://github.com/LeiZiKang/SugarWatt"
      }
    ]
  },
  {
    "id": "moontide",
    "num": "03",
    "platforms": [
      "iOS",
      "watchOS"
    ],
    "name": {
      "en": "Moontide",
      "zh": "Moontide 月汐"
    },
    "cat": {
      "en": "iOS · watchOS",
      "zh": "iOS · watchOS"
    },
    "tag": {
      "en": "Privacy-first period companion · Live Activities · Apple Watch",
      "zh": "隐私优先的经期陪伴 · 灵动岛实时活动 · Apple Watch"
    },
    "year": "2026",
    "meta": {
      "en": "v1.0 · iOS & watchOS · App Store · On-device Apple Health",
      "zh": "v1.0 · iOS & watchOS · App Store · 纯本地 Apple Health 同步"
    },
    "icon": "assets/icons/moontide.png",
    "img": "assets/moontide.jpg",
    "alt": {
      "en": "Moontide iPhone check-in, cycle insights, and Apple Watch screens",
      "zh": "Moontide 月汐 iPhone 今日卡片、周期洞察与 Apple Watch 界面"
    },
    "desc": {
      "en": "Warm, privacy-first cycle logging companion for iPhone and Apple Watch. Plans gentle on-device check-ins near predicted dates so a single tap on the Dynamic Island, Lock Screen Live Activity, or Apple Watch logs straight to Apple Health.",
      "zh": "面向 iPhone 与 Apple Watch 的温和、隐私优先经期记录伴侣。预测期临近时在灵动岛、锁屏实时活动或手表上轻点即可完成记录，数据直接保存在本地 Apple Health，无账号、无云端上传。"
    },
    "tech": [
      "SwiftUI",
      "HealthKit",
      "ActivityKit",
      "WatchKit",
      "WidgetKit",
      "App Intents"
    ],
    "notes": {
      "en": [
        "All cycle history lives on-device inside Apple Health, keeping iPhone and Apple Watch synced without user accounts or cloud health storage.",
        "Combines ActivityKit Live Activities, App Intents one-tap logging, and native watchOS glance/check-in screens with localized English and Chinese copy."
      ],
      "zh": [
        "全部周期数据完全留在设备本地的 Apple Health 中，通过系统原生机制同步 iPhone 与 Apple Watch，无需注册账号或上传云端。",
        "结合 ActivityKit 灵动岛/锁屏实时活动、App Intents 一键记录与原生 watchOS 表盘端交互，完整支持中英双语。"
      ]
    },
    "links": [
      {
        "label": {
          "en": "iOS & watchOS App Store ↗",
          "zh": "iOS / watchOS App Store ↗"
        },
        "href": "https://apps.apple.com/app/id6813858427",
        "primary": true
      },
      {
        "label": {
          "en": "Website ↗",
          "zh": "官网 ↗"
        },
        "href": "https://moontide-site.pages.dev/"
      }
    ]
  },
  {
    "id": "voltyn",
    "num": "04",
    "platforms": [
      "macOS"
    ],
    "name": {
      "en": "Voltyn",
      "zh": "Voltyn"
    },
    "cat": {
      "en": "macOS · Menu bar",
      "zh": "macOS · 菜单栏"
    },
    "tag": {
      "en": "Power & battery telemetry · IOKit · WidgetKit",
      "zh": "菜单栏功耗监测 · IOKit · 桌面小组件"
    },
    "year": "2026",
    "meta": {
      "en": "v2.1 · macOS 14+ · Apple Silicon MacBooks · Mac App Store",
      "zh": "v2.1 · macOS 14+ · Apple Silicon MacBook · Mac App Store"
    },
    "icon": "assets/icons/voltyn.png",
    "img": "assets/voltyn.jpg",
    "alt": {
      "en": "Voltyn screenshot from the Mac App Store",
      "zh": "Voltyn 的 Mac App Store 截图"
    },
    "desc": {
      "en": "Menu bar power monitor showing live system wattage with a 60-second trend, power flow, battery health and charging metrics, local history, and a desktop widget.",
      "zh": "菜单栏实时功耗监控工具：60 秒功耗趋势图、供电流向、电池健康与充放电详情、本地历史记录及桌面小组件。"
    },
    "tech": [
      "SwiftUI",
      "AppKit",
      "IOKit",
      "WidgetKit",
      "SQLite"
    ],
    "notes": {
      "en": [
        "Reads battery and power-source metrics through IOKit, persists history in SQLite, and shares snapshots with the WidgetKit extension via an App Group. No account, no telemetry. The IOKit reading layer is derived from MIT-licensed PowerTop and credited in the app."
      ],
      "zh": [
        "通过 IOKit 读取电池与电源状态，SQLite 本地存储历史，借助 App Group 向 WidgetKit 扩展共享快照。无账号、零遥测。IOKit 采集层衍生自 MIT 协议的 PowerTop，已在 App 内致谢。"
      ]
    },
    "links": [
      {
        "label": {
          "en": "Mac App Store ↗",
          "zh": "Mac App Store ↗"
        },
        "href": "https://apps.apple.com/app/id6804302267",
        "primary": true
      },
      {
        "label": {
          "en": "Website ↗",
          "zh": "官网 ↗"
        },
        "href": "https://voltyn.pages.dev/en/"
      }
    ]
  },
  {
    "id": "glasswitch",
    "num": "05",
    "platforms": [
      "macOS"
    ],
    "name": {
      "en": "Glasswitch",
      "zh": "Glasswitch"
    },
    "cat": {
      "en": "macOS · Menu bar",
      "zh": "macOS · 菜单栏"
    },
    "tag": {
      "en": "Default browser switcher · Liquid Glass · Sandbox",
      "zh": "默认浏览器切换 · Liquid Glass · App Store 沙盒"
    },
    "year": "2026",
    "meta": {
      "en": "v1.1 · macOS 26+ · Mac App Store",
      "zh": "v1.1 · macOS 26+ · Mac App Store"
    },
    "icon": "assets/icons/glasswitch.png",
    "img": "assets/glasswitch.jpg",
    "alt": {
      "en": "Glasswitch screenshot from the Mac App Store",
      "zh": "Glasswitch 的 Mac App Store 截图"
    },
    "desc": {
      "en": "Switches the macOS default browser from the menu bar, Dock, or a global keyboard shortcut, with Liquid Glass styling for macOS 26.",
      "zh": "通过菜单栏、Dock 或全局快捷键一键切换 macOS 默认浏览器，适配 macOS 26 的 Liquid Glass 视觉风格。"
    },
    "tech": [
      "SwiftUI",
      "AppKit",
      "Launch Services",
      "App Sandbox"
    ],
    "notes": {
      "en": [
        "Built inside the Mac App Store sandbox using Launch Services to enumerate installed browsers and update HTTP/HTTPS handlers, avoiding private APIs and System Settings navigation."
      ],
      "zh": [
        "在 Mac App Store 严格沙盒内基于 Launch Services 枚举本机浏览器并更新 HTTP/HTTPS 协议处理器，无需私有 API，也省去反复翻找系统设置。"
      ]
    },
    "links": [
      {
        "label": {
          "en": "Mac App Store ↗",
          "zh": "Mac App Store ↗"
        },
        "href": "https://apps.apple.com/app/id6809678536",
        "primary": true
      },
      {
        "label": {
          "en": "Website ↗",
          "zh": "官网 ↗"
        },
        "href": "https://glasswitch.pages.dev/"
      }
    ]
  },
  {
    "id": "codex-viewer",
    "num": "06",
    "platforms": [
      "macOS"
    ],
    "name": {
      "en": "Codex Session Viewer",
      "zh": "Codex Session Viewer"
    },
    "cat": {
      "en": "macOS · Developer tools",
      "zh": "macOS · 开发者工具"
    },
    "tag": {
      "en": "GUI for local Codex CLI JSONL logs · open source",
      "zh": "本地 Codex CLI 会话日志可视化工具 · 开源"
    },
    "year": "2025",
    "meta": {
      "en": "v1.0 · macOS 26+ · Mac App Store · MIT source",
      "zh": "v1.0 · macOS 26+ · Mac App Store · MIT 开源"
    },
    "icon": "assets/icons/codex-viewer.png",
    "img": "assets/codex-viewer.jpg",
    "alt": {
      "en": "Codex Session Viewer screenshot",
      "zh": "Codex Session Viewer 截图"
    },
    "desc": {
      "en": "Native macOS viewer for local Codex CLI JSONL session logs—search, inspect tool calls and diffs, and browse sessions in a clean SwiftUI layout.",
      "zh": "将本地 Codex CLI 生成的 JSONL 会话日志解析为可搜索、可检索的原生 macOS 界面，便于回看工具调用与代码改动。"
    },
    "tech": [
      "SwiftUI",
      "JSONL streaming",
      "Security-scoped bookmarks"
    ],
    "notes": {
      "en": [
        "Reads local session files through sandboxed security-scoped bookmarks and streams large JSONL logs incrementally to keep memory flat. Open source (MIT)."
      ],
      "zh": [
        "借助沙盒 Security-scoped bookmarks 读取本地会话文件，采用流式增量解析以控制大日志下的内存占用。遵循 MIT 协议开源。"
      ]
    },
    "links": [
      {
        "label": {
          "en": "Mac App Store ↗",
          "zh": "Mac App Store ↗"
        },
        "href": "https://apps.apple.com/app/id6755619332",
        "primary": true
      },
      {
        "label": {
          "en": "Source ↗",
          "zh": "源码 ↗"
        },
        "href": "https://github.com/LeiZiKang/CodexSessionViewer"
      }
    ]
  },
  {
    "id": "mindnotes",
    "num": "07",
    "platforms": [
      "macOS"
    ],
    "name": {
      "en": "MindNotes – Quick Capture",
      "zh": "MindNotes 悬浮速记"
    },
    "cat": {
      "en": "macOS · Productivity",
      "zh": "macOS · 效率工具"
    },
    "tag": {
      "en": "Floating quick-capture Markdown notes · local-first",
      "zh": "全局快捷键呼出悬浮窗 · 本地 Markdown 速记"
    },
    "year": "2026",
    "meta": {
      "en": "v1.0 · macOS 15+ · Mac App Store",
      "zh": "v1.0 · macOS 15+ · Mac App Store"
    },
    "icon": "assets/icons/mindnotes.png",
    "img": "assets/mindnotes.jpg",
    "alt": {
      "en": "MindNotes screenshot from the Mac App Store",
      "zh": "MindNotes 的 Mac App Store 截图"
    },
    "desc": {
      "en": "Floating quick-capture note panel for macOS—summon from anywhere via a global shortcut, jot ideas in plain Markdown, and keep everything locally on disk.",
      "zh": "macOS 悬浮速记工具：任意界面下通过全局快捷键随时呼出记录灵感，纯本地 Markdown 存储，零账号依赖。"
    },
    "tech": [
      "SwiftUI",
      "AppKit",
      "NSPanel",
      "Markdown"
    ],
    "notes": {
      "en": [
        "Uses a non-activating floating NSPanel so you can capture thoughts without leaving the current Space or fullscreen app."
      ],
      "zh": [
        "基于非激活式悬浮 NSPanel 实现，可在不切换当前桌面或全屏应用的前提下随时呼出记录。"
      ]
    },
    "links": [
      {
        "label": {
          "en": "Mac App Store ↗",
          "zh": "Mac App Store ↗"
        },
        "href": "https://apps.apple.com/app/id6819075811",
        "primary": true
      }
    ]
  },
  {
    "id": "utc-time-looker",
    "num": "08",
    "platforms": [
      "macOS"
    ],
    "name": {
      "en": "UTC Time Looker",
      "zh": "UTC Time Looker"
    },
    "cat": {
      "en": "macOS · Developer tools",
      "zh": "macOS · 开发者工具"
    },
    "tag": {
      "en": "Live UTC / ISO 8601 / Unix timestamp converter",
      "zh": "后端日志 UTC / ISO 8601 / Unix 时间戳实时换算"
    },
    "year": "2026",
    "meta": {
      "en": "v1.0 · macOS 15.5+ · Mac App Store · MIT source",
      "zh": "v1.0 · macOS 15.5+ · Mac App Store · MIT 开源"
    },
    "icon": "assets/icons/utc-time-looker.png",
    "img": "assets/utc-time-looker.jpg",
    "alt": {
      "en": "UTC Time Looker screenshot",
      "zh": "UTC Time Looker 截图"
    },
    "desc": {
      "en": "Converts UTC dates, ISO 8601 strings, and Unix timestamps into local and target time zones as you type—built for reading UTC timestamps in backend production logs.",
      "zh": "输入 UTC 日期、ISO 8601 或 Unix 时间戳即实时换算为本地与多时区时间，最初为排查后端线上日志而生。"
    },
    "tech": [
      "SwiftUI",
      "Foundation",
      "Unit tests"
    ],
    "notes": {
      "en": [
        "SwiftUI interface over a Foundation-based parser with unit test coverage for parsing edge cases, DST transitions, and UTC offsets. Open source (MIT)."
      ],
      "zh": [
        "SwiftUI 界面配合基于 Foundation 的解析层，仓库包含解析边界、夏令时与 UTC 偏移的完整单元测试，遵循 MIT 协议开源。"
      ]
    },
    "links": [
      {
        "label": {
          "en": "Mac App Store ↗",
          "zh": "Mac App Store ↗"
        },
        "href": "https://apps.apple.com/app/id6755833650",
        "primary": true
      },
      {
        "label": {
          "en": "Source ↗",
          "zh": "源码 ↗"
        },
        "href": "https://github.com/LeiZiKang/UTCTimeLooker"
      }
    ]
  }
];
// APPS_DATA:END
