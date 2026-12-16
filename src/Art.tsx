import Svg, { Path, Circle, Rect, Ellipse } from 'react-native-svg';
import { View, Text } from 'react-native';
const icons = {
  home: 'M3 10 12 3l9 7v10H15v-7H9v7H3Z',
  people:
    'M14 21v-2a6 5 0 0 0-12 0v2 M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M16 4q6 3 0 7m1 3q5 1 5 7',
  send: 'M3 10 21 3l-7 18-3-8-8-3ZM11 13 21 3',
  clock: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 7v5l3 2',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
  bell: 'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4ZM10 20q2 2 4 0',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  plus: 'M12 4v16M4 12h16',
  check: 'M4 12l5 5L20 6',
  bank: 'M2 9l10-6 10 6ZM5 12v6m7-6v6m7-6v6M2 21h20',
  phone: 'M6 3h12v18H6ZM11 17h2',
  card: 'M2 5h20v14H2ZM2 10h20M6 15h3',
  close: 'M6 6l12 12M6 18 18 6',
  chat: 'M21 11.5a9 9 0 0 1-9.5 9 11 11 0 0 1-4-.9L3 21l1.4-4.5A9 9 0 1 1 21 11.5ZM8 10h8m-8 4h5',
};
export type Glyph = keyof typeof icons;
export function Icon({
  name,
  size = 22,
  color = '#163b32',
}: {
  name: Glyph;
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={icons[name]}
        stroke={color}
        fill="none"
        strokeWidth={1.85}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
export function Logo() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
      <Svg width={35} height={34} viewBox="0 0 34 32">
        <Path fill="#05533d" d="M1 29 14 3Q17-2 20 3L33 29H25L17 12 9 29Z" />
        <Path fill="#d6a74e" d="M11 29 17 17 23 29 17 26Z" />
      </Svg>
      <Text
        style={{
          fontWeight: '900',
          letterSpacing: 3,
          fontSize: 21,
          color: '#054c3c',
        }}
      >
        ADERA
      </Text>
    </View>
  );
}
export function Landscape() {
  return (
    <Svg
      style={{ position: 'absolute', right: 0, bottom: 0 }}
      width="100%"
      height="100%"
      viewBox="0 0 360 180"
      preserveAspectRatio="xMaxYMid slice"
    >
      <Circle cx={311} cy={52} r={26} fill="#ffd789" />
      <Path
        fill="#398371"
        d="M160 120 268 68 280 69 305 49 321 55 360 30V180H160"
      />
      <Path fill="#13604f" d="M100 143 250 95 287 83 328 62 360 68V180H100" />
      {Array.from({ length: 20 }, (_, i) => (
        <Path
          key={i}
          fill="none"
          stroke="#f2d299"
          opacity={0.38}
          strokeWidth={0.8}
          d={
            'M145 ' +
            (113 + i * 4) +
            'Q216 ' +
            (85 + i * 6) +
            ' 283 ' +
            (93 + i * 3) +
            'T390 ' +
            (45 + i * 5)
          }
        />
      ))}
      <Path
        fill="#023e33"
        d="M313 120l4-30-16-12 17 7 4-13-1 13 16-9-16 15 1 29ZM279 76q4-9 20-8 9-10 30-4 21 0 25 10l-23 3-11-3-9 5Z"
      />
    </Svg>
  );
}
export function Avatar({ i, size = 46 }: { i: number; size?: number }) {
  const c = ['#ae623e', '#79402a', '#be7751', '#925135'][i % 4];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        overflow: 'hidden',
        backgroundColor: ['#fad6b5', '#b4d5cd', '#d4cced', '#edcb85'][i % 4],
      }}
    >
      <Svg width={size} height={size} viewBox="0 0 60 60">
        <Ellipse
          cx={30}
          cy={26}
          rx={i % 2 ? 15 : 21}
          ry={i % 2 ? 19 : 23}
          fill="#281e20"
        />
        <Path
          d="M5 62Q9 44 30 44T55 62"
          fill={['#fffbec', '#153d36', '#9a3853', '#354769'][i % 4]}
        />
        <Path fill={c} d="M24 34v12q6 8 12 0V34" />
        <Rect x={17} y={12} width={26} height={30} rx={13} fill={c} />
        <Path fill="#281e20" d="M15 23Q13 5 30 7T45 24L35 15Q27 22 15 23" />
        <Path
          d="M23 27h2m10 0h2"
          stroke="black"
          strokeWidth={2}
          strokeLinecap="round"
        />
        <Path d="M26 34q4 4 8 0" stroke="white" strokeWidth={1.6} fill="none" />
        {i % 2 === 0 && (
          <Path d="M16 30v5m28-5v5" stroke="#ffd672" strokeWidth={3} />
        )}
      </Svg>
    </View>
  );
}
