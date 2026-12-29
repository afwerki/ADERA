import type { ReactNode } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Icon, type Glyph } from '../Art';
import { Choice, CTA, Detail, Link, s, green, title } from '../ui';
import {
  contacts,
  methods,
  payments,
  destination,
  money,
  fee,
  type Transfer,
  type Message,
  type quote,
} from '../model';
import { Contact } from './Recipients';
export const steps = [
  'Amount',
  'Recipient',
  'Delivery',
  'Payment',
  'Review',
] as const;

const deliveryIcons: Glyph[] = ['bank', 'phone', 'bank'];
type Step = (typeof steps)[number];
type Props = {
  page: Step | 'Receipt' | 'Success';
  editing: boolean;
  exchange: string;
  person: number;
  amount: string;
  reverse: boolean;
  payment: number;
  method: number;
  q: ReturnType<typeof quote>;
  setAmount: (v: string) => void;
  setReverse: (v: boolean) => void;
  setMethod: (v: number) => void;
  setPayment: (v: number) => void;
  goto: (page: Step) => void;
  pop: () => void;
  confirm: () => void;
  receipt: Transfer;
  threads: Message[][];
  originChat: number;
  openChat: (i: number) => void;
  reset: (page: 'Home') => void;
  start: (i: number, r: Transfer) => void;
  append: (i: number, r: Transfer) => void;
};
export function renderSend({
  page,
  editing,
  exchange,
  person,
  amount,
  reverse,
  payment,
  method,
  q,
  setAmount,
  setReverse,
  setMethod,
  setPayment,
  goto,
  pop,
  confirm,
  receipt,
  threads,
  originChat,
  openChat,
  reset,
  start,
  append,
}: Props) {
  const step = steps.findIndex((t) => t === page);
  const summary = (v: Pick<Transfer, 'gbp' | 'etb' | 'total'>) => (
    <View style={s.box}>
      <Detail label="You send" value={'£' + money(v.gbp)} />
      <Detail label="Exchange rate" value={exchange} />
      <Detail label="Transfer fee" value={'£' + money(fee)} />
      <Detail
        label={page === 'Review' ? 'Total to pay' : 'Total paid'}
        value={'£' + money(v.total)}
      />
      <Detail label="They receive" value={money(v.etb) + ' ETB'} />
    </View>
  );
  let body: ReactNode = null,
    footer: ReactNode = null;
  if (page === 'Amount') {
    body = (
      <>
        {title(
          'How much?',
          person < 0
            ? 'United Kingdom to Ethiopia'
            : 'Sending to ' + contacts[person],
        )}
        {[false, true].map((rev) => (
          <View key={String(rev)} style={{ gap: 12 }}>
            {rev && (
              <Text style={[s.link, { textAlign: 'center' }]}>{exchange}</Text>
            )}
            <View style={s.box}>
              <Text style={s.small}>{rev ? 'They receive' : 'You send'}</Text>
              <View style={s.row}>
                <TextInput
                  accessibilityLabel={rev ? 'Ethiopian birr' : 'British pounds'}
                  keyboardType="decimal-pad"
                  selectTextOnFocus
                  maxLength={10}
                  value={
                    reverse === rev
                      ? amount
                      : q
                        ? ((rev ? q.etb : q.gbp) / 100).toFixed(2)
                        : ''
                  }
                  style={s.input}
                  onChangeText={(v) => {
                    setReverse(rev);
                    setAmount(v);
                  }}
                />
                <Text style={s.pill}>{rev ? '🇪🇹  ETB' : '🇬🇧  GBP'}</Text>
              </View>
            </View>
          </View>
        ))}
        {!q && (
          <Text style={{ color: '#a33526' }}>
            Enter £1 to £5,000 or the equivalent in birr, with up to two decimal
            places.
          </Text>
        )}
        {reverse && q && (
          <Detail label="After penny rounding" value={money(q.etb) + ' ETB'} />
        )}
        <Detail label="Transfer fee" value={'£' + money(fee)} />
        <Detail label="Total to pay" value={q ? '£' + money(q.total) : '—'} />
        <Text style={s.small}>Demo only. No money will move.</Text>
      </>
    );
  }
  if (page === 'Delivery')
    body = (
      <>
        {title(
          'Delivery method',
          'How should ' +
            contacts[person].split(' ')[0] +
            ' receive the money?',
        )}
        {methods.map((m, i) => (
          <Choice
            key={m}
            name={deliveryIcons[i]}
            label={m}
            sub={destination(person, i)}
            on={method === i}
            action={() => setMethod(i)}
          />
        ))}
        <Detail
          label="Demo arrival"
          value={method === 2 ? 'Within 1 hour' : 'In minutes'}
        />
      </>
    );
  if (page === 'Payment' && q)
    body = (
      <>
        {title('How will you pay?', 'Choose a demo payment method.')}
        {payments.map((p, i) => (
          <Choice
            key={p}
            name={i ? 'bank' : 'card'}
            label={p}
            sub={i ? 'Sample UK account' : 'Sample debit card'}
            on={payment === i}
            action={() => setPayment(i)}
          />
        ))}
        <Detail label="Total to pay" value={'£' + money(q.total)} />
      </>
    );
  if (['Payment', 'Amount', 'Delivery'].includes(page))
    footer = (
      <CTA
        label={
          editing
            ? 'Save changes'
            : page === 'Payment'
              ? 'Review transfer'
              : 'Continue'
        }
        disabled={!q}
        action={() =>
          editing
            ? pop()
            : goto(
                page === 'Amount' && person >= 0 ? 'Delivery' : steps[step + 1],
              )
        }
      />
    );
  if (page === 'Review' && q) {
    body = (
      <>
        {title(
          'Review transfer',
          'Tap a detail to change it before confirming.',
        )}
        <Contact i={person} action={() => goto('Recipient')} />
        <Choice
          name={deliveryIcons[method]}
          label={methods[method]}
          sub={destination(person, method)}
          action={() => goto('Delivery')}
        />
        <Choice
          name={payment ? 'bank' : 'card'}
          label={payments[payment]}
          sub="Payment method"
          action={() => goto('Payment')}
        />
        <Link label="Edit amount" action={() => goto('Amount')} />
        {summary(q)}
        <Text style={s.small}>This simulation won’t charge your account.</Text>
      </>
    );
    footer = <CTA label="Confirm demo transfer" action={confirm} />;
  }
  if (page === 'Receipt' || page === 'Success') {
    const r = receipt,
      i = r.person,
      already = threads[i].some((m) => m.receipt?.id === r.id);
    body = (
      <>
        <View style={s.center}>
          <View
            style={[
              s.round,
              {
                width: 76,
                height: 76,
                borderRadius: 38,
                backgroundColor: '#dff4e7',
              },
            ]}
          >
            <Icon name="check" size={40} color={green} />
          </View>
          <Text style={s.title}>Transfer delivered</Text>
          <Text style={s.small}>{contacts[i]} received</Text>
          <Text style={[s.title, { fontSize: 32 }]}>{money(r.etb)} ETB</Text>
          <Text style={s.pill}>Simulation · No money moved</Text>
        </View>
        <View style={s.box}>
          <Detail label="Reference" value={r.id} />
          <Detail label="Date" value={r.date} />
          <Detail label="Delivery" value={methods[r.method]} />
          <Detail label="Destination" value={destination(i, r.method)} />
          <Detail label="Paid with" value={payments[r.payment]} />
        </View>
        {summary(r)}
      </>
    );
    footer = (
      <>
        {page === 'Success' ? (
          <CTA
            label={originChat === i ? 'Back to chat' : 'Done'}
            action={() => (originChat === i ? openChat(i) : reset('Home'))}
          />
        ) : (
          <CTA label="Send again" action={() => start(i, r)} />
        )}
        <Link
          label={
            already
              ? 'View chat'
              : 'Share receipt with ' + contacts[i].split(' ')[0]
          }
          action={() => {
            if (!already) append(i, r);
            openChat(i);
          }}
        />
      </>
    );
  }
  return { body, footer };
}
