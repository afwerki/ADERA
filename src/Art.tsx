import Svg, { Path, Circle } from 'react-native-svg';
import { View, Text, Image } from 'react-native';
const icons = {
  chart: 'M3 12h4v9H3zM10 3h4v18h-4zM17 8h4v13h-4z',
  arrow: 'M3 12h18m-8-8 8 8-8 8',
  diagonal: 'M5 19 19 5M6 5h13v13',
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
  color = '#211943',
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
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <Svg width={34} height={32} viewBox="0 0 34 32">
        <Path fill="#6820df" d="M0 30 14 4Q17-2 20 4L34 30H25L17 13 8 30Z" />
        <Path fill="#ac60ff" d="M0 30 14 4Q17-2 20 4L23 10 7 30Z" />
      </Svg>
      <Text
        style={{
          fontWeight: '900',
          letterSpacing: -1,
          fontSize: 23,
          color: '#130d26',
        }}
      >
        ADERA
      </Text>
    </View>
  );
}
export function Waves() {
  return (
    <Svg
      pointerEvents="none"
      width="100%"
      height="100%"
      style={{ position: 'absolute', top: 0, left: 0 }}
      viewBox="0 0 360 150"
      preserveAspectRatio="none"
    >
      <Path fill="#ffffff17" d="M208 0Q270 158 360 42V0Z" />
      <Path fill="#d39aff55" d="M92 150C238 113 275 157 360 38V150Z" />
      <Path fill="#561dc18a" d="M224 150Q272 97 360 89L360 150Z" />
    </Svg>
  );
}
const photos = [
  require('../assets/selam.jpg'),
  require('../assets/dawit.jpg'),
  require('../assets/hana.jpg'),
  require('../assets/yonas.jpg'),
  require('../assets/meron.jpg'),
  require('../assets/abel.jpg'),
  require('../assets/alex.jpg'),
];
export function Avatar({ i, size = 46 }: { i: number; size?: number }) {
  return (
    <Image
      source={photos[i]}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: '#ebe6ff',
      }}
    />
  );
}

export function Flag({
  etb = false,
  size = 26,
}: {
  etb?: boolean;
  size?: number;
}) {
  return (
    <View
      style={{
        borderRadius: size / 2,
        overflow: 'hidden',
        width: size,
        height: size,
      }}
    >
      <Svg width={size} height={size} viewBox="0 0 30 30">
        {etb ? (
          <>
            <Path fill="#178840" d="M0 0h30v10H0Z" />
            <Path fill="#ffda23" d="M0 10h30v10H0Z" />
            <Path fill="#df1831" d="M0 20h30v10H0Z" />
            <Circle cx={15} cy={15} r={7} fill="#1459ac" />
            <Path
              d="M15 9.5 18.3 19.3 9.9 13.3H20.1L11.7 19.3Z"
              fill="none"
              stroke="#ffda23"
              strokeWidth={0.9}
            />
          </>
        ) : (
          <>
            <Path fill="#162977" d="M0 0h30v30H0Z" />
            <Path d="M0 5L30 25M0 25L30 5" stroke="white" strokeWidth={5} />
            <Path d="M0 5L30 25M0 25L30 5" stroke="#d81736" strokeWidth={2} />
            <Path d="M0 15H30M15 0V30" stroke="white" strokeWidth={9} />
            <Path d="M0 15H30M15 0V30" stroke="#d81736" strokeWidth={5} />
          </>
        )}
      </Svg>
    </View>
  );
}
