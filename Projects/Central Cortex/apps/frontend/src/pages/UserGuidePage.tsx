import { useState, useEffect, useCallback } from 'react'
import { api, type HelpTopic, type HelpSection } from '../api/client'

function renderMarkdown(body: string): string {
  return body
    .replace(/^### (.+)$/gm, '<h3 style="font-family:var(--font-heading);font-size:16px;font-weight:400;color:var(--text-primary);margin:18px 0 8px">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 style="font-family:var(--font-heading);font-size:20px;font-weight:400;color:var(--text-primary);margin:24px 0 10px">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 style="font-family:var(--font-heading);font-size:26px;font-weight:400;color:var(--text-primary);margin:28px 0 12px">$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color:var(--text-primary)">$1</strong>')
    .replace(/`([^`]+)`/g, '<code style="font-family:var(--font-mono);font-size:12px;background:var(--bg-tertiary);padding:2px 6px;border-radius:2px;color:var(--accent)">$1</code>')
    .replace(/^\| (.+) \|$/gm, (row) => {
      const cells = row
        .slice(1, -1)
        .split('|')
        .map((c, i) =>
          i === 0
            ? `<td style="padding:8px 14px;border:1px solid var(--border-light);font-family:var(--font-ui);font-size:12px;font-weight:600;color:var(--text-primary)">${c.trim()}</td>`
            : `<td style="padding:8px 14px;border:1px solid var(--border-light);font-family:var(--font-body);font-size:13px;color:var(--text-secondary)">${c.trim()}</td>`
        )
        .join('')
      return `<tr>${cells}</tr>`
    })
    .replace(/^---$/gm, '<hr style="border:none;border-top:1px solid var(--border-light);margin:16px 0">')
    .replace(/^- (.+)$/gm, '<li style="margin-bottom:4px">$1</li>')
    .replace(/(<li[^>]*>.*<\/li>\n?)+/g, (block) => `<ul style="padding-left:20px;margin:10px 0">${block}</ul>`)
    .replace(/(<tr>.*<\/tr>\n?)+/g, (block) => `<table style="border-collapse:collapse;width:100%;margin:12px 0">${block}</table>`)
    .replace(/\n{2,}/g, '</p><p style="margin:10px 0">')
}

export function UserGuidePage() {
  const [topics, setTopics] = useState<HelpTopic[]>([])
  const [selectedTopic, setSelectedTopic] = useState<HelpTopic | null>(null)
  const [selectedSection, setSelectedSection] = useState<{ topicId: string; sectionId: string } | null>(null)
  const [sectionContent, setSectionContent] = useState<HelpSection | null>(null)
  const [loading, setLoading] = useState(false)
  const [topicsLoading, setTopicsLoading] = useState(true)

  useEffect(() => {
    api.getHelpTopics().then(({ topics }) => {
      setTopics(topics)
      setTopicsLoading(false)
      if (topics.length > 0) {
        setSelectedTopic(topics[0])
      }
    })
  }, [])

  const loadSection = useCallback(async (topicId: string, sectionId: string) => {
    setLoading(true)
    setSectionContent(null)
    try {
      const section = await api.getHelpSection(topicId, sectionId)
      setSectionContent(section)
      setSelectedSection({ topicId, sectionId })
    } finally {
      setLoading(false)
    }
  }, [])

  const labelStyle: React.CSSProperties = {
    fontFamily: 'var(--font-mono)',
    fontSize: '9px',
    letterSpacing: '0.12em',
    color: 'var(--accent)',
    textTransform: 'uppercase',
  }

  return (
    <div
      style={{
        display: 'flex',
        height: 'calc(100vh - var(--top-nav-height) - var(--topbar-height))',
        overflow: 'hidden',
      }}
    >
      {/* Left sidebar: topics */}
      <aside
        style={{
          width: '240px',
          flexShrink: 0,
          borderRight: '1px solid var(--border-light)',
          overflowY: 'auto',
          padding: '24px 0',
        }}
        aria-label="Guide chapters"
      >
        <div style={{ padding: '0 20px 16px', ...labelStyle }}>Chapters</div>

        {topicsLoading && (
          <div style={{ padding: '12px 20px', fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--text-muted)' }}>
            Loading…
          </div>
        )}

        {topics.map((topic) => (
          <div key={topic.id}>
            <button
              onClick={() => {
                setSelectedTopic(topic)
                setSectionContent(null)
                setSelectedSection(null)
              }}
              style={{
                width: '100%',
                textAlign: 'left',
                padding: '10px 20px',
                background: selectedTopic?.id === topic.id ? 'var(--bg-tertiary)' : 'none',
                border: 'none',
                borderLeft: selectedTopic?.id === topic.id ? '2px solid var(--accent)' : '2px solid transparent',
                color: selectedTopic?.id === topic.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontFamily: 'var(--font-ui)',
                fontSize: '13px',
                fontWeight: 600,
                letterSpacing: '0.03em',
                cursor: 'pointer',
                transition: 'background var(--transition)',
              }}
              aria-current={selectedTopic?.id === topic.id ? 'true' : undefined}
            >
              {topic.title}
            </button>

            {selectedTopic?.id === topic.id &&
              topic.sections.map((section) => {
                const isActive =
                  selectedSection?.topicId === topic.id && selectedSection?.sectionId === section.id
                return (
                  <button
                    key={section.id}
                    onClick={() => loadSection(topic.id, section.id)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '7px 20px 7px 32px',
                      background: isActive ? 'var(--accent-glow)' : 'none',
                      border: 'none',
                      color: isActive ? 'var(--accent)' : 'var(--text-muted)',
                      fontFamily: 'var(--font-ui)',
                      fontSize: '12px',
                      cursor: 'pointer',
                      lineHeight: 1.4,
                      transition: 'color var(--transition)',
                    }}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    {isActive ? '▸ ' : '› '}{section.title}
                  </button>
                )
              })}
          </div>
        ))}
      </aside>

      {/* Main content area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '32px 40px' }}>
        {!selectedSection && selectedTopic && (
          <>
            <div style={labelStyle}>User Guide</div>
            <h1
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '32px',
                fontWeight: 400,
                color: 'var(--text-primary)',
                marginTop: '8px',
                marginBottom: '8px',
              }}
            >
              {selectedTopic.title}
            </h1>
            <p
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '16px',
                color: 'var(--text-secondary)',
                lineHeight: 1.7,
                marginBottom: '32px',
                maxWidth: '600px',
              }}
            >
              {selectedTopic.summary}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
              {selectedTopic.sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => loadSection(selectedTopic.id, section.id)}
                  style={{
                    textAlign: 'left',
                    padding: '20px',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    transition: 'border-color var(--transition), background var(--transition)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--accent)'
                    e.currentTarget.style.background = 'var(--bg-tertiary)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border-light)'
                    e.currentTarget.style.background = 'var(--bg-card)'
                  }}
                >
                  <div
                    style={{
                      fontFamily: 'var(--font-accent, var(--font-heading))',
                      fontSize: '15px',
                      fontWeight: 400,
                      color: 'var(--text-primary)',
                      marginBottom: '6px',
                    }}
                  >
                    {section.title}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '9px',
                      color: 'var(--accent)',
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                    }}
                  >
                    {selectedTopic.title} →
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        {loading && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontFamily: 'var(--font-body)',
              fontSize: '14px',
              color: 'var(--text-muted)',
            }}
          >
            <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>○</span>
            Loading…
          </div>
        )}

        {!loading && sectionContent && (
          <article>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span style={labelStyle}>{selectedTopic?.title}</span>
              <span style={{ color: 'var(--border)', fontSize: '10px' }}>›</span>
              <span style={{ ...labelStyle, color: 'var(--text-muted)' }}>{sectionContent.title}</span>
            </div>

            <h1
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '30px',
                fontWeight: 400,
                color: 'var(--text-primary)',
                marginBottom: '24px',
              }}
            >
              {sectionContent.title}
            </h1>

            <div
              className="guide-content"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(sectionContent.body) }}
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '15px',
                color: 'var(--text-secondary)',
                lineHeight: 1.8,
                maxWidth: '680px',
              }}
            />

            {/* Next section nav */}
            {selectedTopic && (() => {
              const sections = selectedTopic.sections
              const idx = sections.findIndex((s) => s.id === sectionContent.sectionId)
              const next = sections[idx + 1]
              return next ? (
                <div
                  style={{
                    marginTop: '40px',
                    paddingTop: '20px',
                    borderTop: '1px solid var(--border-light)',
                  }}
                >
                  <div style={{ ...labelStyle, marginBottom: '8px' }}>Next</div>
                  <button
                    onClick={() => loadSection(selectedTopic.id, next.id)}
                    style={{
                      background: 'none',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '10px 18px',
                      color: 'var(--accent)',
                      fontFamily: 'var(--font-ui)',
                      fontSize: '13px',
                      cursor: 'pointer',
                      letterSpacing: '0.04em',
                    }}
                  >
                    {next.title} →
                  </button>
                </div>
              ) : null
            })()}

            <div
              style={{
                marginTop: '32px',
                fontFamily: 'var(--font-mono)',
                fontSize: '9px',
                color: 'var(--text-muted)',
                letterSpacing: '0.06em',
              }}
            >
              Updated {new Date(sectionContent.updatedAt).toLocaleDateString()}
            </div>
          </article>
        )}

        {!loading && !selectedTopic && !sectionContent && (
          <div style={{ maxWidth: '600px' }}>
            <div style={labelStyle}>Central Cortex</div>
            <h1
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '36px',
                fontWeight: 400,
                color: 'var(--text-primary)',
                marginTop: '8px',
                marginBottom: '12px',
              }}
            >
              User Guide
            </h1>
            <p
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '16px',
                color: 'var(--text-secondary)',
                lineHeight: 1.7,
                marginBottom: '32px',
              }}
            >
              Everything you need to get the most out of Central Cortex — from initial setup to running complex AI-powered projects.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              {topics.map((topic) => (
                <button
                  key={topic.id}
                  onClick={() => setSelectedTopic(topic)}
                  style={{
                    textAlign: 'left',
                    padding: '18px',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    transition: 'border-color var(--transition)',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--accent)')}
                  onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border-light)')}
                >
                  <div style={{ fontFamily: 'var(--font-heading)', fontSize: '16px', color: 'var(--text-primary)', marginBottom: '6px' }}>
                    {topic.title}
                  </div>
                  <div style={{ fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--text-secondary)' }}>
                    {topic.summary}
                  </div>
                  <div style={{ marginTop: '10px', fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--accent)', letterSpacing: '0.08em' }}>
                    {topic.sections.length} sections
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
