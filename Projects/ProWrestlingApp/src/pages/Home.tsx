import { useTheme } from '../contexts/ThemeContext'

const HEADLINE_NEWS = [
  {
    headline: 'STONE COLD STUNS THE BOSS: AUSTIN vs. McMahon Rivalry EXPLODES',
    org: 'WWF',
    date: 'March 28, 1999',
    summary: 'In an unforgettable segment on Monday Night RAW, "Stone Cold" Steve Austin delivered a Stone Cold Stunner to WWE Chairman Vince McMahon for the 23rd time, sending the capacity crowd into a frenzy at Madison Square Garden.',
    tag: 'Breaking',
  },
  {
    headline: 'GOLDBERG\'S UNDEFEATED STREAK REACHES 173: WHO\'S NEXT?',
    org: 'WCW',
    date: 'March 21, 1999',
    summary: 'Bill Goldberg continued his unprecedented undefeated streak on WCW Monday Nitro, dispatching Scott Norton with a devastating Jackhammer in under 90 seconds. WCW management has yet to announce a legitimate challenger.',
    tag: 'Streak Watch',
  },
  {
    headline: 'BRET "HIT MAN" HART SPEAKS OUT ON MONTREAL SCREWJOB',
    org: 'Exclusive',
    date: 'March 14, 1999',
    summary: 'In an exclusive interview, Bret Hart breaks his silence on the events of Survivor Series 1997, detailing what he claims was a systematic betrayal orchestrated at the highest levels of the WWF.',
    tag: 'Exclusive',
  },
  {
    headline: 'ECW\'s SABU CLEARED TO COMPETE AFTER INJURY SCARE',
    org: 'ECW',
    date: 'March 10, 1999',
    summary: 'Sabu has been medically cleared to return to action following a shoulder injury sustained during a barbed wire match in Philadelphia. Paul Heyman confirmed the return on ECW\'s official hotline.',
    tag: 'Health',
  },
]

const RESULTS = [
  { show: 'Monday Night RAW', date: 'Mar 29, 1999', location: 'Hartford, CT', main: 'Steve Austin def. The Rock (c) — WWF Championship' },
  { show: 'WCW Nitro', date: 'Mar 29, 1999', location: 'Atlanta, GA', main: 'Goldberg def. Scott Norton — Unification Match' },
  { show: 'ECW Hardcore TV', date: 'Mar 27, 1999', location: 'Philadelphia, PA', main: 'Tazz def. Tommy Dreamer — ECW TV Championship' },
  { show: 'WWF SmackDown!', date: 'Mar 25, 1999', location: 'Knoxville, TN', main: 'Triple H def. Mankind — Non-Title Main Event' },
]

const CHAMPIONS = [
  { title: 'WWF Championship', holder: 'The Rock', since: 'Feb 14, 1999', org: 'WWF' },
  { title: 'WCW World Title', holder: 'Hulk Hogan', since: 'Mar 07, 1999', org: 'WCW' },
  { title: 'ECW World Title', holder: 'Tazz', since: 'Jan 10, 1999', org: 'ECW' },
  { title: 'WWF Intercontinental', holder: 'Road Dogg', since: 'Mar 15, 1999', org: 'WWF' },
  { title: 'WCW US Championship', holder: 'Scott Steiner', since: 'Feb 22, 1999', org: 'WCW' },
  { title: 'WWF Tag Team Titles', holder: 'The Acolytes', since: 'Mar 29, 1999', org: 'WWF' },
]

export default function Home() {
  const { theme } = useTheme()

  return (
    <div className="pwh-container pwh-main animate-in">
      {/* Top Stories */}
      <div className="section-header">
        <h2>Top Stories</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 32 }}>
        {/* Hero story */}
        <div className="card" style={{ borderLeft: `4px solid var(--primary)` }}>
          <div style={{ marginBottom: 8 }}>
            <span className="badge" style={{ marginRight: 8 }}>{HEADLINE_NEWS[0].tag}</span>
            <span style={{ fontSize: '0.75rem', color: '#666', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {HEADLINE_NEWS[0].org} · {HEADLINE_NEWS[0].date}
            </span>
          </div>
          <h2 style={{ fontSize: '1.4rem', marginBottom: 10, lineHeight: 1.2 }}>{HEADLINE_NEWS[0].headline}</h2>
          <p style={{ color: '#aaa', lineHeight: 1.7, fontSize: '1rem' }}>{HEADLINE_NEWS[0].summary}</p>
          <a href="#" style={{ display: 'inline-block', marginTop: 12, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Read More →
          </a>
        </div>

        {/* Side stories */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {HEADLINE_NEWS.slice(1).map((story, i) => (
            <div key={i} className="card" style={{ padding: '14px 16px' }}>
              <div style={{ marginBottom: 4 }}>
                <span className="badge" style={{ fontSize: '0.6rem', marginRight: 6 }}>{story.tag}</span>
                <span style={{ fontSize: '0.65rem', color: '#666' }}>{story.org}</span>
              </div>
              <h4 style={{ fontSize: '0.9rem', lineHeight: 1.3, marginBottom: 4 }}>{story.headline}</h4>
              <p style={{ fontSize: '0.8rem', color: '#888', lineHeight: 1.5 }}>
                {story.summary.substring(0, 100)}...
              </p>
            </div>
          ))}
        </div>
      </div>

      <hr className="pwh-divider--accent pwh-divider" />

      {/* Current Champions */}
      <div className="section-header">
        <h2>Current Champions</h2>
      </div>

      <div className="grid-3" style={{ marginBottom: 32 }}>
        {CHAMPIONS.map((champ, i) => (
          <div key={i} className="card" style={{ textAlign: 'center' }}>
            <div style={{
              fontSize: '2rem',
              marginBottom: 6,
            }}>🏆</div>
            <div className="badge" style={{ marginBottom: 8, fontSize: '0.65rem' }}>{champ.org}</div>
            <h4 style={{ fontSize: '0.9rem', marginBottom: 4, color: 'var(--accent)' }}>{champ.title}</h4>
            <div style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '1.1rem',
              color: 'var(--primary)',
              textTransform: 'uppercase',
              marginBottom: 4,
            }}>{champ.holder}</div>
            <div style={{ fontSize: '0.7rem', color: '#666' }}>Since {champ.since}</div>
          </div>
        ))}
      </div>

      <hr className="pwh-divider" />

      {/* Recent Results */}
      <div className="section-header">
        <h2>Recent Results</h2>
      </div>

      <div style={{ marginBottom: 32 }}>
        {RESULTS.map((result, i) => (
          <div key={i} style={{
            display: 'grid',
            gridTemplateColumns: '160px 140px 1fr',
            gap: 16,
            padding: '14px 0',
            borderBottom: '1px solid var(--border)',
            alignItems: 'center',
          }}>
            <div>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: '0.85rem', color: 'var(--primary)', textTransform: 'uppercase' }}>{result.show}</div>
              <div style={{ fontSize: '0.72rem', color: '#666', marginTop: 2 }}>{result.date}</div>
            </div>
            <div style={{ fontSize: '0.78rem', color: '#888' }}>{result.location}</div>
            <div style={{ fontSize: '0.88rem', color: 'var(--text)' }}>{result.main}</div>
          </div>
        ))}
      </div>

      {/* Theme intro banner */}
      <div style={{
        background: `linear-gradient(135deg, ${theme.bgColor}, color-mix(in srgb, ${theme.primaryColor} 20%, ${theme.bgColor}))`,
        border: `2px solid var(--primary)`,
        borderRadius: 'var(--radius)',
        padding: '24px',
        textAlign: 'center',
        marginTop: 24,
      }}>
        <h3 style={{ marginBottom: 8 }}>You're viewing: {theme.name}</h3>
        <p style={{ color: 'var(--accent)', fontSize: '0.9rem' }}>
          {theme.subtitle} · {theme.era} · {theme.org}
        </p>
        <p style={{ color: '#666', fontSize: '0.8rem', marginTop: 8 }}>
          Use the theme switcher in the header to explore all 6 wrestling eras
        </p>
      </div>
    </div>
  )
}
