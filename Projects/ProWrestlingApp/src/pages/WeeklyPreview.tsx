const WEEKLY_SHOWS = [
  {
    show: 'Monday Night RAW',
    network: 'USA Network',
    time: 'Monday 9/8c',
    org: 'WWF',
    nextDate: 'April 5, 1999',
    preview: [
      { type: 'match', desc: 'Stone Cold Steve Austin opens RAW as NEW WWF Champion following WrestleMania XV victory' },
      { type: 'match', desc: 'The Rock challenges Austin — will the People\'s Champion invoke his rematch clause?' },
      { type: 'segment', desc: 'DX Reunion rumored — Shawn Michaels expected to appear' },
      { type: 'match', desc: 'Undertaker vs. Big Boss Man — Ministry of Darkness continues' },
      { type: 'segment', desc: 'Vince McMahon addressed post-WrestleMania — Corporate Ministry fallout' },
    ]
  },
  {
    show: 'WCW Monday Nitro',
    network: 'TNT',
    time: 'Monday 8/7c',
    org: 'WCW',
    nextDate: 'April 5, 1999',
    preview: [
      { type: 'match', desc: 'Goldberg returns after attack — WHO IS BEHIND THE AMBUSH?' },
      { type: 'match', desc: 'Ric Flair celebrates WCW Title victory — nWo response expected' },
      { type: 'segment', desc: 'Sting confronts Hogan about Hollywood nWo\'s future direction' },
      { type: 'match', desc: 'Cruiserweight Championship Match: Rey Mysterio vs. Kidman II' },
      { type: 'match', desc: 'Diamond Dallas Page and Bam Bam Bigelow Tag Title defense' },
    ]
  },
  {
    show: 'ECW Hardcore TV',
    network: 'Various regional syndication',
    time: 'Varies by market',
    org: 'ECW',
    nextDate: 'April 6, 1999',
    preview: [
      { type: 'match', desc: 'TAZZ defends ECW World Title — who dares to challenge the Human Suplex Machine?' },
      { type: 'match', desc: 'RVD vs. Jerry Lynn III — their series continues to steal the show' },
      { type: 'segment', desc: 'Paul Heyman\'s open challenge to WCW and WWF — ECW fights back' },
      { type: 'match', desc: 'Sabu in no-holds-barred action — tables, chairs, ladders' },
      { type: 'match', desc: 'Balls Mahoney & Axl Rotten vs. Full Blooded Italians' },
    ]
  },
  {
    show: 'WWF SmackDown!',
    network: 'UPN',
    time: 'Thursday 8/7c',
    org: 'WWF',
    nextDate: 'April 8, 1999',
    preview: [
      { type: 'match', desc: 'TAG TEAM CHAOS: Acolytes make first title defense' },
      { type: 'match', desc: 'Chris Jericho Y2J challenge — Countdown has begun' },
      { type: 'segment', desc: 'Corporate Ministry holds dark ceremony — Undertaker\'s power grows' },
      { type: 'match', desc: 'Ken Shamrock Intercontinental Title defense' },
      { type: 'match', desc: 'Test vs. Shane McMahon — European Championship storyline continues' },
    ]
  },
]

export default function WeeklyPreview() {
  return (
    <div className="pwh-container pwh-main animate-in">
      <div className="section-header">
        <h2>Weekly Preview</h2>
      </div>

      <p style={{ color: '#888', marginBottom: 24, fontSize: '0.9rem' }}>
        Upcoming matches, segments, and angles for all major weekly television programming.
      </p>

      <div className="grid-2">
        {WEEKLY_SHOWS.map((show, i) => (
          <div key={i} className="card" style={{ borderTop: '3px solid var(--primary)' }}>
            <div style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: 4 }}>{show.show}</h3>
                <span className="badge">{show.org}</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#666' }}>
                {show.network} · {show.time}
              </div>
              <div style={{
                fontSize: '0.8rem',
                color: 'var(--primary)',
                fontFamily: 'var(--font-heading)',
                marginTop: 4,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}>
                Next: {show.nextDate}
              </div>
            </div>

            <div>
              {show.preview.map((item, j) => (
                <div key={j} style={{
                  display: 'flex',
                  gap: 10,
                  padding: '8px 0',
                  borderBottom: j < show.preview.length - 1 ? '1px solid var(--border)' : 'none',
                  alignItems: 'flex-start',
                }}>
                  <span style={{
                    color: item.type === 'match' ? 'var(--primary)' : 'var(--accent)',
                    fontFamily: 'var(--font-heading)',
                    fontSize: '0.65rem',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    width: 54,
                    flexShrink: 0,
                    marginTop: 2,
                  } as React.CSSProperties}>
                    {item.type === 'match' ? '⚡ MATCH' : '🎤 SEG'}
                  </span>
                  <span style={{ fontSize: '0.85rem', color: '#bbb', lineHeight: 1.4 }}>{item.desc}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
