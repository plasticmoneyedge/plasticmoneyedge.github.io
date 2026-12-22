// Colours, pictures, card patterns and icons. No bank, network or shop logos anywhere.
// Pictures are Microsoft's Fluent Emoji (MIT, see pics/LICENSE).
(function (root) {
  // Tile colour of each shop
  const TILE = {
    amazon: '#131a22', flipkart: '#1c5fd0', meesho: '#8a1c78', tatacliq: '#8c1230', tataneu: '#4a1f8f', shoppersstop: '#1b1b1b', firstcry: '#ffd23c', ikea: '#0051ba', decathlon: '#3643ba',
    blinkit: '#f8cb46', zepto: '#5b1690', instamart: '#5a1f8c', bigbasket: '#4d7c0f', jiomart: '#0a5c9e', dmart: '#1a7a3c', relsmart: '#b3202c',
    swiggy: '#f27a1a', zomato: '#c8202f', dominos: '#0b5a8f',
    myntra: '#ffe3ee', ajio: '#22313f', nykaa: '#d11a6b', lifestyle: '#e8a200', westside: '#efe7da', lenskart: '#12345e',
    croma: '#0b2b2a', reldigital: '#c01f2e', samsung: '#1428a0', apple: '#e9e9ec', vijaysales: '#b91c1c',
    makemytrip: '#0d4fb8', cleartrip: '#ffe6d5', easemytrip: '#0a6fae', yatra: '#c21f2f', goibibo: '#1f5fc4', ixigo: '#b53c12', booking: '#003580', indigo: '#0a1f8f', airindia: '#7d1128', taj: '#2d2047', irctc: '#18356b',
    uber: '#111', ola: '#d4e635', rapido: '#f9c935', bookmyshow: '#b8203a', district: '#4420a8', pvr: '#ffcb05', urbanco: '#171717', cultfit: '#20242c',
    apollo: '#00687a', tata1mg: '#ffe2da', pharmeasy: '#0d6e6a', netmeds: '#1f7a72',
    iocl: '#e8590c', bpcl: '#ffd400', hpcl: '#12409c', jiobp: '#0b7a3e',
    billgpay: '#e6eefc', recgpay: '#e6eefc', billphonepe: '#5f259f', billpaytm: '#dff4fc', billcred: '#161616', billairtel: '#c4141d', recairtel: '#c4141d',
    tanishq: '#6b1f2e', caratlane: '#4b2a7b', titan: '#2a2a2a',
  };
  // Everything else takes its category's colour
  const KIND = { food: '#ffd9b0', dining: '#ffd9b0', grocery: '#d5efc4', shopping: '#cfe6dd', fashion: '#fbd3df', electronics: '#cfdcf7', dept: '#cfe6dd', movies: '#e3d4fa', cab: '#fbe59a', flight: '#cbe5f8', hotel: '#cbe5f8', ota: '#cbe5f8', rail: '#cbe5f8', pharmacy: '#c9efe6', fuel: '#fbd2b4', utility: '#fdeaa5', telecom: '#fdeaa5', insurance: '#dcdff5', rent: '#dcdff5', education: '#dcdff5', govt: '#dcdff5', wallet: '#dcdff5', jewellery: '#f7e0a8', other: '#dfe7e3' };
  const tile = (p) => TILE[p.id] || KIND[p.cat] || KIND.other;

  // What each place shows, as a file name in pics/
  const SHOWS = {
    amazon: 'box', flipkart: 'bags', meesho: 'saree', tatacliq: 'handbag', tataneu: 'gift', deptstore: 'mall', shoppersstop: 'heel', firstcry: 'bottle', ikea: 'sofa', decathlon: 'ball',
    blinkit: 'milk', zepto: 'banana', instamart: 'carrot', bigbasket: 'basket', jiomart: 'greens', supermarket: 'cart', dmart: 'broccoli', relsmart: 'apple', swiggy: 'noodles', zomato: 'burger', restaurant: 'plate', dominos: 'pizza',
    myntra: 'dress', ajio: 'shoe', nykaa: 'lipstick', clothes: 'tshirt', lifestyle: 'coat', westside: 'shades', lenskart: 'glasses', croma: 'laptop', reldigital: 'tv', samsung: 'phone', apple: 'headphones', vijaysales: 'camera', elecshop: 'plug',
    makemytrip: 'suitcase', cleartrip: 'beach', easemytrip: 'palm', yatra: 'map', goibibo: 'globe', ixigo: 'compass', booking: 'hotel', indigo: 'takeoff', airindia: 'plane', airline: 'smallplane', hoteldirect: 'key', taj: 'castle', irctc: 'bullet', station: 'train',
    uber: 'car', ola: 'taxi', rapido: 'scooter', bookmyshow: 'ticket', district: 'masks', pvr: 'popcorn', cinema: 'clapper', urbanco: 'broom', cultfit: 'muscle', apollo: 'pill', tata1mg: 'steth', pharmeasy: 'thermo', netmeds: 'lotion', chemist: 'syringe',
    iocl: 'pump', bpcl: 'barrel', hpcl: 'bike', jiobp: 'flame', bill: 'bill', billgpay: 'bulb', billphonepe: 'plug', billpaytm: 'drop', billcred: 'calendar', billairtel: 'dish', recharge: 'signal', recgpay: 'recharge',
    tanishq: 'ring', caratlane: 'diamond', titan: 'watch', jeweller: 'beads', insurance: 'umbrella', rent: 'house', school: 'cap', tax: 'govt', wallet: 'purse', online: 'web', shop: 'store',
  };
  const CATPIC = { food: 'noodles', dining: 'plate', grocery: 'basket', shopping: 'bags', fashion: 'dress', electronics: 'laptop', dept: 'mall', movies: 'popcorn', cab: 'taxi', flight: 'plane', hotel: 'hotel', ota: 'suitcase', rail: 'train', pharmacy: 'pill', fuel: 'pump', utility: 'bulb', telecom: 'signal', insurance: 'umbrella', rent: 'house', education: 'cap', govt: 'govt', wallet: 'purse', jewellery: 'ring', other: 'star' };
  const EXTRA = ['coin', 'sparkles', 'search', 'clock', 'trophy', 'shield', 'mood_hi', 'mood_happy', 'mood_love', 'mood_sly', 'mood_sad', 'mood_shock'];
  const shows = (p) => SHOWS[p.id] || CATPIC[p.cat] || 'star';
  const SRC = root.KC_PICS || {}; // the single-file preview fills this in
  const pic = (n, c = '') => `<img class="${c}" src="${SRC[n] || `pics/${n}.webp`}" alt="" draggable="false">`;
  const FILES = [...new Set([...Object.values(SHOWS), ...Object.values(CATPIC), ...EXTRA])];

  // 24x24 line icons for buttons
  const I = { find: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l5 5', close: 'M6 6l12 12M18 6 6 18', plus: 'M12 5v14M5 12h14', check: 'M5 12l5 5 9-10', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7' };
  const icon = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
  const SEC = { 'Shopping': 'bags', 'Quick delivery and groceries': 'basket', 'Food': 'noodles', 'Fashion and beauty': 'dress', 'Electronics': 'laptop', 'Travel': 'suitcase', 'Cabs, movies and services': 'taxi', 'Medicines': 'pill', 'Petrol pump': 'pump', 'Bills and recharge': 'bulb', 'Gold and watches': 'ring', 'Insurance, rent, fees': 'shield', 'Anything else': 'star' };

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
    <symbol id="chip" viewBox="0 0 44 34"><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff0bd"/><stop offset=".45" stop-color="#d9ae52"/><stop offset=".6" stop-color="#f7dc92"/><stop offset="1" stop-color="#b98a35"/></linearGradient><rect x=".5" y=".5" width="43" height="33" rx="7" fill="url(#cg)" stroke="#7d5c1c"/><path d="M0 11.500h12q3 0 3 3v5q0 3-3 3H0M44 11.500H32q-3 0-3 3v5q0 3 3 3h12M15 0v8q0 3.500 3 3.500h8q3 0 3-3.500V0M15 34v-8q0-3.500 3-3.500h8q3 0 3 3.500v8" stroke="#80601f" stroke-width="1.200" fill="none"/></symbol>
    <symbol id="tap" viewBox="0 0 24 24"><path d="M5 8.500a7 7 0 0 1 0 7M9 6a11 11 0 0 1 0 12M13 3.500a15 15 0 0 1 0 17" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></symbol></svg>`;
  const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const pattern = (id) => hash(id) % PAT.length;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const inr = (n) => { n = Math.abs(n) < 0.005 ? 0 : n; return '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: n > 0 && n < 10 && n % 1 ? 2 : 0 }); };
  // What each card shows, by what it is best known for. Our own drawings, not the banks' artwork
  const THEME = [[/swiggy/, 'noodles'], [/eazydiner/, 'plate'], [/amazon/, 'box'], [/flipkart|superelite/, 'bags'], [/tataneu/, 'gift'], [/airtel/, 'signal'], [/irctc/, 'bullet'],
    [/bpcl|hpcl|indianoil|jiobp|idfc-power/, 'pump'], [/indigo|krisflyer|kotak-air|adani/, 'takeoff'], [/atlas|horizon|miles|travel|mmt|scapia/, 'globe'], [/apollo/, 'pill'], [/pulse/, 'muscle'], [/sbi-titan/, 'watch'],
    [/shoppersstop|landmark/, 'handbag'], [/reliance|shoprite/, 'cart'], [/samsung/, 'phone'], [/phonepe|paytm|supermoney|upi|cred|811|edgeplus|fibe/, 'recharge'], [/csk|league/, 'ball'], [/myzone|treats/, 'popcorn'],
    [/simplyclick/, 'laptop'], [/simplysave/, 'basket'], [/cashback|axis-ace|millennia|moneyback|live|idfc-hello/, 'coin']];
  const METAL = /infinia|diners|regalia|emeralde|sapphiro|rubyx|times-black|magnus|select|privilege|solitaire|royale|zen$|pinnacle|legend|prime$|elite|black|wealth|zenith|vetta|premier|eterna|icon|nova|purple/;
  const look = (c) => ({ show: c.own ? 'purse' : (THEME.find(([r]) => r.test(c.id)) || [])[1], metal: METAL.test(c.id) });
  const bg = (c) => `--a:${c.col[0]};--b:${c.col[1]}`;
  const face = (c, mini, cls = '', style = '') => { const l = look(c); return `<div class="face${mini ? ' mini' : ''}${l.metal ? ' metal' : ''} ${cls}" style="${bg(c)};${style}" ${mini ? 'aria-hidden="true"' : ''}><svg class="pt"><use href="#pt${pattern(c.id)}"/></svg>${l.show ? pic(l.show, 'obj') : ''}<i class="sh"></i>${mini ? '' : `<small>${esc(c.bank)}</small><b>${esc(c.name)}</b><svg class="chip" viewBox="0 0 44 34" aria-hidden="true"><use href="#chip"/></svg><svg class="tap" viewBox="0 0 24 24" aria-hidden="true"><use href="#tap"/></svg>`}</div>`; };
  // The smiley behind the best card. Its mood follows the reward: hi, happy, love, sly, sad, shock.
  const buddy = (mood, c = '') => pic('mood_' + mood, 'who ' + c);
  const stage = (mood, say, c, cls = '', bits = ['coin', 'sparkles', 'coin']) => `<div class="stage ${cls}">${bits.map((b, i) => pic(b, 'bit b' + i)).join('')}${buddy(mood)}${c ? face(c, 0, 'up') : ''}<div class="say">${say}</div></div>`;

  const api = { THEME, esc, inr, bg, face, buddy, stage, TILE, KIND, tile, shows, pic, FILES, icon, SEC, CATPIC, DEFS, pattern };
  if (typeof module !== 'undefined') module.exports = api; else root.KC_ART = api;
})(this);
