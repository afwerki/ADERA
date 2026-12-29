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
} from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { Logo, Avatar, Icon, type Glyph } from './src/Art';
import { Tap, Link, s, violet, ink, paper } from './src/ui';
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
const tabs = ['Home', 'Recipients', 'Send', 'Activity', 'Messages'] as const;
type Screen =
  | Setting
  | (typeof tabs)[number]
  | (typeof steps)[number]
  | 'Profile'
  | 'Chat'
  | 'New chat'
  | 'Receipt'
  | 'Success'
  | 'Notifications'
  | 'Add recipient';
const tabIcons: Glyph[] = ['home', 'user', 'send', 'chart', 'chat'];
const exchange = '£1 = ' + money(rate) + ' ETB';
const clock = () =>
  new Date().toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });
export default function App() {
  return (
    <SafeAreaProvider>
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
  const insets = useSafeAreaInsets();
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
  const [amount, setAmount] = useState('150.00'),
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
    if (page === 'Review' || (page === 'Amount' && !editing))
      prior.current = { amount, reverse, method, payment };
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
    if (
      editing ||
      (stack[stack.length - 2] === 'Amount' &&
        (page === 'Payment' || page === 'Delivery'))
    ) {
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
    setAmount(((r?.gbp ?? 15000) / 100).toFixed(2));
    setReverse(false);
    goto('Amount');
  }
  function openChat(i: number) {
    setChat(i);
    if (i === 0) setUnread(0);
    setStack(['Messages', 'Chat']);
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
      timestamp: Date.now(),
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
    setStack(prev.slice(0, -1));
  }
  let body: ReactNode = null,
    footer: ReactNode = null;
  const talking = page === 'Chat';
  const sending = step >= 0;
  const showTabs = root || (page === 'Amount' && !editing);
  const active = sending ? 'Send' : page;
  const tint = sending ? 'white' : ink;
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
      <StatusBar style={sending ? 'light' : 'dark'} />
      <View style={{ paddingBottom: sending ? 24 : 0 }}>
        {sending && (
          <LinearGradient
            colors={['#8e4fee', '#351778', '#a979fb']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: -insets.top,
              bottom: 0,
            }}
          >
            <Svg
              width="100%"
              height={34}
              style={{ position: 'absolute', bottom: -1 }}
              viewBox="0 0 360 34"
              preserveAspectRatio="none"
            >
              <Path fill="#ffffff22" d="M90 34 Q300 48 360 0V34Z" />
              <Path
                fill={paper}
                d="M0 14C42 -24 170 29 270 22Q347 14 360 34H0Z"
              />
            </Svg>
          </LinearGradient>
        )}
        <View
          style={[s.row, { paddingHorizontal: 16, paddingVertical: 7, gap: 8 }]}
        >
          {!root && page !== 'Success' && (
            <Tap
              label="Back"
              action={back}
              style={{ paddingVertical: 10, paddingRight: 6 }}
            >
              <Icon name="back" color={tint} />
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
              <View style={s.fill}>
                {page === 'Home' || page === 'Success' ? (
                  <Logo />
                ) : (
                  <Text style={[root ? s.title : s.heading, { color: tint }]}>
                    {sending
                      ? 'Send money'
                      : page === 'Receipt'
                        ? 'Transfer receipt'
                        : page}
                  </Text>
                )}
              </View>
              {root || (page === 'Amount' && !editing) ? (
                <>
                  <Tap
                    label="Notifications"
                    style={{ padding: 8 }}
                    action={() => goto('Notifications')}
                  >
                    <Icon name="bell" size={25} color={tint} />
                    {unread > 0 && (
                      <View
                        style={{
                          position: 'absolute',
                          top: 6,
                          right: 6,
                          width: 9,
                          height: 9,
                          borderRadius: 5,
                          backgroundColor: sending ? '#eabaff' : violet,
                        }}
                      />
                    )}
                  </Tap>
                  <Tap
                    label="Profile and settings"
                    action={() => goto('Profile')}
                  >
                    <Avatar i={6} size={44} />
                  </Tap>
                </>
              ) : (
                <Text style={s.pill}>Demo</Text>
              )}
            </>
          )}
        </View>
      </View>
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

          contentContainerStyle={[
            s.body,
            { paddingTop: 6 },
            page === 'Amount' && { gap: 9 },
            talking && { gap: 10 },
          ]}
        >
          {body}
        </ScrollView>
      </View>
      {showTabs && (
        <View
          style={[
            s.bar,
            s.between,
            { paddingHorizontal: 4, paddingVertical: 7, gap: 0 },
          ]}
        >
          {tabs.map((tab, i) => {
            const selected = tab === active;
            return (
              <Tap
                key={tab}
                label={tab}
                action={() => {
                  if (!selected) {
                    if (tab === 'Send') start();
                    else reset(tab);
                  }
                }}
                style={[s.fill, s.center, { gap: 3 }]}
              >
                <View style={{ position: 'relative' }}>
                  <LinearGradient
                    colors={
                      selected
                        ? ['#9346ff', '#4914b0']
                        : ['transparent', 'transparent']
                    }
                    style={{
                      width: 42,
                      height: 33,
                      borderRadius: 11,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon
                      name={tabIcons[i]}
                      size={22}
                      color={selected ? 'white' : ink}
                    />
                  </LinearGradient>
                  {tab === 'Messages' && unread > 0 && (
                    <Text
                      style={[
                        s.count,
                        {
                          position: 'absolute',
                          right: -4,
                          top: -4,
                          color: 'white',
                          backgroundColor: violet,
                          fontSize: 10,
                          paddingHorizontal: 5,
                          paddingVertical: 1,
                        },
                      ]}
                    >
                      {unread}
                    </Text>
                  )}
                </View>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={{
                    fontSize: 12,
                    fontWeight: selected ? '700' : '500',
                    color: selected ? violet : ink,
                  }}
                >
                  {tab}
                </Text>
              </Tap>
            );
          })}
        </View>
      )}
      {footer && <View style={s.bar}>{footer}</View>}
    </View>
  );
}
