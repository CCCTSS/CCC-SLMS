/* Fills the school's CAP Sheet template (capsheet-template.js) with marks and returns an .xlsx Blob.
   Same formulas as the template: AVG = (CAP1+CAP2+CAP3+CAP4)/4, OVERALL = AVG×20% + EXAM×80%, pass = OVERALL ≥ 50. */
(function () {
  "use strict";
  const FIRST = 4, LAST = 31; // student rows in the template (28 students)

  const capAvg = (r) => ((+r.cap1 || 0) + (+r.cap2 || 0) + (+r.cap3 || 0) + (+r.cap4 || 0)) / 4;
  const overall = (r) => capAvg(r) * 0.2 + (+r.exam || 0) * 0.8;
  const missing = (r) => ["cap1", "cap2", "cap3", "cap4"].filter((k) => r[k] === null || r[k] === undefined || r[k] === "").length;
  function stats(rows) {
    const n = rows.length, ov = rows.map(overall), ex = rows.filter((r) => r.exam !== null && r.exam !== undefined && r.exam !== "");
    const passed = ov.filter((v) => v >= 50).length;
    return {
      n, passed, pct: n ? passed / n : 0, avg: n ? ov.reduce((a, b) => a + b, 0) / n : 0,
      minCap: n ? Math.min(...rows.map(capAvg)) : 0, minExam: ex.length ? Math.min(...ex.map((r) => +r.exam)) : 0,
      minOverall: n ? Math.min(...ov) : 0, missing: rows.reduce((a, r) => a + missing(r), 0)
    };
  }

  const xmlEsc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const num = (v) => Math.round(v * 1e6) / 1e6;
  // replace one cell, keeping its style
  function setCell(xml, ref, kind, value, formula) {
    const re = new RegExp(`<c r="${ref}"((?: [a-z]+="[^"]*")*?)\\s*(?:/>|>[\\s\\S]*?</c>)`);
    return xml.replace(re, (m, attrs) => {
      attrs = attrs.replace(/ t="[^"]*"/, "");
      if (kind === "str") return `<c r="${ref}"${attrs} t="inlineStr"><is><t xml:space="preserve">${xmlEsc(value)}</t></is></c>`;
      if (kind === "empty") return `<c r="${ref}"${attrs}/>`;
      return `<c r="${ref}"${attrs}>${formula ? `<f>${formula}</f>` : ""}<v>${num(value)}</v></c>`;
    });
  }

  function fillSheet(xml, info, rows) {
    xml = setCell(xml, "B1", "str", `${info.className} · ${info.term}`);
    xml = setCell(xml, "I1", "str", info.subject);
    for (let i = 0; i <= LAST - FIRST; i++) {
      const R = FIRST + i, r = rows[i];
      if (!r) { // unused row: clear formulas so the class statistics only count real students
        xml = setCell(xml, "W" + R, "empty"); xml = setCell(xml, "Y" + R, "empty"); continue;
      }
      xml = setCell(xml, "A" + R, "str", r.full_name);
      ["S", "T", "U", "V"].forEach((col, k) => { const v = r["cap" + (k + 1)]; if (v !== null && v !== undefined && v !== "") xml = setCell(xml, col + R, "num", +v); });
      if (r.exam !== null && r.exam !== undefined && r.exam !== "") xml = setCell(xml, "X" + R, "num", +r.exam);
      xml = setCell(xml, "W" + R, "num", capAvg(r), `SUM(S${R}:V${R})/4`);
      xml = setCell(xml, "Y" + R, "num", overall(r), `(W${R}*0.2)+(X${R}*0.8)`);
    }
    const s = stats(rows);
    xml = setCell(xml, "B34", "num", s.minCap, "MIN(W4:W31)");
    xml = setCell(xml, "B35", "num", s.minExam, "MIN(X4:X31)");
    xml = setCell(xml, "B36", "num", s.minOverall, "MIN(Y4:Y31)");
    xml = setCell(xml, "L33", "num", s.passed, 'COUNTIF(Y4:Y31,"&gt;=50")');
    xml = setCell(xml, "L34", "num", s.n, "COUNT(Y4:Y31)");
    xml = setCell(xml, "L35", "num", s.pct, "L33/L34");
    xml = setCell(xml, "L36", "num", s.avg, "AVERAGE(Y4:Y31)");
    // assignments not submitted (W33) out of four per student (W34)
    if (!/<c r="W33"/.test(xml)) xml = xml.replace(/(<row r="33"[^>]*>)([\s\S]*?)(<\/row>)/, (m, a, b, c) => a + b + '<c r="W33"/>' + c);
    xml = setCell(xml, "W33", "num", s.missing);
    xml = setCell(xml, "W34", "num", s.n * 4, "COUNT(W4:W31)*4");
    return xml;
  }

  /* ---- tiny ZIP writer (stored, no compression) ---- */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function zip(files) {
    const enc = new TextEncoder(), chunks = [], central = []; let offset = 0;
    const u16 = (v) => [v & 255, (v >>> 8) & 255], u32 = (v) => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
    for (const [name, data] of files) {
      const nb = enc.encode(name), crc = crc32(data);
      const head = [...u32(0x04034b50), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nb.length), ...u16(0)];
      chunks.push(new Uint8Array(head), nb, data);
      central.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length),
        ...u16(nb.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset)]), nb);
      offset += head.length + nb.length + data.length;
    }
    const cenSize = central.reduce((a, c) => a + c.length, 0);
    const end = new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(cenSize), ...u32(offset), ...u16(0)]);
    return new Blob([...chunks, ...central, end], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  }
  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  let parts = null; // [[name, xmlText], …] unpacked once from the compressed template
  async function template() {
    if (parts) return parts;
    const stream = new Blob([b64(window.CAP_TEMPLATE_Z)]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    parts = JSON.parse(await new Response(stream).text());
    return parts;
  }
  const enc = (t) => new TextEncoder().encode(t);

  window.CapSheet = {
    FIRST, LAST, MAX: LAST - FIRST + 1, capAvg, overall, missing, stats,
    async build(info, rows) {
      const p = await template();
      return zip(p.map(([name, text]) => [name, enc(name === "xl/worksheets/sheet1.xml" ? fillSheet(text, info, rows) : text)]));
    },
    async blank() { const p = await template(); return zip(p.map(([name, text]) => [name, enc(text)])); },
    // several CAP Sheets in one .zip download: list = [[fileName, xlsxBlob], …]
    async bundle(list) {
      const files = [];
      for (const [name, blob] of list) files.push([name, new Uint8Array(await blob.arrayBuffer())]);
      return new Blob([zip(files)], { type: "application/zip" });
    }
  };
})();
