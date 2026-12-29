export const contacts = [
  'Selam Tesfaye',
  'Dawit Bekele',
  'Hana Alemu',
  'Yonas Girma',
  'Meron Assefa',
  'Abel Desta',
];
export const methods = ['Bank deposit', 'Telebirr wallet', 'Cash pickup'];
export const payments = ['Visa •••• 4821', 'Bank transfer'];
export function destination(i: number, m: number) {
  return [
    [
      'Commercial Bank of Ethiopia',
      'Awash Bank',
      'Bank of Abyssinia',
      'Dashen Bank',
    ][i % 4] +
      ' •• ' +
      (2146 + i * 183),
    'Mobile •••• ' + (7612 + i * 203),
    'Sample CBE branch',
  ][m];
}
// Money is stored in minor units. Example quote only, rounded half up.
export const fee = 199,
  rate = 20625;
export function money(n: number) {
  return (n / 100).toFixed(2).replace(/\B(?=(\d{3})+\.)/g, ',');
}
export function quote(input: string, reverse = false) {
  if (!/^\d{1,7}(?:[.,]\d{0,2})?$/.test(input)) return null;
  const [whole, fraction = ''] = input.split(/[.,]/);
  const minor = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  const gbp = reverse ? Math.round((minor * 100) / rate) : minor;
  if (gbp < 100 || gbp > 500000) return null;
  return { gbp, etb: Math.round((gbp * rate) / 100), total: gbp + fee };
}
export type Transfer = {
  id: string;
  person: number;
  gbp: number;
  etb: number;
  total: number;
  method: number;
  payment: number;
  date: string;
  timestamp: number;
  status?: 'Delivered' | 'Pending';
};
export type Message = {
  text: string;
  time: string;
  mine: boolean;
  receipt?: Transfer;
};
export function share(messages: Message[], receipt: Transfer, time: string) {
  if (messages.some((m) => m.receipt?.id === receipt.id)) return messages;
  return [
    ...messages,
    { mine: true, text: money(receipt.etb) + ' ETB sent', time, receipt },
  ];
}
export const samples: Transfer[] = ['150', '75', '120', '80'].map((v, i) => ({
  ...quote(v)!,
  person: i,
  id: 'AD-' + (784215 + i),
  method: i % 2,
  payment: 0,
  date: ['Today', 'Yesterday', '3 days ago', '5 days ago'][i],
  timestamp: daysAgo([0, 1, 3, 5][i]),
}));
export const chats: Message[][] = [
  [
    { text: 'Did the transfer arrive?', time: '10:15', mine: true },
    { text: 'Yes, it arrived this morning!', time: '10:18', mine: false },
    { text: 'Thank you ❤️', time: '10:19', mine: false },
  ],
  [
    { text: 'Could you use Telebirr next time?', time: '09:12', mine: false },
    { text: 'Of course!', time: '09:16', mine: true },
  ],
  [{ text: 'Let’s catch up this weekend.', time: 'Yesterday', mine: false }],
  [],
  [],
  [],
];

function daysAgo(n: number, now = new Date()) {
  const date = new Date(now);
  date.setDate(date.getDate() - n);
  return date.getTime();
}
export function lastWeek(history: Transfer[], now = new Date()) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(daysAgo(6 - i, now));
    return {
      label: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][day.getDay()],
      date: day.toDateString(),
      amount: 0,
    };
  });
  for (const row of history) {
    if (row.status === 'Pending') continue;
    const day = days.find(
      (d) => d.date === new Date(row.timestamp).toDateString(),
    );
    if (day) day.amount += row.gbp;
  }
  return days;
}
