import { useState } from 'react';
import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Avatar } from '../Art';
import { Tap, Choice, s, violet, lavender, gradient } from '../ui';
import { contacts, methods, money, lastWeek, type Transfer } from '../model';
type HistoryProps = { history: Transfer[]; see: (receipt: Transfer) => void };
export function TransferList({
  history,
  see,
  limit = history.length,
  compact,
}: HistoryProps & { limit?: number; compact?: boolean }) {
  return (
    <View style={[s.box, { gap: 0, paddingVertical: 2 }]}>
      {!history.length && (
        <Text style={[s.small, { paddingVertical: 18 }]}>
          No transfers in this category.
        </Text>
      )}
      {history.slice(0, limit).map((r, index) => (
        <Tap
          key={r.id}
          label={
            contacts[r.person] +
            ' £' +
            money(r.gbp) +
            ' ' +
            (r.status ?? 'Delivered')
          }
          action={() => see(r)}
          style={[
            s.item,
            {
              paddingVertical: 8,
              borderBottomWidth:
                index === Math.min(limit, history.length) - 1 ? 0 : 1,
            },
          ]}
        >
          <Avatar i={r.person} size={42} />
          <View style={s.fill}>
            <Text style={s.b}>{contacts[r.person]}</Text>
            <Text style={s.small}>
              {compact
                ? (r.status ?? 'Delivered')
                : methods[r.method] + ' · ETB'}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={s.b}>£{money(r.gbp)}</Text>
            {!compact && <Text style={s.small}>{r.status ?? 'Delivered'}</Text>}
          </View>
        </Tap>
      ))}
    </View>
  );
}
const filters = ['All', 'Sent', 'Pending'] as const;
export function Activity({ history, see }: HistoryProps) {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All');
  const days = lastWeek(history);
  const total = days.reduce((sum, d) => sum + d.amount, 0);
  const max = Math.max(1, ...days.map((d) => d.amount));
  const rows = history.filter(
    (r) =>
      filter === 'All' ||
      (filter === 'Pending' ? r.status === 'Pending' : r.status !== 'Pending'),
  );
  return (
    <>
      <View style={[s.box, { gap: 5 }]}>
        <Text style={s.small}>Sent in the last 7 days</Text>
        <Text style={[s.title, { fontSize: 32 }]}>£{money(total)}</Text>
        <View style={[s.between, { marginTop: 12 }]}>
          {days.map((d) => (
            <View
              key={d.date}
              accessible
              accessibilityLabel={d.date + ', £' + money(d.amount)}
              style={[
                s.center,
                s.fill,
                { height: 136, justifyContent: 'flex-end' },
              ]}
            >
              <LinearGradient
                colors={['#bb84ff', violet]}
                style={{
                  height: Math.max(3, (d.amount / max) * 106),
                  width: '92%',
                  borderRadius: 8,
                  opacity: d.amount ? 1 : 0.18,
                }}
              />
              <Text style={s.small} numberOfLines={1} adjustsFontSizeToFit>
                {d.label}
              </Text>
            </View>
          ))}
        </View>
      </View>
      <View
        style={[s.row, { gap: 0, borderRadius: 26, backgroundColor: lavender }]}
      >
        {filters.map((f) => (
          <Tap key={f} label={f} action={() => setFilter(f)} style={s.fill}>
            <LinearGradient
              colors={f === filter ? gradient : [lavender, lavender]}
              style={{
                paddingVertical: 11,
                borderRadius: 24,
                alignItems: 'center',
              }}
            >
              <Text style={[s.b, f === filter && { color: 'white' }]}>{f}</Text>
            </LinearGradient>
          </Tap>
        ))}
      </View>
      <Text style={s.heading}>Transfers</Text>
      <TransferList history={rows} see={see} />
    </>
  );
}
export function Notifications({
  unread,
  openMessages,
  ...props
}: HistoryProps & { unread: number; openMessages: () => void }) {
  return (
    <>
      <Text style={s.heading}>Latest transfer</Text>
      <TransferList {...props} limit={1} />
      <Choice
        name="chat"
        label="Messages"
        sub={unread + ' unread'}
        action={openMessages}
      />
    </>
  );
}
