import {
  useEffect,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from 'react';
import {
  BackHandler,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { Logo, Landscape, Avatar, Icon, type Glyph } from './src/Art';
import {
  CTA,
  Tap,
  Link,
  Choice,
  Detail,
  s,
  green,
  ink,
  gold,
  paper,
  muted,
} from './src/ui';
import {
  quote,
  fee,
  rate,
  money,
  contacts,
  chats,
  samples,
  payments,
  methods,
  destination,
  share,
  type Transfer,
} from './src/model';
import {
  Profile,
  Settings,
  initialPreferences,
  type Setting,
} from './src/Profile';
const tabs = ['Home', 'Recipients', 'Send', 'Activity', 'Profile'] as const;
const steps = ['Amount', 'Recipient', 'Delivery', 'Payment', 'Review'] as const;
type Screen =
  | Setting
  | (typeof tabs)[number]
  | (typeof steps)[number]
  | 'Messages'
  | 'Chat'
  | 'New chat'
  | 'Receipt'
  | 'Success'
  | 'Notifications'
  | 'Add recipient';
const tabIcons: Glyph[] = ['home', 'people', 'send', 'clock', 'user'],
  deliveryIcons: Glyph[] = ['bank', 'phone', 'bank'];
const exchange = '£1 = ' + money(rate) + ' ETB';
const clock = () =>
  new Date().toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });
export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SafeAreaView style={{ flex: 1, backgroundColor: paper }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={s.fill}
        >
          <Demo />
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
function Demo() {
  const { width, fontScale } = useWindowDimensions();
  const size = Math.min(56, Math.floor((width - 70) / 5));
  const [preferences, setPreferences] = useState(initialPreferences);
  const [originChat, setOriginChat] = useState(-1);
  const [stack, setStack] = useState<Screen[]>(['Home']);
  const page = stack[stack.length - 1],
    root = stack.length === 1,
    step = steps.findIndex((t) => t === page),
    editing = stack[stack.length - 2] === 'Review';
  const [history, setHistory] = useState(samples),
    [receipt, setReceipt] = useState(samples[0]);
  const [person, setPerson] = useState(-1),
    [method, setMethod] = useState(0),
    [payment, setPayment] = useState(0);
  const [amount, setAmount] = useState('100.00'),
    [reverse, setReverse] = useState(false);
  const [saved, setSaved] = useState([0, 1, 2, 3]);
  const [threads, setThreads] = useState(chats),
    [order, setOrder] = useState([0, 1, 2]),
    [chat, setChat] = useState(0),
    [unread, setUnread] = useState(2);
  const [drafts, setDrafts] = useState(contacts.map(() => ''));
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null),
    lock = useRef(false);
  const q = quote(amount, reverse);
  const prior = useRef({ amount, reverse, method, payment });
  const goto = (p: Screen) => {
    if (page === 'Review') prior.current = { amount, reverse, method, payment };
    Keyboard.dismiss();
    setStack([...stack, p]);
  };
  const reset = (p: Screen) => {
    Keyboard.dismiss();
    setStack([p]);
  };
  const pop = () => {
    Keyboard.dismiss();
    if (!root) setStack(stack.slice(0, -1));
  };
  const back = () => {
    if (editing) {
      const old = prior.current;
      setAmount(old.amount);
      setReverse(old.reverse);
      setMethod(old.method);
      setPayment(old.payment);
    }
    pop();
  };
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (root) return false;
      back();
      return true;
    });
    return () => sub.remove();
  });
  function start(i = -1, r?: Transfer) {
    lock.current = false;
    setOriginChat(page === 'Chat' ? chat : -1);
    setPerson(i);
    setMethod(r?.method ?? preferences.delivery);
    setPayment(r?.payment ?? preferences.payment);
    setAmount(((r?.gbp ?? 10000) / 100).toFixed(2));
    setReverse(false);
    goto('Amount');
  }
  function openChat(i: number) {
    setChat(i);
    if (i === 0) setUnread(0);
    setStack([stack[0], 'Messages', 'Chat']);
  }
  function append(i: number, r?: Transfer) {
    const text = drafts[i].trim();
    if (!r && !text) return;
    setThreads((old) =>
      old.map((t, j) =>
        j !== i
          ? t
          : r
            ? share(t, r, clock())
            : [...t, { text, time: clock(), mine: true }],
      ),
    );
    setOrder([i, ...order.filter((j) => j !== i)]);
    if (!r) setDrafts(drafts.map((d, j) => (j === i ? '' : d)));
  }
  function confirm() {
    if (!q || person < 0 || lock.current) return;
    lock.current = true;
    const r = {
      ...q,
      id: 'AD-' + (784215 + history.length),
      person,
      method,
      payment,
      date: 'Today · ' + clock(),
    };
    setReceipt(r);
    setHistory([r, ...history]);
    setStack([stack[0], 'Success']);
  }
  function see(r: Transfer) {
    setReceipt(r);
    goto('Receipt');
  }
  function select(i: number) {
    if (!saved.includes(i)) setSaved([...saved, i]);
    if (page === 'New chat') return openChat(i);
    if (
      page === 'Recipients' ||
      (page === 'Add recipient' && !stack.includes('Recipient'))
    )
      return start(i);
    setPerson(i);
    const prev =
      stack[stack.length - 2] === 'Recipient' ? stack.slice(0, -1) : stack;
    if (prev[prev.length - 2] === 'Review') setStack(prev.slice(0, -1));
    else setStack([...prev, 'Delivery']);
  }
  const contact = (i: number, action = () => select(i)) => (
    <Tap key={i} label={contacts[i]} action={action} style={s.item}>
      <Avatar i={i} />
      <View style={s.fill}>
        <Text style={s.b}>{contacts[i]}</Text>
        <Text style={s.small}>Ethiopia</Text>
      </View>
      <Icon name={page === 'New chat' ? 'chat' : 'next'} />
    </Tap>
  );
  const activity = (n: number) =>
    history.slice(0, n).map((r) => (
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
    ));
  const section = (t: string, p: Screen) => (
    <View style={s.between}>
      <Text style={s.heading}>{t}</Text>
      <Link label="View all" action={() => reset(p)} />
    </View>
  );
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
  const title = (a: string, b: string) => (
    <View style={{ gap: 5 }}>
      <Text style={s.title}>{a}</Text>
      <Text style={s.small}>{b}</Text>
    </View>
  );
  let body: ReactNode = null,
    footer: ReactNode = null;
  if (page === 'Home')
    body = (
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
          {activity(3)}
        </View>
      </>
    );
  if (page === 'Activity')
    body = (
      <>
        {title(page, 'Your simulated transfers')}
        <View>{activity(history.length)}</View>
      </>
    );
  if (page === 'Profile')
    body = <Profile preferences={preferences} open={goto} />;
  if (
    page === 'Personal details' ||
    page === 'Identity verification' ||
    page === 'Security' ||
    page === 'Transfer defaults' ||
    page === 'Alert preferences' ||
    page === 'Help & privacy'
  )
    body = (
      <Settings
        page={page}
        preferences={preferences}
        change={(patch) =>
          setPreferences((current) => ({ ...current, ...patch }))
        }
      />
    );
  if (page === 'Notifications')
    body = (
      <>
        <Text style={s.heading}>Latest transfer</Text>
        {activity(1)}
        <Choice
          name="chat"
          label="Messages"
          sub={unread + ' unread'}
          action={() => goto('Messages')}
        />
      </>
    );
  if (
    page === 'Recipients' ||
    page === 'Recipient' ||
    page === 'Add recipient' ||
    page === 'New chat'
  ) {
    const adding = page === 'Add recipient',
      all = page === 'New chat' || adding;
    const choices = contacts
      .map((_, i) => i)
      .filter((i) => !adding || !saved.includes(i));
    body = (
      <>
        {title(
          all ? page : page === 'Recipient' ? 'Who’s it for?' : page,
          all ? 'Choose a sample contact.' : 'Choose a recipient in Ethiopia.',
        )}
        <View>{(all ? choices : saved).map((i) => contact(i))}</View>
        {!all && saved.length < contacts.length && (
          <Choice
            name="plus"
            label="Add recipient"
            sub="Choose a sample contact"
            action={() => goto('Add recipient')}
          />
        )}
      </>
    );
  }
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
        {contact(person, () => goto('Recipient'))}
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
  if (page === 'Messages')
    body = (
      <>
        <View style={s.between}>
          <Text style={s.title}>Chats</Text>
          <Link label="+ New chat" action={() => goto('New chat')} />
        </View>
        <Text style={s.small}>Demo only · Messages stay in this session.</Text>
        <View>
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
              style={[s.msg, s.mine, { backgroundColor: '#ffedca' }]}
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
                  { alignSelf: 'flex-end', color: m.mine ? '#cee4d9' : muted },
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
          style={[s.round, { backgroundColor: green }]}
          action={() => append(chat)}
        >
          <Icon name="send" color="white" />
        </Tap>
      </View>
    );
  }
  return (
    <View
      style={[s.fill, { width: '100%', maxWidth: 540, alignSelf: 'center' }]}
    >
      <View
        style={[
          s.between,
          { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 4 },
        ]}
      >
        {root ? (
          <Logo />
        ) : page === 'Success' ? (
          <Logo />
        ) : (
          <Tap label="Back" action={back} style={s.round}>
            <Icon name="back" />
          </Tap>
        )}
        {talking ? (
          <>
            <Avatar i={chat} size={38} />
            <View style={s.fill}>
              <Text style={s.b}>{contacts[chat]}</Text>
              <Text style={s.small}>Demo chat</Text>
            </View>
            <Link label="Send money" action={() => start(chat)} />
          </>
        ) : (
          <>
            {!root && page !== 'Success' && (
              <Text style={[s.b, { flexShrink: 1 }]}>
                {step >= 0
                  ? 'Send money'
                  : page === 'Receipt'
                    ? 'Transfer receipt'
                    : page}
              </Text>
            )}
            <View style={s.row}>
              {(!root || width >= 360 * fontScale) && (
                <Text style={s.pill}>Demo</Text>
              )}
              {root && (
                <Tap
                  label="Notifications"
                  style={s.round}
                  action={() => goto('Notifications')}
                >
                  <Icon name="bell" />
                </Tap>
              )}
              {root && page !== 'Profile' && (
                <Tap
                  label="Profile and settings"
                  style={[s.round, { backgroundColor: green }]}
                  action={() => goto('Profile')}
                >
                  <Icon name="user" color={gold} />
                </Tap>
              )}
            </View>
          </>
        )}
      </View>
      {step >= 0 && (
        <View style={[s.row, { marginHorizontal: 20, marginVertical: 10 }]}>
          {steps.map((t, j) => (
            <View
              key={t}
              style={{
                flex: 1,
                height: 4,
                borderRadius: 4,
                backgroundColor: j <= step ? green : '#e4eae4',
              }}
            />
          ))}
        </View>
      )}
      <View style={s.fill}>
        <ScrollView
          key={page}
          ref={scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          onContentSizeChange={() =>
            talking && scroll.current?.scrollToEnd({ animated: false })
          }
          onLayout={() =>
            talking && scroll.current?.scrollToEnd({ animated: false })
          }
          style={talking ? { backgroundColor: '#f6f6ef' } : undefined}
          contentContainerStyle={[
            s.body,
            root && { paddingBottom: 90 },
            talking && { gap: 10 },
          ]}
        >
          {body}
        </ScrollView>
        {root && (
          <Tap
            label={'Messages, ' + unread + ' unread'}
            action={() => goto('Messages')}
            style={s.fab}
          >
            <Icon name="chat" size={28} color="white" />
            {unread > 0 && (
              <Text
                style={[s.count, { position: 'absolute', right: -3, top: -4 }]}
              >
                {unread}
              </Text>
            )}
          </Tap>
        )}
      </View>
      {root && (
        <View style={[s.bar, s.between, { paddingHorizontal: 4 }]}>
          {tabs.map((t, i) => (
            <Tap
              key={t}
              label={t}
              action={() => (i === 2 ? start() : reset(t))}
              style={[s.center, s.fill, { gap: 4 }]}
            >
              <View
                style={
                  i === 2
                    ? [
                        s.round,
                        {
                          backgroundColor: green,
                          width: 50,
                          height: 50,
                          borderRadius: 25,
                          marginTop: -28,
                        },
                      ]
                    : undefined
                }
              >
                <Icon
                  name={tabIcons[i]}
                  color={i === 2 ? gold : t === page ? green : muted}
                />
              </View>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{
                  color: t === page ? green : muted,
                  fontSize: 12,
                  fontWeight: t === page ? '700' : '500',
                }}
              >
                {t}
              </Text>
            </Tap>
          ))}
        </View>
      )}
      {footer && <View style={s.bar}>{footer}</View>}
    </View>
  );
}
