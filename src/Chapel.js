import React, { memo } from 'react';
import Svg, {
  ClipPath, Defs, Ellipse, G, LinearGradient, Path, Pattern, RadialGradient, Rect, Stop,
} from 'react-native-svg';

const arch = (left, right, y, bottom) => {
  const mid = (left + right) / 2;
  const spring = y + (right - left) * 0.71;
  return `M${left} ${bottom}V${spring}Q${left} ${y + 48} ${mid} ${y}Q${right} ${y + 48} ${right} ${spring}V${bottom}Z`;
};

const FLUTES = [19, 25, 32, 38, 352, 358, 365, 371];
const COURSING = Array.from({ length: 14 }, (_, row) => {
  const y = 61 + row * 42;
  const shift = row % 2 ? 18 : 0;
  return `M0 ${y}H390M${64 + shift} ${y}v42m${262 - shift * 2} -42v42`;
}).join('');
const FLOOR_MARKS = [-373, -165, 0, 117, 195, 273, 390, 555, 763]
  .map((x) => `M${195 + (x - 195) * .17} 683L${x} 844`).join('');

const Lancet = ({ x }) => (
  <G transform={`translate(${x} 0)`}>
    <Path d="M-20 410V183Q-20 145 0 125Q20 145 20 183V410Z" fill="#b5a58b" opacity=".46" />
    <Path d="M-15 402V184Q-15 149 0 133Q15 149 15 184V402Z" fill="url(#lancet)" stroke="#ad9b7e" strokeWidth="1.2" />
    <Path d="M0 147V401M-14 192H14M-14 232H14M-14 272H14M-14 312H14M-14 352H14" fill="none" stroke="#9d896a" strokeWidth="1" opacity=".56" />
    <Path d="M-13 191L0 176L13 191L0 207ZM-13 232L0 217L13 232L0 247ZM-13 272L0 257L13 272L0 287Z" fill="none" stroke="#b29a74" strokeWidth=".8" opacity=".53" />
    <Path d="M-23 404H23v6H-23zm3 6h40v4h-40z" fill="#bbab90" />
    <Path d="M-22 405H22" stroke="#f7ecd5" strokeWidth="1" />
  </G>
);

export const Chapel = memo(function Chapel() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 390 844" preserveAspectRatio="none" accessible={false}>
      <Defs>
        <LinearGradient id="stone" x1="0" y1="0" x2="1" y2=".8">
          <Stop offset="0" stopColor="#b6a286" /><Stop offset=".23" stopColor="#e5d7bd" />
          <Stop offset=".51" stopColor="#f4e7ce" /><Stop offset=".83" stopColor="#dccbb0" /><Stop offset="1" stopColor="#b2a085" />
        </LinearGradient>
        <LinearGradient id="alcove" x1="0" y1=".15" x2=".08" y2="1">
          <Stop offset="0" stopColor="#d3bfa0" /><Stop offset=".27" stopColor="#f9eed6" />
          <Stop offset=".72" stopColor="#eee0c6" /><Stop offset="1" stopColor="#d6c5a7" />
        </LinearGradient>
        <LinearGradient id="arch-rim" x1="0" y1="0" x2="1" y2=".3">
          <Stop offset="0" stopColor="#9e886a" /><Stop offset=".31" stopColor="#e7d7b8" />
          <Stop offset=".64" stopColor="#f7ebd1" /><Stop offset="1" stopColor="#b39f7f" />
        </LinearGradient>
        <LinearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#b3a083" /><Stop offset=".27" stopColor="#d1bda0" />
          <Stop offset="1" stopColor="#e8d7bb" />
        </LinearGradient>
        <LinearGradient id="lancet" x1="0" y1="0" x2=".1" y2="1">
          <Stop offset="0" stopColor="#fdf4de" /><Stop offset=".34" stopColor="#fff6df" />
          <Stop offset="1" stopColor="#d4c2a2" />
        </LinearGradient>
        <RadialGradient id="sanctuary-glow" cx=".5" cy=".29" rx=".57" ry=".54">
          <Stop stopColor="#fff8e8" stopOpacity=".9" /><Stop offset="1" stopColor="#fff8e8" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="sunbeam" x1="0" y1="0" x2=".65" y2="1">
          <Stop offset="0" stopColor="#fffbe7" stopOpacity=".52" />
          <Stop offset="1" stopColor="#fffbe7" stopOpacity="0" />
        </LinearGradient>
        <LinearGradient id="chapel-vignette" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#5b4938" stopOpacity=".17" /><Stop offset=".23" stopColor="#6b5539" stopOpacity="0" />
          <Stop offset=".77" stopColor="#6b5539" stopOpacity="0" /><Stop offset="1" stopColor="#5b4938" stopOpacity=".17" />
        </LinearGradient>
        <LinearGradient id="ceiling" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#f7ead0" stopOpacity=".85" /><Stop offset="1" stopColor="#f7ead0" stopOpacity="0" />
        </LinearGradient>
        <ClipPath id="floor-clip"><Rect y="683" width="390" height="161" /></ClipPath>
        <Pattern id="stone-grain" width="47" height="31" patternUnits="userSpaceOnUse">
          <Path d="M1 12h3m9-9h1m5 22h2m13-14h2m-2 17h1m9-22h1M7 27h1M15 15h1M42 19h1" stroke="#886e4d" strokeWidth=".7" strokeOpacity=".22" />
          <Path d="M1 13h2m17 13h2m14-14h2m-26 4h1m29 4h1" stroke="#fff8e7" strokeWidth=".7" strokeOpacity=".6" />
        </Pattern>
      </Defs>
      <Rect width="390" height="844" fill="url(#stone)" />
      <Rect width="390" height="844" fill="url(#stone-grain)" />
      <Path d={COURSING} fill="none" stroke="#856e52" strokeWidth="1" opacity=".22" />
      <Path d={COURSING} transform="translate(0 1.2)" fill="none" stroke="#fff3d5" strokeWidth="1" opacity=".45" />
      <Path d={arch(88, 302, 80, 691)} transform="translate(0 3)" fill="#8c765c" opacity=".25" />
      <Path d={arch(91, 299, 76, 690)} fill="url(#arch-rim)" stroke="#a59173" strokeWidth="1.4" />
      <Path d={arch(98, 292, 85, 689)} fill="none" stroke="#f5e8cc" strokeWidth="2" />
      <Path d={arch(104, 286, 93, 688)} fill="url(#alcove)" stroke="#a7906f" strokeWidth="1" />
      <Path d={arch(110, 280, 102, 689)} fill="none" stroke="#fff4dc" strokeWidth="1.3" strokeOpacity=".68" />
      <Ellipse cx="195" cy="346" rx="120" ry="283" fill="url(#sanctuary-glow)" />
      <Path d="M195 112V569" stroke="#fff5dc" strokeWidth="12" opacity=".16" />
      <Path d="M195 112V569" stroke="#fff7e6" strokeWidth="1" opacity=".46" strokeDasharray="1 7" />
      <Lancet x={58} /><Lancet x={332} />
      <Path d="M43 152H73L216 683H100ZM317 152H345L306 683H237Z" fill="url(#sunbeam)" />
      <G fill="#c1af91" stroke="#a39073" strokeWidth="1">
        <Path d="M17 83h25l-3 577H20ZM348 83h25l-3 577h-19Z" />
        <Path d="M12 75H46v8H12Zm332 0h34v8h-34ZM17 660h24v9H17zm332 0h24v9h-24ZM11 669h36v9H11zm332 0h36v9h-36Z" />
      </G>
      <Path d={FLUTES.map((x) => `M${x} 91v563`).join('')} stroke="#f5e5c7" strokeWidth="1" opacity=".42" />
      <Path d="M0 676H390v8H0Z" fill="#c4af90" />
      <Path d="M0 676H390" stroke="#f8e9cb" strokeWidth="1.5" />
      <Rect y="684" width="390" height="160" fill="url(#floor)" />
      <G clipPath="url(#floor-clip)">
        <Path d={FLOOR_MARKS + 'M0 697H390M0 714H390M0 737H390M0 769H390M0 812H390'} fill="none" stroke="#917c61" strokeWidth="1" opacity=".35" />
        <Path d={FLOOR_MARKS + 'M0 697H390M0 714H390M0 737H390M0 769H390M0 812H390'} transform="translate(0 1)" fill="none" stroke="#fff0d2" strokeWidth="1" opacity=".29" />
        <Rect y="684" width="390" height="160" fill="url(#stone-grain)" />
      </G>
      <Rect width="390" height="844" fill="url(#chapel-vignette)" />
      <Rect width="390" height="100" fill="url(#ceiling)" />
    </Svg>
  );
});

export const Surround = memo(function Surround() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" accessible={false}>
      <Defs>
        <RadialGradient id="surround-light">
          <Stop stopColor="#e6dac3" /><Stop offset="1" stopColor="#b8a58b" />
        </RadialGradient>
        <Pattern id="surround-pattern" width="42" height="42" patternUnits="userSpaceOnUse">
          <Path d="M0 20h42m-21-20v42m0-2l19-19L21 2 2 21z" fill="none" stroke="#78634a" strokeWidth=".55" strokeOpacity=".13" />
        </Pattern>
      </Defs>
      <Rect width="1440" height="900" fill="url(#surround-light)" />
      <Rect width="1440" height="900" fill="url(#surround-pattern)" />
      <G fill="none" stroke="#806b54" strokeWidth="1" opacity=".34">
        <Path d="M70 900V185Q70 91 207 23Q344 91 344 185V900M82 900V185Q82 97 207 35Q332 97 332 185V900M96 900V185Q96 107 207 50Q318 107 318 185V900" />
        <Path d="M1096 900V185Q1096 91 1233 23Q1370 91 1370 185V900M1108 900V185Q1108 97 1233 35Q1358 97 1358 185V900M1122 900V185Q1122 107 1233 50Q1344 107 1344 185V900" />
        <Path d="M0 758H1440M0 767H1440M0 788H1440" />
      </G>
    </Svg>
  );
});
