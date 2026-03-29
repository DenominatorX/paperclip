const ROSTERS: Record<string, { name: string; role: string; era: string; finisher: string; titles: string }[]> = {
  WWF: [
    { name: 'Stone Cold Steve Austin', role: 'Babyface / World Champion', era: '1997–2003', finisher: 'Stone Cold Stunner', titles: 'WWF Championship ×6' },
    { name: 'The Rock', role: 'Heel / People\'s Champion', era: '1996–2003', finisher: 'Rock Bottom, People\'s Elbow', titles: 'WWF Championship ×8' },
    { name: 'The Undertaker', role: 'Tweener / Legend', era: '1990–2020', finisher: 'Tombstone Piledriver, Last Ride', titles: 'WWF Championship ×4' },
    { name: 'Triple H', role: 'Heel / Cerebral Assassin', era: '1995–2022', finisher: 'Pedigree', titles: 'WWF Championship ×13' },
    { name: 'Mankind / Mick Foley', role: 'Tweener / Legend', era: '1996–2000', finisher: 'Mandible Claw, DDT', titles: 'WWF Championship ×3' },
    { name: 'Shawn Michaels', role: 'Babyface / Heartbreak Kid', era: '1988–2010', finisher: 'Sweet Chin Music', titles: 'WWF Championship ×4' },
    { name: 'Kurt Angle', role: 'Heel / Olympic Hero', era: '1999–2006', finisher: 'Angle Slam, Ankle Lock', titles: 'WWF Championship ×6' },
    { name: 'Chris Jericho', role: 'Heel / Y2J', era: '1999–2018', finisher: 'Walls of Jericho, Lionsault', titles: 'WWF Undisputed ×1' },
  ],
  WCW: [
    { name: 'Goldberg', role: 'Babyface / Undefeated Monster', era: '1997–2000', finisher: 'Spear, Jackhammer', titles: 'WCW World ×1, US ×1' },
    { name: 'Hulk Hogan (nWo)', role: 'Heel / Hollywood Hogan', era: '1994–2000', finisher: 'Leg Drop of Doom', titles: 'WCW World ×6' },
    { name: 'Sting', role: 'Babyface / Icon', era: '1987–2015', finisher: 'Scorpion Deathlock, Stinger Splash', titles: 'WCW World ×6' },
    { name: 'Ric Flair', role: 'Heel / Nature Boy', era: '1972–2011', finisher: 'Figure Four Leglock', titles: 'NWA/WCW World ×16' },
    { name: 'Scott Hall (Razor Ramon)', role: 'Heel / nWo Bad Guy', era: '1992–2002', finisher: 'Outsider\'s Edge', titles: 'WCW Tag ×5' },
    { name: 'Kevin Nash (Diesel)', role: 'Heel / Big Sexy', era: '1993–2004', finisher: 'Jackknife Powerbomb', titles: 'WCW World ×1' },
    { name: 'Rey Mysterio Jr.', role: 'Babyface / 619', era: '1996–2000', finisher: '619, West Coast Pop', titles: 'WCW Cruiserweight ×2' },
    { name: 'Diamond Dallas Page', role: 'Babyface / Self-Made Man', era: '1991–2001', finisher: 'Diamond Cutter', titles: 'WCW World ×3' },
  ],
  ECW: [
    { name: 'Tazz', role: 'Heel / Human Suplex Machine', era: '1993–1999', finisher: 'Tazzmission', titles: 'ECW World ×1, TV ×4' },
    { name: 'Sabu', role: 'Tweener / Suicidal Homicidal Genocidal', era: '1992–2000', finisher: 'Arabian Facebuster, Triple Jump Moonsault', titles: 'ECW TV ×1' },
    { name: 'The Sandman', role: 'Babyface / Hardcore Legend', era: '1993–2000', finisher: 'White Russian Legsweep, DDT on beer can', titles: 'ECW World ×5' },
    { name: 'Tommy Dreamer', role: 'Babyface / Heart and Soul of ECW', era: '1992–2001', finisher: 'Dreamer Driver, DDT', titles: 'ECW World ×1' },
    { name: 'Rob Van Dam', role: 'Babyface / Mr. Monday Night', era: '1996–2001', finisher: 'Five Star Frog Splash, Van Terminator', titles: 'ECW TV ×23' },
    { name: 'Shane Douglas', role: 'Heel / Franchise Player', era: '1991–2000', finisher: 'Pittsburgh Plunge', titles: 'ECW World ×3' },
  ],
}

export default function Rosters() {
  return (
    <div className="pwh-container pwh-main animate-in">
      <div className="section-header">
        <h2>Rosters by Organization</h2>
      </div>

      {Object.entries(ROSTERS).map(([org, wrestlers]) => (
        <div key={org} style={{ marginBottom: 40 }}>
          <h3 style={{ marginBottom: 16, borderLeft: '4px solid var(--primary)', paddingLeft: 12 }}>{org} Roster</h3>
          <div className="grid-2">
            {wrestlers.map((w, i) => (
              <div key={i} className="card">
                <h4 style={{ color: 'var(--primary)', marginBottom: 4 }}>{w.name}</h4>
                <div className="badge" style={{ marginBottom: 8, fontSize: '0.65rem' }}>{w.role}</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: '0.8rem', color: '#888' }}>
                  <div><strong style={{ color: 'var(--accent)' }}>Era:</strong> {w.era}</div>
                  <div><strong style={{ color: 'var(--accent)' }}>Finisher:</strong> {w.finisher}</div>
                  <div style={{ gridColumn: '1/-1' }}><strong style={{ color: 'var(--accent)' }}>Titles:</strong> {w.titles}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
