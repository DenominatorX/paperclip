const EVENTS = [
  {
    name: 'WrestleMania XV',
    date: 'March 28, 1999',
    location: 'First Union Center, Philadelphia, PA',
    org: 'WWF',
    attendance: '20,276',
    card: [
      { match: 'Al Snow def. Bob Holly', title: null },
      { match: 'Billy Gunn def. Road Dogg', title: 'Hardcore Championship' },
      { match: 'Hardcore Holly def. Al Snow', title: 'Hardcore Championship' },
      { match: 'Owen Hart & Jeff Jarrett def. D\'Lo Brown & Mark Henry', title: 'Tag Team Championship' },
      { match: 'Kane def. Triple H', title: null },
      { match: 'Sable def. Tori', title: 'Women\'s Championship' },
      { match: 'Shane McMahon def. X-Pac', title: 'European Championship' },
      { match: 'Ken Shamrock def. Bradshaw', title: 'Intercontinental Championship' },
      { match: 'Undertaker def. Big Boss Man', title: null },
      { match: 'Steve Austin def. The Rock (c)', title: 'WWF Championship' },
    ]
  },
  {
    name: 'Uncensored 1999',
    date: 'March 14, 1999',
    location: 'Freedom Hall, Louisville, KY',
    org: 'WCW',
    attendance: '9,474',
    card: [
      { match: 'Disco Inferno def. Hak & Bam Bam Bigelow', title: 'Hardcore Triple Threat' },
      { match: 'Rey Mysterio Jr. def. Kidman', title: 'WCW Cruiserweight Championship' },
      { match: 'Mikey Whipwreck def. Van Hammer', title: null },
      { match: 'Booker T def. Stevie Ray', title: null },
      { match: 'DDP & Bam Bam def. Raven & Perry Saturn', title: 'WCW Tag Team Championship' },
      { match: 'Scott Steiner def. Booker T', title: 'WCW Television Championship' },
      { match: 'Roddy Piper def. Goldberg', title: 'No DQ (controversial)' },
      { match: 'Ric Flair def. Hulk Hogan', title: 'Falls Count Anywhere' },
    ]
  },
  {
    name: 'ECW Hardcore Heaven 1999',
    date: 'May 16, 1999',
    location: 'Cyberzone Entertainment, Poughkeepsie, NY',
    org: 'ECW',
    attendance: '2,500',
    card: [
      { match: 'Little Spike Dudley def. Super Nova', title: null },
      { match: 'Rob Van Dam def. Jerry Lynn', title: 'ECW TV Championship' },
      { match: 'Balls Mahoney def. Axl Rotten', title: null },
      { match: 'Tommy Dreamer & Raven def. The Dudley Boyz', title: 'ECW Tag Team Championship' },
      { match: 'Tazz def. Tajiri', title: 'ECW World TV Title Defense' },
      { match: 'Shane Douglas def. Chris Candido', title: null },
      { match: 'Tazz def. Sabu', title: 'ECW World Heavyweight Championship' },
    ]
  },
]

export default function Results() {
  return (
    <div className="pwh-container pwh-main animate-in">
      <div className="section-header">
        <h2>Event Results</h2>
      </div>

      {EVENTS.map((event, i) => (
        <div key={i} className="card" style={{ marginBottom: 24, borderLeft: '4px solid var(--primary)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
            <div>
              <span className="badge" style={{ marginRight: 10 }}>{event.org}</span>
              <h3 style={{ display: 'inline', fontSize: '1.2rem' }}>{event.name}</h3>
            </div>
            <div style={{ textAlign: 'right', fontSize: '0.78rem', color: '#888' }}>
              <div>{event.date}</div>
              <div>{event.location}</div>
              <div>Attendance: {event.attendance}</div>
            </div>
          </div>

          <div>
            {event.card.map((match, j) => (
              <div key={j} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '8px 0',
                borderBottom: j < event.card.length - 1 ? '1px solid var(--border)' : 'none',
                gap: 16,
              }}>
                <div style={{ fontSize: '0.88rem', color: 'var(--text)' }}>{match.match}</div>
                {match.title && (
                  <div style={{
                    background: 'color-mix(in srgb, var(--primary) 15%, transparent)',
                    border: '1px solid var(--primary)',
                    borderRadius: 2,
                    padding: '2px 8px',
                    fontSize: '0.65rem',
                    fontFamily: 'var(--font-heading)',
                    color: 'var(--primary)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    whiteSpace: 'nowrap',
                  }}>{match.title}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
