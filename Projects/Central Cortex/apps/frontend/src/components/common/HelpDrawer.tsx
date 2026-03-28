import { useState, useEffect, useCallback } from 'react'
import { api, type HelpTopic, type HelpSection } from '../../api/client'

interface HelpDrawerProps {
  open: boolean
  onClose: () => void
}

function renderMarkdown(body: string): string {
  // Minimal markdown → HTML for help content
  return body
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/^\| (.+) \|$/gm, (row) => {
      const cells = row
        .slice(1, -1)
        .split('|')
        .map((c) => `<td>${c.trim()}</td>`)
        .join('')
      return `<tr>${cells}</tr>`
    })
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>\n?)+/g, (block) => `<ul>${block}</ul>`)
    .replace(/(<tr>.*<\/tr>\n?)+/g, (block) => `<table>${block}</table>`)
    .replace(/\n{2,}/g, '</p><p>')
    .replace(/^(?!<[a-z])(.+)$/gm, '$1')
}

export function HelpDrawer({ open, onClose }: HelpDrawerProps) {
  const [topics, setTopics] = useState<HelpTopic[]>([])
  const [selectedTopic, setSelectedTopic] = useState<HelpTopic | null>(null)
  const [selectedSection, setSelectedSection] = useState<{ topicId: string; sectionId: string } | null>(null)
  const [sectionContent, setSectionContent] = useState<HelpSection | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open && topics.length === 0) {
      api.getHelpTopics().then(({ topics }) => setTopics(topics))
    }
  }, [open, topics.length])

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

  if (!open) return null

  const labelStyle: React.CSSProperties = {
    fontFamily: 'var(--font-mono)',
    fontSize: '9px',
    letterSpacing: '0.1em',
    color: 'var(--accent)',
    textTransform: 'uppercase',
  }

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 8998,
          background: 'rgba(0,0,0,0.4)',
        }}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <div
        role="dialog"
        aria-label="Help & documentation"
        aria-modal="true"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: '420px',
          maxWidth: '100vw',
          zIndex: 8999,
          background: 'var(--bg-secondary)',
          borderLeft: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-8px 0 32px rgba(0,0,0,0.6)',
        }}
      >
        {/* Drawer header */}
        <div
          style={{
            padding: '18px 20px',
            borderBottom: '1px solid var(--border-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <div>
            <div style={labelStyle}>Help & Documentation</div>
            <div
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '18px',
                color: 'var(--text-primary)',
                fontWeight: 400,
                marginTop: '3px',
              }}
            >
              User Guide
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close help drawer"
            style={{
              width: '32px',
              height: '32px',
              background: 'none',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-secondary)',
              fontFamily: 'var(--font-ui)',
              fontSize: '16px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ×
          </button>
        </div>

        {/* Body — split: topic list + section content */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Left: topic + section nav */}
          <div
            style={{
              width: '160px',
              flexShrink: 0,
              borderRight: '1px solid var(--border-light)',
              overflowY: 'auto',
              padding: '12px 0',
            }}
          >
            {topics.length === 0 ? (
              <div style={{ padding: '12px 16px', fontFamily: 'var(--font-body)', fontSize: '12px', color: 'var(--text-muted)' }}>
                Loading…
              </div>
            ) : (
              topics.map((topic) => (
                <div key={topic.id}>
                  <button
                    onClick={() => setSelectedTopic(selectedTopic?.id === topic.id ? null : topic)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '8px 16px',
                      background: selectedTopic?.id === topic.id ? 'var(--bg-tertiary)' : 'none',
                      border: 'none',
                      borderLeft: selectedTopic?.id === topic.id ? '2px solid var(--accent)' : '2px solid transparent',
                      color: selectedTopic?.id === topic.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                      fontFamily: 'var(--font-ui)',
                      fontSize: '12px',
                      fontWeight: 600,
                      letterSpacing: '0.03em',
                      cursor: 'pointer',
                    }}
                  >
                    {topic.title}
                  </button>
                  {selectedTopic?.id === topic.id &&
                    topic.sections.map((section) => (
                      <button
                        key={section.id}
                        onClick={() => loadSection(topic.id, section.id)}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '6px 16px 6px 24px',
                          background:
                            selectedSection?.topicId === topic.id && selectedSection?.sectionId === section.id
                              ? 'var(--accent-glow)'
                              : 'none',
                          border: 'none',
                          color:
                            selectedSection?.topicId === topic.id && selectedSection?.sectionId === section.id
                              ? 'var(--accent)'
                              : 'var(--text-muted)',
                          fontFamily: 'var(--font-ui)',
                          fontSize: '11px',
                          cursor: 'pointer',
                          lineHeight: 1.4,
                        }}
                      >
                        {section.title}
                      </button>
                    ))}
                </div>
              ))
            )}
          </div>

          {/* Right: section content */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '20px',
            }}
          >
            {loading && (
              <div style={{ fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--text-muted)' }}>
                Loading…
              </div>
            )}
            {!loading && !sectionContent && !selectedTopic && (
              <div>
                <div style={labelStyle}>Overview</div>
                <p
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '14px',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.7,
                    marginTop: '10px',
                  }}
                >
                  Select a topic from the left to browse documentation. You can also visit the full{' '}
                  <a href="/guide" style={{ color: 'var(--accent)' }}>
                    User Guide
                  </a>{' '}
                  for a complete reference.
                </p>
                <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {topics.map((topic) => (
                    <button
                      key={topic.id}
                      onClick={() => setSelectedTopic(topic)}
                      style={{
                        textAlign: 'left',
                        padding: '12px 14px',
                        background: 'var(--bg-tertiary)',
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-md)',
                        cursor: 'pointer',
                      }}
                    >
                      <div
                        style={{
                          fontFamily: 'var(--font-ui)',
                          fontSize: '13px',
                          fontWeight: 600,
                          color: 'var(--text-primary)',
                          marginBottom: '4px',
                        }}
                      >
                        {topic.title}
                      </div>
                      <div style={{ fontFamily: 'var(--font-body)', fontSize: '12px', color: 'var(--text-secondary)' }}>
                        {topic.summary}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {!loading && !sectionContent && selectedTopic && (
              <div>
                <div style={labelStyle}>{selectedTopic.title}</div>
                <p
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '14px',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.7,
                    marginTop: '8px',
                    marginBottom: '20px',
                  }}
                >
                  {selectedTopic.summary}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {selectedTopic.sections.map((section) => (
                    <button
                      key={section.id}
                      onClick={() => loadSection(selectedTopic.id, section.id)}
                      style={{
                        textAlign: 'left',
                        padding: '10px 14px',
                        background: 'var(--bg-tertiary)',
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--text-secondary)',
                        fontFamily: 'var(--font-ui)',
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <span style={{ color: 'var(--accent)' }}>›</span>
                      {section.title}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {!loading && sectionContent && (
              <div>
                <div style={labelStyle}>{selectedTopic?.title ?? ''}</div>
                <h2
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '20px',
                    fontWeight: 400,
                    color: 'var(--text-primary)',
                    marginTop: '8px',
                    marginBottom: '16px',
                  }}
                >
                  {sectionContent.title}
                </h2>
                <div
                  className="help-content"
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(sectionContent.body) }}
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '14px',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.75,
                  }}
                />
                <div
                  style={{
                    marginTop: '24px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '9px',
                    color: 'var(--text-muted)',
                    letterSpacing: '0.06em',
                  }}
                >
                  Updated {new Date(sectionContent.updatedAt).toLocaleDateString()}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '12px 20px',
            borderTop: '1px solid var(--border-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
            Central Cortex User Guide
          </span>
          <a
            href="/guide"
            style={{
              fontFamily: 'var(--font-ui)',
              fontSize: '11px',
              color: 'var(--accent)',
              textDecoration: 'none',
              letterSpacing: '0.04em',
            }}
          >
            Full guide →
          </a>
        </div>
      </div>
    </>
  )
}
