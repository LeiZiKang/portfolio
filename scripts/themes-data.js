// AUTO-GENERATED from themes/registry.json via `node scripts/sync-theme.mjs`. Do not hand-edit.
// THEMES_DATA:START
var THEMES_CONFIG = {
  "defaultTheme": "editorial",
  "activeTheme": "auto",
  "themes": [
    {
      "id": "editorial",
      "icon": "◐",
      "label": {
        "en": "Editorial",
        "fr": "Éditorial",
        "zh": "经典暖纸"
      },
      "description": {
        "en": "Warm paper & obsidian baseline with burnt terracotta accents",
        "fr": "Papier chaud et obsidienne avec accents terre cuite",
        "zh": "默认暖纸 / 暖曜石编辑风格与焦陶红点缀"
      },
      "banner": "saul-max",
      "effects": "off",
      "schedule": null,
      "tokens": {
        "light": {},
        "dark": {}
      }
    },
    {
      "id": "christmas",
      "icon": "❄",
      "label": {
        "en": "Winter",
        "fr": "Hiver",
        "zh": "冬夜圣诞"
      },
      "description": {
        "en": "Midnight winter storm billboard, ice-cube heatmap (cracked on heavy push days) & subtle frost sheen",
        "fr": "Tempête d'hiver, heatmap en glaçons (fissurés lors des gros pushs) et reflets givrés",
        "zh": "冬夜霓虹雪景广告牌、冰块热力图（推送爆表日冰块裂开）与克制的霜蓝细节"
      },
      "banner": "saul-max",
      "effects": "christmas",
      "schedule": {
        "start": "12-01",
        "end": "12-28"
      },
      "tokens": {
        "light": {
          "--theme-frost-border": "rgba(56, 189, 248, 0.24)",
          "--theme-frost-glow": "rgba(14, 165, 233, 0.08)"
        },
        "dark": {
          "--theme-frost-border": "rgba(125, 211, 252, 0.22)",
          "--theme-frost-glow": "rgba(56, 189, 248, 0.10)"
        }
      }
    },
    {
      "id": "newyear",
      "icon": "✦",
      "label": {
        "en": "New Year",
        "fr": "Nouvel An",
        "zh": "新年鎏金"
      },
      "description": {
        "en": "Warm champagne-gold accents, subtle confetti sparks & celebratory heatmap palette",
        "fr": "Accents or champagne, confettis discrets et heatmap dorée",
        "zh": "新年香槟金点缀、克制烟花彩屑与鎏金热力图"
      },
      "banner": "saul-max",
      "effects": "newyear",
      "schedule": {
        "start": "12-29",
        "end": "01-05"
      },
      "tokens": {
        "light": {
          "--accent": "#A16207",
          "--accent-soft": "rgba(161, 98, 7, 0.09)",
          "--accent-border": "rgba(161, 98, 7, 0.28)"
        },
        "dark": {
          "--accent": "#EAB308",
          "--accent-soft": "rgba(234, 179, 8, 0.14)",
          "--accent-border": "rgba(234, 179, 8, 0.36)"
        }
      }
    }
  ]
};
// THEMES_DATA:END
