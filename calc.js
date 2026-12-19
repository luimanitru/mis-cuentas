/* Cálculos de CuentaHogar. Funciones puras: no tocan la pantalla ni el almacenamiento. */
(function (g) {
  const pad = n => String(n).padStart(2, '0');

  // Fecha local en formato AAAA-MM-DD (nunca toISOString, que usa UTC)
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseYmd(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
  function addMonths(key, n) {
    let [y, m] = key.split('-').map(Number);
    m += n;
    while (m > 12) { m -= 12; y++; }
    while (m < 1) { m += 12; y--; }
    return y + '-' + pad(m);
  }
  function daysInMonth(key) { const [y, m] = key.split('-').map(Number); return new Date(y, m, 0).getDate(); }
  function inMonth(items, key) { return items.filter(i => i.date.slice(0, 7) === key); }
  function sum(items, type) { return items.reduce((a, i) => a + (i.type === type ? i.amount : 0), 0); }

  function byCategory(items, type) {
    const m = new Map();
    for (const i of items) if (i.type === type) m.set(i.cat, (m.get(i.cat) || 0) + i.amount);
    const total = [...m.values()].reduce((a, b) => a + b, 0);
    return [...m].map(([cat, t]) => ({ cat, total: t, pct: total ? t / total * 100 : 0 }))
      .sort((a, b) => b.total - a.total);
  }

  // Resumen de un mes. todayStr (AAAA-MM-DD) sirve para comparar "a esta misma fecha" del mes anterior.
  function monthSummary(items, key, todayStr) {
    const cur = inMonth(items, key);
    const prevKey = addMonths(key, -1);
    const prev = inMonth(items, prevKey);
    const gastos = sum(cur, 'gasto');
    const ingresos = sum(cur, 'ingreso');
    const prevGastos = sum(prev, 'gasto');
    let day = null, prevToDate = null;
    const isCurrent = !!todayStr && todayStr.slice(0, 7) === key;
    if (isCurrent) {
      day = Number(todayStr.slice(8, 10));
      const lim = Math.min(day, daysInMonth(prevKey));
      prevToDate = prev.reduce((a, i) => a + (i.type === 'gasto' && Number(i.date.slice(8, 10)) <= lim ? i.amount : 0), 0);
    }
    const diasContados = isCurrent ? day : daysInMonth(key);
    return {
      key, prevKey, gastos, ingresos, saldo: ingresos - gastos, prevGastos, prevToDate, isCurrent,
      promedioDiario: diasContados ? Math.round(gastos / diasContados) : 0,
      porCategoria: byCategory(cur, 'gasto'),
      porIngreso: byCategory(cur, 'ingreso'),
      movimientos: cur.length
    };
  }

  // Cambio porcentual redondeado; null si no hay base para comparar
  function pctChange(a, b) { return b ? Math.round((a - b) / b * 100) : null; }

  function lastMonths(items, key, n) {
    const out = [];
    for (let k = n - 1; k >= 0; k--) {
      const mk = addMonths(key, -k);
      const its = inMonth(items, mk);
      out.push({ key: mk, gastos: sum(its, 'gasto'), ingresos: sum(its, 'ingreso') });
    }
    return out;
  }

  // Estado de presupuestos: solo categorías de gasto con presupuesto mayor que cero
  function budgetStatus(cats, items, key) {
    const spent = new Map(byCategory(inMonth(items, key), 'gasto').map(r => [r.cat, r.total]));
    return cats.filter(c => c.type === 'gasto' && c.budget > 0).map(c => {
      const s = spent.get(c.id) || 0;
      const pct = Math.round(s / c.budget * 100);
      return { cat: c.id, spent: s, budget: c.budget, pct, over: s > c.budget, left: c.budget - s, level: s > c.budget ? 'over' : pct >= 80 ? 'warn' : 'ok' };
    });
  }

  // "25.000", "$ 25.000", "25000" -> 25000. Solo pesos enteros.
  function parseAmount(str) {
    const d = String(str == null ? '' : str).replace(/[^0-9]/g, '');
    return d ? Number(d) : 0;
  }

  function csvCell(v) {
    const s = String(v == null ? '' : v);
    return /[";\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  // CSV con ; para que Excel en español lo abra en columnas
  function toCSV(data) {
    const name = new Map(data.cats.map(c => [c.id, c.name]));
    const fname = new Map((data.funds || []).map(f => [f.id, f.name]));
    const rows = [['Fecha', 'Tipo', 'Categoría', 'Valor', 'Nota', 'Fondo']];
    const items = data.items.slice().sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.ts - b.ts);
    for (const i of items) rows.push([i.date, i.type === 'gasto' ? 'Gasto' : 'Ingreso', name.get(i.cat) || 'Sin categoría', i.amount, i.note || '', fname.get(i.fund) || '']);
    return '\ufeff' + rows.map(r => r.map(csvCell).join(';')).join('\r\n');
  }

  // Revisa una copia de seguridad antes de restaurarla. Devuelve datos limpios o lanza un error.
  function validateBackup(obj) {
    if (!obj || typeof obj !== 'object' || !Array.isArray(obj.items) || !Array.isArray(obj.cats)) throw new Error('El archivo no es una copia de CuentaHogar.');
    const cats = obj.cats.filter(c => c && typeof c.id === 'string' && typeof c.name === 'string' && (c.type === 'gasto' || c.type === 'ingreso'))
      .map(c => ({ id: c.id, name: c.name.slice(0, 40), type: c.type, icon: typeof c.icon === 'string' ? c.icon : 'tag', color: typeof c.color === 'string' && /^#[0-9a-f]{6}$/i.test(c.color) ? c.color : '#9fb3c8', budget: Number.isFinite(c.budget) && c.budget > 0 ? Math.round(c.budget) : 0, hidden: !!c.hidden }));
    if (!cats.length) throw new Error('La copia no tiene categorías.');
    const ids = new Set(cats.map(c => c.id));
    const items = obj.items.filter(i => i && (i.type === 'gasto' || i.type === 'ingreso') && Number.isFinite(i.amount) && i.amount > 0 && /^\d{4}-\d{2}-\d{2}$/.test(i.date) && ids.has(i.cat))
      .map(i => { const o = { id: String(i.id || Math.random().toString(36).slice(2)), type: i.type, amount: Math.round(i.amount), cat: i.cat, note: typeof i.note === 'string' ? i.note.slice(0, 120) : '', date: i.date, ts: Number(i.ts) || 0 }; if (typeof i.fixedId === 'string') o.fixedId = i.fixedId; return o; });
    const catType = new Map(cats.map(c => [c.id, c.type]));
    const fixed = (Array.isArray(obj.fixed) ? obj.fixed : []).filter(f => f && typeof f.id === 'string' && Number.isFinite(f.amount) && f.amount > 0 && catType.get(f.cat) === f.type)
      .map(f => ({ id: f.id, type: f.type, amount: Math.round(f.amount), cat: f.cat, note: typeof f.note === 'string' ? f.note.slice(0, 120) : '' }));
    const textSize = [1, 1.15, 1.3].includes(obj.textSize) ? obj.textSize : 1;
    const funds = (Array.isArray(obj.funds) ? obj.funds : []).filter(f => f && typeof f.id === 'string' && typeof f.name === 'string')
      .map(f => ({ id: f.id, name: f.name.slice(0, 40), initial: Number.isFinite(f.initial) ? Math.round(f.initial) : 0, color: typeof f.color === 'string' && /^#[0-9a-f]{6}$/i.test(f.color) ? f.color : '#f6a04d' }));
    const fids = new Set(funds.map(f => f.id));
    const transfers = (Array.isArray(obj.transfers) ? obj.transfers : []).filter(t => t && fids.has(t.from) && fids.has(t.to) && t.from !== t.to && Number.isFinite(t.amount) && t.amount > 0)
      .map(t => ({ id: String(t.id || Math.random().toString(36).slice(2)), from: t.from, to: t.to, amount: Math.round(t.amount), date: /^\d{4}-\d{2}-\d{2}$/.test(t.date) ? t.date : '1970-01-01', ts: Number(t.ts) || 0 }));
    for (const i of items) { const src = obj.items.find(x => x && String(x.id) === i.id); if (src && fids.has(src.fund)) i.fund = src.fund; }
    const st0 = obj.settings && typeof obj.settings === 'object' ? obj.settings : {};
    const settings = { name: typeof st0.name === 'string' ? st0.name.slice(0, 30) : '', sortByUse: !!st0.sortByUse, backupEvery: [0, 7, 30].includes(st0.backupEvery) ? st0.backupEvery : 30, hola: false };
    return { v: 2, cats, items, fixed, textSize, funds, transfers, settings, lastBackup: typeof obj.lastBackup === 'string' ? obj.lastBackup : null, skipped: obj.items.length - items.length };
  }

  // Búsqueda sin importar tildes ni mayúsculas, en el detalle y en el nombre de la categoría
  function norm(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }
  function searchItems(items, cats, q) {
    const words = norm(q).split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const name = new Map(cats.map(c => [c.id, norm(c.name)]));
    return items.filter(i => { const t = norm(i.note) + ' ' + (name.get(i.cat) || ''); return words.every(w => t.includes(w)); });
  }
  // Detalles usados antes, del más frecuente al menos, para sugerirlos al escribir
  function frequentNotes(items, type, n) {
    const m = new Map();
    for (const i of items) if (i.type === type && i.note) { const k = i.note.trim(); const e = m.get(norm(k)) || { text: k, count: 0, ts: 0 }; e.count++; if (i.ts >= e.ts) { e.ts = i.ts; e.text = k; } m.set(norm(k), e); }
    return [...m.values()].sort((a, b) => b.count - a.count || b.ts - a.ts).slice(0, n).map(e => e.text);
  }

  // Semana de lunes a domingo que contiene la fecha dada, y la semana anterior
  function weekSummary(items, todayStr) {
    const t = parseYmd(todayStr);
    const monday = new Date(t); monday.setDate(t.getDate() - ((t.getDay() + 6) % 7));
    const days = [];
    for (let k = 0; k < 7; k++) { const d = new Date(monday); d.setDate(monday.getDate() + k); days.push({ date: ymd(d), total: 0, future: ymd(d) > todayStr }); }
    const pm = new Date(monday); pm.setDate(monday.getDate() - 7);
    const prevStart = ymd(pm), start = days[0].date, end = days[6].date;
    const lastDay = new Date(monday); lastDay.setDate(monday.getDate() - 1);
    const prevEnd = ymd(lastDay);
    const idx = new Map(days.map((d, i) => [d.date, i]));
    let prevTotal = 0;
    for (const i of items) {
      if (i.type !== 'gasto') continue;
      if (idx.has(i.date)) days[idx.get(i.date)].total += i.amount;
      else if (i.date >= prevStart && i.date <= prevEnd) prevTotal += i.amount;
    }
    // la semana pasada, hasta el mismo día de la semana, para comparar parejo
    const dow = (t.getDay() + 6) % 7;
    const cut = new Date(pm); cut.setDate(pm.getDate() + dow);
    const prevToDay = items.reduce((a, i) => a + (i.type === 'gasto' && i.date >= prevStart && i.date <= ymd(cut) ? i.amount : 0), 0);
    return { start, end, days, total: days.reduce((a, d) => a + d.total, 0), prevTotal, prevToDay };
  }

  // Pagos de cada mes que todavía no se han anotado en el mes dado
  function pendingFixed(fixed, items, key) {
    const paid = new Set(items.filter(i => i.fixedId && i.date.slice(0, 7) === key).map(i => i.fixedId));
    return (fixed || []).filter(f => !paid.has(f.id));
  }

  // Cuánto terminaría gastando en el mes si sigue igual: lo ya gastado, más los pagos fijos que faltan,
  // más el gasto diario normal (sin contar pagos fijos) por los días que quedan.
  function projection(items, key, todayStr, fixed) {
    if (!todayStr || todayStr.slice(0, 7) !== key) return null;
    const day = Number(todayStr.slice(8, 10)), dim = daysInMonth(key);
    const cur = inMonth(items, key).filter(i => i.type === 'gasto');
    const gastos = cur.reduce((a, i) => a + i.amount, 0);
    const variable = cur.reduce((a, i) => a + (i.fixedId ? 0 : i.amount), 0);
    const pend = pendingFixed((fixed || []).filter(f => f.type === 'gasto'), items, key);
    const pendTotal = pend.reduce((a, f) => a + f.amount, 0);
    const varAvg = variable / day;
    return { day, dim, gastos, pendTotal, varAvg: Math.round(varAvg), proj: Math.round(gastos + pendTotal + varAvg * (dim - day)), reliable: day >= 7 };
  }

  // Frases sencillas sobre los últimos meses
  function historyInsights(months) {
    const withData = months.filter(m => m.gastos > 0);
    if (!withData.length) return null;
    const max = withData.reduce((a, m) => m.gastos > a.gastos ? m : a);
    const min = withData.reduce((a, m) => m.gastos < a.gastos ? m : a);
    const avg = Math.round(withData.reduce((a, m) => a + m.gastos, 0) / withData.length);
    return { max, min, avg, count: withData.length };
  }

  // Fondos (sobres): cada uno empieza con un saldo inicial; los ingresos que entran a él suman,
  // los gastos que salen de él restan, y los traslados pasan plata de un fondo a otro.
  function fundBalances(funds, items, transfers, todayStr) {
    const by = new Map((funds || []).map(f => [f.id, { id: f.id, balance: f.initial || 0, entra: 0, sale: 0, spent30: 0 }]));
    let from30 = null;
    if (todayStr) { const t = parseYmd(todayStr); t.setDate(t.getDate() - 29); from30 = ymd(t); }
    for (const i of items) {
      const r = i.fund && by.get(i.fund);
      if (!r) continue;
      if (i.type === 'ingreso') { r.balance += i.amount; r.entra += i.amount; }
      else { r.balance -= i.amount; r.sale += i.amount; if (from30 && i.date >= from30 && i.date <= todayStr) r.spent30 += i.amount; }
    }
    for (const t of transfers || []) {
      const a = by.get(t.from), b = by.get(t.to);
      if (a) a.balance -= t.amount;
      if (b) b.balance += t.amount;
    }
    const list = [...by.values()].map(r => ({ ...r, level: r.balance < 0 ? 'over' : r.spent30 && r.balance < r.spent30 / 4 ? 'warn' : 'ok' }));
    const total = list.reduce((a, r) => a + r.balance, 0);
    return { list, total, level: total < 0 ? 'over' : list.some(r => r.level !== 'ok') ? 'warn' : 'ok' };
  }
  // Fondo que se ofrece primero: el último usado con esa categoría; si no hay, uno con el mismo nombre; si no, el primero.
  function pickFund(funds, items, type, cat, catName) {
    if (!funds || !funds.length) return '';
    const ids = new Set(funds.map(f => f.id));
    let best = null;
    for (const i of items) if (i.cat === cat && i.type === type && i.fund && ids.has(i.fund) && (!best || i.ts > best.ts)) best = i;
    if (best) return best.fund;
    const same = funds.find(f => norm(f.name) === norm(catName));
    return same ? same.id : funds[0].id;
  }
  // Para corregir el saldo de un fondo a lo que de verdad tiene: el nuevo saldo inicial
  function initialFor(target, fund, items, transfers) {
    const now = fundBalances([fund], items, transfers).list[0].balance;
    return (fund.initial || 0) + (target - now);
  }


  // ---------- anotar hablando ----------
  // Entiende frases como "gasté veinte mil en mercado", "recibí $50.000 de mi hijo" o "pagué la luz 85 lucas".
  const NUM = { cero: 0, un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiun: 21, veintiuno: 21, veintiuna: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100, ciento: 100, doscientos: 200, doscientas: 200, trescientos: 300, trescientas: 300, cuatrocientos: 400, cuatrocientas: 400, quinientos: 500, quinientas: 500, seiscientos: 600, seiscientas: 600, setecientos: 700, setecientas: 700, ochocientos: 800, ochocientas: 800, novecientos: 900, novecientas: 900 };
  const THOUSAND = new Set(['mil', 'luca', 'lucas', 'k']), MILLION = new Set(['millon', 'millones', 'palo', 'palos']);
  const KEYWORDS = {
    mercado: 'mercado arroz huevo huevos leche pan carne pollo fruta frutas verdura verduras tienda supermercado comida almuerzo granos aceite papas queso cafe azucar panela',
    servicios: 'luz agua gas internet recibo recibos celular telefono energia factura',
    salud: 'droga drogas drogueria medicina medicinas medicamento medicamentos pastillas cita medico doctor eps farmacia odontologo examen examenes',
    transporte: 'bus buseta taxi uber pasaje pasajes transmilenio gasolina moto transporte',
    arriendo: 'arriendo renta alquiler',
    ropa: 'ropa zapatos camisa pantalon vestido blusa medias tenis',
    regalos: 'regalo regalos cumpleanos',
    iglesia: 'iglesia ofrenda ofrendas diezmo diezmos misa limosna parroquia',
    familia: 'hijo hija hijos hijas familia hermano hermana nieto nieta',
    pension: 'sueldo salario quincena'
  };
  const STOP = new Set(['en', 'de', 'del', 'para', 'por', 'la', 'el', 'los', 'las', 'un', 'una', 'unos', 'unas', 'y', 'pesos', 'peso', 'mi', 'mis', 'que', 'me', 'con', 'al', 'a']);
  const VERBS = new Set(['gaste', 'gasto', 'pague', 'pago', 'compre', 'compro', 'di', 'recibi', 'recibo', 'dieron', 'dio', 'pagaron', 'llego', 'llegaron', 'consignaron', 'consigno', 'mandaron', 'mando', 'giraron', 'regalaron', 'cobre', 'gane', 'ingreso', 'entraron', 'entro', 'salio', 'salieron', 'hoy', 'ayer', 'antier', 'anteayer']);
  function numToken(t) {
    const x = t.replace(/^\$/, '');
    if (/^\d{1,3}([.,]\d{3})+$/.test(x)) return Number(x.replace(/[.,]/g, ''));
    if (/^\d+[.,]\d{1,2}$/.test(x)) return Number(x.replace(',', '.'));
    if (/^\d+k$/.test(x)) return Number(x.slice(0, -1)) * 1000;
    if (/^\d+$/.test(x)) return Number(x);
    return null;
  }
  const isAmountWord = t => numToken(t) !== null || t in NUM || THOUSAND.has(t) || MILLION.has(t) || t === 'medio' || t === 'media';
  function amountOf(toks) {
    let total = 0, cur = 0, last = 1;
    for (const t of toks) {
      const n = numToken(t);
      if (n !== null) cur += n;
      else if (t in NUM) cur += NUM[t];
      else if (THOUSAND.has(t)) { cur = (cur || 1) * 1000; last = 1000; }
      else if (MILLION.has(t)) { total += (cur || 1) * 1e6; cur = 0; last = 1e6; }
      else if (t === 'medio' || t === 'media') cur += last > 1 ? last / 2 : 0;
    }
    return Math.round(total + cur);
  }
  function parseSpoken(text, cats, funds) {
    const raw = String(text || '').trim().split(/\s+/).filter(Boolean);
    const toks = raw.map(w => norm(w).replace(/[¿?¡!"“”.,;:]+$/g, '').replace(/^[¿¡"“”]+/, ''));
    // tramos de palabras que forman un número; se queda con el mayor
    const runs = [];
    for (let i = 0; i < toks.length; i++) {
      if (!isAmountWord(toks[i]) || THOUSAND.has(toks[i]) && toks[i] === 'k') continue;
      let j = i;
      while (j + 1 < toks.length && (isAmountWord(toks[j + 1]) || (toks[j + 1] === 'y' && j + 2 < toks.length && isAmountWord(toks[j + 2])))) j++;
      let k = j; while (k + 1 < toks.length && (toks[k + 1] === 'pesos' || toks[k + 1] === 'peso')) k++;
      const words = toks.slice(i, j + 1);
      const onlyArticle = words.length === 1 && (words[0] === 'un' || words[0] === 'una');
      if (!onlyArticle) runs.push({ i, j: k, value: amountOf(words) });
      i = k;
    }
    const best = runs.reduce((a, r) => (!a || r.value > a.value ? r : a), null);
    const amount = best && best.value >= 1 && best.value <= 999999999 ? best.value : 0;
    const t = ' ' + toks.join(' ') + ' ';
    let type = null;
    if (/ (recibi|recibo|ingreso|ingresaron|entraron|entro|cobre|gane) | me (dieron|dio|pagaron|pago|llego|llegaron|consignaron|consigno|mandaron|mando|giraron|regalaron) /.test(t)) type = 'ingreso';
    else if (/ (gaste|gasto|pague|pago|compre|compro|di|salio|salieron) /.test(t)) type = 'gasto';
    const offset = / (antier|anteayer|antes de ayer) /.test(t) ? -2 : / ayer /.test(t) ? -1 : 0;
    // fondo: "del fondo X", "de la alcancía", "sacado de X"
    let fund = '', fundSpan = null;
    for (const f of funds || []) {
      const fn = norm(f.name); if (fn.length < 3) continue;
      const m = new RegExp(' (?:de|del|desde|fondo|sobre|bolsillo)(?: (?:la|el|los|las|mi|mis|fondo|sobre))* ' + fn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' ').exec(t);
      if (m) { fund = f.id; const before = t.slice(0, m.index + 1).trim(); const a = before ? before.split(' ').length : 0; fundSpan = [a, a + m[0].trim().split(' ').length - 1]; break; }
    }
    // categoría: primero por su nombre, después por palabras típicas
    const tNoFund = fundSpan ? ' ' + toks.filter((_, k) => k < fundSpan[0] || k > fundSpan[1]).join(' ') + ' ' : t;
    const pool = (cats || []).filter(c => !c.hidden && (!type || c.type === type));
    let cat = null;
    for (const c of pool) { const cn = norm(c.name); if (tNoFund.includes(' ' + cn + ' ') || cn.split(' ').some(w => w.length >= 4 && tNoFund.includes(' ' + w + ' '))) { cat = c; break; } }
    if (!cat) for (const c of pool) { const kw = KEYWORDS[c.id]; if (kw && kw.split(' ').some(w => tNoFund.includes(' ' + w + ' '))) { cat = c; break; } }
    if (!type && cat) type = cat.type;
    // detalle: lo que se dijo después del monto (o antes, si el monto quedó al final)
    const skip = new Set(); if (best) for (let k = best.i; k <= best.j; k++) skip.add(k);
    if (fundSpan) for (let k = fundSpan[0]; k <= fundSpan[1]; k++) skip.add(k);
    const pick = (a, b) => { const out = []; for (let k = a; k < b; k++) if (!skip.has(k) && !VERBS.has(toks[k]) && !(toks[k] === 'antes' && toks[k + 1] === 'de')) out.push(k); while (out.length && STOP.has(toks[out[0]])) out.shift(); while (out.length && STOP.has(toks[out[out.length - 1]])) out.pop(); return out.map(k => raw[k].replace(/[.,;:!?]+$/, '')).join(' '); };
    let note = best ? pick(best.j + 1, toks.length) : '';
    if (!note && best) note = pick(0, best.i);
    if (cat && (norm(note) === norm(cat.name) || norm(note) === '')) note = '';
    return { amount, type, cat: cat ? cat.id : '', fund, note: note.slice(0, 120), offset, heard: String(text || '').trim() };
  }

  const api = { fundBalances, pickFund, initialFor, weekSummary, pendingFixed, projection, historyInsights, norm, searchItems, frequentNotes, ymd, parseYmd, addMonths, daysInMonth, inMonth, sum, byCategory, monthSummary, pctChange, lastMonths, budgetStatus, parseAmount, toCSV, validateBackup, parseSpoken };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else g.Calc = api;
})(typeof self !== 'undefined' ? self : this);
