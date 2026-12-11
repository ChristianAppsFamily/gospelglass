import React, { memo } from 'react';
import Svg, {
  Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop,
} from 'react-native-svg';
import { PANE_TYPES, WINDOW_HOLD, phaseProgress, sectionAtPointer } from './game.mjs';
import { MOSAICS } from './mosaics';

const LEAD = '#302820';
const CENTER_X = 195;
const FRAME_R = 112;
const WHEEL_SCALE = .84;
const RING_R = 102;
const INNER_R = 63;
const SPAWN_SCALE = 1.12;
const SHAPES = [
  'M0 -19L13 0 0 18 -13 0Z',
  'M0 -20C5 -12 12 -4 12 5A12 12 0 0 1 -12 5C-12 -4 -5 -12 0 -20Z',
  'M0 -19L4.3 -6.5 17.7 -6.1 7.1 2.8 10.8 15 0 7.7 -10.8 15 -7.1 2.8 -17.7 -6.1 -4.3 -6.5Z',
  'M7 -19Q18 0 6 12Q1 17 -7 18Q-16 5 -10 -5Q-5 -13 7 -19Z',
];

const CUTS = [
  'M0 -19L-5 0 0 18M-13 0H13',
  'M0 -18Q-8 -4 -7 5Q-6 11 0 15',
  'M0 -18L0 7.7M-17 -6L0 0 17 -6M0 0L-10 14M0 0L10 14',
  'M-7 17Q1 6 7 -14M0 6L-6 0M3 -.5L9 -5',
];

const point = (r, angle) => {
  const rad = angle * Math.PI / 180;
  return `${(r * Math.sin(rad)).toFixed(3)} ${(-r * Math.cos(rad)).toFixed(3)}`;
};
const arc = (r, from, to) => `M${point(r, from)}A${r} ${r} 0 0 1 ${point(r, to)}`;
const band = (inner, outer, from, to) =>
  `${arc(outer, from, to)}L${point(inner, to)}A${inner} ${inner} 0 0 0 ${point(inner, from)}Z`;
const spark = 'M0 -9Q1 -2 8 0Q1 2 0 9Q-1 2 -8 0Q-1 -2 0 -9Z';
const cross = 'M0 -8V8M-8 0H8';

export function getField(width, height) {
  const scale = Math.min(width / 390, height / 770);
  const virtualWidth = width / scale;
  const virtualHeight = height / scale;
  const wheelY = virtualHeight * .78;
  return {
    viewBox: `${CENTER_X - virtualWidth / 2} 0 ${virtualWidth} ${virtualHeight}`,
    wheelY,
    catchY: wheelY - FRAME_R * WHEEL_SCALE - 15,
    spawnY: virtualHeight * .176,
    floorY: virtualHeight * .81,
    height: virtualHeight,
  };
}

const GlassDefs = memo(function GlassDefs() {
  return (
    <Defs>
      {PANE_TYPES.map(({ gem, dark, light }, index) => (
        <React.Fragment key={gem}>
          <RadialGradient id={`jewel-${index}`} cx=".37" cy=".22" rx=".82" ry=".93">
            <Stop stopColor={light} /><Stop offset=".45" stopColor={gem} /><Stop offset="1" stopColor={dark} />
          </RadialGradient>
          <LinearGradient id={`shade-${index}`} x1="0" y1="0" x2=".75" y2="1">
            <Stop stopColor={light} /><Stop offset=".4" stopColor={gem} /><Stop offset="1" stopColor={dark} />
          </LinearGradient>
          <RadialGradient id={`halo-${index}`}>
            <Stop stopColor={light} stopOpacity=".70" /><Stop offset=".58" stopColor={gem} stopOpacity=".20" />
            <Stop offset="1" stopColor={gem} stopOpacity="0" />
          </RadialGradient>
          <LinearGradient id={`reflection-${index}`} x1=".5" y1="0" x2=".45" y2="1">
            <Stop stopColor={gem} stopOpacity=".49" /><Stop offset=".52" stopColor={light} stopOpacity=".62" />
            <Stop offset="1" stopColor={gem} stopOpacity="0" />
          </LinearGradient>
        </React.Fragment>
      ))}
      <LinearGradient id="rim-brass" x1="0" y1="0" x2=".85" y2="1">
        <Stop stopColor="#6b4f2e" /><Stop offset=".16" stopColor="#e7c88d" />
        <Stop offset=".38" stopColor="#a88249" /><Stop offset=".68" stopColor="#6b4b2b" /><Stop offset="1" stopColor="#e3bb75" />
      </LinearGradient>
      <LinearGradient id="pointer-brass" x1="0" y1="0" x2=".8" y2="1">
        <Stop stopColor="#fff0b0" /><Stop offset=".53" stopColor="#d9ad58" /><Stop offset="1" stopColor="#98632f" />
      </LinearGradient>
      <RadialGradient id="rim-stone">
        <Stop stopColor="#7c6249" /><Stop offset=".81" stopColor="#80664b" />
        <Stop offset=".91" stopColor="#b89c72" /><Stop offset=".97" stopColor="#e1caa2" /><Stop offset="1" stopColor="#a38964" />
      </RadialGradient>
      <RadialGradient id="medallion">
        <Stop stopColor="#514d47" /><Stop offset=".7" stopColor="#302f2d" /><Stop offset="1" stopColor="#222422" />
      </RadialGradient>
      <RadialGradient id="wheel-shadow">
        <Stop stopColor="#3b2817" stopOpacity=".45" /><Stop offset="1" stopColor="#4b3221" stopOpacity="0" />
      </RadialGradient>
      <RadialGradient id="window-light">
        <Stop stopColor="#fff3b3" stopOpacity=".77" /><Stop offset=".45" stopColor="#f7d58a" stopOpacity=".29" />
        <Stop offset="1" stopColor="#fff1a7" stopOpacity="0" />
      </RadialGradient>
      <LinearGradient id="glass-shine" x1="0" y1="0" x2=".95" y2="1">
        <Stop stopColor="#fff6db" stopOpacity=".73" /><Stop offset="1" stopColor="#fff6db" stopOpacity=".05" />
      </LinearGradient>
    </Defs>
  );
});

const Glyph = ({ type, inRing = false }) => (
  <G>
    <Path d={SHAPES[type]} fill={inRing ? 'url(#glass-shine)' : `url(#jewel-${type})`}
      stroke={LEAD} strokeWidth={inRing ? 2.2 : 2.5} strokeLinejoin="round" />
    <Path d={CUTS[type]} fill="none" stroke={inRing ? PANE_TYPES[type].dark : '#fff3d8'}
      strokeOpacity={inRing ? .68 : .67} strokeWidth={inRing ? 1.45 : 1.18} strokeLinejoin="round" />
  </G>
);

const FRAME_TICKS = Array.from({ length: 32 }, (_, i) => `M${point(105, i * 11.25)}L${point(111, i * 11.25)}`).join('');
const CENTER_TICKS = Array.from({ length: 24 }, (_, i) => `M${point(54, i * 15)}L${point(57, i * 15)}`).join('');
const FACETS = [[-45, -29, true], [-29, -15, false], [-15, 15, true], [15, 29, false], [29, 45, true]];
const Ring = memo(function Ring() {
  return PANE_TYPES.map(({ light, dark }, i) => (
    <G key={i} transform={`rotate(${i * 90})`}>
      {FACETS.map(([a, b, bright]) => (
        <Path key={a} d={band(INNER_R, RING_R, a, b)} fill={`url(#${bright ? 'jewel' : 'shade'}-${i})`}
          stroke={LEAD} strokeWidth={1.72} strokeLinejoin="round" />
      ))}
      <Path d={arc(98.5, -42, 42) + arc(67.5, -38, 38)} fill="none" stroke={light} strokeWidth="1.15" opacity=".54" />
      <Path d={arc(81.5, -44, -15) + arc(81.5, 15, 44)} fill="none" stroke={dark} strokeWidth="1.4" />
      <Path d={`M${point(67, -39)}L${point(98, -24)}M${point(67, 39)}L${point(98, 24)}`} stroke={light} strokeWidth=".8" opacity=".43" />
      <G transform="translate(0 -82.5) scale(.87)"><Glyph type={i} inRing /></G>
    </G>
  ));
});

const Mosaic = memo(function Mosaic({ design, lit }) {
  return (
    <G>
      <Circle r="63" fill={LEAD} />
      <Circle r="60" fill="url(#medallion)" stroke="url(#rim-brass)" strokeWidth="1.7" />
      <Circle r="52" fill="none" stroke="#b69a71" strokeOpacity=".56" strokeWidth=".7" />
      <Path d={CENTER_TICKS} stroke="#c2a880" strokeWidth=".65" opacity=".64" />
      <Path d="M-49 0H49M0 -49V49M-35 -35L35 35M-35 35L35 -35" stroke="#ac9370" strokeWidth=".55" opacity=".28" />
      <G transform="scale(.56)">
        {design.pieces.map(([d], i) => (
          <Path key={i} d={d} fill={i < lit.length ? `url(#jewel-${lit[i]})` : ['#858079', '#777570', '#949087'][i % 3]}
            stroke="#272520" strokeWidth="2.5" strokeLinejoin="round" />
        ))}
        {design.detail && <Path d={design.detail} stroke="#2c2823" strokeWidth="4.6" strokeLinecap="round" />}
      </G>
    </G>
  );
});

const CatchGlint = ({ result, design, progress, reducedMotion }) => {
  const [, endX, endY] = design.pieces[result.piece];
  const fraction = reducedMotion ? 1 : Math.min(1, progress * 1.45);
  const x = endX * .56 * fraction;
  const y = -105 + (endY * .56 + 105) * fraction;
  return (
    <G opacity={Math.min(1, (1 - progress) * 3.6)}>
      {!reducedMotion && <Path d={`M${x * .76} ${-105 + (y + 105) * .76}L${x} ${y}`} stroke="#fff5c7" strokeWidth="2.2" strokeLinecap="round" />}
      <Circle cx={x} cy={y} r="11" fill="url(#window-light)" />
      <Path d={spark} fill="#fff6d0" transform={`translate(${x} ${y}) scale(.65)`} />
    </G>
  );
};

const FloorLight = ({ field, strength }) => (
  <G id="floor-light" opacity={strength}>
    <Ellipse cx={CENTER_X} cy={field.wheelY} rx="155" ry="152" fill="url(#window-light)" />
    {PANE_TYPES.map(({ gem }, index) => {
      const shift = (index - 1.5) * 66;
      const start = CENTER_X + shift * .29;
      const end = CENTER_X + shift;
      return <G key={gem}>
        <Path d={`M${start - 9} ${field.wheelY + 56}L${start + 12} ${field.wheelY + 56}L${end + 63} ${field.height}H${end - 64}Z`}
          fill={`url(#reflection-${index})`} />
        <Ellipse cx={end} cy={field.floorY + (index % 2 ? 79 : 94)} rx="55" ry="29" fill={`url(#halo-${index})`} />
      </G>;
    })}
  </G>
);

export function Glass({ field, run, now, reducedMotion }) {
  const { viewBox, wheelY, catchY, spawnY } = field;
  const rotation = run?.rotation ?? 0;
  const design = MOSAICS[(run?.completed ?? 0) % MOSAICS.length];
  const phase = run?.phase;
  const progress = run ? phaseProgress(run, now) : 0;
  const result = run?.result;
  const complete = phase === 'complete';
  const atRim = phase === 'result' && !result.hit;
  const activePane = phase === 'tutorial' || phase === 'fall' || atRim;
  const type = run?.pane ?? 0;
  const finalPaneY = catchY - (PANE_TYPES[type].edge + 1.25) * SPAWN_SCALE;
  const y = atRim ? finalPaneY : spawnY + ((phase === 'fall' ? progress : 0) * (finalPaneY - spawnY));
  const top = sectionAtPointer(rotation);
  const glintProgress = complete ? progress * WINDOW_HOLD / 485 : progress;
  return (
    <Svg width="100%" height="100%" viewBox={viewBox} accessible={false}>
      <GlassDefs />
      {complete && <FloorLight field={field} strength={reducedMotion ? 1 : .64 + .36 * Math.min(1, progress * WINDOW_HOLD / 530)} />}
      <Ellipse cx={CENTER_X} cy={wheelY + 85} rx="112" ry="18" fill="url(#wheel-shadow)" />
      <G transform={`translate(${CENTER_X} ${wheelY}) scale(${WHEEL_SCALE})`}>
        <Circle cy="5" r="114" fill="#4f3b29" opacity=".3" />
        <Circle r={FRAME_R} fill="url(#rim-stone)" stroke="#8f7659" strokeWidth="1.4" />
        <Path d={FRAME_TICKS} stroke="#826348" strokeWidth=".85" opacity=".73" />
        <Circle r="105" fill="#4b3a2e" stroke="url(#rim-brass)" strokeWidth="2.4" />
        <G id="outer-ring" transform={`rotate(${rotation})`}><Ring /></G>
        <Circle r={RING_R} stroke={LEAD} strokeWidth="2.7" fill="none" />
        <G id="mosaic-center"><Mosaic design={design} lit={run?.lit ?? []} /></G>
        {complete && <Circle r="63" fill="url(#window-light)" opacity=".43" />}
        {result?.hit && glintProgress < 1 && <CatchGlint result={result} design={design} progress={glintProgress} reducedMotion={reducedMotion} />}
      </G>
      {activePane && <G id="glass-pane" transform={`translate(${CENTER_X} ${y})`} opacity={atRim ? 1 - progress : 1}>
        <Circle r="37" fill={`url(#halo-${type})`} />
        <G transform={`scale(${SPAWN_SCALE})`}><Glyph type={type} /></G>
      </G>}
      <G id="brass-pointer" transform={`translate(${CENTER_X} ${catchY + 4.325})`}>
        <Path d="M-30 -4.325H-12M12 -4.325H30" stroke="#92764d" strokeWidth=".9" opacity=".54" />
        <Path d="M-5 4H5L0 21Z" fill="#664926" opacity=".31" transform="translate(1 1.1)" />
        <Path d="M-6 2H6L0 22Z" fill="url(#pointer-brass)" stroke="#70512e" strokeWidth="1.05" strokeLinejoin="round" />
        <Circle r="3.8" fill="url(#pointer-brass)" stroke="#795631" strokeWidth="1.05" />
        <Circle cy="13.5" r="1.4" fill={PANE_TYPES[top].light} />
        {phase === 'result' && <Path d={result.hit ? spark : cross} fill={result.hit ? '#fff4b9' : 'none'}
          stroke={result.hit ? '#a87338' : '#a43f4a'} strokeWidth="1.1" opacity={1 - progress} transform="translate(24 -5) scale(.8)" />}
      </G>
    </Svg>
  );
}
