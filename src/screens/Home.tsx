import { Text, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Avatar, Flag, Waves, Icon } from '../Art';
import { CTA, Tap, Link, s, ink, violet } from '../ui';
import { contacts, type Transfer } from '../model';
import { TransferList } from './Activity';
import { EventAnnouncements } from '../events/EventAnnouncements';
type Props = {
  saved: number[];
  history: Transfer[];
  see: (receipt: Transfer) => void;
  start: (i?: number) => void;
  goto: (page: 'Add recipient') => void;
  reset: (page: 'Activity' | 'Recipients') => void;
  exchange: string;
};
export function Home({
  saved,
  history,
  see,
  start,
  goto,
  reset,
  exchange,
}: Props) {
  const { width } = useWindowDimensions();
  const size = Math.min(66, Math.floor((width - 70) / 4));
  const section = (t: string, p: 'Activity' | 'Recipients') => (
    <View style={s.between}>
      <Text style={s.heading}>{t}</Text>
      <Link label="See all" action={() => reset(p)} />
    </View>
  );
  return (
    <>
      <Text style={[s.title, { fontSize: 31 }]}>Hello, Alex</Text>
      <LinearGradient
        colors={['#9441f7', '#41189e', '#782be4']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[s.hero, { padding: 18, gap: 4 }]}
      >
        <Waves />
        <View style={s.between}>
          <Text style={[s.b, { color: 'white' }]}>Today’s demo rate</Text>
          <View style={s.row}>
            <Flag />
            <Flag etb />
          </View>
        </View>
        <Text
          style={[
            s.title,
            {
              fontSize: size < 54 ? 22 : 27,
              color: 'white',
              marginBottom: 8,
            },
          ]}
        >
          {exchange}
        </Text>
        <CTA bright label="Send money" action={() => start()} />
      </LinearGradient>
      {section('Quick send', 'Recipients')}
      <View style={s.between}>
        <Tap
          label="Choose recipient"
          style={s.center}
          action={() =>
            saved.length < contacts.length
              ? goto('Add recipient')
              : reset('Recipients')
          }
        >
          <View
            style={[
              s.round,
              {
                height: size,
                width: size,
                borderRadius: size / 2,
              },
            ]}
          >
            <Icon name="plus" color={violet} size={28} />
          </View>
          <Text style={s.small}>
            {saved.length < contacts.length ? 'New' : 'All'}
          </Text>
        </Tap>
        {saved.slice(0, 3).map((i) => (
          <Tap
            key={i}
            label={contacts[i]}
            style={s.center}
            action={() => start(i)}
          >
            <Avatar i={i} size={size} />
            <Text style={[s.small, { color: ink }]}>
              {contacts[i].split(' ')[0]}
            </Text>
          </Tap>
        ))}
      </View>
      <View>
        {section('Recent activity', 'Activity')}
        <TransferList history={history} see={see} limit={2} compact />
      </View>
      <EventAnnouncements />
    </>
  );
}
