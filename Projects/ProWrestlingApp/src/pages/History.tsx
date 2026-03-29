const TIMELINE_EVENTS = [
  { year: 1948, event: 'National Wrestling Alliance (NWA) founded', org: 'NWA', importance: 'high' },
  { year: 1963, event: 'WWWF (later WWF/WWE) established under Capitol Wrestling Corporation', org: 'WWE', importance: 'high' },
  { year: 1972, event: 'Ric Flair debuts — begins 40-year career', org: 'NWA', importance: 'medium' },
  { year: 1982, event: 'Vince McMahon Jr. purchases WWF from his father, begins national expansion', org: 'WWE', importance: 'high' },
  { year: 1983, event: 'Hulk Hogan wins WWF Championship — Hulkamania begins', org: 'WWE', importance: 'high' },
  { year: 1985, event: 'WrestleMania I at MSG — defines modern pay-per-view era', org: 'WWE', importance: 'high' },
  { year: 1985, event: 'Jim Crockett Promotions launches the Starrcade tradition', org: 'NWA', importance: 'medium' },
  { year: 1988, event: 'Clash of the Champions I counters WrestleMania IV — Monday Night Wars prelude', org: 'NWA', importance: 'medium' },
  { year: 1989, event: 'WCW formed from NWA properties under Ted Turner\'s ownership', org: 'WCW', importance: 'high' },
  { year: 1992, event: 'Extreme Championship Wrestling (ECW) born from Tri-State Wrestling Alliance', org: 'ECW', importance: 'high' },
  { year: 1993, event: 'Brett Hart defeats Ric Flair — becomes first Canadian WWF Champion', org: 'WWE', importance: 'medium' },
  { year: 1994, event: 'Diesel (Kevin Nash) wins WWF title in 8 seconds — record shortest time', org: 'WWE', importance: 'low' },
  { year: 1995, event: 'Monday Night Wars begin — WCW Nitro premieres opposite WWF Raw', org: 'WCW', importance: 'high' },
  { year: 1996, event: 'Hulk Hogan turns heel at Bash at the Beach — nWo forms, changes wrestling forever', org: 'WCW', importance: 'high' },
  { year: 1996, event: 'Steve Austin wins King of the Ring, delivers "Austin 3:16" promo', org: 'WWE', importance: 'high' },
  { year: 1997, event: 'Montreal Screwjob — Bret Hart screwed live on PPV', org: 'WWE', importance: 'high' },
  { year: 1997, event: 'D-Generation X forms — begins WWF\'s attitude era shift', org: 'WWE', importance: 'high' },
  { year: 1997, event: 'Goldberg debuts — begins 173-0 undefeated streak', org: 'WCW', importance: 'high' },
  { year: 1998, event: 'WrestleMania XIV — Austin wins WWF title, Attitude Era officially begins', org: 'WWE', importance: 'high' },
  { year: 1998, event: 'Mick Foley thrown off Hell in a Cell — "Good God Almighty!" moment', org: 'WWE', importance: 'high' },
  { year: 1998, event: 'WCW Goldberg defeats Hulk Hogan for WCW World title on free TV — 40M viewers', org: 'WCW', importance: 'high' },
  { year: 1999, event: 'WWF Raw consistently beats WCW Nitro in ratings — war turns', org: 'WWE', importance: 'high' },
  { year: 1999, event: 'WCW\'s creative chaos accelerates decline — Russo/Ferrara era begins', org: 'WCW', importance: 'high' },
  { year: 2000, event: 'ECW goes national on TNN — brief television golden era', org: 'ECW', importance: 'medium' },
  { year: 2001, event: 'ECW files for bankruptcy — closes January 2001', org: 'ECW', importance: 'high' },
  { year: 2001, event: 'WCW purchased by WWE for $4.2M — Monday Night Wars over', org: 'WCW', importance: 'high' },
  { year: 2002, event: 'WWE Undisputed Championship created — RAW/SmackDown brand split', org: 'WWE', importance: 'medium' },
  { year: 2019, event: 'AEW (All Elite Wrestling) founded — first true WWE competitor since WCW', org: 'AEW', importance: 'high' },
  { year: 2020, event: 'WWE ThunderDome era during COVID-19 — empty arenas with virtual crowds', org: 'WWE', importance: 'medium' },
]

const ORG_COLORS: Record<string, string> = {
  NWA: '#FFD700',
  WWE: '#CC0000',
  WCW: '#00BFFF',
  ECW: '#FF2200',
  AEW: '#FFD700',
}

export default function History() {
  return (
    <div className="pwh-container pwh-main animate-in">
      <div className="section-header">
        <h2>Pro Wrestling History</h2>
      </div>

      <p style={{ color: '#888', marginBottom: 28, fontSize: '0.9rem' }}>
        Key moments, milestones, and turning points from 1948 to present.
        <span style={{ color: 'var(--primary)', marginLeft: 8 }}>Phase 3 will add interactive D3 timeline visualization.</span>
      </p>

      <div style={{ position: 'relative', paddingLeft: 24 }}>
        {/* Vertical timeline line */}
        <div style={{
          position: 'absolute',
          left: 6,
          top: 0,
          bottom: 0,
          width: 2,
          background: 'linear-gradient(180deg, var(--primary), transparent)',
          opacity: 0.4,
        }} />

        {TIMELINE_EVENTS.map((item, i) => (
          <div key={i} style={{
            position: 'relative',
            marginBottom: 16,
            paddingLeft: 24,
          }}>
            {/* Timeline dot */}
            <div style={{
              position: 'absolute',
              left: -18,
              top: 6,
              width: item.importance === 'high' ? 12 : 8,
              height: item.importance === 'high' ? 12 : 8,
              borderRadius: '50%',
              background: ORG_COLORS[item.org] || 'var(--primary)',
              border: `2px solid ${ORG_COLORS[item.org] || 'var(--primary)'}`,
              boxShadow: item.importance === 'high' ? `0 0 8px ${ORG_COLORS[item.org] || 'var(--primary)'}` : 'none',
            }} />

            <div className={`card ${item.importance === 'high' ? '' : ''}`} style={{
              padding: '12px 16px',
              opacity: item.importance === 'low' ? 0.75 : 1,
              borderLeft: item.importance === 'high' ? `3px solid ${ORG_COLORS[item.org] || 'var(--primary)'}` : '1px solid var(--border)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '1rem',
                    color: ORG_COLORS[item.org] || 'var(--primary)',
                    fontWeight: 700,
                  }}>{item.year}</span>
                  <span style={{
                    background: ORG_COLORS[item.org] ? `${ORG_COLORS[item.org]}22` : 'transparent',
                    border: `1px solid ${ORG_COLORS[item.org] || '#666'}`,
                    color: ORG_COLORS[item.org] || '#888',
                    fontSize: '0.65rem',
                    fontFamily: 'var(--font-heading)',
                    padding: '1px 6px',
                    borderRadius: 2,
                    letterSpacing: '0.08em',
                  }}>{item.org}</span>
                </div>
                {item.importance === 'high' && (
                  <span style={{ color: ORG_COLORS[item.org], fontSize: '0.7rem', fontFamily: 'var(--font-heading)', letterSpacing: '0.08em' }}>KEY EVENT</span>
                )}
              </div>
              <p style={{ color: item.importance === 'high' ? 'var(--text)' : '#999', fontSize: '0.88rem', lineHeight: 1.5 }}>
                {item.event}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
