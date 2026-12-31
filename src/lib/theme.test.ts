import { describe, expect, it } from 'vitest'
import {
  DEFAULT_THEME,
  THEME_COOKIE_NAME,
  THEME_STORAGE_KEY,
  applyThemeToDocument,
  buildThemeCookieHeader,
  getCookieDomain,
  getSavedTheme,
  persistTheme,
  readThemeFromCookie,
  type ThemeStorageLike,
} from './theme.ts'

function createMemoryStorage(initial: Record<string, string> = {}): ThemeStorageLike {
  const store = new Map<string, string>(Object.entries(initial))
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value)
    },
  }
}

describe('theme cookie & storage persistence', () => {
  it('uses .uucow.com domain on root and subdomains, and falls back to host-only elsewhere', () => {
    expect(getCookieDomain('uucow.com')).toBe('.uucow.com')
    expect(getCookieDomain('calendar.uucow.com')).toBe('.uucow.com')
    expect(getCookieDomain('WATER.UUCOW.COM')).toBe('.uucow.com')
    expect(getCookieDomain('localhost')).toBeNull()
    expect(getCookieDomain('127.0.0.1')).toBeNull()
    expect(getCookieDomain('evil-uucow.com')).toBeNull()
  })

  it('parses theme safely from cookie string', () => {
    expect(readThemeFromCookie('')).toBeNull()
    expect(readThemeFromCookie('foo=bar; uucow-theme=dark; baz=1')).toBe('dark')
    expect(readThemeFromCookie('uucow-theme=light')).toBe('light')
    expect(readThemeFromCookie('uucow-theme=sepia')).toBeNull()
    expect(readThemeFromCookie('other-uucow-theme=dark')).toBeNull()
  })

  it('builds Domain=.uucow.com cookie header in production and omits Domain on localhost', () => {
    const prodCookie = buildThemeCookieHeader('dark', {
      hostname: 'uucow.com',
      protocol: 'https:',
    })
    expect(prodCookie).toContain(`${THEME_COOKIE_NAME}=dark`)
    expect(prodCookie).toContain('Domain=.uucow.com')
    expect(prodCookie).toContain('Path=/')
    expect(prodCookie).toContain('SameSite=Lax')
    expect(prodCookie).toContain('Secure')

    const localCookie = buildThemeCookieHeader('dark', {
      hostname: 'localhost',
      protocol: 'http:',
    })
    expect(localCookie).toContain(`${THEME_COOKIE_NAME}=dark`)
    expect(localCookie).not.toContain('Domain=')
    expect(localCookie).not.toContain('Secure')
  })

  it('prefers cookie over localStorage, uses localStorage as backup, and defaults to light', () => {
    const storageDark = createMemoryStorage({ [THEME_STORAGE_KEY]: 'dark' })
    const storageEmpty = createMemoryStorage()

    expect(getSavedTheme({ cookie: 'uucow-theme=light' }, storageDark)).toBe('light')
    expect(getSavedTheme({ cookie: 'uucow-theme=invalid' }, storageDark)).toBe('dark')
    expect(getSavedTheme({ cookie: '' }, storageDark)).toBe('dark')
    expect(getSavedTheme({ cookie: '' }, storageEmpty)).toBe(DEFAULT_THEME)

    const throwingDoc = {
      get cookie(): string {
        throw new Error('cookie blocked')
      },
      set cookie(_value: string) {
        throw new Error('cookie blocked')
      },
    }
    const throwingStorage: ThemeStorageLike = {
      getItem: () => {
        throw new Error('storage blocked')
      },
      setItem: () => {
        throw new Error('storage blocked')
      },
    }
    expect(getSavedTheme(throwingDoc, storageDark)).toBe('dark')
    expect(getSavedTheme(throwingDoc, throwingStorage)).toBe(DEFAULT_THEME)
    expect(() =>
      persistTheme('dark', { doc: throwingDoc, storage: throwingStorage }),
    ).not.toThrow()
  })

  it('persists theme to both cookie and localStorage', () => {
    const doc = { cookie: '' }
    const storage = createMemoryStorage()

    persistTheme('dark', {
      doc,
      storage,
      location: { hostname: 'uucow.com', protocol: 'https:' },
    })

    expect(doc.cookie).toContain('uucow-theme=dark')
    expect(doc.cookie).toContain('Domain=.uucow.com')
    expect(storage.getItem(THEME_STORAGE_KEY)).toBe('dark')
  })

  it('applies data-theme and theme-color meta tag on document', () => {
    let metaContent = '#dce4ee'
    const fakeDoc = {
      documentElement: { dataset: {} as Record<string, string> },
      querySelector: (selector: string) =>
        selector === 'meta[name="theme-color"]'
          ? {
              setAttribute: (_name: string, value: string) => {
                metaContent = value
              },
            }
          : null,
    } as unknown as Document

    applyThemeToDocument('dark', fakeDoc)
    expect(fakeDoc.documentElement.dataset.theme).toBe('dark')
    expect(metaContent).toBe('#151b24')

    applyThemeToDocument('light', fakeDoc)
    expect(fakeDoc.documentElement.dataset.theme).toBe('light')
    expect(metaContent).toBe('#dce4ee')
  })
})
