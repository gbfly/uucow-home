import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { TOOLS, validateTools, type ToolItem } from './tools.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const publicDir = path.resolve(__dirname, '../../public')

describe('tools registry', () => {
  it('passes all schema and invariant validations', () => {
    expect(validateTools(TOOLS)).toEqual([])
  })

  it('includes required live tools with exact subdomains and 1-2 planned previews', () => {
    const liveTools = TOOLS.filter((tool) => tool.status === 'live')
    const plannedTools = TOOLS.filter((tool) => tool.status === 'planned')

    expect(liveTools.map((tool) => tool.url)).toEqual([
      'https://calendar.uucow.com',
      'https://water.uucow.com',
    ])
    expect(plannedTools.length).toBeGreaterThanOrEqual(1)
    expect(plannedTools.length).toBeLessThanOrEqual(2)
    expect(TOOLS.length).toBeLessThanOrEqual(8)
  })

  it('references only existing self-hosted SVG preview files under public/', () => {
    for (const tool of TOOLS) {
      const filePath = path.join(publicDir, tool.previewImage.replace(/^\//, ''))
      expect(existsSync(filePath), `Missing preview asset: ${filePath}`).toBe(true)
    }
  })

  it('rejects duplicate ids, external preview URLs, and non-https live URLs', () => {
    const invalid: ToolItem[] = [
      {
        id: 'dup',
        name: 'A',
        zhName: '甲',
        tagline: 't',
        description: 'd',
        status: 'live',
        url: 'https://a.uucow.com',
        domainLabel: 'a.uucow.com',
        previewImage: 'https://other.example.com/a.png',
        previewAlt: 'alt',
        features: ['纯本地'],
        highlights: ['特性'],
      },
      {
        id: 'dup',
        name: 'B',
        zhName: '乙',
        tagline: 't',
        description: 'd',
        status: 'live',
        url: 'http://b.uucow.com' as `https://${string}`,
        domainLabel: 'b.uucow.com',
        previewImage: '/previews/moocalendar.svg',
        previewAlt: 'alt',
        features: ['纯本地'],
        highlights: ['特性'],
      },
    ]

    const errors = validateTools(invalid)
    expect(errors.length).toBeGreaterThanOrEqual(3)
  })
})
