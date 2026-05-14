import type { Drink } from '@/types/drink';
import type { WelcomeData } from '@/types/welcome';

interface MenuPrintProps {
  welcomeData: WelcomeData;
  accepted: Drink[];
}

// Ornamental divider SVG between cocktail entries
function Ornament() {
  return (
    <div style={{ textAlign: 'center', margin: '18px 0', color: '#c2b9b0', fontSize: 14, letterSpacing: '0.3em' }}>
      · · ✦ · ·
    </div>
  );
}

export default function MenuPrint({ welcomeData, accepted }: MenuPrintProps) {
  return (
    <div
      style={{
        width: 520,
        background: '#faf8f3',
        fontFamily: "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
        padding: '52px 52px 60px',
      }}
    >
      {/* Top flourish line */}
      <div style={{ textAlign: 'center', marginBottom: 4 }}>
        <svg width="180" height="24" viewBox="0 0 180 24" fill="none">
          <path d="M0 12 Q45 2 90 12 Q135 22 180 12" stroke="#c8b8a8" strokeWidth="1" fill="none" />
          <circle cx="90" cy="12" r="2.5" fill="#c8b8a8" />
          <circle cx="60" cy="10" r="1.5" fill="#c8b8a8" />
          <circle cx="120" cy="10" r="1.5" fill="#c8b8a8" />
        </svg>
      </div>

      {/* "Cocktails" script heading */}
      <div
        style={{
          textAlign: 'center',
          fontFamily: "'Great Vibes', cursive",
          fontSize: 80,
          lineHeight: 1.1,
          color: '#1c1917',
          marginBottom: 6,
        }}
      >
        Cocktails
      </div>

      {/* Bottom flourish line */}
      <div style={{ textAlign: 'center', marginBottom: 14 }}>
        <svg width="180" height="24" viewBox="0 0 180 24" fill="none">
          <path d="M0 12 Q45 22 90 12 Q135 2 180 12" stroke="#c8b8a8" strokeWidth="1" fill="none" />
          <circle cx="90" cy="12" r="2.5" fill="#c8b8a8" />
          <circle cx="60" cy="14" r="1.5" fill="#c8b8a8" />
          <circle cx="120" cy="14" r="1.5" fill="#c8b8a8" />
        </svg>
      </div>

      {/* Couple names */}
      <div
        style={{
          textAlign: 'center',
          fontSize: 13,
          letterSpacing: '0.22em',
          textTransform: 'uppercase',
          color: '#57534e',
          marginBottom: 4,
        }}
      >
        {welcomeData.name1} and {welcomeData.name2}
      </div>

      {/* Thin rule */}
      <div
        style={{
          borderTop: '1px solid #e2ddd8',
          margin: '18px auto 28px',
          width: '80%',
        }}
      />

      {/* Cocktail entries */}
      {accepted.map((drink, i) => (
        <div key={drink.id}>
          {/* Cocktail name */}
          <div style={{ textAlign: 'center', marginBottom: 5 }}>
            <div
              style={{
                fontSize: 19,
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#1c1917',
              }}
            >
              {drink.name}
            </div>
            <div
              style={{
                fontSize: 11,
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                color: '#a8a29e',
                marginTop: 3,
              }}
            >
              {drink.spirit}
            </div>
          </div>

          {/* Ingredient list */}
          <div
            style={{
              textAlign: 'center',
              fontSize: 13,
              color: '#78716c',
              lineHeight: 1.9,
              fontStyle: 'italic',
              marginTop: 6,
            }}
          >
            {drink.ingredients.map((ing) => ing.name).join(', ')}
          </div>

          {i < accepted.length - 1 && <Ornament />}
        </div>
      ))}

      {/* Footer rule + note */}
      <div
        style={{
          borderTop: '1px solid #e2ddd8',
          margin: '28px auto 16px',
          width: '80%',
        }}
      />
      <div
        style={{
          textAlign: 'center',
          fontSize: 11,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: '#c2b9b0',
        }}
      >
        Wine · Beer · Soft Drinks also served
      </div>
    </div>
  );
}
