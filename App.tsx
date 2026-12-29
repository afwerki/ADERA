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
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Logo, Avatar, Icon, type Glyph } from './src/Art';
import { Tap, Link, s, green, gold, paper, muted } from './src/ui';
import {
  quote,
  rate,
  money,
  contacts,
  chats,
  samples,
  share,
  type Transfer,
} from './src/model';
import {
  Profile,
  Settings,
  initialPreferences,
  type Setting,
} from './src/screens/Profile';
import { Home } from './src/screens/Home';
import { Activity, Notifications } from './src/screens/Activity';
import { Recipients } from './src/screens/Recipients';
import { renderSend, steps } from './src/screens/Send';
import { renderMessages } from './src/screens/Messages';
const tabs = ['Home', 'Recipients', 'Send', 'Activity', 'Profile'] as const;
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
const tabIcons: Glyph[] = ['home', 'people', 'send', 'clock', 'user'];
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
  let body: ReactNode = null,
    footer: ReactNode = null;
  const talking = page === 'Chat';
  if (page === 'Home')
    body = <Home {...{ saved, history, see, start, goto, reset, exchange }} />;
  if (page === 'Activity') body = <Activity history={history} see={see} />;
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
      <Notifications
        {...{ history, see, unread }}
        openMessages={() => goto('Messages')}
      />
    );
  if (
    page === 'Recipients' ||
    page === 'Recipient' ||
    page === 'Add recipient' ||
    page === 'New chat'
  ) {
    body = (
      <Recipients
        {...{ page, saved, select }}
        add={() => goto('Add recipient')}
      />
    );
  }
  if (
    page === 'Amount' ||
    page === 'Delivery' ||
    page === 'Payment' ||
    page === 'Review' ||
    page === 'Success' ||
    page === 'Receipt'
  ) {
    ({ body, footer } = renderSend({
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
    }));
  }
  if (page === 'Chat' || page === 'Messages') {
    ({ body, footer } = renderMessages({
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
    }));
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
