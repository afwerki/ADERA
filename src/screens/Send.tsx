import type { ReactNode } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Avatar, Flag, Icon, type Glyph } from '../Art';
import {
  Choice,
  CTA,
  Detail,
  Link,
  Tap,
  line,
  ink,
  s,
  violet,
  title,
} from '../ui';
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
  const divider = { flex: 1, height: 1, backgroundColor: line };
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
    const preset = (n: number) => {
      setReverse(false);
      setAmount(n.toFixed(2));
    };
    body = (
      <>
        <Text style={s.heading}>Pay with</Text>
        <Tap
          label="Choose payment method"
          action={() => goto('Payment')}
          style={[s.box, s.row, { paddingVertical: 9 }]}
        >
          {payment === 0 ? (
            <Text
              style={[
                s.pill,
                {
                  fontWeight: '900',
                  fontStyle: 'italic',
                  fontSize: 18,
                  color: '#2215a0',
                },
              ]}
            >
              VISA
            </Text>
          ) : (
            <Icon name="bank" />
          )}
          <Text style={[s.b, s.fill]}>{payments[payment]}</Text>
          <Icon name="next" size={18} />
        </Tap>
        <View style={[s.box, { gap: 4, padding: 14 }]}>
          {[false, true].map((etb) => {
            const value =
              reverse === etb
                ? amount
                : q
                  ? ((etb ? q.etb : q.gbp) / 100).toFixed(2)
                  : '';
            return (
              <View key={String(etb)}>
                {etb && (
                  <View style={[s.row, { gap: 8, marginVertical: 2 }]}>
                    <View style={divider} />
                    <Tap
                      label="Switch amount input currency"
                      action={() => {
                        if (q) {
                          setAmount(
                            ((reverse ? q.gbp : q.etb) / 100).toFixed(2),
                          );
                          setReverse(!reverse);
                        }
                      }}
                      disabled={!q}
                      style={[
                        s.round,
                        { width: 34, height: 34, backgroundColor: violet },
                      ]}
                    >
                      <Text style={{ color: 'white', fontSize: 19 }}>⇅</Text>
                    </Tap>
                    <View style={divider} />
                  </View>
                )}
                <Text style={[s.small, { fontSize: 15 }]}>
                  {etb ? 'They receive' : 'You send'}
                </Text>
                <View style={s.row}>
                  <TextInput
                    accessibilityLabel={
                      etb ? 'Ethiopian birr' : 'British pounds'
                    }
                    value={
                      reverse !== etb && q ? money(etb ? q.etb : q.gbp) : value
                    }
                    keyboardType="decimal-pad"
                    selectTextOnFocus
                    maxLength={12}
                    style={[
                      s.input,
                      {
                        fontWeight: '800',
                        minWidth: 0,
                        width: 0,
                        paddingVertical: 3,
                        fontSize:
                          value.length > 9 ? 18 : value.length > 7 ? 23 : 30,
                        color: etb ? violet : ink,
                        paddingHorizontal: 0,
                      },
                    ]}
                    onChangeText={(v) => {
                      setReverse(etb);
                      setAmount(v.replace(/(\d),(?=\d{3}[.,])/g, '$1'));
                    }}
                  />
                  <View
                    style={[
                      s.row,
                      {
                        gap: 5,
                        borderRadius: 22,
                        borderWidth: 1,
                        borderColor: line,
                        padding: 7,
                      },
                    ]}
                  >
                    <Flag etb={etb} size={22} />
                    <Text style={s.b}>{etb ? 'ETB' : 'GBP'}</Text>
                  </View>
                </View>
              </View>
            );
          })}
          <Text style={[s.pill, { textAlign: 'center', fontSize: 15 }]}>
            {exchange}
          </Text>
          {!q && (
            <Text style={{ color: '#a41e42' }}>
              Enter £1 to £5,000 or the equivalent in birr, with up to two
              decimal places.
            </Text>
          )}
          {reverse && q && (
            <Detail
              label="After penny rounding"
              value={money(q.etb) + ' ETB'}
            />
          )}
        </View>
        <View style={s.row}>
          {[50, 100, 150, 200].map((n) => (
            <Tap
              key={n}
              label={'£' + n}
              action={() => preset(n)}
              style={[
                s.box,
                s.center,
                s.fill,
                { paddingHorizontal: 0, paddingVertical: 10, borderRadius: 24 },
                q?.gbp === n * 100 && { backgroundColor: violet },
              ]}
            >
              <Text style={[s.b, q?.gbp === n * 100 && { color: 'white' }]}>
                £{n}
              </Text>
            </Tap>
          ))}
        </View>
        {!editing && (
          <>
            <Text style={s.heading}>Send to</Text>
            <Tap
              label="Choose recipient"
              action={() => goto('Recipient')}
              style={[s.box, s.row, { paddingVertical: 9 }]}
            >
              {person >= 0 ? (
                <Avatar i={person} size={40} />
              ) : (
                <Icon name="people" />
              )}
              <View style={s.fill}>
                <Text style={s.b}>
                  {person >= 0 ? contacts[person] : 'Choose recipient'}
                </Text>
              </View>
              {person >= 0 && <Text style={s.link}>Change</Text>}
              <Icon name="next" size={16} />
            </Tap>
            {person >= 0 && (
              <Tap
                label="Choose delivery method"
                action={() => goto('Delivery')}
                style={s.between}
              >
                <Text style={s.small}>Delivery</Text>
                <Text style={s.link}>{methods[method]} ›</Text>
              </Tap>
            )}
          </>
        )}
        <View style={[s.box, s.row, { paddingVertical: 10 }]}>
          <View style={s.fill}>
            <Text style={s.small}>Fee</Text>
            <Text style={s.heading}>£{money(fee)}</Text>
          </View>
          <View style={{ width: 1, height: 36, backgroundColor: line }} />
          <View style={s.fill}>
            <Text style={s.small}>Total</Text>
            <Text style={s.heading}>{q ? '£' + money(q.total) : '—'}</Text>
          </View>
        </View>
        <CTA
          label={
            editing
              ? 'Save changes'
              : person < 0
                ? 'Select recipient'
                : 'Review transfer'
          }
          disabled={!q}
          action={() =>
            editing ? pop() : goto(person < 0 ? 'Recipient' : 'Review')
          }
        />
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
  if (page === 'Payment')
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
        {q && <Detail label="Total to pay" value={'£' + money(q.total)} />}
      </>
    );
  if (page === 'Delivery' || page === 'Payment')
    footer = <CTA label="Save changes" action={pop} />;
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
                backgroundColor: '#eee6ff',
              },
            ]}
          >
            <Icon name="check" size={40} color={violet} />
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
