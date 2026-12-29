import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  Image,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { s } from '../ui';

// Fictional events for the Home preview, listed in display order.
const events = [
  {
    id: 'genna',
    title: 'Genna gathering',
    month: 'Jan',
    day: '7',
    year: '2027',
    time: '6 pm UK',
    location: 'London',
    description:
      'Celebrate Genna with a community dinner, traditional coffee and activities for children.',
  },
  {
    id: 'transfer-demo',
    title: 'Your first ADERA transfer',
    month: 'Jan',
    day: '16',
    year: '2027',
    time: '11 am UK',
    location: 'Online',
    description:
      'Join a walkthrough of the demo. Practise adding a recipient, comparing delivery options and sharing a receipt.',
  },
];

export function EventAnnouncements() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const { width } = useWindowDimensions();
  const size = Math.min(width, 540) - 32;
  if (!events.length) return null;
  return (
    <View style={{ gap: 10 }}>
      <Text accessibilityRole="header" style={s.heading}>
        Community events
      </Text>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        style={{ borderRadius: 18 }}
        onMomentumScrollEnd={() => setExpanded(null)}
      >
        {events.map((event) => {
          const open = expanded === event.id;
          return (
            <Pressable
              key={event.id}
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              accessibilityHint={
                open ? 'Hide event details' : 'Show event details'
              }
              onPress={() => setExpanded(open ? null : event.id)}
              style={{
                width: size,
                overflow: 'hidden',
                borderRadius: 18,
                backgroundColor: '#341365',
              }}
            >
              {event.id === 'genna' && (
                <Image
                  source={require('../../assets/coffee.jpg')}
                  style={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                  }}
                />
              )}
              <LinearGradient
                colors={['#3b146bef', open ? '#230d43df' : '#33175600']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{
                  padding: 16,
                  gap: 6,
                  minHeight: 106,
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={[
                    s.heading,
                    { color: 'white', fontSize: 22, maxWidth: '60%' },
                  ]}
                >
                  {event.title}
                </Text>
                <Text style={{ color: 'white' }}>
                  {event.day} {event.month} · {event.location}
                  {open ? ' · ' + event.year + ' · ' + event.time : ''}
                </Text>
                {open && (
                  <Text style={[s.small, { color: 'white' }]}>
                    {event.description}
                  </Text>
                )}
              </LinearGradient>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
