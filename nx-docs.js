/* Nexa × Sumig — modelos dos documentos (Invoice e Packing List): textos por idioma, HTML (tela/PDF) e Excel */
(function () {
  'use strict';
  const D = (window.NXDocs = {});
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- textos por idioma ---------- */
  D.LANGS = {
    es: {
      name: 'Español', inv: 'FACTURA COMERCIAL', pack: 'LISTA DE EMPAQUE', to: 'A:', cons: 'CONSIGNEE:', qty: 'CTD', code: 'CODIGO', order: 'PEDIDO', ncm: 'NCM',
      desc: 'PRODUCTO DESCRIPCION', unitP: 'PRECIO UNIT US$', totV: 'VALOR EN US$ TOTAL', sub: 'SUB-TOTAL US$', frt: 'FLETE US$', tot: 'TOTAL US$',
      inco: 'Incoterm', orig: 'País de Origen', load: 'Local de Carga', unl: 'Local de Descarga', via: 'Via', pay: 'Condiciones de Pago', bank: 'Instrucciones de Pago',
      nU: 'PESO NETO UNIT.', nT: 'PESO NETO TOTAL', pk: 'BULTOS', total: 'TOTAL', marks: 'Marcas', nW: 'Peso Neto (KG)', gW: 'Peso Bruto (KG)', cub: 'Cubaje (M3)', emp: 'EMPAQUE',
      no: 'Nº', date: 'Fecha', defOrig: 'BRASIL', months: ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'],
      dateLine: (c, m, d, y) => `${c.toUpperCase()}, ${m} ${d}, ${y}.`, loc: 'pt-BR', vias: ['AEREA', 'MARITIMA', 'TERRESTRE']
    },
    en: {
      name: 'English', inv: 'COMMERCIAL INVOICE', pack: 'PACKING LIST', to: 'TO:', cons: 'CONSIGNEE:', qty: 'QTY', code: 'CODE', order: 'ORDER', ncm: 'HS/NCM',
      desc: 'PRODUCT DESCRIPTION', unitP: 'UNIT PRICE US$', totV: 'TOTAL VALUE US$', sub: 'SUBTOTAL US$', frt: 'FREIGHT US$', tot: 'TOTAL US$',
      inco: 'Incoterm', orig: 'Country of Origin', load: 'Place of Loading', unl: 'Place of Discharge', via: 'Via', pay: 'Payment Terms', bank: 'Payment Instructions',
      nU: 'UNIT NET WEIGHT', nT: 'TOTAL NET WEIGHT', pk: 'PACKAGES', total: 'TOTAL', marks: 'Marks', nW: 'Net Weight (KG)', gW: 'Gross Weight (KG)', cub: 'Volume (M3)', emp: 'PACKING',
      no: 'No.', date: 'Date', defOrig: 'BRAZIL', months: ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'],
      dateLine: (c, m, d, y) => `${c.toUpperCase()}, ${m} ${d}, ${y}.`, loc: 'en-US', vias: ['AIR', 'SEA', 'ROAD']
    },
    fr: {
      name: 'Français', inv: 'FACTURE COMMERCIALE', pack: 'LISTE DE COLISAGE', to: 'À :', cons: 'CONSIGNATAIRE :', qty: 'QTÉ', code: 'CODE', order: 'COMMANDE', ncm: 'NCM',
      desc: 'DESCRIPTION DU PRODUIT', unitP: 'PRIX UNIT. US$', totV: 'VALEUR TOTALE US$', sub: 'SOUS-TOTAL US$', frt: 'FRET US$', tot: 'TOTAL US$',
      inco: 'Incoterm', orig: "Pays d'origine", load: 'Lieu de chargement', unl: 'Lieu de déchargement', via: 'Voie', pay: 'Conditions de paiement', bank: 'Instructions de paiement',
      nU: 'POIDS NET UNIT.', nT: 'POIDS NET TOTAL', pk: 'COLIS', total: 'TOTAL', marks: 'Marques', nW: 'Poids net (KG)', gW: 'Poids brut (KG)', cub: 'Volume (M3)', emp: 'EMBALLAGE',
      no: 'N°', date: 'Date', defOrig: 'BRÉSIL', months: ['JANVIER', 'FÉVRIER', 'MARS', 'AVRIL', 'MAI', 'JUIN', 'JUILLET', 'AOÛT', 'SEPTEMBRE', 'OCTOBRE', 'NOVEMBRE', 'DÉCEMBRE'],
      dateLine: (c, m, d, y) => `${c.toUpperCase()}, le ${d} ${m.toLowerCase()} ${y}.`, loc: 'pt-BR', vias: ['AÉRIENNE', 'MARITIME', 'ROUTIÈRE']
    },
    pt: {
      name: 'Português', inv: 'FATURA COMERCIAL', pack: 'LISTA DE EMBALAGEM', to: 'PARA:', cons: 'CONSIGNATÁRIO:', qty: 'QTD', code: 'CÓDIGO', order: 'PEDIDO', ncm: 'NCM',
      desc: 'DESCRIÇÃO DO PRODUTO', unitP: 'PREÇO UNIT. US$', totV: 'VALOR TOTAL US$', sub: 'SUBTOTAL US$', frt: 'FRETE US$', tot: 'TOTAL US$',
      inco: 'Incoterm', orig: 'País de origem', load: 'Local de carga', unl: 'Local de descarga', via: 'Via', pay: 'Condição de pagamento', bank: 'Instruções de pagamento',
      nU: 'PESO LÍQ. UNIT.', nT: 'PESO LÍQ. TOTAL', pk: 'VOLUMES', total: 'TOTAL', marks: 'Marcas', nW: 'Peso líquido (KG)', gW: 'Peso bruto (KG)', cub: 'Cubagem (M³)', emp: 'EMBALAGEM',
      no: 'Nº', date: 'Data', defOrig: 'BRASIL', months: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
      dateLine: (c, m, d, y) => `${c}, ${d} de ${m} de ${y}.`, loc: 'pt-BR', vias: ['AÉREA', 'MARÍTIMA', 'RODOVIÁRIA']
    }
  };
  D.dateLine = (city, iso, lang) => {
    const L = D.LANGS[lang] || D.LANGS.es; const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/); if (!m) return '';
    return L.dateLine(city || '', L.months[+m[2] - 1], m[3], m[1]);
  };
  D.num = (d, v, dec) => (v == null || v === '' || isNaN(v)) ? '' : Number(v).toLocaleString((D.LANGS[d.lang] || D.LANGS.es).loc, { minimumFractionDigits: dec, maximumFractionDigits: dec });
  D.qty = (d, v) => Number.isInteger(v) ? String(v) : D.num(d, v, 3);
  D.unitPrice = (d, v) => { // 2 casas; mostra até 4 quando o preço unitário exato precisa
    const r4 = Math.round(v * 10000) / 10000; let dec = 2;
    if (Math.abs(r4 * 100 - Math.round(r4 * 100)) > 1e-6) dec = Math.abs(r4 * 1000 - Math.round(r4 * 1000)) > 1e-6 ? 4 : 3;
    return D.num(d, v, dec);
  };
  D.wUnit = (d, v) => { // peso unitário: 3 casas, até 5 se necessário
    if (v == null) return '—'; const r = Math.round(v * 1e5) / 1e5; let dec = 3;
    if (Math.abs(r * 1000 - Math.round(r * 1000)) > 1e-7) dec = Math.abs(r * 10000 - Math.round(r * 10000)) > 1e-7 ? 5 : 4;
    return D.num(d, v, dec);
  };

  /* ---------- HTML (tela, miniatura e PDF) ---------- */
  D.css = `
.paper{--ink:#1b1e24;--mut:#667085;--line:#dde1e7;--acc:#c1121f;width:210mm;min-height:297mm;padding:11mm 12mm 10mm;background:#fff;color:var(--ink);font:9.2pt/1.38 'Manrope','Segoe UI',Arial,sans-serif;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.paper *{box-sizing:border-box}
.paper .ph{display:flex;justify-content:space-between;align-items:flex-start;gap:10mm;padding-bottom:4mm;border-bottom:.9mm solid var(--acc)}
.paper .ph img{height:13mm;display:block}
.paper .iss{margin-top:2mm;font-size:7.8pt;color:var(--mut);line-height:1.45}.paper .iss b{color:var(--ink);font-size:8.4pt;display:block}
.paper .ti{text-align:right}
.paper .ti h1{margin:0;font-size:17pt;letter-spacing:.005em;font-weight:800;line-height:1.1}
.paper .ti .no{margin-top:2.2mm;display:inline-block;background:var(--ink);color:#fff;padding:1mm 3.6mm;border-radius:1.3mm;font-weight:700;font-size:10pt}
.paper .ti .dt{margin-top:1.8mm;color:var(--mut);font-size:8.4pt}
.paper .pt{display:flex;gap:5mm;margin:4mm 0 3.5mm}
.paper .pt>div{flex:1;border:.25mm solid var(--line);border-radius:1.6mm;padding:2.1mm 3.2mm;min-height:14mm}
.paper .pt .k{font-size:6.8pt;letter-spacing:.14em;font-weight:800;color:var(--mut);margin-bottom:1mm}
.paper .pt .n{font-weight:800;font-size:9.8pt}
.paper .pt .a{color:#3f4552;white-space:pre-line;font-size:8.4pt}
.paper table.it{width:100%;border-collapse:collapse;font-size:8pt}
.paper table.it thead{display:table-header-group}
.paper table.it th{background:#eef0f3;color:#2b3039;font-size:6.8pt;letter-spacing:.07em;font-weight:800;text-align:left;padding:1.8mm 2mm;border-top:.3mm solid #c9ced6;border-bottom:.3mm solid #c9ced6}
.paper table.it td{padding:1.15mm 2mm;border-bottom:.2mm solid var(--line);vertical-align:top}
.paper table.it tbody tr:nth-child(even) td{background:#fafbfc}
.paper table.it tr{page-break-inside:avoid;break-inside:avoid}
.paper table.it .r{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.paper table.it .c{text-align:center;white-space:nowrap}
.paper table.it .cd{white-space:nowrap;font-variant-numeric:tabular-nums}
.paper table.it tfoot td{border-bottom:0;border-top:.35mm solid #c9ced6;font-weight:800;background:#f5f6f8}
.paper .tot{margin:2.4mm 0 0 auto;width:80mm;font-size:8.8pt;page-break-inside:avoid;break-inside:avoid}
.paper .tot div{display:flex;justify-content:space-between;padding:1.3mm 2.4mm;border-bottom:.2mm solid var(--line)}
.paper .tot div b{font-variant-numeric:tabular-nums}
.paper .tot div.g{background:var(--ink);color:#fff;font-weight:800;font-size:10pt;border-radius:1.4mm;margin-top:1.6mm;padding:2.1mm 2.6mm;border:0}
.paper .info{display:flex;gap:5mm;margin-top:4mm;page-break-inside:avoid;break-inside:avoid;align-items:flex-start}
.paper .info>div{flex:1}.paper .info>div.nar{flex:.85}
.paper .kv{border:.25mm solid var(--line);border-radius:1.6mm;overflow:hidden}
.paper .kv .row{display:flex;border-bottom:.2mm solid var(--line)}.paper .kv .row:last-child{border-bottom:0}
.paper .kv .k{width:33mm;background:#f5f6f8;padding:1.3mm 2.4mm;font-size:7.4pt;font-weight:700;color:#4b5260;flex:none}
.paper .kv .v{padding:1.3mm 2.4mm;flex:1;white-space:pre-line;font-size:8.2pt;min-height:5.6mm;overflow-wrap:anywhere}
.paper .ft{margin-top:5mm;page-break-inside:avoid;break-inside:avoid;font-size:8.2pt;display:flex;justify-content:space-between;align-items:flex-end;gap:10mm}
.paper .ft .co{font-weight:800}
.paper .ft .sg{width:64mm;border-top:.3mm solid var(--ink);padding-top:1.4mm;font-weight:700;margin-bottom:0;text-align:center;margin-top:9mm}
.paper.dense table.it{font-size:7.6pt}.paper.dense table.it td{padding:.8mm 1.8mm}.paper.dense table.it th{padding:1.4mm 1.8mm}.paper.dense .pt{margin:3mm 0 2.6mm}.paper.dense .pt>div{min-height:11mm;padding:1.6mm 3mm}.paper.dense .info{margin-top:3mm}.paper.dense .kv .k,.paper.dense .kv .v{padding-top:1mm;padding-bottom:1mm}.paper.dense .ft{margin-top:3.5mm}.paper.dense .tot{margin-top:2mm}.paper.dense .tot div{padding:.9mm 2.4mm}.paper.dense .tot div.g{padding:1.5mm 2.6mm}
.paper .empty{color:#98a1b0;text-align:center;padding:8mm 0!important}`;

  const bankRow = (d, L) => d.bank ? `<div class="row"><div class="k">${E(L.bank)}</div><div class="v">${E(d.bank)}</div></div>` : '';
  function head(d, kind) {
    const L = d.L, I = d.issuer;
    return `<div class="ph"><div><img src="${NX_LOGOS.sumig}" alt="Sumig"><div class="iss"><b>${E(I.name)}</b>${I.addr.map(E).join('<br>')}${I.tel ? '<br>' + E(I.tel) : ''}</div></div>
      <div class="ti"><h1>${E(kind === 'inv' ? L.inv : L.pack)}</h1><div class="no">${E(L.no)} ${E(d.no || '—')}</div><div class="dt">${E(L.date)}: ${E(d.dateShort)}</div></div></div>
      <div class="pt"><div><div class="k">${E(L.to.toUpperCase())}</div><div class="n">${E(d.client.name || '—')}</div><div class="a">${E(d.client.addr.join('\n'))}</div></div>${kind === 'pack' ? `<div><div class="k">${E(L.cons.toUpperCase())}</div><div class="a">${E(d.consignee)}</div></div>` : ''}</div>`;
  }
  const foot = d => `<div class="ft"><div><div class="co">${E(d.issuer.name)}</div><div>${E(d.dateLine)}</div></div><div class="sg">${E(d.signer)}</div></div>`;

  D.paperHTML = (kind, d) => {
    const L = d.L; const nc = d.showNcm; let h = `<div class="paper${d.items.length > 11 ? ' dense' : ''}">${head(d, kind)}`;
    if (kind === 'inv') {
      h += `<table class="it"><thead><tr><th class="c">${L.qty}</th><th>${L.code}</th>${nc ? `<th>${L.ncm}</th>` : ''}<th>${L.order}</th><th>${L.desc}</th><th class="r">${L.unitP}</th><th class="r">${L.totV}</th></tr></thead><tbody>`;
      h += d.items.length ? d.items.map(i => `<tr><td class="c">${D.qty(d, i.qty)} UN</td><td class="cd">${E(i.code)}</td>${nc ? `<td class="cd">${E(i.ncm)}</td>` : ''}<td class="cd">${E(i.pedido)}</td><td>${E(i.desc)}</td><td class="r">${D.unitPrice(d, i.unit)}</td><td class="r">${D.num(d, i.usd, 2)}</td></tr>`).join('') : `<tr><td class="empty" colspan="${nc ? 7 : 6}">—</td></tr>`;
      h += `</tbody></table><div class="tot"><div><span>${L.sub}</span><b>${D.num(d, d.sub, 2)}</b></div><div><span>${L.frt}</span><b>${D.num(d, d.freight, 2)}</b></div><div class="g"><span>${L.tot}</span><b>${D.num(d, d.total, 2)}</b></div></div>`;
      h += `<div class="info"><div><div class="kv">
        <div class="row"><div class="k">${L.inco}</div><div class="v">${E(d.incoterm)}</div></div><div class="row"><div class="k">${L.orig}</div><div class="v">${E(d.origin)}</div></div>
        <div class="row"><div class="k">${L.load}</div><div class="v">${E(d.loadPlace)}</div></div><div class="row"><div class="k">${L.unl}</div><div class="v">${E(d.unloadPlace)}</div></div>
        <div class="row"><div class="k">${L.via}</div><div class="v">${E(d.via)}</div></div><div class="row"><div class="k">${L.pay}</div><div class="v">${E(d.pay)}</div></div>${bankRow(d, L)}</div></div>
        <div class="nar"><div class="kv"><div class="row"><div class="k">${L.nW}</div><div class="v"><b>${D.num(d, d.net, 3)}</b></div></div><div class="row"><div class="k">${L.gW}</div><div class="v"><b>${d.gross > 0 ? D.num(d, d.gross, 3) : ''}</b></div></div>
        <div class="row"><div class="k">${L.cub}</div><div class="v">${d.cubage > 0 ? D.num(d, d.cubage, 4) : ''}</div></div><div class="row"><div class="k">${L.emp}</div><div class="v">${E(d.dims)}</div></div></div></div></div>`;
    } else {
      h += `<table class="it"><thead><tr><th>${L.code}</th><th class="c">${L.qty}</th><th>${L.desc}</th><th class="r">${L.nU}</th><th class="r">${L.nT}</th><th>${L.pk}</th></tr></thead><tbody>`;
      h += d.items.length ? d.items.map(i => `<tr><td class="cd">${E(i.code)}</td><td class="c">${D.qty(d, i.qty)} UN</td><td>${E(i.desc)}</td><td class="r">${D.wUnit(d, i.unitNet)}</td><td class="r">${i.unitNet == null ? '—' : D.num(d, i.netTot, 3)}</td><td>${E(i.bultos)}</td></tr>`).join('') : `<tr><td class="empty" colspan="6">—</td></tr>`;
      h += `</tbody><tfoot><tr><td>${L.total}</td><td class="c">${D.qty(d, d.qtyTot)} UN</td><td></td><td></td><td class="r">${D.num(d, d.net, 3)}</td><td></td></tr></tfoot></table>`;
      h += `<div class="info"><div><div class="kv"><div class="row"><div class="k">${L.marks}</div><div class="v">${E(d.marks)}</div></div>
        <div class="row"><div class="k">${L.nW}</div><div class="v"><b>${D.num(d, d.net, 3)}</b></div></div><div class="row"><div class="k">${L.gW}</div><div class="v"><b>${d.gross > 0 ? D.num(d, d.gross, 3) : ''}</b></div></div>
        <div class="row"><div class="k">${L.cub}</div><div class="v">${d.cubage > 0 ? D.num(d, d.cubage, 4) : ''}</div></div><div class="row"><div class="k">${L.emp}</div><div class="v">${E(d.dims)}</div></div></div></div></div>`;
    }
    return h + foot(d) + '</div>';
  };

  // página completa para impressão / "Salvar como PDF"
  D.printPage = (kind, d) => `<!doctype html><html><head><meta charset="utf-8"><title>${E((kind === 'inv' ? d.L.inv : d.L.pack) + ' ' + (d.no || ''))}</title>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700;800&display=swap" rel="stylesheet">
<style>@page{size:A4;margin:9mm 0 9mm}html,body{margin:0;background:#fff}${D.css}
.paper{width:auto;min-height:0;padding:0 12mm}</style></head><body>${D.paperHTML(kind, d)}</body></html>`;

  /* ---------- Excel (ExcelJS) ---------- */
  const thin = { style: 'thin', color: { argb: 'FFC9CED6' } };
  const BORD = { top: thin, left: thin, bottom: thin, right: thin };
  const FONT = (o) => Object.assign({ name: 'Arial', size: 9, color: { argb: 'FF1B1E24' } }, o || {});
  function sheetBase(wb, name, widths) {
    const ws = wb.addWorksheet(name, { views: [{ showGridLines: false }], pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0, horizontalCentered: true, margins: { left: .4, right: .4, top: .5, bottom: .5, header: .2, footer: .2 } } });
    ws.columns = widths.map(w => ({ width: w }));
    return ws;
  }
  function headBlock(wb, ws, d, kind, n) {
    const L = d.L; const id = wb.addImage({ base64: NX_LOGOS.sumig, extension: 'png' });
    ws.addImage(id, { tl: { col: 0, row: 0 }, ext: { width: 190, height: 60 } });
    ws.mergeCells(1, Math.max(2, n - 2), 1, n); const t = ws.getCell(1, Math.max(2, n - 2)); t.value = kind === 'inv' ? L.inv : L.pack; t.font = FONT({ size: 16, bold: true }); t.alignment = { horizontal: 'right', vertical: 'middle' };
    ws.mergeCells(2, Math.max(2, n - 2), 2, n); const t2 = ws.getCell(2, Math.max(2, n - 2)); t2.value = `${L.no} ${d.no || ''}`; t2.font = FONT({ size: 11, bold: true }); t2.alignment = { horizontal: 'right' };
    ws.mergeCells(3, Math.max(2, n - 2), 3, n); const t3 = ws.getCell(3, Math.max(2, n - 2)); t3.value = `${L.date}: ${d.dateShort}`; t3.font = FONT({ color: { argb: 'FF667085' } }); t3.alignment = { horizontal: 'right' };
    for (let r = 1; r <= 4; r++) ws.getRow(r).height = 17;
    let r = 5; const iss = [[d.issuer.name, true]].concat(d.issuer.addr.map(a => [a, false])).concat(d.issuer.tel ? [[d.issuer.tel, false]] : []);
    iss.forEach(([txt, b]) => { const c = ws.getCell(r, 1); c.value = txt; c.font = FONT({ bold: b, size: b ? 9.5 : 8.5, color: { argb: b ? 'FF1B1E24' : 'FF667085' } }); r++; });
    for (let c = 1; c <= n; c++) ws.getCell(r, c).border = { bottom: { style: 'medium', color: { argb: 'FFC1121F' } } };
    r += 2;
    const block = (label, lines, bold1) => {
      const c = ws.getCell(r, 1); c.value = label.toUpperCase(); c.font = FONT({ size: 7.5, bold: true, color: { argb: 'FF667085' } }); r++;
      lines.forEach((ln, i) => { const x = ws.getCell(r, 1); x.value = ln; x.font = FONT({ bold: bold1 && i === 0, size: bold1 && i === 0 ? 10 : 9 }); r++; });
    };
    block(L.to, [d.client.name || ''].concat(d.client.addr), true);
    if (kind === 'pack') { r++; block(L.cons, d.consignee ? d.consignee.split('\n') : [''], false); }
    return r + 1;
  }
  function kvRow(ws, r, n, k, v, tall) {
    ws.mergeCells(r, 1, r, 2); ws.mergeCells(r, 3, r, n);
    const a = ws.getCell(r, 1), b = ws.getCell(r, 3);
    a.value = k; a.font = FONT({ bold: true, size: 8.5, color: { argb: 'FF4B5260' } }); a.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF5F6F8' } };
    b.value = v; b.font = FONT({ bold: false }); b.alignment = { wrapText: true, vertical: 'top' }; a.alignment = { vertical: 'top' };
    for (let c = 1; c <= n; c++) ws.getCell(r, c).border = BORD;
    if (tall) ws.getRow(r).height = Math.max(15, 12.5 * Math.max(1, String(v || '').split('\n').length + Math.floor(String(v || '').length / 95)));
  }
  function signBlock(ws, r, d, n) {
    r += 1; ws.getCell(r, 1).value = d.issuer.name; ws.getCell(r, 1).font = FONT({ bold: true }); r++;
    ws.getCell(r, 1).value = d.dateLine; ws.getCell(r, 1).font = FONT(); r += 3;
    const c = ws.getCell(r, 1); c.value = d.signer; c.font = FONT({ bold: true }); for (let i = 1; i <= 3; i++) ws.getCell(r - 1, i).border = { bottom: { style: 'thin', color: { argb: 'FF1B1E24' } } };
  }
  function thRow(ws, r, labels, aligns) {
    labels.forEach((t, i) => { const c = ws.getCell(r, i + 1); c.value = t; c.font = FONT({ bold: true, size: 8 }); c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEEF0F3' } }; c.border = BORD; c.alignment = { horizontal: aligns[i], vertical: 'middle', wrapText: true }; });
    ws.getRow(r).height = 26;
  }

  D.xlsxInvoice = (wb, d) => {
    const L = d.L, nc = d.showNcm; const w = nc ? [10, 14, 12, 12, 56, 15, 17] : [10, 14, 12, 56, 15, 17]; const n = w.length;
    const ws = sheetBase(wb, 'Invoice', w);
    let r = headBlock(wb, ws, d, 'inv', n);
    const labels = nc ? [L.qty, L.code, L.ncm, L.order, L.desc, L.unitP, L.totV] : [L.qty, L.code, L.order, L.desc, L.unitP, L.totV];
    const al = nc ? ['center', 'left', 'left', 'left', 'left', 'right', 'right'] : ['center', 'left', 'left', 'left', 'right', 'right'];
    thRow(ws, r, labels, al); const r0 = r + 1; r++;
    d.items.forEach(i => {
      const vals = nc ? [i.qty, i.code, i.ncm, i.pedido, i.desc, i.unit, i.usd] : [i.qty, i.code, i.pedido, i.desc, i.unit, i.usd];
      vals.forEach((v, k) => { const c = ws.getCell(r, k + 1); c.value = v; c.font = FONT(); c.border = BORD; c.alignment = { horizontal: al[k], vertical: 'top', wrapText: k === (nc ? 4 : 3) }; });
      ws.getCell(r, 1).numFmt = '0" UN"'; ws.getCell(r, n - 1).numFmt = '#,##0.00##'; ws.getCell(r, n).numFmt = '#,##0.00'; r++;
    });
    const r1 = r - 1; const lab = (rr, t, f, res, bold) => { ws.mergeCells(rr, 1, rr, n - 1); const a = ws.getCell(rr, 1); a.value = t; a.alignment = { horizontal: 'right' }; a.font = FONT({ bold: true }); const b = ws.getCell(rr, n); b.value = f ? { formula: f, result: res } : res; b.numFmt = '#,##0.00'; b.font = FONT({ bold: true, size: bold ? 10.5 : 9 }); b.border = BORD; if (bold) { b.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEEF0F3' } }; } };
    lab(r, L.sub, d.items.length ? `SUM(${ws.getCell(r0, n).address}:${ws.getCell(r1, n).address})` : null, d.sub); const rs = r; r++;
    ws.getCell(r, 1); lab(r, L.frt, null, d.freight); const rf = r; r++;
    lab(r, L.tot, `${ws.getCell(rs, n).address}+${ws.getCell(rf, n).address}`, d.total, true); r += 2;
    kvRow(ws, r++, n, L.inco, d.incoterm); kvRow(ws, r++, n, L.orig, d.origin); kvRow(ws, r++, n, L.load, d.loadPlace); kvRow(ws, r++, n, L.unl, d.unloadPlace);
    kvRow(ws, r++, n, L.via, d.via); kvRow(ws, r++, n, L.pay, d.pay, true); if (d.bank) kvRow(ws, r++, n, L.bank, d.bank, true);
    r++; kvRow(ws, r++, n, L.nW, d.net); ws.getCell(r - 1, 3).numFmt = '#,##0.000'; ws.getCell(r - 1, 3).alignment = { horizontal: 'left' };
    kvRow(ws, r++, n, L.gW, d.gross > 0 ? d.gross : ''); ws.getCell(r - 1, 3).numFmt = '#,##0.000'; ws.getCell(r - 1, 3).alignment = { horizontal: 'left' };
    kvRow(ws, r++, n, L.cub, d.cubage > 0 ? d.cubage : ''); ws.getCell(r - 1, 3).numFmt = '0.0000'; ws.getCell(r - 1, 3).alignment = { horizontal: 'left' };
    kvRow(ws, r++, n, L.emp, d.dims, true);
    signBlock(ws, r, d, n);
    return ws;
  };

  D.xlsxPacking = (wb, d) => {
    const L = d.L; const w = [14, 10, 56, 15, 17, 14]; const n = w.length; const ws = sheetBase(wb, 'Packing List', w);
    let r = headBlock(wb, ws, d, 'pack', n);
    thRow(ws, r, [L.code, L.qty, L.desc, L.nU, L.nT, L.pk], ['left', 'center', 'left', 'right', 'right', 'left']); const r0 = r + 1; r++;
    d.items.forEach(i => {
      const vals = [i.code, i.qty, i.desc, i.unitNet, null, i.bultos];
      vals.forEach((v, k) => { const c = ws.getCell(r, k + 1); c.value = v; c.font = FONT(); c.border = BORD; c.alignment = { horizontal: ['left', 'center', 'left', 'right', 'right', 'left'][k], vertical: 'top', wrapText: k === 2 }; });
      ws.getCell(r, 2).numFmt = '0" UN"'; ws.getCell(r, 4).numFmt = '0.000##';
      const e = ws.getCell(r, 5); e.value = i.unitNet == null ? null : { formula: `ROUND(B${r}*D${r},3)`, result: i.netTot }; e.numFmt = '#,##0.000'; r++;
    });
    const r1 = r - 1;
    const tot = ['TOTAL', null, null, null, null, null];
    tot.forEach((v, k) => { const c = ws.getCell(r, k + 1); c.value = k === 0 ? L.total : null; c.font = FONT({ bold: true }); c.border = BORD; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEEF0F3' } }; });
    if (d.items.length) {
      ws.getCell(r, 2).value = { formula: `SUM(B${r0}:B${r1})`, result: d.qtyTot }; ws.getCell(r, 2).numFmt = '0" UN"'; ws.getCell(r, 2).alignment = { horizontal: 'center' };
      ws.getCell(r, 5).value = { formula: `SUM(E${r0}:E${r1})`, result: d.net }; ws.getCell(r, 5).numFmt = '#,##0.000'; ws.getCell(r, 5).alignment = { horizontal: 'right' };
    }
    r += 2;
    kvRow(ws, r++, n, L.marks, d.marks, true); kvRow(ws, r++, n, L.nW, d.net); ws.getCell(r - 1, 3).numFmt = '#,##0.000'; ws.getCell(r - 1, 3).alignment = { horizontal: 'left' };
    kvRow(ws, r++, n, L.gW, d.gross > 0 ? d.gross : ''); ws.getCell(r - 1, 3).numFmt = '#,##0.000'; ws.getCell(r - 1, 3).alignment = { horizontal: 'left' };
    kvRow(ws, r++, n, L.cub, d.cubage > 0 ? d.cubage : ''); ws.getCell(r - 1, 3).numFmt = '0.0000'; ws.getCell(r - 1, 3).alignment = { horizontal: 'left' };
    kvRow(ws, r++, n, L.emp, d.dims, true);
    signBlock(ws, r, d, n);
    return ws;
  };

  D.buildXlsx = async (which, d) => {
    if (typeof ExcelJS === 'undefined') throw new Error('Biblioteca de Excel não carregou (lib/exceljs.min.js).');
    const wb = new ExcelJS.Workbook(); wb.creator = 'Sumig / Nexa Comex'; wb.created = new Date();
    if (which !== 'pack') D.xlsxInvoice(wb, d);
    if (which !== 'inv') D.xlsxPacking(wb, d);
    return wb.xlsx.writeBuffer();
  };
})();
