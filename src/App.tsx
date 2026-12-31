import { useEffect, useSyncExternalStore } from 'react'
import './App.css'
import { TOOLS, type ToolItem } from './data/tools.ts'
import {
  DEFAULT_THEME,
  applyThemeToDocument,
  getSavedTheme,
  persistTheme,
  subscribeTheme,
  type ThemeMode,
} from './lib/theme.ts'

const GITHUB_ISSUES_URL = 'https://github.com/gbfly/uucow-home/issues'

function SunIcon() {
  return (
    <svg
      className="theme-toggle-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg
      className="theme-toggle-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  )
}

function ToolCardInner({ tool }: { tool: ToolItem }) {
  const isLive = tool.status === 'live'

  return (
    <>
      <div className="tool-preview-well">
        <img
          className="tool-preview-img"
          src={tool.previewImage}
          alt={tool.previewAlt}
          width={640}
          height={360}
          loading={isLive ? 'eager' : 'lazy'}
        />
      </div>

      <div className="tool-card-body">
        <div className="tool-card-top">
          <div className="tool-heading">
            <h3 id={`tool-title-${tool.id}`} className="tool-name">
              <span>{tool.name}</span>
              <span className="tool-zh-name">{tool.zhName}</span>
            </h3>
            <p className="tool-tagline">{tool.tagline}</p>
          </div>
          <span className={`status-badge ${isLive ? 'is-live' : 'is-planned'}`}>
            <span className="status-dot" aria-hidden="true" />
            {isLive ? '已上线' : '规划中'}
          </span>
        </div>

        <p className="tool-description">{tool.description}</p>

        <div className="tool-tags" aria-label="工具特性">
          {tool.features.map((feature) => (
            <span key={feature} className="tool-tag is-feature">
              {feature}
            </span>
          ))}
          {tool.highlights.map((highlight) => (
            <span key={highlight} className="tool-tag">
              {highlight}
            </span>
          ))}
        </div>
      </div>

      <div className="tool-card-footer">
        <span className="tool-domain">{tool.domainLabel}</span>
        {isLive ? (
          <span className="tool-cta">
            立即使用 <span aria-hidden="true">→</span>
          </span>
        ) : (
          <span className="tool-planned-note">敬请期待</span>
        )}
      </div>
    </>
  )
}

function getClientThemeSnapshot(): ThemeMode {
  return getSavedTheme()
}

function getServerThemeSnapshot(): ThemeMode {
  return DEFAULT_THEME
}

function App() {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getClientThemeSnapshot,
    getServerThemeSnapshot,
  )

  useEffect(() => {
    applyThemeToDocument(theme)
  }, [theme])

  const handleToggleTheme = () => {
    const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark'
    applyThemeToDocument(nextTheme)
    persistTheme(nextTheme)
  }

  return (
    <div className="portal-stage">
      <div className="portal-shell">
        <header className="portal-header">
          <div className="brand-lockup">
            <div className="brand-mark" aria-hidden="true">
              <img src="/favicon.svg" alt="" width={34} height={34} />
            </div>
            <div className="brand-text">
              <span className="brand-name">
                uucow
                <span className="brand-accent-dot" aria-hidden="true" />
                <span className="brand-sub">哞工具箱</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            className="theme-toggle"
            onClick={handleToggleTheme}
            aria-pressed={theme === 'dark'}
            aria-label={theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            <span>{theme === 'dark' ? '浅色模式' : '深色模式'}</span>
          </button>
        </header>

        <main className="portal-main">
          <section className="hero-section" aria-labelledby="hero-heading">
            <span className="hero-eyebrow">
              <span className="brand-accent-dot" aria-hidden="true" />
              Moo 系列纯前端工具矩阵
            </span>

            <h1 id="hero-heading" className="hero-title">
              轻量、本地运行、<span className="hero-title-accent">免登录</span>的在线小工具
            </h1>

            <p className="hero-lead">
              uucow 哞工具箱专注于开箱即用的日常效率工具。所有运算均在您的浏览器内直接执行，无需注册账号，也不依赖后端服务器。
            </p>

            <div className="trust-bar" role="note" aria-label="本地隐私承诺">
              <span className="trust-dot" aria-hidden="true" />
              <p className="trust-text">100% 浏览器本地处理 · 数据不上传 · 零广告</p>
            </div>
          </section>

          <section className="showcase-section" aria-labelledby="showcase-heading">
            <div className="section-head">
              <h2 id="showcase-heading" className="section-title">
                精选工具展廊
              </h2>
              <p className="section-hint">点击已上线工具卡片，在当前页直接进入使用</p>
            </div>

            <div className="tools-grid">
              {TOOLS.map((tool) =>
                tool.status === 'live' ? (
                  <a
                    key={tool.id}
                    href={tool.url}
                    className="tool-card is-live"
                    aria-labelledby={`tool-title-${tool.id}`}
                  >
                    <ToolCardInner tool={tool} />
                  </a>
                ) : (
                  <article
                    key={tool.id}
                    className="tool-card is-planned"
                    aria-labelledby={`tool-title-${tool.id}`}
                  >
                    <ToolCardInner tool={tool} />
                  </article>
                ),
              )}
            </div>
          </section>
        </main>

        <footer className="portal-footer">
          <p className="footer-privacy">
            隐私声明：uucow 主站及各子站工具全部在浏览器本地完成数据处理，不收集、不存储、不上传您的任何文件或个人内容；仅通过 Cookie 同步深浅色外观偏好。
          </p>
          <div className="footer-links">
            <a
              className="footer-link"
              href={GITHUB_ISSUES_URL}
              rel="noopener noreferrer"
            >
              反馈与建议（GitHub Issues）
            </a>
          </div>
        </footer>
      </div>
    </div>
  )
}

export default App
