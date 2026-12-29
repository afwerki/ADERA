import { Text, View } from 'react-native';
import { Avatar, Icon } from '../Art';
import { Choice, Tap, s, title } from '../ui';
import { contacts } from '../model';
export function Contact({
  i,
  action,
  chat = false,
}: {
  i: number;
  action: () => void;
  chat?: boolean;
}) {
  return (
    <Tap key={i} label={contacts[i]} action={action} style={s.item}>
      <Avatar i={i} />
      <View style={s.fill}>
        <Text style={s.b}>{contacts[i]}</Text>
        <Text style={s.small}>Ethiopia</Text>
      </View>
      <Icon name={chat ? 'chat' : 'next'} />
    </Tap>
  );
}
type Props = {
  page: 'Recipient' | 'Recipients' | 'New chat' | 'Add recipient';
  saved: number[];
  select: (i: number) => void;
  add: () => void;
};
export function Recipients({ page, saved, select, add }: Props) {
  const adding = page === 'Add recipient',
    all = page === 'New chat' || adding;
  const choices = contacts
    .map((_, i) => i)
    .filter((i) => !adding || !saved.includes(i));
  return (
    <>
      {title(
        all ? page : page === 'Recipient' ? 'Who’s it for?' : page,
        all ? 'Choose a sample contact.' : 'Choose a recipient in Ethiopia.',
      )}
      <View>
        {(all ? choices : saved).map((i) => (
          <Contact
            key={i}
            i={i}
            action={() => select(i)}
            chat={page === 'New chat'}
          />
        ))}
      </View>
      {!all && saved.length < contacts.length && (
        <Choice
          name="plus"
          label="Add recipient"
          sub="Choose a sample contact"
          action={add}
        />
      )}
    </>
  );
}
