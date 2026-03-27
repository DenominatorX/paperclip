export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const res = await fetch(
      'https://www.redfin.com/stingray/api/gis?al=1&max_price=800000&min_beds=3&num_homes=5&region_id=17631&region_type=6&status=9&uipt=1&v=8',
      { headers: { 'User-Agent': 'Mozilla/5.0 AppleWebKit/537.36', 'Referer': 'https://www.redfin.com/' }, cache: 'no-store' }
    );
    const text = await res.text();
    const clean = text.replace(/^\{\}&&& ?/, '').replace(/^\{\}&& ?/, '').trim();
    const json = JSON.parse(clean);
    const homes = json?.payload?.homes ?? [];
    return NextResponse.json({ httpStatus: res.status, homeCount: homes.length, sample: homes[0]?.mlsId });
  } catch(e: unknown) { return NextResponse.json({ error: String(e) }); }
}
