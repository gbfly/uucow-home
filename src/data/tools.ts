export type ToolStatus = 'live' | 'planned'

export interface ToolItemBase {
  readonly id: string
  readonly name: string
  readonly zhName: string
  readonly tagline: string
  readonly description: string
  readonly previewImage: string
  readonly previewAlt: string
  readonly features: readonly [string, ...string[]]
  readonly highlights: readonly [string, ...string[]]
}

export interface LiveToolItem extends ToolItemBase {
  readonly status: 'live'
  readonly url: `https://${string}`
  readonly domainLabel: string
}

export interface PlannedToolItem extends ToolItemBase {
  readonly status: 'planned'
  readonly domainLabel: string
}

export type ToolItem = LiveToolItem | PlannedToolItem

export const TOOLS: readonly ToolItem[] = [
  {
    id: 'moocalendar',
    name: 'MooCalendar',
    zhName: '哞历',
    tagline: '中国农历与法定节假日日历',
    description:
      '涵盖农历月日、二十四节气、传统节日与国务院法定节假日及调休安排，内置离线兜底数据，打开即查。',
    status: 'live',
    url: 'https://calendar.uucow.com',
    domainLabel: 'calendar.uucow.com',
    previewImage: '/previews/moocalendar.svg',
    previewAlt: 'MooCalendar 哞历界面预览：显示公历、农历、节气与休假调休徽章',
    features: ['纯本地', '离线可用'],
    highlights: ['农历与干支', '二十四节气', '法定节假日与调休'],
  },
  {
    id: 'moomark',
    name: 'MooMark',
    zhName: '哞印',
    tagline: '本地批量图片平铺水印工具',
    description:
      '基于浏览器 Canvas 2D 实时渲染平铺文字水印，支持拖拽与粘贴导入、角度字号透明度调节及原分辨率导出；自动检测照片中的 EXIF 与 GPS 定位信息，导出时一并清除，防止隐私泄露。',
    status: 'live',
    url: 'https://mark.uucow.com',
    domainLabel: 'mark.uucow.com',
    previewImage: '/previews/moomark.svg',
    previewAlt: 'MooMark 哞印界面预览：显示多图导入与斜向平铺水印画布',
    features: ['纯本地', '离线可用'],
    highlights: ['批量处理', 'EXIF 检测与清除', '原图导出不上传'],
  },
  {
    id: 'moopress',
    name: 'MooPress',
    zhName: '图片压缩',
    tagline: '轻量图片压缩与格式转换',
    description:
      '在浏览器本地完成 PNG、JPEG、WebP 与 AVIF 体积压缩及尺寸调整，适合证件照与文档配图快速瘦身。',
    status: 'planned',
    domainLabel: '规划中',
    previewImage: '/previews/moopress.svg',
    previewAlt: 'MooPress 图片压缩概念预览：显示压缩前后体积对比滑块',
    features: ['纯本地', '离线可用'],
    highlights: ['体积对比', '格式转换', '零服务器上传'],
  },
  {
    id: 'moojson',
    name: 'MooJSON',
    zhName: '结构化预览',
    tagline: 'JSON 格式化、校验与对比',
    description:
      '面向日常调试的离线 JSON 工具，支持一键格式化、语法纠错、树状折叠检索与双栏字段差异比对。',
    status: 'planned',
    domainLabel: '规划中',
    previewImage: '/previews/moojson.svg',
    previewAlt: 'MooJSON 结构化预览概念图：显示语法高亮与节点折叠树',
    features: ['纯本地', '离线可用'],
    highlights: ['树状折叠', '差异对比', '敏感配置不出本地'],
  },
] as const

export function validateTools(items: readonly ToolItem[]): string[] {
  const errors: string[] = []
  const seenIds = new Set<string>()
  const seenUrls = new Set<string>()

  if (items.length === 0) {
    errors.push('TOOLS must contain at least one tool.')
    return errors
  }

  for (const item of items) {
    if (!/^[a-z0-9-]+$/.test(item.id)) {
      errors.push(`Invalid tool id "${item.id}".`)
    }
    if (seenIds.has(item.id)) {
      errors.push(`Duplicate tool id "${item.id}".`)
    }
    seenIds.add(item.id)

    if (!item.name.trim() || !item.zhName.trim()) {
      errors.push(`Tool "${item.id}" must have non-empty name and zhName.`)
    }
    if (!item.description.trim() || !item.tagline.trim()) {
      errors.push(`Tool "${item.id}" must have non-empty tagline and description.`)
    }
    if (!item.previewImage.startsWith('/previews/') || !item.previewImage.endsWith('.svg')) {
      errors.push(`Tool "${item.id}" previewImage must be a self-hosted /previews/*.svg path.`)
    }
    if (item.features.length === 0 || item.features.some((tag) => !tag.trim())) {
      errors.push(`Tool "${item.id}" must declare at least one non-empty feature tag.`)
    }

    if (item.status === 'live') {
      let parsed: URL
      try {
        parsed = new URL(item.url)
      } catch {
        errors.push(`Live tool "${item.id}" has invalid URL "${item.url}".`)
        continue
      }
      if (parsed.protocol !== 'https:') {
        errors.push(`Live tool "${item.id}" URL must use https://.`)
      }
      if (seenUrls.has(item.url)) {
        errors.push(`Duplicate live tool URL "${item.url}".`)
      }
      seenUrls.add(item.url)
    }
  }

  return errors
}
