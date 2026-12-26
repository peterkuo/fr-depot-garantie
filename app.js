'use strict';

const el = id => document.getElementById(id);
const langKey = 'fr-depot-garantie.language';
const stateKey = 'fr-depot-garantie.state.v1';
const SCHEMA_VERSION = 1;

const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let toastTimer = 0;
let undoHandler = null;

function hideToast() {
  clearTimeout(toastTimer);
  undoHandler = null;
  if (undoBtn) undoBtn.hidden = true;
  if (!toast) return;
  toast.classList.remove('show', 'with-action');
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

function showToast(message, durationMs = 2000, onUndo = null) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  undoHandler = typeof onUndo === 'function' ? onUndo : null;
  if (undoBtn) undoBtn.hidden = !undoHandler;
  toast.classList.toggle('with-action', Boolean(undoHandler));
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, durationMs);
}

if (undoBtn) {
  undoBtn.onclick = () => {
    const fn = undoHandler;
    hideToast();
    if (fn) fn();
  };
}

// Global escape hatch for unexpected runtime failures
function showFatalBanner() {
  const banner = el('fatalBanner');
  if (banner) banner.hidden = false;
}
window.addEventListener('error', showFatalBanner);
window.addEventListener('unhandledrejection', showFatalBanner);
el('fatalResetBtn').onclick = () => {
  try { localStorage.removeItem(stateKey); } catch {}
  state = defaultSampleState();
  userModified = false;
  translate();
  const banner = el('fatalBanner');
  if (banner) banner.hidden = true;
};

// Pure ISO date helpers (timezone-safe UTC calendar arithmetic)
function parseISODate(str) {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
  const [y, m, d] = str.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

function toISODate(dt) {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function todayISO() {
  const now = new Date();
  return toISODate(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}

function shiftDaysISO(iso, deltaDays) {
  const dt = parseISODate(iso) || parseISODate(todayISO());
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return toISODate(dt);
}

function addMonthsQuantieme(dt, months) {
  const y = dt.getUTCFullYear();
  const m = dt.getUTCMonth();
  const d = dt.getUTCDate();
  const targetMonth = m + months;
  const targetYear = y + Math.floor(targetMonth / 12);
  const normMonth = ((targetMonth % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(targetYear, normMonth + 1, 0)).getUTCDate();
  return new Date(Date.UTC(targetYear, normMonth, Math.min(d, lastDay)));
}

function diffDays(a, b) {
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

function countStartedLateMonths(deadlineDt, asOfDt) {
  if (!deadlineDt || !asOfDt || asOfDt.getTime() <= deadlineDt.getTime()) return 0;
  let k = 1;
  while (k < 1200 && addMonthsQuantieme(deadlineDt, k).getTime() < asOfDt.getTime()) {
    k++;
  }
  return k;
}

// Compute statutory deadline, net balance, and 10% late penalty under Art. 22 Law 89-462
function computeCase(data) {
  const keyDt = parseISODate(data.keyDate);
  const asOfDt = parseISODate(data.asOfDate) || parseISODate(todayISO());
  const deposit = Math.max(0, Number(data.depositAmount) || 0);
  const rent = Math.max(0, Number(data.rentAmount) || 0);
  const deductions = Math.max(0, Number(data.deductionsAmount) || 0);
  const monthsAllowed = data.edlStatus === 'non-conforme' ? 2 : 1;
  const coproCap = data.coproHoldback ? Math.round(deposit * 0.2 * 100) / 100 : 0;
  const netAfterDeductions = Math.max(0, Math.round((deposit - deductions) * 100) / 100);
  const coproRetained = Math.min(netAfterDeductions, coproCap);
  const principalDue = Math.max(0, Math.round((netAfterDeductions - coproRetained) * 100) / 100);

  if (!keyDt) {
    return {
      hasDate: false,
      monthsAllowed,
      deadlineDt: null,
      daysLate: 0,
      monthsLate: 0,
      deposit,
      rent,
      deductions,
      coproRetained,
      principalDue,
      penaltyPerMonth: Math.round(rent * 0.1 * 100) / 100,
      penaltyTotal: 0,
      totalDue: principalDue
    };
  }

  const deadlineDt = addMonthsQuantieme(keyDt, monthsAllowed);
  const daysLate = Math.max(0, diffDays(deadlineDt, asOfDt));
  const monthsLate = principalDue > 0 ? countStartedLateMonths(deadlineDt, asOfDt) : 0;
  const penaltyPerMonth = Math.round(rent * 0.1 * 100) / 100;
  const penaltyTotal = (data.newAddressSent && principalDue > 0 && monthsLate > 0)
    ? Math.round(monthsLate * penaltyPerMonth * 100) / 100
    : 0;
  const totalDue = Math.round((principalDue + penaltyTotal) * 100) / 100;

  return {
    hasDate: true,
    monthsAllowed,
    deadlineDt,
    daysLate,
    monthsLate,
    deposit,
    rent,
    deductions,
    coproRetained,
    principalDue,
    penaltyPerMonth,
    penaltyTotal,
    totalDue
  };
}

function defaultSampleState() {
  const today = todayISO();
  return {
    schemaVersion: SCHEMA_VERSION,
    keyDate: shiftDaysISO(today, -75),
    asOfDate: today,
    edlStatus: 'conforme',
    depositAmount: '900',
    rentAmount: '900',
    deductionsAmount: '0',
    coproHoldback: false,
    newAddressSent: true,
    tenantName: '',
    tenantNewAddr: '',
    landlordName: '',
    landlordAddr: '',
    propertyAddr: '',
    keyMethod: 'hand',
    cityDate: '',
    tenantIban: ''
  };
}

function emptyState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    keyDate: '',
    asOfDate: todayISO(),
    edlStatus: 'conforme',
    depositAmount: '',
    rentAmount: '',
    deductionsAmount: '0',
    coproHoldback: false,
    newAddressSent: true,
    tenantName: '',
    tenantNewAddr: '',
    landlordName: '',
    landlordAddr: '',
    propertyAddr: '',
    keyMethod: 'hand',
    cityDate: '',
    tenantIban: ''
  };
}

function sanitizeState(raw) {
  const base = defaultSampleState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const str = (k, max = 200) => typeof raw[k] === 'string' ? raw[k].slice(0, max) : base[k];
  return {
    schemaVersion: SCHEMA_VERSION,
    keyDate: typeof raw.keyDate === 'string' && (raw.keyDate === '' || parseISODate(raw.keyDate)) ? raw.keyDate : base.keyDate,
    asOfDate: typeof raw.asOfDate === 'string' && parseISODate(raw.asOfDate) ? raw.asOfDate : base.asOfDate,
    edlStatus: raw.edlStatus === 'non-conforme' ? 'non-conforme' : 'conforme',
    depositAmount: str('depositAmount', 20),
    rentAmount: str('rentAmount', 20),
    deductionsAmount: str('deductionsAmount', 20),
    coproHoldback: Boolean(raw.coproHoldback),
    newAddressSent: raw.newAddressSent === undefined ? true : Boolean(raw.newAddressSent),
    tenantName: str('tenantName', 120),
    tenantNewAddr: str('tenantNewAddr', 220),
    landlordName: str('landlordName', 120),
    landlordAddr: str('landlordAddr', 220),
    propertyAddr: str('propertyAddr', 220),
    keyMethod: ['hand', 'lrar', 'bailiff'].includes(raw.keyMethod) ? raw.keyMethod : 'hand',
    cityDate: str('cityDate', 80),
    tenantIban: str('tenantIban', 42)
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return defaultSampleState();
    return sanitizeState(JSON.parse(raw));
  } catch {
    return defaultSampleState();
  }
}

function saveState(st) {
  try {
    localStorage.setItem(stateKey, JSON.stringify(st));
  } catch {}
}

let state = loadState();
let userModified = false;

function hasActiveWork() {
  return userModified;
}

// Language setup (fr + en only)
let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatEuro(amount, lang = currentLang()) {
  const num = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num);
  } catch {
    return num.toFixed(2) + ' €';
  }
}

function formatDateUI(dt, lang = currentLang()) {
  if (!dt) return '—';
  try {
    return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', {
      timeZone: 'UTC',
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(dt);
  } catch {
    return toISODate(dt);
  }
}

function formatDateFrenchFormal(dt) {
  if (!dt) return '[Date]';
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(dt);
  } catch {
    return toISODate(dt);
  }
}

function buildMiseEnDemeure(st, res) {
  const tenantName = st.tenantName.trim() || '[Prénom NOM du locataire]';
  const tenantAddr = st.tenantNewAddr.trim() || '[Votre nouvelle adresse postale]';
  const landlordName = st.landlordName.trim() || '[Nom du bailleur / de l’agence]';
  const landlordAddr = st.landlordAddr.trim() || '[Adresse du bailleur / de l’agence]';
  const propertyAddr = st.propertyAddr.trim() || '[Adresse du logement loué]';
  const city = st.cityDate.trim() || '[Ville]';

  const keyDt = parseISODate(st.keyDate);
  const asOfDt = parseISODate(st.asOfDate) || parseISODate(todayISO());
  const keyStr = keyDt ? formatDateFrenchFormal(keyDt) : '[Date de remise des clés]';
  const deadlineStr = res.deadlineDt ? formatDateFrenchFormal(res.deadlineDt) : '[Date limite légale]';
  const todayStr = formatDateFrenchFormal(asOfDt);

  const methodMap = {
    hand: 'en main propre contre récépissé',
    lrar: 'par lettre recommandée avec accusé de réception',
    bailiff: 'par acte de commissaire de justice'
  };
  const keyMethodText = methodMap[st.keyMethod] || methodMap.hand;

  const edlText = st.edlStatus === 'non-conforme'
    ? `L'état des lieux de sortie comportant des réserves par rapport à l'état des lieux d'entrée, le délai légal de restitution était fixé à deux mois, soit au plus tard le ${deadlineStr}.`
    : `L'état des lieux de sortie étant conforme à l'état des lieux d'entrée, le délai légal de restitution était fixé à un mois, soit au plus tard le ${deadlineStr}.`;

  const lines = [
    tenantName,
    tenantAddr,
    '',
    `À l'attention de : ${landlordName}`,
    landlordAddr,
    '',
    `Fait à ${city}, le ${todayStr}`,
    '',
    'Lettre recommandée avec accusé de réception (LRAR)',
    'Objet : Mise en demeure de restituer le dépôt de garantie et la majoration légale de 10 %',
    `Logement concerné : ${propertyAddr}`,
    '',
    'Madame, Monsieur,',
    '',
    `Locataire du logement cité en objet, je vous ai restitué les clés le ${keyStr} (${keyMethodText}), date à laquelle je vous ai également communiqué ma nouvelle adresse.`,
    '',
    `Conformément à l'article 22 de la loi n° 89-462 du 6 juillet 1989 (modifiée par la loi ALUR), le dépôt de garantie d'un montant initial de ${formatEuro(res.deposit, 'fr')} devait m'être restitué dans le délai légal. ${edlText}`,
    '',
    'À ce jour, le solde exigible n’a pas été intégralement restitué. En application de l’article 22, alinéa 7, de ladite loi, le dépôt de garantie restant dû est majoré de plein droit d’une somme égale à 10 % du loyer mensuel en principal (hors charges) pour chaque période mensuelle commencée en retard :',
    '',
    `• Dépôt de garantie versé : ${formatEuro(res.deposit, 'fr')}`,
    `• Retenues justifiées déduites : ${formatEuro(res.deductions, 'fr')}`
  ];

  if (res.coproRetained > 0) {
    lines.push(`• Provision copropriété (20 % max. jusqu'à l'arrêté des comptes) : -${formatEuro(res.coproRetained, 'fr')}`);
  }
  lines.push(`• Solde principal du dépôt exigible : ${formatEuro(res.principalDue, 'fr')}`);
  lines.push(`• Loyer mensuel hors charges (base 10 %) : ${formatEuro(res.rent, 'fr')}`);

  if (st.newAddressSent && res.monthsLate > 0) {
    lines.push(`• Majoration légale (${res.monthsLate} mois commencé(s) × 10 % × ${formatEuro(res.rent, 'fr')}) : ${formatEuro(res.penaltyTotal, 'fr')}`);
  } else if (!st.newAddressSent) {
    lines.push('• Majoration légale : 0,00 € (nouvelle adresse non encore transmise)');
  } else {
    lines.push('• Majoration légale à ce jour : 0,00 € (délai légal non encore expiré)');
  }

  lines.push(`• TOTAL RÉCLAMÉ À CE JOUR : ${formatEuro(res.totalDue, 'fr')}`);
  lines.push('');

  if (st.tenantIban.trim()) {
    lines.push(`En conséquence, je vous mets en demeure de me verser la somme totale de ${formatEuro(res.totalDue, 'fr')} sous huit (8) jours à compter de la réception de la présente, par virement bancaire sur le compte IBAN : ${st.tenantIban.trim()}.`);
  } else {
    lines.push(`En conséquence, je vous mets en demeure de me restituer la somme totale de ${formatEuro(res.totalDue, 'fr')} sous huit (8) jours à compter de la réception de la présente.`);
  }

  lines.push('');
  lines.push('À défaut de règlement complet dans ce délai, je me verrai contraint(e) de saisir la Commission départementale de conciliation (CDC) ainsi que le juge des contentieux de la protection (tribunal judiciaire) sans autre avis.');
  lines.push('');
  lines.push('Veuillez agréer, Madame, Monsieur, l’expression de mes salutations distinguées.');
  lines.push('');
  lines.push(tenantName);

  return lines.join('\n');
}

function fmt(tpl, vars) {
  return String(tpl || '').replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : ''));
}

function render() {
  const lang = currentLang();
  const t = messages[lang];
  const res = computeCase(state);

  // Sync input controls without clobbering active cursor if unchanged
  const syncVal = (id, val) => {
    const node = el(id);
    if (node && node.value !== val) node.value = val;
  };
  syncVal('keyDate', state.keyDate);
  syncVal('asOfDate', state.asOfDate);
  syncVal('depositAmount', state.depositAmount);
  syncVal('rentAmount', state.rentAmount);
  syncVal('deductionsAmount', state.deductionsAmount);
  syncVal('tenantName', state.tenantName);
  syncVal('tenantNewAddr', state.tenantNewAddr);
  syncVal('landlordName', state.landlordName);
  syncVal('landlordAddr', state.landlordAddr);
  syncVal('propertyAddr', state.propertyAddr);
  syncVal('keyMethod', state.keyMethod);
  syncVal('cityDate', state.cityDate);
  syncVal('tenantIban', state.tenantIban);

  el('coproHoldback').checked = state.coproHoldback;
  el('newAddressSent').checked = state.newAddressSent;
  el('edlConforme').setAttribute('aria-pressed', String(state.edlStatus === 'conforme'));
  el('edlNonConforme').setAttribute('aria-pressed', String(state.edlStatus === 'non-conforme'));

  const badge = el('statusBadge');
  badge.classList.remove('overdue', 'ok');
  if (!res.hasDate) {
    badge.textContent = t.statusNeedDate;
  } else if (res.principalDue <= 0) {
    badge.textContent = t.statusZero;
    badge.classList.add('ok');
  } else if (res.daysLate > 0) {
    badge.textContent = t.statusOverdue;
    badge.classList.add('overdue');
  } else {
    badge.textContent = t.statusPending;
    badge.classList.add('ok');
  }

  el('outDeadline').textContent = res.hasDate ? formatDateUI(res.deadlineDt, lang) : '—';
  el('outRuleNote').textContent = res.monthsAllowed === 2 ? t.rule2m : t.rule1m;

  el('outDelay').textContent = res.hasDate
    ? (res.daysLate > 0 ? fmt(t.delayDaysMonths, { days: res.daysLate, months: res.monthsLate }) : t.delayNone)
    : '—';
  el('outMonthsNote').textContent = res.hasDate && res.daysLate > 0
    ? `${res.monthsLate} × 10%`
    : '';

  el('outPrincipal').textContent = formatEuro(res.principalDue, lang);
  el('outPrincipalNote').textContent = res.coproRetained > 0
    ? fmt(t.principalWithCopro, { copro: formatEuro(res.coproRetained, lang) })
    : fmt(t.principalBreakdown, { dep: formatEuro(res.deposit, lang), ded: formatEuro(res.deductions, lang) });

  el('outPenalty').textContent = formatEuro(res.penaltyTotal, lang);
  el('outPenaltyNote').textContent = res.penaltyTotal > 0
    ? fmt(t.penaltyFormula, { months: res.monthsLate, rent: formatEuro(res.rent, lang) })
    : t.penaltyNone;

  el('outTotal').textContent = formatEuro(res.totalDue, lang);

  // Contextual statutory warnings
  const warnings = [];
  if (!state.newAddressSent && res.daysLate > 0) warnings.push(t.warnNoAddress);
  if (state.coproHoldback && res.coproRetained > 0) {
    warnings.push(fmt(t.warnCopro, { copro: formatEuro(res.coproRetained, lang) }));
  }
  if (res.rent > 0 && res.deposit > res.rent * 2) warnings.push(t.warnCap);
  const warnBox = el('warningBox');
  if (warnings.length) {
    warnBox.textContent = warnings.join(' ');
    warnBox.hidden = false;
  } else {
    warnBox.textContent = '';
    warnBox.hidden = true;
  }

  el('letterContent').textContent = buildMiseEnDemeure(state, res);
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (t[key] !== undefined) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'fr-depot-garantie', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(langKey, choice);
    else localStorage.removeItem(langKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};
window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function patchState(patch) {
  userModified = true;
  state = { ...state, ...patch, schemaVersion: SCHEMA_VERSION };
  saveState(state);
  render();
}

for (const id of [
  'keyDate', 'asOfDate', 'depositAmount', 'rentAmount', 'deductionsAmount',
  'tenantName', 'tenantNewAddr', 'landlordName', 'landlordAddr',
  'propertyAddr', 'keyMethod', 'cityDate', 'tenantIban'
]) {
  el(id).addEventListener('input', e => patchState({ [id]: e.target.value }));
  el(id).addEventListener('change', e => patchState({ [id]: e.target.value }));
}
el('coproHoldback').addEventListener('change', e => patchState({ coproHoldback: e.target.checked }));
el('newAddressSent').addEventListener('change', e => patchState({ newAddressSent: e.target.checked }));
el('edlConforme').onclick = () => patchState({ edlStatus: 'conforme' });
el('edlNonConforme').onclick = () => patchState({ edlStatus: 'non-conforme' });

el('sampleBtn').onclick = () => {
  const prev = { ...state };
  state = defaultSampleState();
  userModified = true;
  saveState(state);
  render();
  showToast(messages[currentLang()].sampleLoaded, 4000, () => {
    state = prev;
    saveState(state);
    render();
    showToast(messages[currentLang()].restored);
  });
};

el('resetBtn').onclick = () => {
  const prev = { ...state };
  state = emptyState();
  userModified = true;
  saveState(state);
  render();
  showToast(messages[currentLang()].resetDone, 4500, () => {
    state = prev;
    saveState(state);
    render();
    showToast(messages[currentLang()].restored);
  });
};

async function copyText(text, successMsg) {
  const t = messages[currentLang()];
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
      return true;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    if (ok) {
      showToast(successMsg);
      return true;
    }
  } catch {}
  showToast(t.copyFailed, 2800);
  return false;
}

el('printBtn').onclick = () => {
  window.print();
};

el('copyLetterBtn').onclick = () => {
  const t = messages[currentLang()];
  copyText(el('letterContent').textContent || '', t.copiedLetter);
};

el('shareBtn').onclick = async () => {
  const lang = currentLang();
  const t = messages[lang];
  const res = computeCase(state);
  const publicUrl = 'https://peterkuo.github.io/fr-depot-garantie/';
  const deadlineStr = res.hasDate ? formatDateUI(res.deadlineDt, lang) : '—';
  // Privacy-safe summary: no names, addresses, or IBAN included
  const summary = lang === 'fr'
    ? `Restitution Dépôt de Garantie (Art. 22 loi 89-462)\nÉchéance légale : ${deadlineStr}\nRetard : ${res.monthsLate} mois commencé(s)\nSolde dépôt : ${formatEuro(res.principalDue, 'fr')}\nMajoration 10 % : ${formatEuro(res.penaltyTotal, 'fr')}\nTotal réclamé : ${formatEuro(res.totalDue, 'fr')}\n${publicUrl}`
    : `France Deposit 10% Penalty (Law 89-462 Art. 22)\nDeadline: ${deadlineStr}\nStarted months late: ${res.monthsLate}\nDeposit due: ${formatEuro(res.principalDue, 'en')}\n10% Penalty: ${formatEuro(res.penaltyTotal, 'en')}\nTotal due: ${formatEuro(res.totalDue, 'en')}\n${publicUrl}`;

  if (navigator.share) {
    try {
      await navigator.share({ title: t.appTitle, text: summary, url: publicUrl });
      showToast(t.sharedOk);
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  copyText(summary, t.copiedSummary);
};

translate();
