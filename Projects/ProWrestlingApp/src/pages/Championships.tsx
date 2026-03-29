const TITLE_HISTORY = [
  {
    title: 'WWF Championship',
    org: 'WWF',
    established: '1963',
    reigns: [
      { holder: 'Hulk Hogan', won: 'Jan 23, 1984', lost: 'Feb 5, 1988', days: 1474, event: 'Madison Square Garden' },
      { holder: 'Andre the Giant', won: 'Feb 5, 1988', lost: 'Feb 5, 1988', days: 1, event: 'The Main Event' },
      { holder: 'Ted DiBiase', won: 'Feb 5, 1988', lost: 'Feb 5, 1988', days: 1, event: 'The Main Event (vacated)' },
      { holder: 'Randy Savage', won: 'Mar 27, 1988', lost: 'Apr 2, 1989', days: 371, event: 'WrestleMania IV' },
      { holder: 'Hulk Hogan', won: 'Apr 2, 1989', lost: 'Apr 1, 1990', days: 364, event: 'WrestleMania V' },
      { holder: 'Ultimate Warrior', won: 'Apr 1, 1990', lost: 'Jan 19, 1991', days: 294, event: 'WrestleMania VI' },
      { holder: 'Sgt. Slaughter', won: 'Jan 19, 1991', lost: 'Mar 24, 1991', days: 64, event: 'Royal Rumble 1991' },
      { holder: 'Hulk Hogan', won: 'Mar 24, 1991', lost: 'Nov 27, 1991', days: 248, event: 'WrestleMania VII' },
      { holder: 'Undertaker', won: 'Nov 27, 1991', lost: 'Dec 3, 1991', days: 6, event: 'Survivor Series 1991' },
      { holder: 'Hulk Hogan', won: 'Dec 3, 1991', lost: 'Apr 5, 1992', days: 124, event: 'This Tuesday in Texas' },
      { holder: 'Ric Flair', won: 'Apr 5, 1992', lost: 'Oct 12, 1992', days: 190, event: 'WrestleMania VIII' },
      { holder: 'Bret Hart', won: 'Oct 12, 1992', lost: 'Apr 4, 1993', days: 173, event: 'Survivor Series 1992' },
      { holder: 'Yokozuna', won: 'Apr 4, 1993', lost: 'Apr 4, 1993', days: 1, event: 'WrestleMania IX' },
      { holder: 'Hulk Hogan', won: 'Apr 4, 1993', lost: 'Jun 13, 1993', days: 70, event: 'WrestleMania IX' },
      { holder: 'Yokozuna', won: 'Jun 13, 1993', lost: 'Mar 20, 1994', days: 280, event: 'King of the Ring 1993' },
      { holder: 'Bret Hart', won: 'Mar 20, 1994', lost: 'Nov 23, 1994', days: 248, event: 'WrestleMania X' },
      { holder: 'Bob Backlund', won: 'Nov 23, 1994', lost: 'Nov 26, 1994', days: 3, event: 'Survivor Series 1994' },
      { holder: 'Diesel (Kevin Nash)', won: 'Nov 26, 1994', lost: 'Nov 19, 1995', days: 358, event: 'MSG Nov 26 1994' },
      { holder: 'Bret Hart', won: 'Nov 19, 1995', lost: 'Mar 31, 1996', days: 133, event: 'Survivor Series 1995' },
      { holder: 'Shawn Michaels', won: 'Mar 31, 1996', lost: 'Nov 23, 1996', days: 237, event: 'WrestleMania XII' },
      { holder: 'Sycho Sid', won: 'Nov 23, 1996', lost: 'Jan 19, 1997', days: 57, event: 'Survivor Series 1996' },
      { holder: 'Shawn Michaels', won: 'Jan 19, 1997', lost: 'Feb 13, 1997', days: 25, event: 'Royal Rumble 1997' },
      { holder: 'Sycho Sid', won: 'Feb 13, 1997', lost: 'Mar 23, 1997', days: 38, event: 'In Your House 13' },
      { holder: 'Undertaker', won: 'Mar 23, 1997', lost: 'Aug 3, 1997', days: 133, event: 'WrestleMania XIII' },
      { holder: 'Bret Hart', won: 'Aug 3, 1997', lost: 'Nov 9, 1997', days: 98, event: 'SummerSlam 1997' },
      { holder: 'Shawn Michaels', won: 'Nov 9, 1997', lost: 'Nov 16, 1997', days: 7, event: 'Survivor Series 1997 (Montreal Screwjob)' },
      { holder: 'Shawn Michaels', won: 'Nov 16, 1997', lost: 'Mar 29, 1998', days: 133, event: 'Raw 11/17/97' },
      { holder: 'Steve Austin', won: 'Mar 29, 1998', lost: 'Jun 28, 1998', days: 91, event: 'WrestleMania XIV' },
      { holder: 'Kane', won: 'Jun 28, 1998', lost: 'Jun 29, 1998', days: 1, event: 'King of the Ring 1998' },
      { holder: 'Steve Austin', won: 'Jun 29, 1998', lost: 'Sep 27, 1998', days: 90, event: 'Raw 6/29/98' },
      { holder: 'Mankind', won: 'Sep 27, 1998', lost: 'Oct 5, 1998', days: 8, event: 'Raw 9/27/98' },
      { holder: 'Steve Austin', won: 'Oct 5, 1998', lost: 'Nov 15, 1998', days: 41, event: 'Raw 10/5/98' },
      { holder: 'The Rock', won: 'Nov 15, 1998', lost: 'Jan 4, 1999', days: 50, event: 'Survivor Series 1998' },
      { holder: 'Mankind', won: 'Jan 4, 1999', lost: 'Jan 10, 1999', days: 6, event: 'Raw 1/4/99' },
      { holder: 'The Rock', won: 'Jan 10, 1999', lost: 'Jan 24, 1999', days: 14, event: 'Raw 1/10/99' },
      { holder: 'Mankind', won: 'Jan 24, 1999', lost: 'Feb 14, 1999', days: 21, event: 'Royal Rumble 1999' },
      { holder: 'The Rock', won: 'Feb 14, 1999', lost: 'Mar 29, 1999', days: 43, event: 'St. Valentine\'s Day Massacre' },
      { holder: 'Steve Austin', won: 'Mar 29, 1999', lost: '—', days: 0, event: 'WrestleMania XV' },
    ]
  },
]

export default function Championships() {
  return (
    <div className="pwh-container pwh-main animate-in">
      <div className="section-header">
        <h2>Championship Timelines</h2>
      </div>

      <p style={{ color: '#888', marginBottom: 24, fontSize: '0.9rem' }}>
        Full championship reign histories. Hover over any reign for match details.
        <span style={{ color: 'var(--primary)', marginLeft: 8 }}>— Phase 3 will add interactive D3 timelines.</span>
      </p>

      {TITLE_HISTORY.map(belt => (
        <div key={belt.title} style={{ marginBottom: 40 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
            <h3 style={{ margin: 0 }}>{belt.title}</h3>
            <span className="badge">{belt.org}</span>
            <span style={{ fontSize: '0.75rem', color: '#666' }}>Est. {belt.established}</span>
          </div>

          {/* Simple timeline visualization */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--primary)' }}>
                  {['Champion', 'Won', 'Lost', 'Days', 'Event'].map(col => (
                    <th key={col} style={{
                      textAlign: 'left',
                      padding: '8px 12px',
                      fontFamily: 'var(--font-heading)',
                      color: 'var(--primary)',
                      textTransform: 'uppercase',
                      fontSize: '0.75rem',
                      letterSpacing: '0.06em',
                    }}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {belt.reigns.map((reign, i) => (
                  <tr key={i} style={{
                    borderBottom: '1px solid var(--border)',
                    backgroundColor: i % 2 === 0 ? 'color-mix(in srgb, var(--bg) 95%, var(--primary) 5%)' : 'transparent',
                  }}>
                    <td style={{ padding: '8px 12px', color: 'var(--primary)', fontFamily: 'var(--font-heading)', fontSize: '0.88rem' }}>{reign.holder}</td>
                    <td style={{ padding: '8px 12px', color: '#aaa' }}>{reign.won}</td>
                    <td style={{ padding: '8px 12px', color: '#888' }}>{reign.lost}</td>
                    <td style={{ padding: '8px 12px', color: reign.days > 300 ? 'var(--primary)' : '#aaa', fontWeight: reign.days > 300 ? 700 : 400 }}>
                      {reign.days > 0 ? reign.days : '—'}
                    </td>
                    <td style={{ padding: '8px 12px', color: '#777', fontSize: '0.78rem' }}>{reign.event}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  )
}
