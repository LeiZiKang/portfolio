// Single-source-of-truth app catalog synced from ./apps.json via `node scripts/sync-profile.mjs`.
// APPS_DATA:START
var APPS_DATA = [
  {
    "id": "linger",
    "num": "01",
    "tier": "commercial",
    "kind": "app",
    "domain": "media",
    "platforms": [
      "macOS"
    ],
    "distribution": [
      "direct_dmg"
    ],
    "name": {
      "en": "Linger",
      "zh": "Linger 余音",
      "fr": "Linger",
      "es": "Linger"
    },
    "cat": {
      "en": "macOS · Menu bar",
      "zh": "macOS · 菜单栏",
      "fr": "macOS · Barre des menus",
      "es": "macOS · Barra de menús"
    },
    "tag": {
      "en": "Floating desktop lyrics · Swift 6 · Metal + XDR HDR",
      "zh": "桌面悬浮歌词 · Swift 6 · Metal 流光 + XDR HDR",
      "fr": "Paroles flottantes sur le bureau · Swift 6 · Metal + XDR HDR",
      "es": "Letras flotantes en el escritorio · Swift 6 · Metal + XDR HDR"
    },
    "year": "2026",
    "meta": {
      "en": "v2.0.1 · macOS 14+ · Apple Silicon & Intel · 14-day trial / $4.99 one-time",
      "zh": "v2.0.1 · macOS 14+ · Apple 芯片与 Intel · 14 天试用 / $4.99 买断",
      "fr": "v2.0.1 · macOS 14+ · Apple Silicon & Intel · Essai 14 jours / 4,99 $ à vie",
      "es": "v2.0.1 · macOS 14+ · Apple Silicon e Intel · Prueba 14 días / $4.99 pago único"
    },
    "icon": "assets/icons/linger.png",
    "img": "assets/linger.jpg",
    "alt": {
      "en": "Linger floating lyrics window",
      "zh": "Linger 悬浮歌词窗口",
      "fr": "Fenêtre de paroles flottantes Linger",
      "es": "Ventana de letras flotantes Linger"
    },
    "desc": {
      "en": "Floating desktop lyrics companion for Apple Music, Spotify, and macOS Now Playing. Extracts live palettes from album art to drive a low-GPU Metal aurora backdrop, syllable-synced XDR HDR glow, and click-through window ergonomics.",
      "zh": "面向 Apple Music、Spotify 与 macOS 媒体播放器的原生悬浮桌面歌词。实时提取专辑封面主色驱动低功耗 Metal 流光背景、逐字 XDR HDR 发光高亮与鼠标穿透交互。",
      "fr": "Compagnon de paroles flottantes natif pour Apple Music, Spotify et Now Playing sur macOS. Extrait en direct la palette de la pochette pour animer une aurore Metal basse consommation, un éclat XDR HDR syllabe par syllabe et une fenêtre transparente aux clics.",
      "es": "Compañero nativo de letras flotantes para Apple Music, Spotify y Now Playing en macOS. Extrae en vivo la paleta de la carátula para impulsar una aurora Metal de bajo consumo, brillo XDR HDR sílaba a sílaba y una ventana transparente a los clics."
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
      ],
      "fr": [
        "Construit en Swift 6 avec concurrence stricte (~2,6 % CPU / GPU en lecture) : des shaders Metal dédiés génèrent les dégradés d'aurore à partir de la pochette tandis qu'une couche EDR pilote les surbrillances XDR HDR syllabe par syllabe sans voler le focus.",
        "Distribué en direct hors Mac App Store : signature Developer ID, notarisation Apple, mises à jour silencieuses Sparkle avec journal intégré, et backend de licences Cloudflare Workers + D1 + Stripe sans coût fixe avec remboursement autonome sous 14 jours."
      ],
      "es": [
        "Desarrollado en Swift 6 con concurrencia estricta (~2.6 % CPU / GPU durante la reproducción): shaders de fragmento Metal personalizados renderizan auroras basadas en la carátula mientras una capa compatible con EDR impulsa destellos XDR HDR sílaba a sílaba y transiciones suaves al pausar sin robar el foco.",
        "Distribuido directamente fuera de la Mac App Store: firma Developer ID, notarización de Apple, actualizaciones silenciosas en segundo plano con Sparkle y visor integrado de novedades, además de un backend de licencias sin coste fijo en Cloudflare Workers + D1 + Stripe con reembolsos automáticos a 14 días."
      ]
    },
    "links": [
      {
        "label": {
          "en": "Website & 14-day trial ↗",
          "zh": "官网与 14 天免费试用 ↗",
          "fr": "Site & essai 14 jours ↗",
          "es": "Sitio web y prueba 14 días ↗"
        },
        "href": "https://linger.levicraft.app/",
        "primary": true
      },
      {
        "label": {
          "en": "Releases ↗",
          "zh": "更新日志 ↗",
          "fr": "Versions ↗",
          "es": "Versiones ↗"
        },
        "href": "https://linger.levicraft.app/releases/"
      },
      {
        "label": {
          "en": "User Guide ↗",
          "zh": "使用指南 ↗",
          "fr": "Guide ↗",
          "es": "Guía de uso ↗"
        },
        "href": "https://linger.levicraft.app/guide/"
      },
      {
        "label": {
          "en": "Engineering post ↗",
          "zh": "技术复盘 ↗",
          "fr": "Article technique ↗",
          "es": "Artículo técnico ↗"
        },
        "href": "https://levi-blog.pages.dev/blog/linger-macos-metal-hdr-lyrics-en/"
      }
    ]
  },
  {
    "id": "readout",
    "num": "02",
    "tier": "commercial",
    "kind": "app",
    "domain": "health",
    "platforms": [
      "iOS",
      "watchOS"
    ],
    "distribution": [
      "app_store"
    ],
    "name": {
      "en": "Readout",
      "fr": "Readout",
      "es": "Readout",
      "zh": "Readout 读数"
    },
    "cat": {
      "en": "iOS · watchOS",
      "fr": "iOS · watchOS",
      "es": "iOS · watchOS",
      "zh": "iOS · watchOS"
    },
    "tag": {
      "en": "HRV, Resting HR & Bateman caffeine telemetry · 5 themes + Metal",
      "fr": "Télémétrie VFC, FC au repos & caféine Bateman · 5 thèmes + Metal",
      "es": "Telemetría VFC, FC en reposo y cafeína Bateman · 5 temas + Metal",
      "zh": "HRV、静息心率与 Bateman 咖啡因遥测 · 5 套性格 + Metal"
    },
    "year": "2026",
    "meta": {
      "en": "v1.1 · iOS 26+ & watchOS 26+ · App Store · 14-day trial · 100% on-device",
      "fr": "v1.1 · iOS 26+ & watchOS 26+ · App Store · Essai 14 jours · 100 % local",
      "es": "v1.1 · iOS 26+ y watchOS 26+ · App Store · Prueba 14 días · 100 % local",
      "zh": "v1.1 · iOS 26+ & watchOS 26+ · App Store · 14 天免费试用 · 100% 纯本机"
    },
    "icon": "assets/icons/readout.png",
    "img": "assets/readout.jpg",
    "alt": {
      "en": "Readout iPhone screens showing Instrument baseline ticket, Flying Lap telemetry, and Metal Wet Grid launch",
      "fr": "Écrans iPhone de Readout montrant le ticket VFC Instrument, le thème Flying Lap et le départ sous la pluie Metal Wet Grid",
      "es": "Pantallas de Readout en iPhone con el ticket VFC Instrument, telemetría Flying Lap y salida bajo lluvia Metal Wet Grid",
      "zh": "Readout 读数 iPhone 界面：仪表主题基线状态票、飞驰圈碳纤遥测与 Metal 湿地发车仪式"
    },
    "desc": {
      "en": "Glanceable autonomic & caffeine telemetry for iPhone and Apple Watch. Pairs your HRV and Resting Heart Rate against a transparent 7-day personal baseline (no opaque 0–100 scores) alongside live Bateman caffeine decay and bedtime <50 mg clearance—across a 2-slot Watch app, Lock Screen liquid tank, all-volume Dynamic Island, horizontal OLED Desk Mode, and 5 switchable personalities.",
      "fr": "Télémétrie VFC et caféine d'un coup d'œil pour iPhone et Apple Watch. Compare votre VFC et fréquence cardiaque au repos à votre référence personnelle transparente sur 7 jours (sans score opaque sur 100) avec courbe pharmacocinétique de Bateman et seuil sommeil < 50 mg — sur Watch à 2 emplacements, écran verrouillé, Dynamic Island, mode bureau OLED et 5 thèmes.",
      "es": "Telemetría autonómica y de cafeína de un vistazo para iPhone y Apple Watch. Compara tu VFC y frecuencia cardíaca en reposo frente a tu línea base personal transparente de 7 días (sin puntuaciones opacas de 0 a 100) junto con la curva Bateman de cafeína activa y el corte nocturno < 50 mg, en Watch de 2 ranuras, pantalla bloqueada, Dynamic Island, modo escritorio OLED y 5 personalidades.",
      "zh": "面向 iPhone 与 Apple Watch 的一眼式生理与咖啡因读数伴侣。拒绝黑盒 0–100 评分，用透明的个人 7 日基线对照恢复 HRV 与静息心率，配合 Bateman 双速率咖啡因代谢曲线与睡前 <50 mg 回落时刻——覆盖双槽手表端、锁屏液位水箱、全体积灵动岛、横屏 OLED 工位模式及 5 套一键快切性格主题。"
    },
    "tech": [
      "Swift 6.2",
      "SwiftUI",
      "HealthKit",
      "Metal",
      "ActivityKit",
      "WatchKit",
      "WidgetKit",
      "StoreKit 2"
    ],
    "notes": {
      "en": [
        "Powered by the open-source CaffeineKinetics two-rate Bateman absorption/elimination engine (~47 min peak + CYP1A2 clearance) with interactive 3D card flip, CoreHaptics curve scrubbing, and transparent 4-tier 7-day personal HRV/RHR baseline rules.",
        "100% on-device, read-only HealthKit architecture with zero accounts, zero servers, and zero analytics SDKs (App Store Privacy Label: Data Not Collected)—featuring 5 personalities including Flying Lap's 5.4-second custom Metal wet-grid overtake launch."
      ],
      "fr": [
        "Propulsé par le moteur open source CaffeineKinetics à double cinétique de Bateman (pic ~47 min + élimination CYP1A2) avec retournement 3D interactif, balayage haptique CoreHaptics et règles transparentes sur 7 jours pour VFC/FCR.",
        "Architecture HealthKit 100 % locale en lecture seule, sans compte, sans serveur ni SDK analytique (étiquette confidentialité : Données non collectées), avec 5 thèmes dont le départ sous la pluie Metal de 5,4 s de Flying Lap."
      ],
      "es": [
        "Impulsado por el motor open source CaffeineKinetics de absorción y eliminación Bateman de dos tasas (pico ~47 min + aclaramiento CYP1A2) con giro 3D interactivo, recorrido háptico CoreHaptics y reglas transparentes de 7 días para VFC/FCR.",
        "Arquitectura HealthKit 100 % local y de solo lectura, sin cuentas, sin servidores ni SDK de analítica (etiqueta de privacidad: Datos no recopilados), con 5 personalidades incluido el lanzamiento Metal bajo lluvia de 5,4 s en Flying Lap."
      ],
      "zh": [
        "底层搭载自研开源的 CaffeineKinetics 双速率 Bateman 药代动力学引擎（约 47 分钟吸收达峰 + CYP1A2 消除半衰期），支持自然物理 3D 翻卡、CoreHaptics 曲线横滑刻度震感与透明四档 7 日个人 HRV/静息心率基线判定。",
        "坚持 100% 纯本机只读 HealthKit 架构：零账号、零服务器、零统计 SDK（App Store 隐私标签：未收集数据），内置从克制仪表、牛马打工人到搭载 5.4 秒自定义 Metal 暴雨超车发车仪式的飞驰圈等 5 套性格主题。"
      ]
    },
    "links": [
      {
        "label": {
          "en": "Website & live lab ↗",
          "fr": "Site & labo interactif ↗",
          "es": "Sitio web y laboratorio ↗",
          "zh": "官网与交互实验室 ↗"
        },
        "href": "https://readout.levicraft.app/",
        "primary": true
      },
      {
        "label": {
          "en": "iOS & watchOS App Store ↗",
          "fr": "App Store iOS & watchOS ↗",
          "es": "App Store iOS y watchOS ↗",
          "zh": "iOS / watchOS App Store ↗"
        },
        "href": "https://apps.apple.com/us/app/readout-hrv-heart/id6841541140"
      },
      {
        "label": {
          "en": "CaffeineKinetics (MIT) ↗",
          "fr": "CaffeineKinetics (MIT) ↗",
          "es": "CaffeineKinetics (MIT) ↗",
          "zh": "开源代谢引擎 (MIT) ↗"
        },
        "href": "https://github.com/LeiZiKang/CaffeineKinetics"
      }
    ]
  },
  {
    "id": "sugarwatt",
    "num": "03",
    "tier": "commercial",
    "kind": "app",
    "domain": "hardware",
    "platforms": [
      "iOS",
      "watchOS",
      "macOS"
    ],
    "distribution": [
      "app_store"
    ],
    "name": {
      "en": "SugarWatt",
      "zh": "SugarWatt",
      "fr": "SugarWatt",
      "es": "SugarWatt"
    },
    "cat": {
      "en": "iOS · watchOS · macOS",
      "zh": "iOS · watchOS · macOS",
      "fr": "iOS · watchOS · macOS",
      "es": "iOS · watchOS · macOS"
    },
    "tag": {
      "en": "Smart charger telemetry & control · iOS / watchOS / macOS",
      "zh": "智能充电器三端功耗监测与控制 · iOS / watchOS / macOS",
      "fr": "Télémétrie & contrôle de chargeur · iOS / watchOS / macOS",
      "es": "Telemetría y control de cargador inteligente · iOS / watchOS / macOS"
    },
    "year": "2026",
    "meta": {
      "en": "iOS & watchOS v1.3 (App Store) · macOS v2.0 (in review)",
      "zh": "iOS & watchOS v1.3（App Store 已上架）· macOS v2.0（审核中）",
      "fr": "iOS & watchOS v1.3 (App Store) · macOS v2.0 (en revue)",
      "es": "iOS y watchOS v1.3 (App Store) · macOS v2.0 (en revisión)"
    },
    "icon": "assets/icons/sugarwatt.png",
    "img": "assets/sugarwatt.jpg",
    "alt": {
      "en": "SugarWatt live telemetry dashboard",
      "zh": "SugarWatt 实时功耗监测界面",
      "fr": "Tableau de bord temps réel SugarWatt",
      "es": "Panel de telemetría en vivo SugarWatt"
    },
    "desc": {
      "en": "Cross-platform Apple ecosystem app for CANDYSIGN smart chargers—live circular load ring, per-port wattage telemetry, port controls, and draggable WidgetKit boards across iOS, watchOS, and macOS (succeeding archived open-source KangCharge).",
      "zh": "面向制糖工厂智能充电器的苹果全平台原生应用：环形实时功率仪表、分口功耗遥测、端口控制与可拖拽 WidgetKit 小组件，覆盖 iOS、watchOS 与 macOS（接替已归档的开源项目 KangCharge）。",
      "fr": "Application Apple multiplateforme pour chargeurs intelligents CANDYSIGN : anneau de charge en direct, télémétrie en watts par port, contrôle des ports et widgets WidgetKit déplaçables sur iOS, watchOS et macOS (successeur de KangCharge).",
      "es": "App multiplataforma para el ecosistema Apple diseñada para cargadores inteligentes CANDYSIGN: anillo de carga en vivo, telemetría en vatios por puerto, control de puertos y tableros WidgetKit arrastrables en iOS, watchOS y macOS (sucesor del proyecto open source KangCharge)."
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
      ],
      "fr": [
        "Basé sur un monorepo Swift Core partagé ciblant iOS, watchOS et macOS, avec télémétrie par port en temps réel, jauges LED 8 segments et contrôle matériel via le protocole MCP officiel."
      ],
      "es": [
        "Construido sobre un monorepo compartido Swift Core para iOS, watchOS y macOS con telemetría en vatios por puerto en vivo, medidores LED de presión de 8 segmentos y control de puertos por hardware vía MCP oficial."
      ]
    },
    "links": [
      {
        "label": {
          "en": "iOS & watchOS App Store ↗",
          "zh": "iOS / watchOS App Store ↗",
          "fr": "App Store iOS & watchOS ↗",
          "es": "App Store iOS y watchOS ↗"
        },
        "href": "https://apps.apple.com/app/id6838418277",
        "primary": true
      },
      {
        "label": {
          "en": "Website ↗",
          "zh": "官网 ↗",
          "fr": "Site web ↗",
          "es": "Sitio web ↗"
        },
        "href": "https://sugarwatt.levicraft.app/"
      },
      {
        "label": {
          "en": "Source ↗",
          "zh": "源码 ↗",
          "fr": "Code source ↗",
          "es": "Código fuente ↗"
        },
        "href": "https://github.com/LeiZiKang/SugarWatt"
      }
    ]
  },
  {
    "id": "moontide",
    "num": "04",
    "tier": "commercial",
    "kind": "app",
    "domain": "health",
    "platforms": [
      "iOS",
      "watchOS"
    ],
    "distribution": [
      "app_store"
    ],
    "name": {
      "en": "Moontide",
      "zh": "Moontide 月汐",
      "fr": "Moontide",
      "es": "Moontide"
    },
    "cat": {
      "en": "iOS · watchOS",
      "zh": "iOS · watchOS",
      "fr": "iOS · watchOS",
      "es": "iOS · watchOS"
    },
    "tag": {
      "en": "Privacy-first period companion · Live Activities · Apple Watch",
      "zh": "隐私优先的经期陪伴 · 灵动岛实时活动 · Apple Watch",
      "fr": "Suivi de cycle respectueux de la vie privée · Live Activities · Apple Watch",
      "es": "Seguimiento de ciclo con privacidad · Live Activities · Apple Watch"
    },
    "year": "2026",
    "meta": {
      "en": "v1.0 · iOS & watchOS · App Store · On-device Apple Health",
      "zh": "v1.0 · iOS & watchOS · App Store · 纯本地 Apple Health 同步",
      "fr": "v1.0 · iOS & watchOS · App Store · Apple Santé en local",
      "es": "v1.0 · iOS y watchOS · App Store · Apple Salud en el dispositivo"
    },
    "icon": "assets/icons/moontide.png",
    "img": "assets/moontide.jpg",
    "alt": {
      "en": "Moontide iPhone check-in, cycle insights, and Apple Watch screens",
      "zh": "Moontide 月汐 iPhone 今日卡片、周期洞察与 Apple Watch 界面",
      "fr": "Écrans Moontide sur iPhone et Apple Watch",
      "es": "Pantallas de Moontide en iPhone y Apple Watch"
    },
    "desc": {
      "en": "Warm, privacy-first cycle logging companion for iPhone and Apple Watch. Plans gentle on-device check-ins near predicted dates so a single tap on the Dynamic Island, Lock Screen Live Activity, or Apple Watch logs straight to Apple Health.",
      "zh": "面向 iPhone 与 Apple Watch 的温和、隐私优先经期记录伴侣。预测期临近时在灵动岛、锁屏实时活动或手表上轻点即可完成记录，数据直接保存在本地 Apple Health，无账号、无云端上传。",
      "fr": "Compagnon de suivi de cycle doux et 100 % privé pour iPhone et Apple Watch. Planifie des check-ins discrets à l'approche des dates prévues : un simple tap sur la Dynamic Island, l'écran verrouillé ou l'Apple Watch enregistre directement dans Apple Santé.",
      "es": "Compañero cálido y 100 % privado para registrar tu ciclo en iPhone y Apple Watch. Programa recordatorios discretos en el dispositivo cerca de las fechas previstas para que un solo toque en Dynamic Island, la pantalla bloqueada o el Apple Watch registre directo en Apple Salud."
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
      ],
      "fr": [
        "Tout l'historique reste localement dans Apple Santé, synchronisant iPhone et Apple Watch sans compte utilisateur ni stockage cloud de données de santé.",
        "Combine ActivityKit (Live Activities), App Intents en un tap et écrans watchOS natifs avec localisation soignée."
      ],
      "es": [
        "Todo el historial del ciclo permanece en el dispositivo dentro de Apple Salud, manteniendo sincronizados iPhone y Apple Watch sin cuentas de usuario ni almacenamiento de salud en la nube.",
        "Combina Live Activities de ActivityKit, registro en un toque con App Intents y vistas nativas en watchOS con textos localizados."
      ]
    },
    "links": [
      {
        "label": {
          "en": "iOS & watchOS App Store ↗",
          "zh": "iOS / watchOS App Store ↗",
          "fr": "App Store iOS & watchOS ↗",
          "es": "App Store iOS y watchOS ↗"
        },
        "href": "https://apps.apple.com/app/id6813858427",
        "primary": true
      },
      {
        "label": {
          "en": "Website ↗",
          "zh": "官网 ↗",
          "fr": "Site web ↗",
          "es": "Sitio web ↗"
        },
        "href": "https://moontide-site.pages.dev/"
      }
    ]
  },
  {
    "id": "voltyn",
    "num": "05",
    "tier": "commercial",
    "kind": "app",
    "domain": "system",
    "platforms": [
      "macOS"
    ],
    "distribution": [
      "app_store"
    ],
    "name": {
      "en": "Voltyn",
      "zh": "Voltyn",
      "fr": "Voltyn",
      "es": "Voltyn"
    },
    "cat": {
      "en": "macOS · Menu bar",
      "zh": "macOS · 菜单栏",
      "fr": "macOS · Barre des menus",
      "es": "macOS · Barra de menús"
    },
    "tag": {
      "en": "Power & battery telemetry · IOKit · WidgetKit",
      "zh": "菜单栏功耗监测 · IOKit · 桌面小组件",
      "fr": "Télémétrie énergie & batterie · IOKit · WidgetKit",
      "es": "Telemetría de energía y batería · IOKit · WidgetKit"
    },
    "year": "2026",
    "meta": {
      "en": "v2.1 · macOS 14+ · Apple Silicon MacBooks · Mac App Store",
      "zh": "v2.1 · macOS 14+ · Apple Silicon MacBook · Mac App Store",
      "fr": "v2.1 · macOS 14+ · MacBook Apple Silicon · Mac App Store",
      "es": "v2.1 · macOS 14+ · MacBook Apple Silicon · Mac App Store"
    },
    "icon": "assets/icons/voltyn.png",
    "img": "assets/voltyn.jpg",
    "alt": {
      "en": "Voltyn screenshot from the Mac App Store",
      "zh": "Voltyn 的 Mac App Store 截图",
      "fr": "Capture d'écran Voltyn sur le Mac App Store",
      "es": "Captura de pantalla de Voltyn en la Mac App Store"
    },
    "desc": {
      "en": "Menu bar power monitor showing live system wattage with a 60-second trend, power flow, battery health and charging metrics, local history, and a desktop widget.",
      "zh": "菜单栏实时功耗监控工具：60 秒功耗趋势图、供电流向、电池健康与充放电详情、本地历史记录及桌面小组件。",
      "fr": "Moniteur d'énergie dans la barre des menus affichant la consommation en watts avec tendance sur 60 secondes, flux d'alimentation, santé batterie, historique local et widget bureau.",
      "es": "Monitor de energía en la barra de menús que muestra los vatios del sistema en vivo con tendencia de 60 segundos, flujo de energía, salud y métricas de carga de batería, historial local y un widget de escritorio."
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
      ],
      "fr": [
        "Lit les métriques batterie et alimentation via IOKit, stocke l'historique dans SQLite et partage les instantanés avec l'extension WidgetKit via un App Group. Sans compte, sans télémétrie. La couche IOKit dérive de PowerTop (licence MIT), crédité dans l'app."
      ],
      "es": [
        "Lee métricas de batería y fuente de energía mediante IOKit, guarda el historial en SQLite y comparte instantáneas con la extensión WidgetKit vía App Group. Sin cuentas ni telemetría. La capa de lectura IOKit deriva de PowerTop (licencia MIT), acreditado en la app."
      ]
    },
    "links": [
      {
        "label": {
          "en": "Mac App Store ↗",
          "zh": "Mac App Store ↗",
          "fr": "Mac App Store ↗",
          "es": "Mac App Store ↗"
        },
        "href": "https://apps.apple.com/app/id6804302267",
        "primary": true
      },
      {
        "label": {
          "en": "Website ↗",
          "zh": "官网 ↗",
          "fr": "Site web ↗",
          "es": "Sitio web ↗"
        },
        "href": "https://voltyn.pages.dev/en/"
      }
    ]
  },
  {
    "id": "glasswitch",
    "num": "06",
    "tier": "commercial",
    "kind": "app",
    "domain": "system",
    "platforms": [
      "macOS"
    ],
    "distribution": [
      "app_store"
    ],
    "name": {
      "en": "Glasswitch",
      "zh": "Glasswitch",
      "fr": "Glasswitch",
      "es": "Glasswitch"
    },
    "cat": {
      "en": "macOS · Menu bar",
      "zh": "macOS · 菜单栏",
      "fr": "macOS · Barre des menus",
      "es": "macOS · Barra de menús"
    },
    "tag": {
      "en": "Default browser switcher · Liquid Glass · Sandbox",
      "zh": "默认浏览器切换 · Liquid Glass · App Store 沙盒",
      "fr": "Sélecteur de navigateur par défaut · Liquid Glass · Sandbox",
      "es": "Selector de navegador predeterminado · Liquid Glass · Sandbox"
    },
    "year": "2026",
    "meta": {
      "en": "v1.1 · macOS 26+ · Mac App Store",
      "zh": "v1.1 · macOS 26+ · Mac App Store",
      "fr": "v1.1 · macOS 26+ · Mac App Store",
      "es": "v1.1 · macOS 26+ · Mac App Store"
    },
    "icon": "assets/icons/glasswitch.png",
    "img": "assets/glasswitch.jpg",
    "alt": {
      "en": "Glasswitch screenshot from the Mac App Store",
      "zh": "Glasswitch 的 Mac App Store 截图",
      "fr": "Capture d'écran Glasswitch sur le Mac App Store",
      "es": "Captura de pantalla de Glasswitch en la Mac App Store"
    },
    "desc": {
      "en": "Switches the macOS default browser from the menu bar, Dock, or a global keyboard shortcut, with Liquid Glass styling for macOS 26.",
      "zh": "通过菜单栏、Dock 或全局快捷键一键切换 macOS 默认浏览器，适配 macOS 26 的 Liquid Glass 视觉风格。",
      "fr": "Change le navigateur par défaut de macOS depuis la barre des menus, le Dock ou un raccourci clavier global, avec un design Liquid Glass taillé pour macOS 26.",
      "es": "Cambia el navegador predeterminado de macOS desde la barra de menús, el Dock o un atajo global de teclado, con estética Liquid Glass para macOS 26."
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
      ],
      "fr": [
        "Conçu dans la sandbox du Mac App Store via Launch Services pour lister les navigateurs installés et mettre à jour les gestionnaires HTTP/HTTPS sans API privées ni passage par Réglages Système."
      ],
      "es": [
        "Construido dentro del sandbox de la Mac App Store usando Launch Services para enumerar navegadores instalados y actualizar los manejadores HTTP/HTTPS sin APIs privadas ni navegar por Ajustes del Sistema."
      ]
    },
    "links": [
      {
        "label": {
          "en": "Mac App Store ↗",
          "zh": "Mac App Store ↗",
          "fr": "Mac App Store ↗",
          "es": "Mac App Store ↗"
        },
        "href": "https://apps.apple.com/app/id6809678536",
        "primary": true
      },
      {
        "label": {
          "en": "Website ↗",
          "zh": "官网 ↗",
          "fr": "Site web ↗",
          "es": "Sitio web ↗"
        },
        "href": "https://glasswitch.pages.dev/"
      }
    ]
  },
  {
    "id": "codex-viewer",
    "num": "07",
    "tier": "hybrid",
    "kind": "app",
    "domain": "devtools",
    "platforms": [
      "macOS"
    ],
    "distribution": [
      "app_store",
      "github_releases"
    ],
    "name": {
      "en": "Codex Session Viewer",
      "zh": "Codex Session Viewer",
      "fr": "Codex Session Viewer",
      "es": "Codex Session Viewer"
    },
    "cat": {
      "en": "macOS · Developer tools",
      "zh": "macOS · 开发者工具",
      "fr": "macOS · Outils développeur",
      "es": "macOS · Herramientas de desarrollo"
    },
    "tag": {
      "en": "GUI for local Codex CLI JSONL logs · open source",
      "zh": "本地 Codex CLI 会话日志可视化工具 · 开源",
      "fr": "Interface macOS pour les logs JSONL Codex CLI · open source",
      "es": "Interfaz gráfica para logs JSONL locales de Codex CLI · código abierto"
    },
    "year": "2025",
    "meta": {
      "en": "v1.0 · macOS 26+ · Mac App Store · MIT source",
      "zh": "v1.0 · macOS 26+ · Mac App Store · MIT 开源",
      "fr": "v1.0 · macOS 26+ · Mac App Store · Code MIT",
      "es": "v1.0 · macOS 26+ · Mac App Store · Código MIT"
    },
    "icon": "assets/icons/codex-viewer.png",
    "img": "assets/codex-viewer.jpg",
    "alt": {
      "en": "Codex Session Viewer screenshot",
      "zh": "Codex Session Viewer 截图",
      "fr": "Capture d'écran Codex Session Viewer",
      "es": "Captura de pantalla de Codex Session Viewer"
    },
    "desc": {
      "en": "Native macOS viewer for local Codex CLI JSONL session logs—search, inspect tool calls and diffs, and browse sessions in a clean SwiftUI layout.",
      "zh": "将本地 Codex CLI 生成的 JSONL 会话日志解析为可搜索、可检索的原生 macOS 界面，便于回看工具调用与代码改动。",
      "fr": "Visionneuse macOS native pour les journaux JSONL locaux de Codex CLI : recherche, inspection des appels d'outils et diffs dans une interface SwiftUI épurée.",
      "es": "Visor nativo de macOS para registros de sesión JSONL locales de Codex CLI: busca, inspecciona llamadas a herramientas y diffs, y navega sesiones en una interfaz SwiftUI limpia."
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
      ],
      "fr": [
        "Lit les fichiers de session via des security-scoped bookmarks en sandbox et diffuse les gros fichiers JSONL en streaming incrémental pour garder une empreinte mémoire plate. Open source (MIT)."
      ],
      "es": [
        "Lee archivos de sesión locales mediante marcadores con ámbito de seguridad en sandbox y procesa archivos JSONL grandes de forma incremental para mantener la memoria estable. Código abierto (MIT)."
      ]
    },
    "links": [
      {
        "label": {
          "en": "Website ↗",
          "zh": "项目官网 ↗",
          "fr": "Site web ↗",
          "es": "Sitio web ↗"
        },
        "href": "https://leizikang.github.io/CodexSessionViewer/"
      },
      {
        "label": {
          "en": "Mac App Store ↗",
          "zh": "Mac App Store ↗",
          "fr": "Mac App Store ↗",
          "es": "Mac App Store ↗"
        },
        "href": "https://apps.apple.com/app/id6755619332",
        "primary": true
      },
      {
        "label": {
          "en": "Source ↗",
          "zh": "源码 ↗",
          "fr": "Code source ↗",
          "es": "Código fuente ↗"
        },
        "href": "https://github.com/LeiZiKang/CodexSessionViewer"
      }
    ]
  },
  {
    "id": "mindnotes",
    "num": "08",
    "tier": "commercial",
    "kind": "app",
    "domain": "productivity",
    "platforms": [
      "macOS"
    ],
    "distribution": [
      "app_store"
    ],
    "name": {
      "en": "MindNotes – Quick Capture",
      "zh": "MindNotes 悬浮速记",
      "fr": "MindNotes – Quick Capture",
      "es": "MindNotes – Quick Capture"
    },
    "cat": {
      "en": "macOS · Productivity",
      "zh": "macOS · 效率工具",
      "fr": "macOS · Productivité",
      "es": "macOS · Productividad"
    },
    "tag": {
      "en": "Floating quick-capture Markdown notes · local-first",
      "zh": "全局快捷键呼出悬浮窗 · 本地 Markdown 速记",
      "fr": "Notes Markdown flottantes à capture rapide · local-first",
      "es": "Notas rápidas flotantes en Markdown · local-first"
    },
    "year": "2026",
    "meta": {
      "en": "v1.0 · macOS 15+ · Mac App Store",
      "zh": "v1.0 · macOS 15+ · Mac App Store",
      "fr": "v1.0 · macOS 15+ · Mac App Store",
      "es": "v1.0 · macOS 15+ · Mac App Store"
    },
    "icon": "assets/icons/mindnotes.png",
    "img": "assets/mindnotes.jpg",
    "alt": {
      "en": "MindNotes screenshot from the Mac App Store",
      "zh": "MindNotes 的 Mac App Store 截图",
      "fr": "Capture d'écran MindNotes sur le Mac App Store",
      "es": "Captura de pantalla de MindNotes en la Mac App Store"
    },
    "desc": {
      "en": "Floating quick-capture note panel for macOS—summon from anywhere via a global shortcut, jot ideas in plain Markdown, and keep everything locally on disk.",
      "zh": "macOS 悬浮速记工具：任意界面下通过全局快捷键随时呼出记录灵感，纯本地 Markdown 存储，零账号依赖。",
      "fr": "Panneau de capture rapide flottant pour macOS : ouvrez-le de n'importe où via un raccourci global, notez vos idées en Markdown brut et gardez tout localement sur disque.",
      "es": "Panel flotante de captura rápida de notas para macOS: invócalo desde cualquier lugar con un atajo global, anota ideas en Markdown plano y guarda todo localmente en disco."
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
      ],
      "fr": [
        "Utilise un NSPanel flottant non-activant pour capturer une idée sans quitter votre bureau courant ni votre application plein écran."
      ],
      "es": [
        "Utiliza un NSPanel flotante que no roba foco para capturar ideas sin salir del Space actual ni de apps en pantalla completa."
      ]
    },
    "links": [
      {
        "label": {
          "en": "Mac App Store ↗",
          "zh": "Mac App Store ↗",
          "fr": "Mac App Store ↗",
          "es": "Mac App Store ↗"
        },
        "href": "https://apps.apple.com/app/id6819075811",
        "primary": true
      }
    ]
  },
  {
    "id": "utc-time-looker",
    "num": "09",
    "tier": "hybrid",
    "kind": "app",
    "domain": "devtools",
    "platforms": [
      "macOS"
    ],
    "distribution": [
      "app_store",
      "github_releases"
    ],
    "name": {
      "en": "UTC Time Looker",
      "zh": "UTC Time Looker",
      "fr": "UTC Time Looker",
      "es": "UTC Time Looker"
    },
    "cat": {
      "en": "macOS · Developer tools",
      "zh": "macOS · 开发者工具",
      "fr": "macOS · Outils développeur",
      "es": "macOS · Herramientas de desarrollo"
    },
    "tag": {
      "en": "Live UTC / ISO 8601 / Unix timestamp converter",
      "zh": "后端日志 UTC / ISO 8601 / Unix 时间戳实时换算",
      "fr": "Convertisseur temps réel UTC / ISO 8601 / Unix",
      "es": "Conversor en vivo de UTC / ISO 8601 / marcas Unix"
    },
    "year": "2026",
    "meta": {
      "en": "v1.0 · macOS 15.5+ · Mac App Store · MIT source",
      "zh": "v1.0 · macOS 15.5+ · Mac App Store · MIT 开源",
      "fr": "v1.0 · macOS 15.5+ · Mac App Store · Code MIT",
      "es": "v1.0 · macOS 15.5+ · Mac App Store · Código MIT"
    },
    "icon": "assets/icons/utc-time-looker.png",
    "img": "assets/utc-time-looker.jpg",
    "alt": {
      "en": "UTC Time Looker screenshot",
      "zh": "UTC Time Looker 截图",
      "fr": "Capture d'écran UTC Time Looker",
      "es": "Captura de pantalla de UTC Time Looker"
    },
    "desc": {
      "en": "Converts UTC dates, ISO 8601 strings, and Unix timestamps into local and target time zones as you type—built for reading UTC timestamps in backend production logs.",
      "zh": "输入 UTC 日期、ISO 8601 或 Unix 时间戳即实时换算为本地与多时区时间，最初为排查后端线上日志而生。",
      "fr": "Convertit à la volée les dates UTC, chaînes ISO 8601 et timestamps Unix vers votre fuseau local ou cible — pensé à l'origine pour lire les logs serveur en production.",
      "es": "Convierte fechas UTC, cadenas ISO 8601 y marcas Unix a tu zona horaria local y de destino mientras escribes — pensado para leer timestamps UTC en logs de producción backend."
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
      ],
      "fr": [
        "Interface SwiftUI sur un parseur Foundation couvert par des tests unitaires pour les cas limites, changements d'heure (DST) et décalages UTC. Open source (MIT)."
      ],
      "es": [
        "Interfaz SwiftUI sobre un analizador basado en Foundation con pruebas unitarias para casos límite, transiciones DST y desfases UTC. Código abierto (MIT)."
      ]
    },
    "links": [
      {
        "label": {
          "en": "Mac App Store ↗",
          "zh": "Mac App Store ↗",
          "fr": "Mac App Store ↗",
          "es": "Mac App Store ↗"
        },
        "href": "https://apps.apple.com/app/id6755833650",
        "primary": true
      },
      {
        "label": {
          "en": "Source ↗",
          "zh": "源码 ↗",
          "fr": "Code source ↗",
          "es": "Código fuente ↗"
        },
        "href": "https://github.com/LeiZiKang/UTCTimeLooker"
      }
    ]
  }
];
// APPS_DATA:END
