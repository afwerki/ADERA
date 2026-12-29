import { LinearGradient } from 'expo-linear-gradient';
import { Avatar } from '../Art';
import { Switch, Text, View } from 'react-native';
import { Icon, type Glyph } from '../Art';
import { Choice, Detail, Tap, lavender, violet, s } from '../ui';
import { methods, payments } from '../model';

export const initialPreferences = {
  payment: 0,
  delivery: 0,
  transfers: true,
  messages: true,
  rates: false,
};

type Preferences = typeof initialPreferences;
type Setting =
  | 'Personal details'
  | 'Identity verification'
  | 'Security'
  | 'Transfer defaults'
  | 'Alert preferences'
  | 'Help & privacy';

type Props = {
  preferences: Preferences;
  change: (patch: Partial<Preferences>) => void;
};

export function Profile({
  preferences,
  open,
}: Pick<Props, 'preferences'> & {
  open: (page: Setting | 'Activity' | 'Recipients') => void;
}) {
  const row = (
    icon: Glyph,
    label: Parameters<typeof open>[0],
    hint?: string,
  ) => (
    <Tap
      label={hint ? label + ', ' + hint : label}
      action={() => open(label)}
      style={s.row}
    >
      <View style={s.round}>
        <Icon name={icon} size={20} />
      </View>
      <View style={s.fill}>
        <Text style={s.b}>{label}</Text>
        {hint && <Text style={s.small}>{hint}</Text>}
      </View>
      <Icon name="next" size={18} />
    </Tap>
  );

  return (
    <>
      <LinearGradient colors={['#8e43ef', '#401694']} style={[s.hero, s.row]}>
        <Avatar i={6} size={62} />{' '}
        <View style={s.fill}>
          <Text style={[s.heading, { color: 'white' }]}>Alex Morgan</Text>
          <Text style={[s.small, { color: '#eeeaff' }]}>
            Sample account · United Kingdom
          </Text>
          <Text style={[s.b, { color: lavender, marginTop: 6 }]}>
            GBP → Ethiopia · ETB
          </Text>
        </View>
      </LinearGradient>
      <Text style={s.heading}>Account settings</Text>
      <View style={s.box}>
        {row('user', 'Personal details')}
        {row('card', 'Identity verification', 'Pending · Demo')}
        {row('phone', 'Security', 'PIN and biometrics')}
      </View>
      <Text style={s.heading}>Money transfers</Text>
      <View style={s.box}>
        {row(
          'bank',
          'Transfer defaults',
          payments[preferences.payment] + ' · ' + methods[preferences.delivery],
        )}
        {row('people', 'Recipients')}
        {row('clock', 'Activity', 'Transfers and receipts')}
      </View>
      <Text style={s.heading}>Preferences & support</Text>
      <View style={s.box}>
        {row('bell', 'Alert preferences')}
        {row('chat', 'Help & privacy')}
      </View>
      <Text style={s.small}>Demo settings reset when you reload ADERA.</Text>
    </>
  );
}

export type { Setting };

export function Settings({
  page,
  preferences,
  change,
}: Props & { page: Setting }) {
  const toggle = (key: 'transfers' | 'messages' | 'rates', label: string) => (
    <View style={s.between}>
      <Text style={[s.b, s.fill]}>{label}</Text>
      <Switch
        accessibilityLabel={label}
        value={preferences[key]}
        onValueChange={(value) => change({ [key]: value })}
        trackColor={{ true: violet }}
      />
    </View>
  );

  switch (page) {
    case 'Personal details':
      return (
        <View style={s.box}>
          <Detail label="Name" value="Alex Morgan" />
          <Detail label="Email" value="alex@example.com" />
          <Detail label="Mobile" value="+44 •••• •• 0142" />
          <Detail label="Country" value="United Kingdom" />
          <Text style={s.small}>These sample details are read-only.</Text>
        </View>
      );
    case 'Identity verification':
      return (
        <View style={s.box}>
          <Detail label="Status" value="Pending · Demo" />
          <Detail label="Photo ID" value="Not submitted" />
          <Detail label="Selfie" value="Not submitted" />
          <Text style={s.small}>
            Document uploads and identity checks are unavailable in this demo.
          </Text>
        </View>
      );
    case 'Security':
      return (
        <View style={s.box}>
          <Detail label="App PIN" value="Unavailable" />
          <Detail label="Biometric unlock" value="Unavailable" />
          <Detail label="Two-step verification" value="Unavailable" />
          <Text style={s.small}>
            This demo has no sign-in or app lock. Use fictional details only.
          </Text>
        </View>
      );
    case 'Transfer defaults':
      return (
        <>
          <Text style={s.small}>
            These choices apply to new transfers until reload. Repeat transfers
            keep their original settings.
          </Text>
          <Text style={s.heading}>Pay with</Text>
          {payments.map((label, i) => (
            <Choice
              key={label}
              label={label}
              name={i ? 'bank' : 'card'}
              sub={i ? 'Sample UK account' : 'Sample debit card'}
              on={preferences.payment === i}
              action={() => change({ payment: i })}
            />
          ))}
          <Text style={s.heading}>Delivery in Ethiopia</Text>
          {methods.map((label, i) => (
            <Choice
              key={label}
              label={label}
              name={i === 1 ? 'phone' : 'bank'}
              sub={preferences.delivery === i ? 'Default' : 'Set as default'}
              on={preferences.delivery === i}
              action={() => change({ delivery: i })}
            />
          ))}
        </>
      );
    case 'Alert preferences':
      return (
        <View style={s.box}>
          {toggle('transfers', 'Transfer updates')}
          {toggle('messages', 'New messages')}
          {toggle('rates', 'GBP to ETB rate alerts')}
          <Text style={s.small}>
            Preview only. No notifications are sent or changed on your device.
          </Text>
        </View>
      );
    case 'Help & privacy':
      return (
        <View style={s.box}>
          <Text style={s.b}>Where is my transfer?</Text>
          <Text style={s.small}>
            Open Activity and select a transfer to view its demo receipt. No
            money moves in this app.
          </Text>
          <Text style={s.b}>What happens to my data?</Text>
          <Text style={s.small}>
            Demo transfers, messages and preferences clear on reload. Never
            enter real account details or send personal documents in chat.
          </Text>
        </View>
      );
  }
}
