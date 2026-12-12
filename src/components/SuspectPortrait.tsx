import React from 'react';
import { SkinTone, SuspectProfile } from '../types/game';

interface SuspectPortraitProps {
  suspect: SuspectProfile;
  status: 'idle' | 'correct' | 'eliminated' | 'revealed';
}

const SKIN_PALETTE: Record<
  SkinTone,
  { base: string; shadow: string; freckle: string; wrinkle: string }
> = {
  fair: {
    base: '#FDE2D2',
    shadow: '#F2C0A7',
    freckle: '#B86B43',
    wrinkle: '#BA7E62',
  },
  light: {
    base: '#F6CDB4',
    shadow: '#E2AC8D',
    freckle: '#A65D37',
    wrinkle: '#A87053',
  },
  medium: {
    base: '#DBA47D',
    shadow: '#C1865E',
    freckle: '#7A4222',
    wrinkle: '#8C5636',
  },
  tan: {
    base: '#B87A51',
    shadow: '#9B5F38',
    freckle: '#5E3016',
    wrinkle: '#6D3D20',
  },
  deep: {
    base: '#75462B',
    shadow: '#57311B',
    freckle: '#361B0D',
    wrinkle: '#3E2010',
  },
};

const HAIR_PALETTE: Record<
  SuspectProfile['hairColor'],
  { fill: string; shade: string; highlight: string }
> = {
  black: { fill: '#1E212B', shade: '#11131A', highlight: '#454C63' },
  brown: { fill: '#6D4226', shade: '#4D2D18', highlight: '#965D38' },
  blonde: { fill: '#E7B94B', shade: '#C49429', highlight: '#F9DC86' },
  red: { fill: '#C94A24', shade: '#9E3314', highlight: '#EA6F44' },
  ginger: { fill: '#D45724', shade: '#A63C13', highlight: '#F07D46' },
  gray: { fill: '#94A3B8', shade: '#64748B', highlight: '#CBD5E1' },
};

// Map height in meters (1.12m bottom -> 1.92m top) to SVG y coordinate (290 -> 20)
function metersToY(meters: number): number {
  const minM = 1.12;
  const maxM = 1.92;
  const heightPx = 270;
  const topOffset = 20;
  const ratio = (meters - minM) / (maxM - minM);
  return topOffset + heightPx * (1 - ratio);
}

export const SuspectPortrait: React.FC<SuspectPortraitProps> = ({
  suspect,
  status,
}) => {
  const skin = SKIN_PALETTE[suspect.skinTone];
  const hair = HAIR_PALETTE[suspect.hairColor];

  const cx = 120;
  const headTopY = metersToY(suspect.heightMeters);

  // Build dimensions
  const isPetite = suspect.build === 'petite';
  const isOverweight = suspect.build === 'overweight';
  const isSkinny = suspect.build === 'skinny';
  const isThin = suspect.build === 'thin';
  const isFit = suspect.build === 'fit';
  const isCurvy = suspect.build === 'curvy';

  const headH = isPetite ? 50 : 56;
  const headW = isOverweight
    ? 52
    : isSkinny
      ? 40
      : isPetite
        ? 42
        : isThin
          ? 42
          : 46;
  const headCy = headTopY + headH / 2;
  const chinY = headTopY + headH;

  const neckW = isOverweight ? 21 : isSkinny ? 12 : isPetite ? 13 : isFit ? 18 : 15;
  const neckH = 13;
  const shoulderY = chinY + neckH;

  const halfShoulder = isOverweight
    ? 53
    : isFit
      ? suspect.gender === 'male'
        ? 50
        : 43
      : isCurvy
        ? 40
        : isSkinny
          ? 30
          : isPetite
            ? 32
            : isThin
              ? 34
              : 38;

  const halfWaist = isOverweight
    ? 52
    : isCurvy
      ? 26
      : isFit
        ? suspect.gender === 'male'
          ? 33
          : 28
        : isSkinny
          ? 21
          : isPetite
            ? 23
            : isThin
              ? 24
              : 28;

  const halfHip = isOverweight
    ? 56
    : isCurvy
      ? 45
      : isFit
        ? 34
        : isSkinny
          ? 24
          : isPetite
            ? 26
            : isThin
              ? 27
              : 31;

  const armW = isOverweight ? 20 : isFit ? 16 : isSkinny ? 9 : isPetite ? 10 : 12;

  const hasGlasses = suspect.features.includes('glasses');
  const hasBeard = suspect.features.includes('beard');
  const hasMoustache = suspect.features.includes('moustache');
  const hasWrinkles = suspect.features.includes('wrinkles');
  const hasFreckles = suspect.features.includes('freckles');

  // Hair geometry
  const hairBackBottomY =
    suspect.hairLength === 'long'
      ? Math.min(284, shoulderY + 72)
      : suspect.hairLength === 'medium-length'
        ? shoulderY + 18
        : headTopY + headH * 0.72;

  const hairWidthExtra =
    suspect.hairShape === 'curly'
      ? 16
      : suspect.hairShape === 'wavy'
        ? 11
        : 6;
  const hairHalfW = headW / 2 + hairWidthExtra;

  // Build torso path (from shoulders down to bottom y=290)
  const waistY = shoulderY + 52;
  const bottomY = 292;
  const torsoPath = `
    M ${cx - halfShoulder} ${shoulderY + 8}
    Q ${cx - halfShoulder * 0.6} ${shoulderY - 2}, ${cx - neckW / 2 - 4} ${shoulderY}
    L ${cx + neckW / 2 + 4} ${shoulderY}
    Q ${cx + halfShoulder * 0.6} ${shoulderY - 2}, ${cx + halfShoulder} ${shoulderY + 8}
    L ${cx + halfShoulder + armW * 0.45} ${shoulderY + 26}
    Q ${cx + halfWaist + armW * 0.3} ${waistY}, ${cx + halfHip + armW * 0.25} ${bottomY}
    L ${cx - halfHip - armW * 0.25} ${bottomY}
    Q ${cx - halfWaist - armW * 0.3} ${waistY}, ${cx - halfShoulder - armW * 0.45} ${shoulderY + 26}
    Z
  `;

  // Shirt inner torso (distinct from arms)
  const shirtBodyPath = `
    M ${cx - halfShoulder + 4} ${shoulderY + 4}
    L ${cx + halfShoulder - 4} ${shoulderY + 4}
    Q ${cx + halfWaist} ${waistY}, ${cx + halfHip} ${bottomY}
    L ${cx - halfHip} ${bottomY}
    Q ${cx - halfWaist} ${waistY}, ${cx - halfShoulder + 4} ${shoulderY + 4}
    Z
  `;

  // Ruler lines
  const majorRulers = [
    { meters: 1.8, label: '1.80m' },
    { meters: 1.7, label: '1.70m' },
    { meters: 1.6, label: '1.60m' },
  ];
  const minorRulers = [1.85, 1.75, 1.65, 1.55, 1.5, 1.4, 1.3];

  const renderBackHair = () => {
    if (suspect.hairLength === 'short') return null;

    const topY = headTopY + 12;
    if (suspect.hairShape === 'straight') {
      return (
        <path
          d={`
            M ${cx - hairHalfW + 2} ${topY + 10}
            Q ${cx - hairHalfW} ${headCy}, ${cx - hairHalfW - 2} ${hairBackBottomY}
            L ${cx + hairHalfW + 2} ${hairBackBottomY}
            Q ${cx + hairHalfW} ${headCy}, ${cx + hairHalfW - 2} ${topY + 10}
            Z
          `}
          fill={hair.shade}
        />
      );
    }

    if (suspect.hairShape === 'wavy') {
      const midY1 = topY + (hairBackBottomY - topY) * 0.33;
      const midY2 = topY + (hairBackBottomY - topY) * 0.66;
      return (
        <g>
          <path
            d={`
              M ${cx - hairHalfW + 3} ${topY + 8}
              C ${cx - hairHalfW - 10} ${midY1}, ${cx - hairHalfW + 8} ${midY2}, ${cx - hairHalfW - 5} ${hairBackBottomY}
              Q ${cx - hairHalfW * 0.4} ${hairBackBottomY + 7}, ${cx} ${hairBackBottomY + 2}
              Q ${cx + hairHalfW * 0.4} ${hairBackBottomY + 7}, ${cx + hairHalfW + 5} ${hairBackBottomY}
              C ${cx + hairHalfW - 8} ${midY2}, ${cx + hairHalfW + 10} ${midY1}, ${cx + hairHalfW - 3} ${topY + 8}
              Z
            `}
            fill={hair.shade}
          />
          <path
            d={`M ${cx - hairHalfW + 4} ${midY1} Q ${cx - hairHalfW - 4} ${midY1 + 14}, ${cx - hairHalfW + 2} ${midY2 + 6}`}
            fill="none"
            stroke={hair.highlight}
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.6"
          />
          <path
            d={`M ${cx + hairHalfW - 4} ${midY1} Q ${cx + hairHalfW + 4} ${midY1 + 14}, ${cx + hairHalfW - 2} ${midY2 + 6}`}
            fill="none"
            stroke={hair.highlight}
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.6"
          />
        </g>
      );
    }

    // Curly back hair: distinct scalloped puffs
    const puffs: Array<{ x: number; y: number; r: number }> = [];
    const steps = suspect.hairLength === 'long' ? 6 : 3;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const py = topY + 14 + t * (hairBackBottomY - (topY + 14));
      const spread = hairHalfW + (i % 2 === 0 ? 2 : -1);
      puffs.push({ x: cx - spread, y: py, r: 10.5 });
      puffs.push({ x: cx + spread, y: py, r: 10.5 });
    }
    return (
      <g>
        <rect
          x={cx - hairHalfW}
          y={topY + 10}
          width={hairHalfW * 2}
          height={hairBackBottomY - (topY + 10)}
          rx={12}
          fill={hair.shade}
        />
        {puffs.map((p, idx) => (
          <circle key={idx} cx={p.x} cy={p.y} r={p.r} fill={hair.shade} />
        ))}
        {puffs
          .filter((_, idx) => idx % 2 === 0)
          .map((p, idx) => (
            <path
              key={`curl-hi-${idx}`}
              d={`M ${p.x - 4} ${p.y - 2} a 4 4 0 1 1 6 4`}
              fill="none"
              stroke={hair.highlight}
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.65"
            />
          ))}
      </g>
    );
  };

  const renderTopHair = () => {
    const crownY = headTopY - 3;
    const rx = headW / 2 + 5;

    if (suspect.hairShape === 'straight') {
      return (
        <g>
          {/* Sleek top cap */}
          <path
            d={`
              M ${cx - rx} ${headTopY + 24}
              C ${cx - rx - 1} ${crownY - 2}, ${cx + rx + 1} ${crownY - 2}, ${cx + rx} ${headTopY + 24}
              Q ${cx + rx * 0.55} ${headTopY + 10}, ${cx + 6} ${headTopY + 13}
              Q ${cx - 10} ${headTopY + 10}, ${cx - rx} ${headTopY + 24}
              Z
            `}
            fill={hair.fill}
          />
          {suspect.hairLength !== 'short' && (
            <>
              <path
                d={`M ${cx - rx} ${headTopY + 18} L ${cx - rx - 3} ${headTopY + 46} L ${cx - headW / 2 + 2} ${headTopY + 34} Z`}
                fill={hair.fill}
              />
              <path
                d={`M ${cx + rx} ${headTopY + 18} L ${cx + rx + 3} ${headTopY + 46} L ${cx + headW / 2 - 2} ${headTopY + 34} Z`}
                fill={hair.fill}
              />
            </>
          )}
          <path
            d={`M ${cx - 12} ${headTopY + 4} Q ${cx} ${headTopY + 1}, ${cx + 14} ${headTopY + 6}`}
            fill="none"
            stroke={hair.highlight}
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.55"
          />
        </g>
      );
    }

    if (suspect.hairShape === 'wavy') {
      return (
        <g>
          <path
            d={`
              M ${cx - rx - 3} ${headTopY + 28}
              C ${cx - rx - 4} ${crownY - 4}, ${cx + rx + 4} ${crownY - 4}, ${cx + rx + 3} ${headTopY + 28}
              Q ${cx + rx * 0.5} ${headTopY + 12}, ${cx + 4} ${headTopY + 16}
              Q ${cx - 10} ${headTopY + 9}, ${cx - rx - 3} ${headTopY + 28}
              Z
            `}
            fill={hair.fill}
          />
          {/* Smooth S-wave swoops */}
          <path
            d={`M ${cx - 16} ${headTopY + 7} Q ${cx - 2} ${headTopY + 1}, ${cx + 16} ${headTopY + 8}`}
            fill="none"
            stroke={hair.highlight}
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.65"
          />
          <path
            d={`M ${cx - rx - 1} ${headTopY + 22} Q ${cx - rx - 5} ${headTopY + 32}, ${cx - rx + 2} ${headTopY + 40}`}
            fill="none"
            stroke={hair.fill}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d={`M ${cx + rx + 1} ${headTopY + 22} Q ${cx + rx + 5} ${headTopY + 32}, ${cx + rx - 2} ${headTopY + 40}`}
            fill="none"
            stroke={hair.fill}
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      );
    }

    // Curly top hair: distinct coiled crown curls
    const crownCurls = [
      { x: cx - rx + 1, y: headTopY + 20, r: 9 },
      { x: cx - rx + 7, y: headTopY + 10, r: 10 },
      { x: cx - 7, y: headTopY + 5, r: 10.5 },
      { x: cx + 7, y: headTopY + 5, r: 10.5 },
      { x: cx + rx - 7, y: headTopY + 10, r: 10 },
      { x: cx + rx - 1, y: headTopY + 20, r: 9 },
    ];
    return (
      <g>
        <ellipse cx={cx} cy={headTopY + 12} rx={rx} ry={14} fill={hair.fill} />
        {crownCurls.map((c, idx) => (
          <circle key={idx} cx={c.x} cy={c.y} r={c.r} fill={hair.fill} />
        ))}
        {crownCurls.map((c, idx) => (
          <path
            key={`c-ring-${idx}`}
            d={`M ${c.x - 4} ${c.y - 1} a 4 4 0 1 1 7 2`}
            fill="none"
            stroke={hair.highlight}
            strokeWidth="1.9"
            strokeLinecap="round"
            opacity="0.7"
          />
        ))}
      </g>
    );
  };

  const eyeY = headCy + 2;
  const eyeOffset = headW * 0.21;
  const noseY = headCy + 9;
  const mouthY = chinY - 12;

  return (
    <svg
      viewBox="0 0 240 290"
      className="w-full h-auto block select-none"
      role="img"
      aria-label={`${suspect.codename}: ${suspect.heightMeters.toFixed(2)}m tall`}
    >
      <defs>
        <linearGradient id={`wall-${suspect.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5F7FC" />
          <stop offset="100%" stopColor="#E5EBF6" />
        </linearGradient>
        <clipPath id={`clip-${suspect.id}`}>
          <rect x="0" y="0" width="240" height="290" rx="12" />
        </clipPath>
      </defs>

      <g clipPath={`url(#clip-${suspect.id})`}>
        {/* Police lineup wall backdrop */}
        <rect
          x="0"
          y="0"
          width="240"
          height="290"
          fill={`url(#wall-${suspect.id})`}
        />

        {/* Minor 5cm/10cm tick lines */}
        {minorRulers.map((m) => {
          const y = metersToY(m);
          const isThreshold = m === 1.75 || m === 1.65;
          return (
            <g key={m}>
              <line
                x1="0"
                y1={y}
                x2="240"
                y2={y}
                stroke={isThreshold ? '#94A3B8' : '#CBD5E1'}
                strokeWidth={isThreshold ? '1' : '0.75'}
                strokeDasharray={isThreshold ? '3 4' : undefined}
                opacity={isThreshold ? 0.65 : 0.45}
              />
            </g>
          );
        })}

        {/* Major labeled height ruler lines: 1.80m, 1.70m, 1.60m */}
        {majorRulers.map((r) => {
          const y = metersToY(r.meters);
          return (
            <g key={r.meters}>
              <line
                x1="0"
                y1={y}
                x2="240"
                y2={y}
                stroke="#64748B"
                strokeWidth="1.35"
                opacity="0.72"
              />
              <rect
                x="5"
                y={y - 12}
                width="36"
                height="11"
                rx="2"
                fill="#FFFFFF"
                opacity="0.88"
              />
              <text
                x="8"
                y={y - 3.5}
                fontSize="8.5"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
                fill="#334155"
              >
                {r.label}
              </text>
              <text
                x="232"
                y={y - 3.5}
                fontSize="8"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
                fill="#475569"
                textAnchor="end"
              >
                {r.label}
              </text>
            </g>
          );
        })}

        {/* Subtle head-top alignment indicator tick at the side */}
        <line
          x1="194"
          y1={headTopY}
          x2="236"
          y2={headTopY}
          stroke={
            status === 'correct' || status === 'revealed'
              ? '#10B981'
              : status === 'eliminated'
                ? '#EF4444'
                : '#3B5BDB'
          }
          strokeWidth="1.5"
          strokeDasharray="2 2"
          opacity="0.85"
        />

        {/* Back layer of hair (medium-length and long) */}
        {renderBackHair()}

        {/* Torso & Arms */}
        <path d={torsoPath} fill={suspect.shirtColor} />
        {/* Arm seam lines for silhouette clarity */}
        <path
          d={shirtBodyPath}
          fill={suspect.shirtColor}
          stroke="rgba(15, 23, 42, 0.14)"
          strokeWidth="1.2"
        />

        {/* Collar / Neckline detail */}
        <path
          d={`M ${cx - neckW / 2 - 4} ${shoulderY} Q ${cx} ${shoulderY + 15}, ${cx + neckW / 2 + 4} ${shoulderY} L ${cx + neckW / 2 + 8} ${shoulderY + 7} Q ${cx} ${shoulderY + 21}, ${cx - neckW / 2 - 8} ${shoulderY + 7} Z`}
          fill={suspect.accentColor}
          opacity="0.9"
        />

        {/* Fit athletic chest contour or curvy waist contour */}
        {isFit && (
          <path
            d={`M ${cx - 18} ${shoulderY + 26} Q ${cx} ${shoulderY + 34}, ${cx + 18} ${shoulderY + 26}`}
            fill="none"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        )}
        {isCurvy && (
          <>
            <path
              d={`M ${cx - 20} ${shoulderY + 30} Q ${cx - 10} ${shoulderY + 37}, ${cx - 2} ${shoulderY + 31}`}
              fill="none"
              stroke="rgba(15,23,42,0.18)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d={`M ${cx + 2} ${shoulderY + 31} Q ${cx + 10} ${shoulderY + 37}, ${cx + 20} ${shoulderY + 30}`}
              fill="none"
              stroke="rgba(15,23,42,0.18)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </>
        )}

        {/* Neck */}
        <rect
          x={cx - neckW / 2}
          y={chinY - 4}
          width={neckW}
          height={neckH + 8}
          rx={4}
          fill={skin.shadow}
        />

        {/* Ears */}
        <ellipse
          cx={cx - headW / 2}
          cy={eyeY + 3}
          rx="4.2"
          ry="6.5"
          fill={skin.shadow}
        />
        <ellipse
          cx={cx + headW / 2}
          cy={eyeY + 3}
          rx="4.2"
          ry="6.5"
          fill={skin.shadow}
        />

        {/* Head */}
        <rect
          x={cx - headW / 2}
          y={headTopY}
          width={headW}
          height={headH}
          rx={isOverweight ? headW * 0.46 : headW * 0.42}
          fill={skin.base}
        />

        {/* Overweight subtle chin fullness */}
        {isOverweight && (
          <path
            d={`M ${cx - 12} ${chinY - 4} Q ${cx} ${chinY + 2}, ${cx + 12} ${chinY - 4}`}
            fill="none"
            stroke={skin.shadow}
            strokeWidth="2"
            strokeLinecap="round"
          />
        )}

        {/* Eyebrows */}
        <path
          d={`M ${cx - eyeOffset - 6} ${eyeY - 7} Q ${cx - eyeOffset} ${eyeY - 9.5}, ${cx - eyeOffset + 5} ${eyeY - 7}`}
          fill="none"
          stroke={hair.shade}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d={`M ${cx + eyeOffset - 5} ${eyeY - 7} Q ${cx + eyeOffset} ${eyeY - 9.5}, ${cx + eyeOffset + 6} ${eyeY - 7}`}
          fill="none"
          stroke={hair.shade}
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Eyes */}
        <circle cx={cx - eyeOffset} cy={eyeY} r="2.7" fill="#161B33" />
        <circle cx={cx + eyeOffset} cy={eyeY} r="2.7" fill="#161B33" />
        <circle cx={cx - eyeOffset - 0.8} cy={eyeY - 0.9} r="0.8" fill="#FFFFFF" />
        <circle cx={cx + eyeOffset - 0.8} cy={eyeY - 0.9} r="0.8" fill="#FFFFFF" />

        {/* Nose */}
        <path
          d={`M ${cx} ${eyeY + 1} L ${cx - 2.2} ${noseY} Q ${cx} ${noseY + 2}, ${cx + 2.5} ${noseY}`}
          fill="none"
          stroke={skin.shadow}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Wrinkles (forehead, crow's feet, smile lines) */}
        {hasWrinkles && (
          <g stroke={skin.wrinkle} strokeWidth="1.35" strokeLinecap="round" fill="none" opacity="0.85">
            <path d={`M ${cx - 11} ${headTopY + 17} Q ${cx} ${headTopY + 15.5}, ${cx + 11} ${headTopY + 17}`} />
            <path d={`M ${cx - 9} ${headTopY + 21} Q ${cx} ${headTopY + 19.5}, ${cx + 9} ${headTopY + 21}`} />
            {/* Crow's feet */}
            <path d={`M ${cx - eyeOffset - 7} ${eyeY - 1} L ${cx - eyeOffset - 11} ${eyeY - 3}`} />
            <path d={`M ${cx - eyeOffset - 7} ${eyeY + 2} L ${cx - eyeOffset - 11} ${eyeY + 3.5}`} />
            <path d={`M ${cx + eyeOffset + 7} ${eyeY - 1} L ${cx + eyeOffset + 11} ${eyeY - 3}`} />
            <path d={`M ${cx + eyeOffset + 7} ${eyeY + 2} L ${cx + eyeOffset + 11} ${eyeY + 3.5}`} />
            {/* Nasolabial lines */}
            <path d={`M ${cx - 8} ${noseY + 1} Q ${cx - 12} ${mouthY - 1}, ${cx - 10} ${mouthY + 4}`} />
            <path d={`M ${cx + 8} ${noseY + 1} Q ${cx + 12} ${mouthY - 1}, ${cx + 10} ${mouthY + 4}`} />
          </g>
        )}

        {/* Freckles */}
        {hasFreckles && (
          <g fill={skin.freckle} opacity="0.85">
            <circle cx={cx - 12} cy={noseY + 1} r="1.15" />
            <circle cx={cx - 9} cy={noseY + 3} r="1.05" />
            <circle cx={cx - 14} cy={noseY + 3.5} r="1.1" />
            <circle cx={cx - 6} cy={noseY + 1.5} r="0.95" />
            <circle cx={cx - 2} cy={noseY - 0.5} r="0.95" />
            <circle cx={cx + 2} cy={noseY - 0.5} r="0.95" />
            <circle cx={cx + 6} cy={noseY + 1.5} r="0.95" />
            <circle cx={cx + 12} cy={noseY + 1} r="1.15" />
            <circle cx={cx + 9} cy={noseY + 3} r="1.05" />
            <circle cx={cx + 14} cy={noseY + 3.5} r="1.1" />
          </g>
        )}

        {/* Beard (covers lower jaw & chin cleanly without looking like a moustache-only) */}
        {hasBeard && (
          <path
            d={`
              M ${cx - headW / 2 + 1} ${eyeY + 7}
              Q ${cx - headW / 2 + 2} ${chinY + 4}, ${cx} ${chinY + 5}
              Q ${cx + headW / 2 - 2} ${chinY + 4}, ${cx + headW / 2 - 1} ${eyeY + 7}
              L ${cx + headW / 2 - 5} ${eyeY + 10}
              Q ${cx + 11} ${mouthY - 2}, ${cx + 8} ${mouthY - 3}
              L ${cx - 8} ${mouthY - 3}
              Q ${cx - 11} ${mouthY - 2}, ${cx - headW / 2 + 5} ${eyeY + 10}
              Z
            `}
            fill={hair.fill}
            opacity="0.96"
          />
        )}

        {/* Mouth */}
        <path
          d={`M ${cx - 6.5} ${mouthY + 1} Q ${cx} ${mouthY + 5}, ${cx + 6.5} ${mouthY + 1}`}
          fill="none"
          stroke={hasBeard ? '#FFFFFF' : '#8C3F37'}
          strokeWidth="2"
          strokeLinecap="round"
          opacity={hasBeard ? 0.85 : 0.9}
        />

        {/* Moustache (only upper lip, clearly distinct from beard!) */}
        {hasMoustache && (
          <path
            d={`
              M ${cx} ${mouthY - 4}
              Q ${cx - 7} ${mouthY - 6}, ${cx - 13} ${mouthY + 1}
              Q ${cx - 6} ${mouthY - 0.5}, ${cx} ${mouthY - 1.5}
              Q ${cx + 6} ${mouthY - 0.5}, ${cx + 13} ${mouthY + 1}
              Q ${cx + 7} ${mouthY - 6}, ${cx} ${mouthY - 4}
              Z
            `}
            fill={hair.shade}
          />
        )}

        {/* Glasses */}
        {hasGlasses && (
          <g>
            <rect
              x={cx - eyeOffset - 10}
              y={eyeY - 6.5}
              width="19"
              height="13"
              rx="3.5"
              fill="rgba(255,255,255,0.22)"
              stroke="#1E293B"
              strokeWidth="2.3"
            />
            <rect
              x={cx + eyeOffset - 9}
              y={eyeY - 6.5}
              width="19"
              height="13"
              rx="3.5"
              fill="rgba(255,255,255,0.22)"
              stroke="#1E293B"
              strokeWidth="2.3"
            />
            {/* Bridge & temples */}
            <line
              x1={cx - eyeOffset + 9}
              y1={eyeY - 1}
              x2={cx + eyeOffset - 9}
              y2={eyeY - 1}
              stroke="#1E293B"
              strokeWidth="2.2"
            />
            <line
              x1={cx - headW / 2}
              y1={eyeY - 2}
              x2={cx - eyeOffset - 10}
              y2={eyeY - 2}
              stroke="#1E293B"
              strokeWidth="2"
            />
            <line
              x1={cx + eyeOffset + 10}
              y1={eyeY - 2}
              x2={cx + headW / 2}
              y2={eyeY - 2}
              stroke="#1E293B"
              strokeWidth="2"
            />
            {/* Lens shine */}
            <line
              x1={cx - eyeOffset - 6}
              y1={eyeY - 3.5}
              x2={cx - eyeOffset - 2}
              y2={eyeY + 3}
              stroke="#FFFFFF"
              strokeWidth="1.3"
              strokeLinecap="round"
              opacity="0.7"
            />
            <line
              x1={cx + eyeOffset - 5}
              y1={eyeY - 3.5}
              x2={cx + eyeOffset - 1}
              y2={eyeY + 3}
              stroke="#FFFFFF"
              strokeWidth="1.3"
              strokeLinecap="round"
              opacity="0.7"
            />
          </g>
        )}

        {/* Top / Front layer of hair */}
        {renderTopHair()}
      </g>
    </svg>
  );
};
