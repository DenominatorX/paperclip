export type ThemeId = 'gazette' | 'raw' | 'nitro' | 'dx' | 'hart' | 'ecw' | 'nwo'

export interface ThemeMeta {
  id: ThemeId
  name: string
  subtitle: string
  era: string
  org: string
  primaryColor: string
  accentColor: string
  bgColor: string
  textColor: string
  navStyle: 'steel' | 'diamond' | 'neon' | 'pink' | 'concrete' | 'chrome' | 'broadsheet'
  fontFamily: string
  bodyFontFamily: string
  logoFile: string
  previewGradient: string
  marqueeMessages: string[]
  bgEffect: 'cage-grid' | 'diamond-plate' | 'scanlines' | 'glitter' | 'concrete-noise' | 'static' | 'paper-grain'
}

export const THEMES: Record<ThemeId, ThemeMeta> = {
  gazette: {
    id: 'gazette',
    name: 'The Mat Gazette',
    subtitle: 'Est. 1921 — The Paper of Record for Professional Wrestling',
    era: 'All Eras',
    org: 'All Organizations',
    primaryColor: '#2C1810',
    accentColor: '#8B4513',
    bgColor: '#F5F0E8',
    textColor: '#1C1008',
    navStyle: 'broadsheet',
    fontFamily: '"Playfair Display", "Times New Roman", Georgia, serif',
    bodyFontFamily: '"Lora", Georgia, "Times New Roman", serif',
    logoFile: '/src/logos/gazette.svg',
    previewGradient: 'linear-gradient(135deg, #F5F0E8 0%, #E8DFC8 50%, #8B4513 100%)',
    marqueeMessages: [
      'EXTRA! EXTRA! READ ALL ABOUT IT — CHAMPIONSHIP CHANGES HANDS!',
      'SHOCKING TURN OF EVENTS AT LAST NIGHT\'S CARD — FULL REPORT INSIDE',
      'TERRITORIAL WRESTLING THRIVES ACROSS THE NATION — THIS WEEK\'S ROUNDUP',
      'THE MAT GAZETTE — YOUR SOURCE FOR WRESTLING NEWS SINCE 1921',
      'ATTENDANCE RECORD SMASHED — PROMOTER DECLARES GOLDEN AGE OF WRESTLING',
      'SCIENTIFIC WRESTLER DEFEATS BRAWLER IN GRUELING 60-MINUTE IRON MAN MATCH',
    ],
    bgEffect: 'paper-grain',
  },
  raw: {
    id: 'raw',
    name: 'Monday Night RAW',
    subtitle: 'WWF Attitude Era',
    era: '1997–2001',
    org: 'WWF/WWE',
    primaryColor: '#CC0000',
    accentColor: '#888888',
    bgColor: '#0a0a0a',
    textColor: '#DDDDDD',
    navStyle: 'steel',
    fontFamily: '"Oswald", Impact, sans-serif',
    bodyFontFamily: '"Roboto Condensed", Arial Narrow, sans-serif',
    logoFile: '/src/logos/raw.svg',
    previewGradient: 'linear-gradient(135deg, #0a0a0a 0%, #1a0000 50%, #CC0000 100%)',
    marqueeMessages: [
      'STONE COLD! STONE COLD! STONE COLD!',
      'ARE YOU READY? D-GENERATION X IS HERE!',
      'THE UNDERTAKER WILL REST IN PEACE',
      'MANKIND FALLS FROM THE CELL — GOOD GOD ALMIGHTY!',
      'THE ROCK SAYS: KNOW YOUR ROLE AND SHUT YOUR MOUTH!',
      'AUSTIN 3:16 SAYS I JUST WHOOPED YOUR ASS!',
    ],
    bgEffect: 'cage-grid',
  },
  nitro: {
    id: 'nitro',
    name: 'WCW Nitro',
    subtitle: 'Monday Nitro Pyro',
    era: '1995–2001',
    org: 'WCW',
    primaryColor: '#00BFFF',
    accentColor: '#00FFFF',
    bgColor: '#000814',
    textColor: '#E0F4FF',
    navStyle: 'diamond',
    fontFamily: '"Oswald", Impact, sans-serif',
    bodyFontFamily: '"Roboto Condensed", Arial Narrow, sans-serif',
    logoFile: '/src/logos/nitro.svg',
    previewGradient: 'linear-gradient(135deg, #000814 0%, #001a33 50%, #00BFFF 100%)',
    marqueeMessages: [
      'HULK HOGAN IS THE LEADER OF THE NEW WORLD ORDER',
      'GOLDBERG IS UNDEFEATED — WHO\'S NEXT?!',
      'STING DESCENDS FROM THE RAFTERS!',
      'MONDAY NIGHT WARS — WCW WINS AGAIN!',
      'RIC FLAIR! WOO! STYLIN\' AND PROFILIN\'!',
      'CRUISERWEIGHT ACTION — LUCHA LIBRE IS HERE!',
    ],
    bgEffect: 'diamond-plate',
  },
  dx: {
    id: 'dx',
    name: 'D-Generation X',
    subtitle: 'The Rebellion of \'98',
    era: '1997–1999',
    org: 'WWF',
    primaryColor: '#00FF41',
    accentColor: '#FFFFFF',
    bgColor: '#050505',
    textColor: '#CCCCCC',
    navStyle: 'neon',
    fontFamily: '"Black Han Sans", "Permanent Marker", Impact, sans-serif',
    bodyFontFamily: '"Roboto Condensed", Arial Narrow, sans-serif',
    logoFile: '/src/logos/dx.svg',
    previewGradient: 'linear-gradient(135deg, #050505 0%, #002200 50%, #00FF41 100%)',
    marqueeMessages: [
      'ARE YOU READY?! D-GENERATION X HAS TWO WORDS FOR YA!',
      'HBK SHAWN MICHAELS: THE HEARTBREAK KID IS IN THE BUILDING!',
      'TRIPLE H: THE CEREBRAL ASSASSIN PLAYS THE GAME!',
      'DX INVADES WCW LIVE! THIS IS WAR!',
      'BREAK IT DOWN! DX IS TAKING OVER!',
      'IF YOU\'RE NOT DOWN WITH DX... WE\'VE GOT TWO WORDS FOR YA!',
    ],
    bgEffect: 'scanlines',
  },
  hart: {
    id: 'hart',
    name: 'Hart Foundation',
    subtitle: 'The Pink & Black Attack',
    era: '1985–1997',
    org: 'WWF / Stampede',
    primaryColor: '#FF1493',
    accentColor: '#C0C0C0',
    bgColor: '#0d0008',
    textColor: '#F0D0E8',
    navStyle: 'pink',
    fontFamily: '"Oswald", Impact, sans-serif',
    bodyFontFamily: '"Roboto Condensed", Arial Narrow, sans-serif',
    logoFile: '/src/logos/hart.svg',
    previewGradient: 'linear-gradient(135deg, #0d0008 0%, #2a0018 50%, #FF1493 100%)',
    marqueeMessages: [
      'BRET "HIT MAN" HART — THE BEST THERE IS, THE BEST THERE WAS!',
      'THE EXCELLENCE OF EXECUTION — BRET HART WEARS THE GOLD!',
      'JIM "THE ANVIL" NEIDHART LAUGHS LAST!',
      'STAMPEDE WRESTLING BRED THE BEST TECHNICAL WRESTLERS!',
      'THE DUNGEON PRODUCES CHAMPIONS — CALGARY, ALBERTA, CANADA!',
      'BRITISH BULLDOG POWERS INTO THE RING!',
    ],
    bgEffect: 'glitter',
  },
  ecw: {
    id: 'ecw',
    name: 'ECW Hardcore',
    subtitle: 'Extreme Championship Wrestling',
    era: '1992–2001',
    org: 'ECW',
    primaryColor: '#FF2200',
    accentColor: '#888888',
    bgColor: '#080808',
    textColor: '#CCCCCC',
    navStyle: 'concrete',
    fontFamily: '"Oswald", Impact, sans-serif',
    bodyFontFamily: '"Roboto Condensed", Arial Narrow, sans-serif',
    logoFile: '/src/logos/ecw.svg',
    previewGradient: 'linear-gradient(135deg, #080808 0%, #1a0800 50%, #FF2200 100%)',
    marqueeMessages: [
      'E-C-W! E-C-W! E-C-W!',
      'THE SANDMAN CRACKS OPEN A COLD ONE IN THE BINGO HALL!',
      'SABU IS SUICIDAL, HOMICIDAL, AND GENOCIDAL!',
      'THIS IS EXTREME! THE TABLES ARE GOING THROUGH THE FLOOR!',
      'TOMMY DREAMER BLEEDS FOR PHILLY — THIS IS ECW!',
      'TAZZ WILL MAKE YOU TAP — BEAT HIM IF YOU CAN, SURVIVE IF HE LETS YOU!',
    ],
    bgEffect: 'concrete-noise',
  },
  nwo: {
    id: 'nwo',
    name: 'nWo Hollywood',
    subtitle: '4 Life. Too Sweet.',
    era: '1996–1999',
    org: 'WCW',
    primaryColor: '#FFFFFF',
    accentColor: '#CCCCCC',
    bgColor: '#000000',
    textColor: '#EEEEEE',
    navStyle: 'chrome',
    fontFamily: '"Permanent Marker", "Oswald", Impact, sans-serif',
    bodyFontFamily: '"Roboto Condensed", Arial Narrow, sans-serif',
    logoFile: '/src/logos/nwo.svg',
    previewGradient: 'linear-gradient(135deg, #000000 0%, #111111 50%, #333333 100%)',
    marqueeMessages: [
      'nWo 4 LIFE — TOO SWEET!',
      'HULK HOGAN TURNED HEEL AND NOTHING WAS THE SAME AGAIN',
      'SCOTT HALL: "YOU WANT A WAR? YOU GOT ONE."',
      'KEVIN NASH POWERBOMBS THE ENTIRE ROSTER',
      'THE NEW WORLD ORDER IS TAKING OVER — BROTHER!',
      'BLACK AND WHITE 4 LIFE — THE nWo RULES WCW',
    ],
    bgEffect: 'static',
  },
}

export const THEME_ORDER: ThemeId[] = ['gazette', 'raw', 'nitro', 'dx', 'hart', 'ecw', 'nwo']

export function getCSSVars(theme: ThemeMeta): Record<string, string> {
  return {
    '--primary': theme.primaryColor,
    '--accent': theme.accentColor,
    '--bg': theme.bgColor,
    '--text': theme.textColor,
    '--font-heading': theme.fontFamily,
    '--font-body': theme.bodyFontFamily,
  }
}
