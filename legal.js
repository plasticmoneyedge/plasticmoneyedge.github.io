// Fills the plans and the owner's details on the policy pages, from pro.js
(function () {
  const P = KC_PRO, S = P.SET, o = S.owner, all = (s, f) => document.querySelectorAll(s).forEach(f), esc = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt()};`);
  const mail = o.email && `<a href="mailto:${esc(o.email)}">${esc(o.email)}</a>`, page = /^https:/.test(S.contact) && `<a href="${esc(S.contact)}" target="_blank" rel="noopener">${/instagram/.test(S.contact) ? 'Instagram' : 'Message us'}</a>`;
  if (o.name) all('[data-o=name]', (e) => { e.textContent = `${o.name}, who runs Plastic Money Edge`; });
  all('[data-c]', (e) => { e.innerHTML = mail ? `Email ${mail}.` : `Write to us on ${page || 'the contact page'}.`; });
  all('[data-p=trial]', (e) => { e.textContent = P.TRIAL; }); if (!S.lock) all('[data-p=after]', (e) => { e.textContent = `After the trial, the free plan compares ${P.FREE} cards.`; });
  all('[data-p=plans]', (e) => { e.innerHTML = P.PLANS.map((p) => `<li>${p.name}: ₹${p.price}</li>`).join(''); });
  all('#who', (e) => { e.innerHTML = [['Run by', esc(o.name)], ['Email', mail], ['Phone', o.phone && `<a href="tel:${esc(o.phone.replace(/[^+\d]/g, ''))}">${esc(o.phone)}</a>`], ['Address', esc(o.address)], ['Message', page]].filter((x) => x[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(''); });
})();
