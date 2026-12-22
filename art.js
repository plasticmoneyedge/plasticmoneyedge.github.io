// The drawings: shop signboards, card faces and icons. No bank, network or shop logos anywhere.
(function (root) {
  // Signboards: place id -> [background, lettering, letter width]. n = narrow, w = wide
  const SIGNS = {
    amazon: ['#131a22', '#ffb347', 'n'], flipkart: ['#1c5fd0', '#ffe45c'], meesho: ['#8a1c78', '#ffd9f3', 'w'], tatacliq: ['#8c1230', '#fff'], tataneu: ['#4a1f8f', '#ffc9f0', 'w'], shoppersstop: ['#1b1b1b', '#fff', 'n'], firstcry: ['#ffd23c', '#1d3f8f'], ikea: ['#0051ba', '#ffdb00', 'w'], decathlon: ['#3643ba', '#fff', 'n'],
    blinkit: ['#f8cb46', '#16331a', 'w'], zepto: ['#5b1690', '#ffb9e0', 'w'], instamart: ['#5a1f8c', '#ffb27a', 'n'], bigbasket: ['#4d7c0f', '#fff', 'n'], jiomart: ['#0a5c9e', '#fff'], dmart: ['#1a7a3c', '#fff', 'w'], relsmart: ['#b3202c', '#fff', 'n'],
    swiggy: ['#f27a1a', '#2a1200', 'w'], zomato: ['#c8202f', '#fff', 'w'], dominos: ['#0b5a8f', '#fff', 'n'],
    myntra: ['#ffe3ee', '#b4145a', 'w'], ajio: ['#22313f', '#f4e6c8', 'w'], nykaa: ['#d11a6b', '#fff', 'w'], lifestyle: ['#e8a200', '#2b1c00', 'n'], westside: ['#efe7da', '#3b2a1a'], lenskart: ['#12345e', '#7ff0e0'],
    croma: ['#0b2b2a', '#2ce0c0', 'w'], reldigital: ['#c01f2e', '#fff', 'n'], samsung: ['#1428a0', '#fff', 'n'], apple: ['#e9e9ec', '#1d1d1f', 'w'], vijaysales: ['#b91c1c', '#ffe98a', 'n'],
    makemytrip: ['#0d4fb8', '#fff', 'n'], cleartrip: ['#ffe6d5', '#a83a00'], easemytrip: ['#0a6fae', '#fff', 'n'], yatra: ['#c21f2f', '#fff', 'w'], goibibo: ['#1f5fc4', '#ffd9b8', 'n'], ixigo: ['#b53c12', '#fff', 'w'], booking: ['#003580', '#fff', 'n'], indigo: ['#0a1f8f', '#fff', 'w'], airindia: ['#7d1128', '#f6d9a8'], taj: ['#2d2047', '#d9b873'], irctc: ['#18356b', '#ffc48a', 'w'],
    uber: ['#111', '#fff', 'w'], ola: ['#d4e635', '#15180a', 'w'], rapido: ['#f9c935', '#1c1600', 'w'], bookmyshow: ['#b8203a', '#fff', 'n'], district: ['#4420a8', '#e2d6ff'], pvr: ['#ffcb05', '#1a1a1a'], urbanco: ['#171717', '#e9e0ff', 'n'], cultfit: ['#20242c', '#ff9db0'],
    apollo: ['#00687a', '#fff', 'w'], tata1mg: ['#ffe2da', '#a93418'], pharmeasy: ['#0d6e6a', '#fff', 'n'], netmeds: ['#1f7a72', '#fff'],
    iocl: ['#e8590c', '#1a1036', 'n'], bpcl: ['#ffd400', '#0b3f8f', 'n'], hpcl: ['#12409c', '#fff', 'w'], jiobp: ['#0b7a3e', '#fff', 'w'],
    billgpay: ['#e6eefc', '#1c4aa8', 'n'], recgpay: ['#e6eefc', '#1c4aa8', 'n'], billphonepe: ['#5f259f', '#fff', 'n'], billpaytm: ['#dff4fc', '#0b2f6b', 'n'], billcred: ['#161616', '#e8e2d4', 'n'], billairtel: ['#c4141d', '#fff', 'n'], recairtel: ['#c4141d', '#fff', 'n'],
    tanishq: ['#6b1f2e', '#f3d9a0'], caratlane: ['#4b2a7b', '#ffd1e8', 'n'], titan: ['#2a2a2a', '#e3c58b', 'n'],
  };
  // Everything without a sign of its own takes its category's colours
  const KIND = { food: ['#ffd9b0', '#6b2a00'], dining: ['#ffd9b0', '#6b2a00'], grocery: ['#d5efc4', '#234a12'], shopping: ['#cfe6dd', '#0c4337'], fashion: ['#fbd3df', '#7a123c'], electronics: ['#cfdcf7', '#17377a'], dept: ['#cfe6dd', '#0c4337'], movies: ['#e3d4fa', '#46197f'], cab: ['#fbe59a', '#4a3800'], flight: ['#cbe5f8', '#0d4166'], hotel: ['#cbe5f8', '#0d4166'], ota: ['#cbe5f8', '#0d4166'], rail: ['#cbe5f8', '#0d4166'], pharmacy: ['#c9efe6', '#0b4d43'], fuel: ['#fbd2b4', '#6b2500'], utility: ['#fdeaa5', '#4f3b00'], telecom: ['#fdeaa5', '#4f3b00'], insurance: ['#dcdff5', '#2b3074'], rent: ['#dcdff5', '#2b3074'], education: ['#dcdff5', '#2b3074'], govt: ['#dcdff5', '#2b3074'], wallet: ['#dcdff5', '#2b3074'], jewellery: ['#f7e0a8', '#5c3d00'], other: ['#dfe7e3', '#1f3a31'] };
  const sign = (p) => SIGNS[p.id] || KIND[p.cat] || KIND.other;

  // 24x24 line icons
  const I = {
    bag: 'M5 8h14l1 12H4zM8.5 8V7a3.5 3.5 0 0 1 7 0v1', basket: 'M3 10h18l-2 10H5zM8 10l3-6M16 10l-3-6M9.5 14v3M14.5 14v3', fork: 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-8c-2 0-3-2-3-5s1.5-5 3-5z', shirt: 'M8 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5-3a4 4 0 0 1-8 0z',
    plug: 'M4 5h16v11H4zM9 20h6M12 16v4', plane: 'M3 13l18-9-6 17-4-7zM11 14l10-10', ticket: 'M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM14 7v10', pill: 'M10 5h4v5h5v4h-5v5h-4v-5H5v-4h5z', pump: 'M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M7 7h4M14 12h2a2 2 0 0 1 2 2v3a1.5 1.5 0 0 0 3 0V9l-3-3',
    bolt: 'M13 2 5 14h6l-1 8 8-12h-6z', gem: 'M7 4h10l4 5-9 11L3 9zM3 9h18M9 9l3 11 3-11-3-5z', shield: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4', dots: 'M5 12h.01M12 12h.01M19 12h.01', grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', car: 'M4 16v-4l2-6h12l2 6v4zM4 12h16M7 16v3M17 16v3', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2',
    pay: 'M4 9 6 4h12l2 5M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9M5 12v8h14v-8M10 20v-5h4v5', wallet: 'M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 7l11-4v4M20 12h-4a2 2 0 0 0 0 4h4', find: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l5 5', rupee: 'M7 4h10M7 8.500h10M7 4c7 0 7 9 0 9l7 7', close: 'M6 6l12 12M18 6 6 18', plus: 'M12 5v14M5 12h14', next: 'M9 5l7 7-7 7', check: 'M5 12l5 5 9-10',
  };
  const icon = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n] || I.dots}"/></svg>`;
  const SEC = { 'Shopping': 'bag', 'Quick delivery and groceries': 'basket', 'Food': 'fork', 'Fashion and beauty': 'shirt', 'Electronics': 'plug', 'Travel': 'plane', 'Cabs, movies and services': 'ticket', 'Medicines': 'pill', 'Petrol pump': 'pump', 'Bills and recharge': 'bolt', 'Gold and watches': 'gem', 'Insurance, rent, fees': 'shield', 'Anything else': 'pay' };
  const CAT = { food: 'fork', dining: 'fork', grocery: 'basket', shopping: 'bag', fashion: 'shirt', electronics: 'plug', dept: 'bag', movies: 'ticket', cab: 'car', flight: 'plane', hotel: 'plane', ota: 'plane', rail: 'plane', pharmacy: 'pill', fuel: 'pump', utility: 'bolt', telecom: 'bolt', insurance: 'shield', rent: 'shield', education: 'shield', govt: 'shield', wallet: 'wallet', jewellery: 'gem', other: 'pay' };

  // Six engraved patterns shared by all card faces, drawn once and reused
  const R = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const wave = (y, a, f) => { let d = ''; for (let x = -10; x <= 330; x += 10) d += (d ? 'L' : 'M') + x + ' ' + (y + Math.sin(x / f + y / 40) * a).toFixed(1); return d; };
  const PAT = [
    R(11, (i) => `<circle cx="292" cy="196" r="${24 + i * 20}"/>`),
    R(13, (i) => `<path d="${wave(14 + i * 15, 14 - i * .5, 34)}"/>`),
    R(9, (i) => `<path d="M${110 + i * 26} -6 ${10 + i * 40} 208"/>`) + '<path class="f" d="M196 0h124v202H110z"/>',
    R(9, (y) => R(13, (x) => `<circle class="d" cx="${116 + x * 17}" cy="${20 + y * 20}" r="${(.8 + (x / 13) * 4).toFixed(1)}"/>`)),
    '<circle class="f" cx="266" cy="60" r="96"/><circle class="f" cx="196" cy="168" r="82"/><circle cx="266" cy="60" r="96"/><circle cx="196" cy="168" r="82"/>',
    R(10, (i) => `<path d="M${318 - i * 2} ${-6 + i * 4}C${236 - i * 15} ${30 + i * 5} ${300 - i * 20} ${122 + i * 4} ${168 - i * 12} 208"/>`),
  ];
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${PAT.map((p, i) => `<symbol id="pt${i}" viewBox="0 0 320 202" preserveAspectRatio="xMidYMid slice">${p}</symbol>`).join('')}
    <symbol id="chip" viewBox="0 0 44 34"><rect width="44" height="34" rx="6" fill="#e6c477"/><path d="M0 12h13M0 22h13M31 12h13M31 22h13M13 0v34M31 0v34M13 17h18" stroke="#8c6a24" stroke-width="1.3" fill="none"/></symbol>
    <symbol id="tap" viewBox="0 0 24 24"><path d="M5 8.500a7 7 0 0 1 0 7M9 6a11 11 0 0 1 0 12M13 3.500a15 15 0 0 1 0 17" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></symbol></svg>`;
  const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const pattern = (id) => hash(id) % PAT.length;

  const api = { SIGNS, KIND, sign, icon, SEC, CAT, DEFS, pattern };
  if (typeof module !== 'undefined') module.exports = api; else root.KC_ART = api;
})(this);
