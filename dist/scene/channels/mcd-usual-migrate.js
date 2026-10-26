import { createTape } from './renderer.js';

export default createTape({
  "title": "MCD USUAL MIGRATE",
  "label": "MCD / USUAL",
  "number": 5,
  "category": "Agent skill",
  "description": "固定餐单跨店比较。手机演示为历史实测回放，非实时查价、不下单。",
  "subtitle": "麦麦老样子迁移助手",
  "accent": "#e1c478",
  "shell": "#6e572a",
  "slides": [
    {
      "file": "assets/mcd-migrate-overview.svg",
      "caption": "固定餐单迁移与核价流程示意 · 历史样本"
    }
  ],
  "length": 24,
  "id": "mcd-usual-migrate",
  "summary": "保存固定餐单与许可替代项，跨店检查套餐、特制和官方整单报价。附免 Token 历史回放手机演示，只查询、不下单。",
  "body": [
    "Skill + Python / 手机演示"
  ],
  "links": [
    [
      "在线体验",
      "https://bailu-04.github.io/mcd-usual-migrate/"
    ],
    [
      "GitHub",
      "https://github.com/BAILU-04/mcd-usual-migrate"
    ]
  ],
  "slideDuration": 8
});
