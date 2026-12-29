import {
  Pressable,
  Text,
  View,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import type { ReactNode } from 'react';
import { Icon, type Glyph } from './Art';
export const green = '#054f3f',
  ink = '#142f29',
  gold = '#f5cf84',
  paper = '#fffefa',
  muted = '#62766f',
  line = '#e4ebe5';
export const s = StyleSheet.create({
  fill: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  body: { padding: 20, gap: 16 },
  title: { fontSize: 27, fontWeight: '800', color: ink, letterSpacing: -0.8 },
  heading: {
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.45,
    color: ink,
  },
  b: { fontSize: 15, fontWeight: '600', color: ink },
  small: { fontSize: 13, color: muted, lineHeight: 19 },
  link: { fontSize: 14, fontWeight: '700', color: '#08644e' },
  pill: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 18,
    backgroundColor: '#ebf3ed',
    color: green,
    fontSize: 12,
    fontWeight: '600',
    overflow: 'hidden',
  },
  round: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ecf3ed',
  },
  box: {
    borderRadius: 19,
    borderWidth: 1,
    borderColor: line,
    backgroundColor: 'white',
    padding: 16,
    gap: 12,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderColor: line,
  },
  cta: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    padding: 16,
    borderRadius: 16,
    backgroundColor: green,
  },
  center: { alignItems: 'center', gap: 7 },
  bar: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: line,
    backgroundColor: 'white',
    gap: 10,
  },
  hero: { borderRadius: 24, padding: 20, overflow: 'hidden', gap: 6 },
  fab: {
    position: 'absolute',
    bottom: 15,
    right: 17,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: green,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: green,
    shadowOpacity: 0.24,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
    borderWidth: 2,
    borderColor: paper,
  },
  count: {
    backgroundColor: gold,
    borderRadius: 12,
    color: ink,
    overflow: 'hidden',
    fontWeight: '700',
    fontSize: 13,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  input: {
    flex: 1,
    color: ink,
    fontSize: 26,
    fontWeight: '600',
    paddingVertical: 6,
  },
  msg: {
    maxWidth: '86%',
    borderRadius: 18,
    padding: 13,
    gap: 5,
    alignSelf: 'flex-start',
    backgroundColor: 'white',
    borderBottomLeftRadius: 4,
  },
  mine: {
    backgroundColor: green,
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
    borderBottomLeftRadius: 18,
  },
});
type TapProps = {
  label: string;
  action: () => void;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
  disabled?: boolean;
};
export function Tap({ label, action, children, style, disabled }: TapProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={action}
      hitSlop={4}
      style={({ pressed }) => [
        style,
        { opacity: disabled ? 0.4 : pressed ? 0.68 : 1 },
      ]}
    >
      {children}
    </Pressable>
  );
}
export function CTA({
  label,
  action,
  bright,
  disabled,
}: {
  label: string;
  action: () => void;
  bright?: boolean;
  disabled?: boolean;
}) {
  return (
    <Tap
      {...{ label, action, disabled }}
      style={[s.cta, bright && { backgroundColor: gold }]}
    >
      {bright && <Icon name="send" />}
      <Text style={[s.b, { color: bright ? ink : 'white', fontSize: 16 }]}>
        {label}
      </Text>
    </Tap>
  );
}
export function Link({ label, action }: { label: string; action: () => void }) {
  return (
    <Tap
      label={label}
      action={action}
      style={{ paddingVertical: 7, alignItems: 'center' }}
    >
      <Text style={s.link}>{label}</Text>
    </Tap>
  );
}
export function Choice({
  name,
  label,
  sub,
  action,
  on,
}: {
  name: Glyph;
  label: string;
  sub: string;
  action: () => void;
  on?: boolean;
}) {
  return (
    <Tap
      label={label + ', ' + sub}
      action={action}
      style={[
        s.box,
        s.row,
        on && { backgroundColor: '#edf8f1', borderColor: green },
      ]}
    >
      <View style={s.round}>
        <Icon name={name} />
      </View>
      <View style={s.fill}>
        <Text style={s.b}>{label}</Text>
        <Text style={s.small}>{sub}</Text>
      </View>
      <Icon name={on ? 'check' : 'next'} />
    </Tap>
  );
}
export function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.between}>
      <Text style={s.small}>{label}</Text>
      <Text style={[s.b, { flexShrink: 1, textAlign: 'right' }]}>{value}</Text>
    </View>
  );
}

export function title(a: string, b: string) {
  return (
    <View style={{ gap: 5 }}>
      <Text style={s.title}>{a}</Text>
      <Text style={s.small}>{b}</Text>
    </View>
  );
}
