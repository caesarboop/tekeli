import type { Drink } from '@/types/drink';
import type { WelcomeData } from '@/types/welcome';

interface ReceiptPrintProps {
  welcomeData: WelcomeData;
  accepted: Drink[];
}

// Parse measure string into { amount, unit }, handling ranges and unicode fractions
function parseMeasure(measure: string): { amount: number; unit: string } | null {
  if (!measure?.trim()) return null;
  let m = measure.trim()
    .replace(/½/g, '1/2').replace(/¼/g, '1/4').replace(/¾/g, '3/4')
    .replace(/⅓/g, '1/3').replace(/⅔/g, '2/3');

  // "2-3 oz" → take higher value
  let match = m.match(/^(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)\s*(.*)/);
  if (match) return { amount: parseFloat(match[2]), unit: match[3].trim() };

  // "1 1/2 oz"
  match = m.match(/^(\d+)\s+(\d+)\/(\d+)\s*(.*)/);
  if (match) return { amount: Number(match[1]) + Number(match[2]) / Number(match[3]), unit: match[4].trim() };

  // "1/2 oz"
  match = m.match(/^(\d+)\/(\d+)\s*(.*)/);
  if (match) return { amount: Number(match[1]) / Number(match[2]), unit: match[3].trim() };

  // "2 oz"
  match = m.match(/^(\d+(?:\.\d+)?)\s*(.*)/);
  if (match) return { amount: parseFloat(match[1]), unit: match[2].trim() };

  return null;
}

// Convert to ml; returns null for uncountable units
function toMl(amount: number, unit: string): number | null {
  const u = unit.toLowerCase().replace(/\s+/g, '');
  if (!u || u === 'ml') return Math.round(amount);
  if (u === 'l') return Math.round(amount * 1000);
  if (u === 'cl') return Math.round(amount * 10);
  if (u.includes('oz')) return Math.round(amount * 29.574);
  if (u.startsWith('tsp') || u === 'teaspoon') return Math.round(amount * 5);
  if (u.startsWith('tbsp') || u.startsWith('tablespoon')) return Math.round(amount * 15);
  if (u === 'cup' || u === 'cups') return Math.round(amount * 240);
  if (u.startsWith('dash')) return Math.round(amount * 1);
  if (u.startsWith('part')) return Math.round(amount * 30);
  if (u === 'shot' || u === 'shots') return Math.round(amount * 44);
  if (u === 'pint' || u === 'pints') return Math.round(amount * 473);
  return null;
}

function formatMl(ml: number): string {
  if (ml >= 1000) {
    const l = ml / 1000;
    return `${Number.isInteger(l) ? l : l.toFixed(1)} L`;
  }
  return `${ml} ml`;
}

function ZigZag({ flip = false }: { flip?: boolean }) {
  const W = 320, H = 14, step = 14;
  const count = Math.ceil(W / step) + 1;
  const pts: string[] = [];
  if (!flip) {
    pts.push(`0,0`);
    for (let i = 0; i <= count; i++) pts.push(`${Math.min(i * step, W)},${i % 2 === 0 ? H : 0}`);
    pts.push(`${W},0`);
  } else {
    pts.push(`0,${H}`);
    for (let i = 0; i <= count; i++) pts.push(`${Math.min(i * step, W)},${i % 2 === 0 ? 0 : H}`);
    pts.push(`${W},${H}`);
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ display: 'block', width: '100%', height: H }}>
      <polygon points={pts.join(' ')} fill="#1547CC" />
    </svg>
  );
}

function Barcode() {
  const pattern = [3, 1, 2, 1, 3, 2, 1, 4, 1, 2, 1, 3, 1, 2, 2, 1, 4, 1, 1, 3, 2, 1, 3, 1, 2, 1, 4, 1, 2, 3, 1, 2];
  let x = 0;
  const rects: React.ReactNode[] = [];
  pattern.forEach((w, i) => {
    if (i % 2 === 0) rects.push(<rect key={i} x={x} y={0} width={w} height={36} fill="#1c1917" />);
    x += w;
  });
  const totalW = pattern.reduce((s, v) => s + v, 0);
  return (
    <svg width={totalW} height={36} viewBox={`0 0 ${totalW} 36`} style={{ display: 'block', margin: '0 auto' }}>
      {rects}
    </svg>
  );
}

function Row({ label, value, bold = false }: { label: string; value: string; bold?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: bold ? 2 : 1, fontWeight: bold ? 700 : 400 }}>
      <span style={{ whiteSpace: 'nowrap', flexShrink: 0, fontSize: bold ? 12 : 11 }}>{label}</span>
      <span style={{ flex: 1, borderBottom: '1.5px dotted #aaa', marginBottom: 2, minWidth: 12 }} />
      <span style={{ whiteSpace: 'nowrap', flexShrink: 0, fontSize: bold ? 12 : 11 }}>{value}</span>
    </div>
  );
}

export default function ReceiptPrint({ welcomeData, accepted }: ReceiptPrintProps) {
  const { guests } = welcomeData;
  const servingsEach = accepted.length > 0 ? Math.ceil(guests / accepted.length) : guests;

  const mono: React.CSSProperties = { fontFamily: "'Courier New', Courier, monospace" };

  // Build per-section rows with ml quantities
  const sections = accepted.map((drink) => {
    const rows = drink.ingredients.map((ing) => {
      const parsed = parseMeasure(ing.measure);
      if (!parsed) return { name: ing.name, qty: 'as needed' };
      const ml = toMl(parsed.amount * servingsEach, parsed.unit);
      return { name: ing.name, qty: ml != null ? formatMl(ml) : 'as needed' };
    });
    return { drink, rows };
  });

  // Aggregate all ingredients by name (lowercase key) for bottle totals
  type AggEntry = { displayName: string; totalMl: number };
  const aggMap = new Map<string, AggEntry>();
  accepted.forEach((drink) => {
    drink.ingredients.forEach((ing) => {
      const parsed = parseMeasure(ing.measure);
      if (!parsed) return;
      const ml = toMl(parsed.amount * servingsEach, parsed.unit);
      if (ml == null || ml === 0) return;
      const key = ing.name.toLowerCase().trim();
      const existing = aggMap.get(key);
      if (existing) existing.totalMl += ml;
      else aggMap.set(key, { displayName: ing.name, totalMl: ml });
    });
  });

  // Sort by volume descending
  const aggList = [...aggMap.values()].sort((a, b) => b.totalMl - a.totalMl);

  // Most common ingredients (appear in most drinks)
  const countMap = new Map<string, { displayName: string; count: number }>();
  accepted.forEach((drink) => {
    const seen = new Set<string>();
    drink.ingredients.forEach((ing) => {
      const key = ing.name.toLowerCase().trim();
      if (!seen.has(key)) {
        seen.add(key);
        const e = countMap.get(key);
        if (e) e.count++;
        else countMap.set(key, { displayName: ing.name, count: 1 });
      }
    });
  });
  const topCommon = [...countMap.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  const divider = (
    <div style={{ ...mono, fontSize: 10, color: '#555', textAlign: 'center', letterSpacing: 1, margin: '6px 0', overflow: 'hidden' }}>
      {'- - - - - - - - - - - - - - - - - - - - - -'}
    </div>
  );

  return (
    <div style={{ width: 320, background: '#1547CC', padding: '20px 14px' }}>
      <ZigZag flip={false} />

      <div style={{ background: '#ffffff', padding: '20px 22px 16px', ...mono }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 12 }}>
          <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: '0.12em', color: '#1c1917' }}>RECEIPT</div>
          <div style={{ fontSize: 9, color: '#888', letterSpacing: '0.1em', marginTop: 2 }}>SIP &amp; SAY YES · WEDDING BAR</div>
        </div>

        {divider}

        {/* Most common ingredients */}
        {topCommon.length > 0 && (
          <div style={{ fontSize: 9, color: '#555', textAlign: 'center', marginBottom: 8 }}>
            <div style={{ fontSize: 8, color: '#888', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 4 }}>
              Most Used
            </div>
            {topCommon.map((item) => (
              <div key={item.displayName} style={{ fontSize: 10, color: '#1c1917', marginBottom: 2 }}>
                <span style={{ fontWeight: 700 }}>{item.displayName}</span>
                <span style={{ color: '#888', fontSize: 9, marginLeft: 4 }}>({item.count} cocktails)</span>
              </div>
            ))}
          </div>
        )}

        {divider}

        {/* Couple + guests */}
        <div style={{ fontSize: 10, color: '#555', textAlign: 'center', marginBottom: 8 }}>
          <div style={{ fontWeight: 700, color: '#1c1917', fontSize: 11 }}>
            {welcomeData.name1.toUpperCase()} &amp; {welcomeData.name2.toUpperCase()}
          </div>
          <div style={{ marginTop: 2 }}>For {guests} guests · {accepted.length} cocktail{accepted.length !== 1 ? 's' : ''} · {servingsEach} servings each</div>
        </div>

        {divider}

        {/* Per-cocktail ingredient rows */}
        {sections.map(({ drink, rows }) => (
          <div key={drink.id} style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#1c1917', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
              {drink.name}
            </div>
            {rows.map((row, ri) => (
              <Row key={`${row.name}-${ri}`} label={row.name} value={row.qty} />
            ))}
          </div>
        ))}

        {divider}

        {/* Aggregated bottle totals */}
        <div style={{ marginBottom: 8 }}>
          <div style={{ fontSize: 9, color: '#888', letterSpacing: '0.12em', textTransform: 'uppercase', textAlign: 'center', marginBottom: 6 }}>
            Bottles Required
          </div>
          {aggList.map((item) => {
            const bottles = Math.ceil(item.totalMl / 750);
            const label = `${item.displayName} (${formatMl(item.totalMl)})`;
            const value = `${bottles} bottle${bottles !== 1 ? 's' : ''}`;
            return <Row key={item.displayName} label={label} value={value} />;
          })}
        </div>

        <div style={{ borderTop: '1.5px solid #1c1917', borderBottom: '1.5px solid #1c1917', padding: '6px 0', margin: '6px 0' }}>
          <Row label="SERVES" value={`${guests} guests`} bold />
        </div>

        {/* Footer */}
        <div style={{ textAlign: 'center', marginTop: 14, marginBottom: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.1em', color: '#1c1917' }}>CHEERS!</div>
          <div style={{ fontSize: 9, color: '#aaa', marginTop: 6, letterSpacing: '0.08em' }}>THANK YOU FOR USING SIP &amp; SAY YES</div>
          <div style={{ marginTop: 12 }}><Barcode /></div>
          <div style={{ fontSize: 8, color: '#bbb', marginTop: 4, letterSpacing: '0.05em' }}>
            {welcomeData.name1.toUpperCase()}-{welcomeData.name2.toUpperCase()}-WEDDING
          </div>
        </div>
      </div>

      <ZigZag flip={true} />
    </div>
  );
}
