import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../Art';
import { green, gold, s } from '../ui';

// Fictional events for the Home preview, listed in display order.
const events = [
  {
    id: 'genna',
    title: 'Ethiopian Christmas gathering',
    month: 'Jan',
    day: '07',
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
  if (!events.length) return null;

  return (
    <View style={{ gap: 12 }}>
      <View style={s.between}>
        <Text accessibilityRole="header" style={[s.heading, s.fill]}>
          Event announcements
        </Text>
        <Text style={s.pill}>Demo</Text>
      </View>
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
            style={({ pressed }) => [
              s.box,
              (open || pressed) && styles.selected,
            ]}
          >
            <View style={s.row}>
              <View style={[s.center, styles.date]}>
                <Text style={[s.b, { color: gold }]}>{event.month}</Text>
                <Text style={[s.heading, { color: 'white' }]}>{event.day}</Text>
              </View>
              <View style={[s.fill, { gap: 4 }]}>
                <Text style={s.b}>{event.title}</Text>
                <Text style={s.small}>
                  {event.location} · {event.time}
                </Text>
              </View>
              <View
                style={{ transform: [{ rotate: open ? '-90deg' : '90deg' }] }}
              >
                <Icon name="next" size={17} color={green} />
              </View>
            </View>
            {open && (
              <View style={{ gap: 6 }}>
                <Text style={s.link}>
                  {event.day} {event.month} {event.year} · {event.time}
                </Text>
                <Text style={s.small}>{event.description}</Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  date: {
    gap: 1,
    backgroundColor: green,
    borderRadius: 13,
    paddingVertical: 8,
    paddingHorizontal: 10,
    minWidth: 50,
  },
  selected: { borderColor: green, backgroundColor: '#f2f8f3' },
});
