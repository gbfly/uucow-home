import { describe, expect, it } from 'vitest'
import { render } from './entry-server.tsx'

describe('SSR / SSG portal markup', () => {
  it('renders brand positioning, trust bar, tool cards, and footer without iframes or _blank on tools', () => {
    const html = render()

    expect(html).toContain('uucow')
    expect(html).toContain('哞工具箱')
    expect(html).toContain('轻量、')
    expect(html).toContain('开箱即用')
    expect(html).toContain('100% 浏览器本地处理 · 数据不上传 · 无需注册账号 · 零广告')

    expect(html).toContain('href="https://calendar.uucow.com"')
    expect(html).toContain('href="https://mark.uucow.com"')
    expect(html).toContain('MooCalendar')
    expect(html).toContain('哞历')
    expect(html).toContain('MooMark')
    expect(html).toContain('哞印')
    expect(html).toContain('aria-labelledby="tool-title-moocalendar"')
    expect(html).toContain('loading="lazy"')
    expect(html).toContain('已上线')
    expect(html).toContain('规划中')
    expect(html).toContain('纯本地')
    expect(html).toContain('离线可用')

    expect(html).toContain('GitHub Issues')
    expect(html).toContain('隐私声明')

    expect(html).not.toContain('<iframe')
    expect(html).not.toContain('target="_blank"')
  })
})
