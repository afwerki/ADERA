import { Text, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Avatar, Landscape, Icon } from '../Art';
import { CTA, Tap, Link, s, ink } from '../ui';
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
  const size = Math.min(56, Math.floor((width - 70) / 5));
  const section = (t: string, p: 'Activity' | 'Recipients') => (
    <View style={s.between}>
      <Text style={s.heading}>{t}</Text>
      <Link label="View all" action={() => reset(p)} />
    </View>
  );
  return (
    <>
      <Text style={s.title}>Hi, Alex</Text>
      <LinearGradient
        colors={['#033b31', '#086653']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={s.hero}
      >
        <Landscape />
        <Text style={{ color: '#d4eadd' }}>Today’s demo rate</Text>
        <Text
          style={[
            s.title,
            {
              fontSize: size < 54 ? 21 : 24,
              color: 'white',
              marginBottom: 15,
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
                borderStyle: 'dashed',
                borderColor: '#699b86',
                borderWidth: 1,
              },
            ]}
          >
            <Icon name="plus" />
          </View>
          <Text style={s.small}>
            {saved.length < contacts.length ? 'New' : 'All'}
          </Text>
        </Tap>
        {saved.slice(0, 4).map((i) => (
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
        <TransferList history={history} see={see} limit={3} />
      </View>
      <EventAnnouncements />
    </>
  );
}
