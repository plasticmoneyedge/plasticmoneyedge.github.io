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
    billgpay: '#e6eefc', recgpay: '#e6eefc', billphonepe: '#5f259f', billpaytm: '#dff4fc', billcred: '#161616', billairtel: '#c4141d', recairtel: '#c4141d', billamazon: '#131a22', recamazon: '#131a22', giftamazon: '#131a22', giftflipkart: '#1c5fd0', giftsmartbuy: '#0b3d91', giftishop: '#b53c12', giftcred: '#161616',
    tanishq: '#6b1f2e', caratlane: '#4b2a7b', titan: '#2a2a2a',
  };
  // Everything else takes its category's colour
  const KIND = { food: '#ffd9b0', dining: '#ffd9b0', grocery: '#d5efc4', shopping: '#cfe6dd', fashion: '#fbd3df', electronics: '#cfdcf7', dept: '#cfe6dd', movies: '#e3d4fa', cab: '#fbe59a', flight: '#cbe5f8', hotel: '#cbe5f8', ota: '#cbe5f8', rail: '#cbe5f8', pharmacy: '#c9efe6', fuel: '#fbd2b4', utility: '#fdeaa5', telecom: '#fdeaa5', insurance: '#dcdff5', rent: '#dcdff5', education: '#dcdff5', govt: '#dcdff5', wallet: '#dcdff5', gift: '#fbd3df', jewellery: '#f7e0a8', other: '#dfe7e3' };
  const tile = (p) => TILE[p.id] || KIND[p.cat] || KIND.other;

  // What each place shows, as a file name in pics/
  const SHOWS = {
    amazon: 'box', flipkart: 'bags', meesho: 'saree', tatacliq: 'handbag', tataneu: 'gift', deptstore: 'mall', shoppersstop: 'heel', firstcry: 'bottle', ikea: 'sofa', decathlon: 'ball',
    blinkit: 'milk', zepto: 'banana', instamart: 'carrot', bigbasket: 'basket', jiomart: 'greens', supermarket: 'cart', dmart: 'broccoli', relsmart: 'apple', swiggy: 'noodles', zomato: 'burger', restaurant: 'plate', dominos: 'pizza',
    myntra: 'dress', ajio: 'shoe', nykaa: 'lipstick', clothes: 'tshirt', lifestyle: 'coat', westside: 'shades', lenskart: 'glasses', croma: 'laptop', reldigital: 'tv', samsung: 'phone', apple: 'headphones', vijaysales: 'camera', elecshop: 'plug',
    makemytrip: 'suitcase', cleartrip: 'beach', easemytrip: 'palm', yatra: 'map', goibibo: 'globe', ixigo: 'compass', booking: 'hotel', indigo: 'takeoff', airindia: 'plane', airline: 'smallplane', hoteldirect: 'key', taj: 'castle', irctc: 'bullet', station: 'train',
    uber: 'car', ola: 'taxi', rapido: 'scooter', bookmyshow: 'ticket', district: 'masks', pvr: 'popcorn', cinema: 'clapper', urbanco: 'broom', cultfit: 'muscle', apollo: 'pill', tata1mg: 'steth', pharmeasy: 'thermo', netmeds: 'lotion', chemist: 'syringe',
    iocl: 'pump', bpcl: 'barrel', hpcl: 'bike', jiobp: 'flame', bill: 'bill', billgpay: 'bulb', billphonepe: 'plug', billpaytm: 'drop', billcred: 'calendar', billairtel: 'dish', recharge: 'signal', recgpay: 'recharge', dth: 'tv', fastag: 'road', recamazon: 'battery', billamazon: 'receipt',
    gift: 'gift', giftamazon: 'bouquet', giftflipkart: 'party', giftsmartbuy: 'balloon', giftishop: 'confetti', giftgyftr: 'teddy', giftcred: 'letter',
    tanishq: 'ring', caratlane: 'diamond', titan: 'watch', jeweller: 'beads', insurance: 'umbrella', rent: 'house', school: 'cap', tax: 'govt', wallet: 'purse', online: 'web', shop: 'store',
  };
  const CATPIC = { food: 'noodles', dining: 'plate', grocery: 'basket', shopping: 'bags', fashion: 'dress', electronics: 'laptop', dept: 'mall', movies: 'popcorn', cab: 'taxi', flight: 'plane', hotel: 'hotel', ota: 'suitcase', rail: 'train', pharmacy: 'pill', fuel: 'pump', utility: 'bulb', telecom: 'signal', insurance: 'umbrella', rent: 'house', education: 'cap', govt: 'govt', wallet: 'purse', gift: 'gift', jewellery: 'ring', other: 'star' };
  const EXTRA = ['coin', 'sparkles', 'search', 'clock', 'trophy', 'shield', 'mood_hi', 'mood_happy', 'mood_love', 'mood_sly', 'mood_sad', 'mood_shock'];
  const shows = (p) => SHOWS[p.id] || CATPIC[p.cat] || 'star';
  const SRC = root.KC_PICS || {}; // the single-file preview fills this in
  const pic = (n, c = '') => `<img class="${c}" src="${SRC[n] || `pics/${n}.webp`}" alt="" draggable="false">`;
  const FILES = [...new Set([...Object.values(SHOWS), ...Object.values(CATPIC), ...EXTRA])];

  // 24x24 line icons for buttons
  const I = { find: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l5 5', close: 'M6 6l12 12M18 6 6 18', plus: 'M12 5v14M5 12h14', check: 'M5 12l5 5 9-10', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7',
    shop: 'M4 11v8.5h16V11M3 9l2-5h14l2 5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0M9.5 19.5V15h5v4.5', wallet: 'M18 7V4.5H6a2.5 2.5 0 0 0 0 5M3.5 7v10A2.5 2.5 0 0 0 6 19.5h14.5v-10H6M20.5 12.5h-4a2 2 0 0 0 0 4h4', cards: 'M3.5 9.5h13v10h-13zM7.5 6.5v-2h13v10h-1.5M3.5 13h13', gift: 'M4.5 11.5h15v8.5h-15zM3 7.5h18v4H3zM12 7.5V20M12 7.5C8 7.5 6.5 3.5 9 3.5s3 4 3 4 .5-4 3-4 1 4-3 4' };
  const icon = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
  const SEC = { 'Shopping': 'bags', 'Quick delivery and groceries': 'basket', 'Food': 'noodles', 'Fashion and beauty': 'dress', 'Electronics': 'laptop', 'Travel': 'suitcase', 'Cabs, movies and services': 'taxi', 'Medicines': 'pill', 'Petrol pump': 'pump', 'Bills and recharge': 'bulb', 'Gift cards': 'gift', 'Gold and watches': 'ring', 'Insurance, rent, fees': 'shield', 'Anything else': 'star' };

  // Flowing lines like the ones on bank notes: four versions, drawn once and reused by every card
  const flow = (n, turn, deep) => Array.from({ length: 24 }, (_, i) => {
    let d = ''; const r = 14 + i * 11;
    for (let t = 0; t <= 360; t += 4) { const w = t * Math.PI / 180, q = r * (1 + deep * Math.cos(n * w + i * turn)); d += (d ? 'L' : 'M') + (150 + q * Math.cos(w)).toFixed(1) + ' ' + (150 + q * Math.sin(w)).toFixed(1); }
    return `<path d="${d}Z"/>`;
  }).join('');
  const PAT = [flow(9, .23, .2), flow(5, .16, .24), flow(7, -.2, .18), flow(4, .3, .2)];
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${PAT.map((p, i) => `<symbol id="pt${i}" viewBox="0 0 300 300" overflow="visible">${p}</symbol>`).join('')}
    <symbol id="chip" viewBox="0 0 44 34"><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f4f6f8"/><stop offset=".5" stop-color="#cdd3d9"/><stop offset="1" stop-color="#e6eaee"/></linearGradient><rect x=".5" y=".5" width="43" height="33" rx="7" fill="url(#cg)" stroke="#7b828c"/><path d="M0 11.500h12q3 0 3 3v5q0 3-3 3H0M44 11.500H32q-3 0-3 3v5q0 3 3 3h12M15 0v8q0 3.500 3 3.500h8q3 0 3-3.500V0M15 34v-8q0-3.500 3-3.500h8q3 0 3 3.500v8" stroke="#7b828c" stroke-width="1.200" fill="none"/></symbol>
    <symbol id="tap" viewBox="0 0 24 24"><path d="M5 8.500a7 7 0 0 1 0 7M9 6a11 11 0 0 1 0 12M13 3.500a15 15 0 0 1 0 17" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></symbol></svg>`;
  const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const pattern = (id) => hash(id) % PAT.length;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const inr = (n) => { n = Math.abs(n) < 0.005 ? 0 : n; return '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: n > 0 && n < 10 && n % 1 ? 2 : 0 }); };
  const METAL = /infinia|diners|regalia|emeralde|sapphiro|rubyx|times-black|magnus|select|privilege|solitaire|royale|zen$|pinnacle|legend|prime$|elite|black|wealth|zenith|vetta|premier|eterna|icon|nova|purple/;
  // Colours: white text stays readable on the card, and the second colour stays readable on the first
  const rgb = (h) => { h = h.slice(1); if (h.length === 3) h = [...h].map((x) => x + x).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
  const lum = (c) => c.map((v) => ((v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)).reduce((t, v, i) => t + v * [.2126, .7152, .0722][i], 0);
  const ratio = (x, y) => { const [h, l] = [lum(x), lum(y)].sort((p, q) => q - p); return (h + .05) / (l + .05); };
  const mix = (x, y, t) => x.map((v, i) => Math.round(v + (y[i] - v) * t));
  const ink = (c) => {
    let a = rgb(c.col[0]), b = rgb(c.col[1]); while (ratio(a, [255, 255, 255]) < 4.5) a = mix(a, [0, 0, 0], .05);
    if (METAL.test(c.id)) b = mix(b, [233, 200, 125], .6);
    while (ratio(b, a) < 4) b = mix(b, [255, 255, 255], .08);
    return [a, b].map((x) => `rgb(${x})`);
  };
  const bg = (c) => { const [a, b] = ink(c); return `--a:${a};--b:${b}`; };
  // Big-name style: one or two lines, whichever lets the letters be larger
  const wide = (t) => [...t].reduce((n, c) => n + (/[ilIj.!' ]/.test(c) ? .26 : /[mwMW]/.test(c) ? .74 : /[A-Z0-9+]/.test(c) ? .57 : .47), 0);
  const fitName = (name, long, one, two) => {
    const best = { l: [name], z: Math.min(one, long / wide(name)) }, w = name.split(' ');
    for (let i = 1; i < w.length; i++) { const l = [w.slice(0, i).join(' '), w.slice(i).join(' ')], z = Math.min(two, long / Math.max(...l.map(wide))); if (z > best.z) Object.assign(best, { l, z }); }
    return best;
  };
  const STYLE = root.KC_STYLE || 'bold'; // or 'real': lines, chip and shine
  const face = (c, mini, cls = '', style = '') => {
    const top = `<div class="face ${STYLE}${mini ? ' mini' : ''} ${cls}" style="${bg(c)};${style}" ${mini ? 'aria-hidden="true"' : ''}>`;
    if (STYLE === 'bold') {
      if (mini) return `${top}<b>${esc(c.name[0])}</b></div>`;
      const f = fitName(c.name, 84, 27, 17.5), t = fitName(c.name, 122, 44, 31), v = (n, k) => `<b class="${k}" style="font-size:${n.z.toFixed(1)}cqw">${n.l.map(esc).join('<br>')}</b>`;
      return `${top}<u></u><small>${esc(c.bank)}</small>${v(f, 'lie')}${v(t, 'up2')}</div>`;
    }
    return `${top}<svg class="pt" viewBox="0 0 300 300"><use href="#pt${pattern(c.id)}"/></svg><i class="sh"></i>${mini ? '' : `<small>${esc(c.bank)}</small><b>${esc(c.name)}</b><svg class="chip" viewBox="0 0 44 34" aria-hidden="true"><use href="#chip"/></svg><svg class="tap" viewBox="0 0 24 24" aria-hidden="true"><use href="#tap"/></svg>`}</div>`;
  };
  // The smiley behind the best card. Its mood follows the reward: hi, happy, love, sly, sad, shock.
  const buddy = (mood, c = '') => pic('mood_' + mood, 'who ' + c);
  const stage = (mood, say, c, cls = '', bits = ['coin', 'sparkles', 'coin']) => `<div class="stage ${cls}">${bits.map((b, i) => pic(b, 'bit b' + i)).join('')}${buddy(mood)}${c ? face(c, 0, 'up') : ''}<div class="say">${say}</div></div>`;

  const api = { esc, inr, bg, face, buddy, stage, TILE, KIND, tile, shows, pic, FILES, icon, SEC, CATPIC, DEFS, pattern };
  if (typeof module !== 'undefined') module.exports = api; else root.KC_ART = api;
})(this);
