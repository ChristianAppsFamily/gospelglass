import React from 'react';
import Svg, { Circle, G, Path } from 'react-native-svg';

const STROKE = '#3e352b';

export function Icon({ name, size = 21, color = STROKE }) {
  const paths = {
    play: 'M8 5L19 12L8 19Z',
    pause: 'M9 5v14M15 5v14',
    audio: 'M11 5L6 9H3v6h3l5 4zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
    muted: 'M11 5L6 9H3v6h3l5 4zM16 9l5 6m0-6l-5 6',
    arrows: 'M3 12h18M6.5 8.5L3 12l3.5 3.5m11-7L21 12l-3.5 3.5',
    book: 'M12 6c-2-2-5-2.5-9-1.5v13c4-1 7-.5 9 1.5 2-2 5-2.5 9-1.5v-13C17 3.5 14 4 12 6v13',
    close: 'M6 6l12 12M18 6L6 18',
    replay: 'M6 9a7 7 0 1 1-1 7M6 4v5h5',
  };
  return <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false} aria-hidden>
    <Path d={paths[name]} fill={name === 'play' ? color : 'none'} stroke={color}
      strokeWidth={name === 'play' ? 1.3 : 1.7} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>;
}

export function Heart({ full }) {
  return <Svg width={19} height={19} viewBox="0 0 24 24" accessible={false} aria-hidden>
    <Path d="M12 20L4.5 12.5C.5 8.5 6.4 2.5 10.4 6.4L12 8l1.6-1.6c4-3.9 9.9 2.1 5.9 6.1Z"
      fill={full ? '#a8484e' : '#cfbd9f'} stroke={full ? '#78313c' : '#ac987a'}
      strokeWidth="1.3" strokeLinejoin="round" />
    {full && <Path d="M5.6 9.8Q5.7 7 8.5 7.3" fill="none" stroke="#efb7aa" strokeWidth="1.2" strokeLinecap="round" />}
  </Svg>;
}

export function Ornament({ color = '#916c40' }) {
  return (
    <Svg width={96} height={23} viewBox="0 0 96 23" accessible={false} aria-hidden>
      <G stroke={color} strokeWidth=".8">
        <Path d="M6 11.5h31m22 0h31" strokeOpacity=".62" />
        <Path d="M48 3l6 8.5-6 8.5-6-8.5Z" fill="none" />
        <Path d="M48 7l3 4.5-3 4.5-3-4.5Z" fill={color} />
        <Circle cx="16" cy="11.5" r="1.4" fill={color} />
        <Circle cx="80" cy="11.5" r="1.4" fill={color} />
      </G>
    </Svg>
  );
}
