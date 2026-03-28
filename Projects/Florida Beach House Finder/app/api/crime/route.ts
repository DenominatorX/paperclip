import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');

  if (!lat || !lng) {
    return NextResponse.json({ crimes: [] });
  }

  try {
    const url = `https://api.spotcrime.com/crimes.json?lat=${lat}&lon=${lng}&radius=.01`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 FloridaBeachHouseFinder/1.0' },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return NextResponse.json({ crimes: [] });
    }

    const data = await res.json();
    return NextResponse.json({ crimes: data.crimes ?? [] });
  } catch {
    return NextResponse.json({ crimes: [] });
  }
}
