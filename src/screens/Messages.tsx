import type { ReactNode, Dispatch, SetStateAction } from 'react';
import { Text, View, TextInput } from 'react-native';
import { Avatar, Icon } from '../Art';
import { Link, Tap, s, violet, ink, muted } from '../ui';
import { contacts, money, type Message, type Transfer } from '../model';
type Props = {
  page: 'Chat' | 'Messages';
  chat: number;
  threads: Message[][];
  order: number[];
  unread: number;
  drafts: string[];
  setDrafts: Dispatch<SetStateAction<string[]>>;
  openChat: (i: number) => void;
  append: (i: number) => void;
  see: (r: Transfer) => void;
  goto: (page: 'New chat') => void;
};
export function renderMessages({
  page,
  chat,
  threads,
  order,
  unread,
  drafts,
  setDrafts,
  openChat,
  append,
  see,
  goto,
}: Props) {
  let body: ReactNode = null,
    footer: ReactNode = null;
  if (page === 'Messages')
    body = (
      <>
        <View style={s.between}>
          <Text style={s.heading}>Conversations</Text>
          <Link label="+ New chat" action={() => goto('New chat')} />
        </View>
        <Text style={s.small}>Demo only · Messages stay in this session.</Text>
        <View style={[s.box, { gap: 0, paddingVertical: 3 }]}>
          {order.map((i) => {
            const last = threads[i][threads[i].length - 1];
            return (
              <Tap
                key={i}
                style={s.item}
                label={contacts[i] + ', ' + last.text}
                action={() => openChat(i)}
              >
                <Avatar i={i} />
                <View style={s.fill}>
                  <Text style={s.b}>{contacts[i]}</Text>
                  <Text numberOfLines={1} style={s.small}>
                    {last.mine ? 'You · ' : ''}
                    {last.text}
                  </Text>
                </View>
                <View style={s.center}>
                  <Text style={s.small}>{last.time}</Text>
                  {i === 0 && unread > 0 && (
                    <Text style={s.count}>{unread}</Text>
                  )}
                </View>
              </Tap>
            );
          })}
        </View>
      </>
    );
  const talking = page === 'Chat';
  if (talking) {
    body = (
      <>
        <Text style={[s.small, { textAlign: 'center' }]}>
          Only visible to you in this demo
        </Text>
        {threads[chat].map((m, j) => {
          const r = m.receipt;
          return r ? (
            <Tap
              key={j}
              label="View receipt"
              action={() => see(r)}
              style={[s.msg, s.mine, { backgroundColor: '#e9dcff' }]}
            >
              <Text style={s.small}>Demo transfer</Text>
              <Text style={s.heading}>{money(r.etb)} ETB</Text>
              <Text style={s.link}>View receipt ›</Text>
            </Tap>
          ) : (
            <View key={j} style={[s.msg, m.mine && s.mine]}>
              <Text
                selectable
                style={{
                  fontSize: 16,
                  lineHeight: 22,
                  color: m.mine ? 'white' : ink,
                }}
              >
                {m.text}
              </Text>
              <Text
                style={[
                  s.small,
                  { alignSelf: 'flex-end', color: m.mine ? '#e0d7ff' : muted },
                ]}
              >
                {m.time}
              </Text>
            </View>
          );
        })}
      </>
    );
    footer = (
      <View style={s.row}>
        <TextInput
          accessibilityLabel="Message"
          placeholder="Write a message…"
          placeholderTextColor={muted}
          maxLength={1200}
          multiline
          style={[
            s.box,
            s.fill,
            {
              borderRadius: 24,
              fontSize: 16,
              maxHeight: 105,
              paddingVertical: 12,
              color: ink,
            },
          ]}
          value={drafts[chat]}
          onChangeText={(v) =>
            setDrafts((old) => old.map((d, i) => (i === chat ? v : d)))
          }
        />
        <Tap
          label="Send message"
          disabled={!drafts[chat].trim()}
          style={[s.round, { backgroundColor: violet }]}
          action={() => append(chat)}
        >
          <Icon name="send" color="white" />
        </Tap>
      </View>
    );
  }
  return { body, footer };
}
