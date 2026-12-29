import { Text, View } from 'react-native';
import { Avatar } from '../Art';
import { Tap, Choice, s, green, title } from '../ui';
import { contacts, methods, money, type Transfer } from '../model';

type HistoryProps = { history: Transfer[]; see: (receipt: Transfer) => void };

export function TransferList({
  history,
  see,
  limit = history.length,
}: HistoryProps & { limit?: number }) {
  return (
    <View>
      {history.slice(0, limit).map((r) => (
        <Tap
          key={r.id}
          label={contacts[r.person] + ' £' + money(r.gbp)}
          action={() => see(r)}
          style={s.item}
        >
          <Avatar i={r.person} />
          <View style={s.fill}>
            <Text style={s.b}>{contacts[r.person]}</Text>
            <Text style={s.small}>
              {r.date} · {methods[r.method]}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={s.b}>£{money(r.gbp)}</Text>
            <Text style={[s.small, { color: green }]}>Delivered</Text>
          </View>
        </Tap>
      ))}
    </View>
  );
}
export function Activity(props: HistoryProps) {
  return (
    <>
      {title('Activity', 'Your simulated transfers')}
      <TransferList {...props} />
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
