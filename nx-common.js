/* Nexa × Sumig · Portal de Exportação — camada comum (dados, leitura de ZSD04/ZSALR, utilidades)
   Usada pelo index.html (carga das planilhas) e pelos módulos embarques.html e documentos.html.
   Dados ficam no IndexedDB do navegador (banco "nexa_exp"). */
(function () {
  'use strict';
  const NX = (window.NX = window.NX || {});

  /* ---------- utilidades ---------- */
  NX.esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  NX.norm = s => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
  NX.key = s => NX.norm(s).replace(/[^a-z0-9]/g, '');

  // número vindo do Excel: número, "1.234,56", "1234.56", "100-" (sinal à direita do SAP)
  NX.num = v => {
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    if (v == null) return 0;
    let s = String(v).trim();
    if (!s) return 0;
    let neg = false;
    if (/-$/.test(s)) { neg = true; s = s.slice(0, -1); }
    if (/^\(.*\)$/.test(s)) { neg = true; s = s.slice(1, -1); }
    s = s.replace(/[^\d.,-]/g, '');
    if (s.startsWith('-')) { neg = !neg; s = s.slice(1); }
    if (s.includes(',') && s.includes('.')) s = s.replace(/\./g, '').replace(',', '.');
    else if (s.includes(',')) s = s.replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    const n = parseFloat(s);
    return isNaN(n) ? 0 : (neg ? -n : n);
  };

  // data -> 'YYYY-MM-DD' (aceita Date, serial do Excel, dd.mm.aaaa, dd/mm/aaaa, aaaa-mm-dd)
  NX.date = v => {
    if (v == null || v === '') return '';
    const p2 = n => String(n).padStart(2, '0');
    if (v instanceof Date && !isNaN(v)) return v.getFullYear() + '-' + p2(v.getMonth() + 1) + '-' + p2(v.getDate());
    if (typeof v === 'number') {
      if (v > 20000 && v < 80000) { const d = new Date(Math.round((v - 25569) * 86400000)); return d.getUTCFullYear() + '-' + p2(d.getUTCMonth() + 1) + '-' + p2(d.getUTCDate()); }
      return '';
    }
    const s = String(v).trim();
    let m = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/);
    if (m) return m[3] + '-' + p2(m[2]) + '-' + p2(m[1]);
    m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return m[1] + '-' + m[2] + '-' + m[3];
    return '';
  };
  NX.fmtDate = iso => { if (!iso) return ''; const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '/' + m[2] + '/' + m[1] : String(iso); };
  NX.fmtN = (v, d = 2) => (v == null || v === '' || isNaN(v)) ? '' : Number(v).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  NX.today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  NX.ov10 = x => { const d = String(x == null ? '' : x).replace(/\D/g, ''); return d ? d.padStart(10, '0').slice(-10) : ''; };
  NX.ovShort = x => String(x || '').replace(/^0+/, '') || String(x || '');
  NX.mat10 = x => { const d = String(x == null ? '' : x).replace(/\D/g, ''); return d ? d.padStart(10, '0').slice(-10) : ''; };
  NX.round = (v, d) => { const f = Math.pow(10, d); return Math.round((v + Number.EPSILON) * f) / f; };

  /* ---------- IndexedDB ---------- */
  let _db = null;
  NX.db = () => _db || (_db = new Promise((res, rej) => {
    const r = indexedDB.open('nexa_exp', 1);
    r.onupgradeneeded = () => {
      const d = r.result;
      d.createObjectStore('nfs', { keyPath: 'k' });       // linhas da ZSD04 (acumulativo)
      d.createObjectStore('zsalr', { keyPath: 'k' });     // linhas da ZSALR (somente a última carga)
      d.createObjectStore('clientes', { keyPath: 'id' }); // cadastro de clientes
      d.createObjectStore('etapas', { keyPath: 'ov' });   // acompanhamento (Nexa) por OV
      d.createObjectStore('meta');                        // chaves soltas (configurações, rascunho, resumo das cargas)
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
  NX.all = async st => { const d = await NX.db(); return new Promise((res, rej) => { const q = d.transaction(st).objectStore(st).getAll(); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); };
  NX.get = async (st, k) => { const d = await NX.db(); return new Promise(res => { const q = d.transaction(st).objectStore(st).get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(undefined); }); };
  NX.put = async (st, recs) => { const d = await NX.db(); const arr = Array.isArray(recs) ? recs : [recs]; return new Promise((res, rej) => { const t = d.transaction(st, 'readwrite'); const s = t.objectStore(st); arr.forEach(r => s.put(r)); t.oncomplete = () => res(); t.onerror = () => rej(t.error); }); };
  NX.putMeta = async (k, v) => { const d = await NX.db(); return new Promise((res, rej) => { const t = d.transaction('meta', 'readwrite'); t.objectStore('meta').put(v, k); t.oncomplete = () => res(); t.onerror = () => rej(t.error); }); };
  NX.getMeta = k => NX.get('meta', k);
  NX.del = async (st, k) => { const d = await NX.db(); return new Promise(res => { const t = d.transaction(st, 'readwrite'); t.objectStore(st).delete(k); t.oncomplete = () => res(); t.onerror = () => res(); }); };
  NX.clear = async st => { const d = await NX.db(); return new Promise(res => { const t = d.transaction(st, 'readwrite'); t.objectStore(st).clear(); t.oncomplete = () => res(); t.onerror = () => res(); }); };

  /* ---------- avisos entre módulos ---------- */
  let _bc = null;
  try { _bc = new BroadcastChannel('nexa_exp'); } catch (e) { }
  NX.notify = type => { try { _bc && _bc.postMessage({ type }); } catch (e) { } try { window.parent !== window && window.parent.postMessage({ nx: type }, '*'); } catch (e) { } };
  NX.onChange = fn => {
    try { _bc && _bc.addEventListener('message', e => e.data && e.data.type && fn(e.data.type)); } catch (e) { }
    addEventListener('message', e => { if (e.data && e.data.nx) fn(e.data.nx); });
  };

  /* ---------- leitura de planilhas ---------- */
  NX.readRows = file => new Promise((res, rej) => {
    if (typeof XLSX === 'undefined') return rej(new Error('Leitor de Excel não carregou (xlsx.full.min.js).'));
    const fr = new FileReader();
    fr.onload = () => {
      try {
        const wb = XLSX.read(new Uint8Array(fr.result), { type: 'array', cellDates: true });
        let best = null;
        wb.SheetNames.forEach(n => {
          const rows = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: '' });
          if (!best || rows.length > best.rows.length) best = { name: n, rows };
        });
        res(best ? best.rows : []);
      } catch (e) { rej(e); }
    };
    fr.onerror = () => rej(fr.error);
    fr.readAsArrayBuffer(file);
  });

  // localiza colunas pelo nome do cabeçalho (sem acento/símbolos); 1º igualdade, depois "começa com"
  function mapCols(hdr, spec) {
    const h = hdr.map(NX.key); const out = {};
    for (const f in spec) {
      const cands = spec[f].map(NX.key); let idx = -1;
      for (const c of cands) { idx = h.indexOf(c); if (idx >= 0) break; }
      if (idx < 0) for (const c of cands) { idx = h.findIndex(x => x && x.startsWith(c)); if (idx >= 0) break; }
      out[f] = idx;
    }
    return out;
  }
  function findHeader(rows, need) {
    for (let i = 0; i < Math.min(rows.length, 15); i++) {
      const h = (rows[i] || []).map(NX.key);
      if (need.every(group => group.some(g => h.some(x => x === NX.key(g) || x.startsWith(NX.key(g)))))) return i;
    }
    return -1;
  }

  // ZSD04 — NFs de exportação (uma linha por item da NF)
  NX.parseZSD04 = rows => {
    const hi = findHeader(rows, [['Nro NFe', 'Nr NFe', 'NFe', 'Nota Fiscal', 'NF'], ['Material']]);
    if (hi < 0) throw new Error('Não achei o cabeçalho da ZSD04 (colunas "Nro NFe" e "Material").');
    const c = mapCols(rows[hi], {
      data: ['Data NF', 'Data Emissão', 'Dt NF', 'Data'], ov: ['OrdemVendas', 'Ordem de Vendas', 'Ordem Vendas', 'Pedido', 'OV'],
      nf: ['Nro NFe', 'Nr NFe', 'Nro NF', 'Nº NFe', 'NFe', 'Nota Fiscal'], mat: ['Material', 'Nº material'],
      qty: ['Quantidade', 'Qtde', 'Qtd'], unit: ['Valor Unitário', 'Vlr Unitário', 'Valor Unit'], val: ['Valor Líquido', 'Vlr Líquido'],
      lin: ['Lin', 'Item', 'Itm'], cli: ['Cliente', 'Nome do Cliente', 'Nome Cliente'], canc: ['Canc', 'Cancelado', 'Cancelada'],
      desc: ['Descrição', 'Descrição do material', 'Denominação', 'Texto breve'],
      nome: ['Nome do Cliente', 'Nome Cliente', 'Nome do Importador', 'Importador', 'Razão Social', 'Nome do Recebedor', 'Nome do Emissor', 'Nome 1']
    });
    // colunas K, L e M quando o cabeçalho não casar
    if (c.qty < 0) c.qty = 10; if (c.unit < 0) c.unit = 11; if (c.val < 0) c.val = 12;
    const lines = []; let skippedCanc = 0;
    for (let r = hi + 1; r < rows.length; r++) {
      const row = rows[r] || [];
      const nf = String(row[c.nf] == null ? '' : row[c.nf]).trim();
      const ov = NX.ov10(row[c.ov]); const mat = NX.mat10(row[c.mat]);
      if (!nf || !ov || !mat) continue; // linha de total / vazia
      if (c.canc >= 0 && String(row[c.canc] || '').trim()) { skippedCanc++; continue; }
      const lin = c.lin >= 0 ? String(row[c.lin] == null ? '' : row[c.lin]).replace(/\D/g, '').replace(/^0+/, '') || String(r) : String(r);
      lines.push({
        k: nf + '|' + ov + '|' + lin, nf, ov, lin, mat, data: NX.date(row[c.data]),
        qty: NX.num(row[c.qty]), unitBRL: NX.num(row[c.unit]), usd: NX.num(row[c.val]),
        cli: String(row[c.cli] == null ? '' : row[c.cli]).trim(), desc: c.desc >= 0 ? String(row[c.desc] == null ? '' : row[c.desc]).trim() : '',
        nome: (() => { const v = c.nome >= 0 ? String(row[c.nome] == null ? '' : row[c.nome]).trim() : ''; return /^\d*$/.test(v) ? '' : v; })()
      });
    }
    return { lines, canceladas: skippedCanc, cols: c };
  };

  // ZSALR — carteira de pedidos (uma linha por item da OV)
  NX.parseZSALR = rows => {
    const hi = findHeader(rows, [['Pedido', 'OV'], ['Saldo Pendente', 'Saldo'], ['Qtde OV', 'Qtde']]);
    if (hi < 0) throw new Error('Não achei o cabeçalho da ZSALR (colunas "Pedido", "Qtde OV" e "Saldo Pendente").');
    const c = mapCols(rows[hi], {
      mat: ['PRODUTO', 'Material'], desc: ['Texto item da ordem', 'Texto item', 'Descrição'], qty: ['Qtde OV', 'Qtde'], saldo: ['Saldo Pendente', 'Saldo'],
      status: ['Status'], val: ['Valor líquido', 'Valor Liquido'], ov: ['Pedido', 'OV'], item: ['Item', 'Itm'], dped: ['Data Pedido'],
      rem: ['Remessa Desejada', 'Data Remessa'], cli: ['Nome do Cliente', 'Nome Cliente', 'Cliente'], inco: ['Incoterm']
    });
    const lines = [];
    for (let r = hi + 1; r < rows.length; r++) {
      const row = rows[r] || [];
      const ov = NX.ov10(row[c.ov]); const item = String(row[c.item] == null ? '' : row[c.item]).replace(/\D/g, '').replace(/^0+/, '');
      if (!ov || !item) continue; // última linha (total)
      const qty = NX.num(row[c.qty]); const saldo = NX.num(row[c.saldo]);
      let st = String(row[c.status] == null ? '' : row[c.status]).trim().toUpperCase().charAt(0);
      if (!/[ABC]/.test(st)) st = saldo <= 0 ? 'C' : (saldo < qty ? 'B' : 'A');
      lines.push({
        k: ov + '|' + item, ov, item, mat: NX.mat10(row[c.mat]), desc: String(row[c.desc] == null ? '' : row[c.desc]).trim(), qty, saldo, st,
        usd: NX.num(row[c.val]), dped: NX.date(row[c.dped]), rem: NX.date(row[c.rem]), cli: String(row[c.cli] == null ? '' : row[c.cli]).trim(),
        inco: String(row[c.inco] == null ? '' : row[c.inco]).trim()
      });
    }
    return { lines, cols: c };
  };

  /* ---------- cargas ---------- */
  NX.saveZSD04 = async (lines) => {
    await NX.put('nfs', lines);
    const all = await NX.all('nfs');
    const nfs = new Set(all.map(l => l.nf));
    const info = { at: new Date().toISOString(), lines: all.length, nfs: nfs.size, novas: lines.length };
    await NX.putMeta('zsd04', info); NX.notify('data'); return info;
  };
  NX.saveZSALR = async (lines) => {
    await NX.clear('zsalr'); await NX.put('zsalr', lines);
    const info = { at: new Date().toISOString(), lines: lines.length, ovs: new Set(lines.map(l => l.ov)).size };
    await NX.putMeta('zsalr', info); NX.notify('data'); return info;
  };

  /* ---------- visões calculadas ---------- */
  // NFs agrupadas (uma linha por NF)
  NX.groupNFs = nfLines => {
    const m = new Map();
    nfLines.forEach(l => {
      let g = m.get(l.nf);
      if (!g) { g = { nf: l.nf, data: l.data, cli: l.cli, nome: l.nome || '', ovs: new Set(), n: 0, usd: 0, qty: 0 }; m.set(l.nf, g); }
      if (!g.nome && l.nome) g.nome = l.nome;
      g.n++; g.usd += l.usd; g.qty += l.qty; g.ovs.add(l.ov); if (!g.cli && l.cli) g.cli = l.cli; if (l.data && (!g.data || l.data > g.data)) g.data = l.data;
    });
    return [...m.values()].map(g => (g.ovs = [...g.ovs], g)).sort((a, b) => (b.data || '').localeCompare(a.data || '') || String(b.nf).localeCompare(String(a.nf), 'pt', { numeric: true }));
  };

  // Nome do importador de cada NF: coluna de nome da ZSD04 → nome do cliente na ZSALR (pela OV) → razão social do cadastro → código.
  // g.imp = nome exibido · g.busca = tudo que vale para pesquisar (código, nomes, razão social)
  NX.resolveNomes = async groups => {
    const zs = await NX.all('zsalr').catch(() => []), cl = await NX.all('clientes').catch(() => []);
    const byOV = new Map(); zs.forEach(z => { if (z.cli && !byOV.has(z.ov)) byOV.set(z.ov, z.cli); });
    const reg = new Map(); cl.forEach(c => { if (c.nome) reg.set(NX.key(c.nome), c); });
    groups.forEach(g => {
      const zov = g.ovs.map(o => byOV.get(o)).find(Boolean) || '';
      const r = reg.get(NX.key(g.cli)), razao = r && r.razao ? r.razao : '';
      g.imp = g.nome || zov || razao || g.cli || '';
      g.busca = [g.cli, g.nome, zov, razao].filter(Boolean).join(' ');
    });
    return groups;
  };

  // OVs: cruza ZSALR (carteira) com ZSD04 (NFs)
  NX.buildOVs = (zsalr, nfLines) => {
    const byOV = new Map();
    const get = ov => { let o = byOV.get(ov); if (!o) { o = { ov, cli: '', inco: '', dped: '', rem: '', itens: [], nfs: new Map(), usdNF: 0, usdPend: 0 }; byOV.set(ov, o); } return o; };
    const nfByKey = new Map();
    nfLines.forEach(l => { const k = l.ov + '|' + l.lin; (nfByKey.get(k) || nfByKey.set(k, []).get(k)).push(l); });
    zsalr.forEach(z => {
      const o = get(z.ov);
      if (!o.cli && z.cli) o.cli = z.cli; if (!o.inco && z.inco) o.inco = z.inco;
      if (z.dped && (!o.dped || z.dped < o.dped)) o.dped = z.dped;
      const nfl = nfByKey.get(z.ov + '|' + z.item) || [];
      const qtdNF = nfl.reduce((a, b) => a + b.qty, 0);
      // C / B sem NF carregada => "NF não carregada"
      let eff = z.st; if ((z.st === 'B' || z.st === 'C') && !nfl.length) eff = 'N';
      o.itens.push({ item: z.item, mat: z.mat, desc: z.desc, qty: z.qty, saldo: z.saldo, st: z.st, eff, rem: z.rem, usdPend: z.st === 'C' ? 0 : z.usd, nfs: nfl.map(x => x.nf), qtdNF });
      if (z.st !== 'C') { o.usdPend += z.usd; if (z.rem && (!o.rem || z.rem < o.rem)) o.rem = z.rem; }
    });
    nfLines.forEach(l => {
      const o = get(l.ov); if (!o.cli && l.cli) o.cli = l.cli;
      let n = o.nfs.get(l.nf); if (!n) { n = { nf: l.nf, data: l.data, usd: 0, n: 0 }; o.nfs.set(l.nf, n); }
      n.usd += l.usd; n.n++; o.usdNF += l.usd;
    });
    return [...byOV.values()].map(o => {
      o.nfs = [...o.nfs.values()].sort((a, b) => (a.data || '').localeCompare(b.data || ''));
      o.lastNF = o.nfs.length ? o.nfs[o.nfs.length - 1].data : '';
      const abertas = o.itens.filter(i => i.st !== 'C').length;
      const comNF = o.nfs.length > 0;
      const semNF = o.itens.some(i => i.eff === 'N');
      if (!o.itens.length) o.sit = 'Faturado';                       // só existe na ZSD04
      else if (!comNF && o.itens.every(i => i.st === 'A')) o.sit = 'Aguardando faturamento';
      else if (abertas === 0 && !semNF) o.sit = 'Faturado';
      else if (abertas === 0 && semNF) o.sit = 'NF não carregada';
      else if (comNF) o.sit = 'Faturado parcial';
      else o.sit = semNF ? 'NF não carregada' : 'Aguardando faturamento';
      return o;
    });
  };
})();
