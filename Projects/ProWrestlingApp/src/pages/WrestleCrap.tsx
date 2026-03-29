const CRAP_ENTRIES = [
  {
    name: 'The Gobbledy Gooker',
    org: 'WWF',
    year: '1990',
    rating: 5,
    summary: 'Vince McMahon hyped a massive egg at Survivor Series for weeks. The crowd anticipated something extraordinary. What hatched? A man in a giant turkey costume named the Gobbledy Gooker, who danced with Mean Gene Okerlund to Thanksgiving music. Crowd booed mercilessly. One of the most infamous debut moments in wrestling history.',
    perpetrator: 'Hector Guerrero as the Gooker',
    fallout: 'Immediate burial. Never seen on TV again after one appearance.',
  },
  {
    name: 'The Shockmaster',
    org: 'WCW',
    year: '1993',
    rating: 5,
    summary: 'Fred Ottman was unveiled as a mysterious new enforcer for the WCW babyface team at Fall Brawl. He was supposed to crash through a wall dramatically. Instead, he tripped over the wall rubble, fell flat on his face, and knocked his glittery Stormtrooper helmet clean off. Ric Flair audibly muttered "Oh God" on live TV. The entire segment dissolved into chaos.',
    perpetrator: 'Fred Ottman / Ole Anderson booking',
    fallout: 'Became an instant meme before memes existed. Character was quietly dropped.',
  },
  {
    name: 'David Arquette: WCW World Champion',
    org: 'WCW',
    year: '2000',
    rating: 5,
    summary: 'In a baffling attempt to promote the film "Ready to Rumble," WCW granted their most prestigious title to actor David Arquette after he won a tag team match alongside Diamond Dallas Page. Arquette himself hated the decision and later said it was wrong. The belt had been held by legends like Ric Flair, Sting, and Goldberg. The title run lasted 11 days.',
    perpetrator: 'Eric Bischoff / Hollywood crossover booking',
    fallout: 'Widely credited as one of the final nails in WCW\'s coffin. WCW folded in 2001.',
  },
  {
    name: 'The Yeti',
    org: 'WCW',
    year: '1995',
    rating: 4,
    summary: 'A giant block of ice appeared for weeks on WCW programming, teasing the emergence of "The Yeti." When it thawed at Halloween Havoc, what emerged was... a man wrapped head-to-toe in toilet paper mummy bandages. He proceeded to hug Hulk Hogan from behind while Giant held him from the front. Legendary commentator Bobby Heenan had no idea what to say.',
    perpetrator: 'Ron Reis / Halloween Havoc creative team',
    fallout: 'Repurposed as "Super Giant Ninja." Never mentioned again.',
  },
  {
    name: 'Vince McMahon: Illegitimate Son Angle',
    org: 'WWE',
    year: '2007',
    rating: 4,
    summary: 'WWE spent weeks teasing a shocking reveal about Vince McMahon having an illegitimate son. The reveal? Mr. Kennedy... who was then immediately changed to Hornswoggle the leprechaun for no discernible reason. One of the most confusing bait-and-switches in TV history. Kennedy was quietly removed from the angle after real-world issues.',
    perpetrator: 'Vince McMahon creative',
    fallout: 'Hornswoggle was "son" for months. Nobody watched.',
  },
  {
    name: 'The Judy Bagwell on a Forklift Match',
    org: 'WCW',
    year: '2000',
    rating: 5,
    summary: 'In a moment of true television insanity, WCW broadcast a match where Judy Bagwell — Buff Bagwell\'s actual mother — was strapped to a forklift, and the loser\'s mother would be elevated on said forklift. Nobody has ever explained who thought this was a good idea. The forklift was, indeed, operated during the match.',
    perpetrator: 'Tony Schiavone reading this with a straight face',
    fallout: 'WCW folded five months later.',
  },
  {
    name: 'Beaver Cleavage',
    org: 'WWF',
    year: '1999',
    rating: 3,
    summary: 'The WWF introduced Mosh from The Headbangers as "Beaver Cleavage," a Leave It To Beaver parody character who appeared in overly-suggestive skits with "Mrs. Cleavage." The character was so universally despised it was dropped almost immediately, and the WWF turned it into a meta-commentary where Mosh himself refused to continue the gimmick in character.',
    perpetrator: 'Vince Russo',
    fallout: 'Dropped within weeks. Mosh returned as himself.',
  },
  {
    name: 'The Kennel from Hell Match',
    org: 'WWF',
    year: '1999',
    rating: 5,
    summary: 'Al Snow faced Big Boss Man inside a steel cage, inside Hell in a Cell, surrounded by attack dogs. The twist: the dogs were clearly trained and docile, and spent the entire match ignoring the wrestlers to defecate on the canvas and wander around. The intended menace became a comedy of bored dogs.',
    perpetrator: 'WWF creative / Unforgiven 1999',
    fallout: 'Universally agreed to be one of the worst matches ever devised.',
  },
]

export default function WrestleCrap() {
  return (
    <div className="pwh-container pwh-main animate-in">
      <div className="section-header">
        <h2>WrestleCrap Hall of Infamy</h2>
      </div>
      <p style={{ color: '#888', marginBottom: 28, fontSize: '0.95rem', lineHeight: 1.6 }}>
        Celebrating the worst, most baffling, and most gloriously terrible moments in professional wrestling history.
        Some of these are so bad, they're almost good. Almost.
      </p>

      {CRAP_ENTRIES.map((entry, i) => (
        <div key={i} className="card" style={{ marginBottom: 20, borderLeft: '4px solid var(--primary)', position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
            <div>
              <span className="badge" style={{ marginRight: 8 }}>{entry.org}</span>
              <span style={{ fontSize: '0.75rem', color: '#666', marginRight: 12 }}>{entry.year}</span>
              <h3 style={{ display: 'inline', fontSize: '1.1rem' }}>{entry.name}</h3>
            </div>
            <div style={{ display: 'flex', gap: 3 }}>
              {Array.from({ length: entry.rating }).map((_, j) => (
                <span key={j} style={{ color: '#CC0000', fontSize: '1rem' }}>💩</span>
              ))}
            </div>
          </div>

          <p style={{ color: '#aaa', lineHeight: 1.7, marginBottom: 12, fontSize: '0.9rem' }}>{entry.summary}</p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: '0.8rem' }}>
            <div>
              <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-heading)', textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.06em' }}>Perpetrator: </span>
              <span style={{ color: '#888' }}>{entry.perpetrator}</span>
            </div>
            <div>
              <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-heading)', textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.06em' }}>Fallout: </span>
              <span style={{ color: '#888' }}>{entry.fallout}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
