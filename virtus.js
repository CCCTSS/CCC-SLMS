/* VIRTUS (Courage, Excellence): Corpus Christi College merit and demerit system.
   Built from the school's Merit-Demerit System sheet (8 categories, Level 1 Order Marks 1–5 pts, Level 2 Conduct Marks 5–10 pts)
   and the Student Handbook (uniform, grooming, discipline & conduct, assembly rules, National School Code of Conduct). */
(function () {
  "use strict";
  const CATS = ["Uniform Compliance", "Personal Appearance & Grooming", "Punctuality & Attendance", "Classroom Conduct",
    "Use of School Property", "Compliance with Assembly Rules", "Respect for the Environment", "Respect for Authority & Peers"];
  const SHORT = { "Uniform Compliance": "Uniform", "Personal Appearance & Grooming": "Grooming", "Punctuality & Attendance": "Punctuality",
    "Classroom Conduct": "Classroom", "Use of School Property": "Property", "Compliance with Assembly Rules": "Assembly",
    "Respect for the Environment": "Environment", "Respect for Authority & Peers": "Respect" };
  const HOUSES = ["Our Lady of Mt. Carmel", "St. Teresa of Avila", "St. Therese of Lisieux", "St. Elijah", "St. John of the Cross"];
  // house colours, as on the school's Merit-Demerit sheet
  const HOUSE_COLOUR = { "Our Lady of Mt. Carmel": "#7030A0", "St. Teresa of Avila": "#FFFF00", "St. Therese of Lisieux": "#00B050", "St. Elijah": "#00B0F0", "St. John of the Cross": "#FF0000" };
  const HOUSE_TEXT = { "Our Lady of Mt. Carmel": "#ffffff", "St. Teresa of Avila": "#14254a", "St. Therese of Lisieux": "#ffffff", "St. Elijah": "#14254a", "St. John of the Cross": "#ffffff" };
  const LEVELS = {
    demerit: [[1, "Level 1 · Order mark", 1, 5], [2, "Level 2 · Conduct mark", 5, 10], [3, "Level 3 · Serious – Dean referral", 10, 20]],
    merit: [[1, "Level 1 · Order mark", 1, 5], [2, "Level 2/3 · Conduct mark", 5, 10]]
  };
  // [category, level, behaviour, default points] – wording follows the Student Handbook
  const D = [
    ["Uniform Compliance", 1, "Socks not to regulation (double, ankle-length or marked)", 2],
    ["Uniform Compliance", 1, "Sneakers not clean and white", 2],
    ["Uniform Compliance", 1, "House button missing", 1],
    ["Uniform Compliance", 1, "Uniform untidy or not clean", 2],
    ["Uniform Compliance", 1, "Non-white vest or coloured/printed undergarments", 2],
    ["Uniform Compliance", 1, "Handbag brought to school", 2],
    ["Uniform Compliance", 2, "Altered skirt (hem, pockets or above regulation length)", 6],
    ["Uniform Compliance", 2, "Not in school uniform without permission", 8],
    ["Uniform Compliance", 2, "Repeated uniform breach after a warning", 6],
    ["Personal Appearance & Grooming", 1, "Hair ties not black or white", 1],
    ["Personal Appearance & Grooming", 1, "Jewellery or watch not to regulation", 3],
    ["Personal Appearance & Grooming", 1, "Hairstyle untidy or not to regulation", 2],
    ["Personal Appearance & Grooming", 2, "Wearing makeup (incl. tinted brows, mascara, lash extensions)", 6],
    ["Personal Appearance & Grooming", 2, "Hair extensions, wig, weave, designs, beads or edges", 7],
    ["Personal Appearance & Grooming", 2, "Dyed or bleached hair", 8],
    ["Personal Appearance & Grooming", 2, "Long nails, nail polish, acrylic/gel or Mehndi", 6],
    ["Punctuality & Attendance", 1, "Late for 7:40 a.m. assembly", 2],
    ["Punctuality & Attendance", 1, "Late to class", 2],
    ["Punctuality & Attendance", 1, "Out of class without a hall pass", 3],
    ["Punctuality & Attendance", 1, "Loitering by the office or staffroom corridor", 2],
    ["Punctuality & Attendance", 2, "Absent without a written excuse", 5],
    ["Punctuality & Attendance", 2, "Left school grounds to buy from vendors", 6],
    ["Punctuality & Attendance", 2, "Skipped a class (truancy)", 8],
    ["Punctuality & Attendance", 2, "Left school premises without permission", 10],
    ["Classroom Conduct", 1, "Chewing gum", 2],
    ["Classroom Conduct", 1, "Unprepared for class (books, materials)", 2],
    ["Classroom Conduct", 1, "Homework not done", 2],
    ["Classroom Conduct", 1, "Talking or disrupting the lesson", 3],
    ["Classroom Conduct", 1, "Running or shouting in the buildings", 2],
    ["Classroom Conduct", 2, "CAP / assignment not submitted", 5],
    ["Classroom Conduct", 2, "Unauthorised selling or collecting money", 5],
    ["Classroom Conduct", 2, "Persistent disruption after a warning", 6],
    ["Classroom Conduct", 2, "Inappropriate reading material or content", 7],
    ["Classroom Conduct", 2, "Cell phone or banned item in school", 8],
    ["Classroom Conduct", 3, "Cheating in an examination", 15],
    ["Use of School Property", 1, "Misuse of furniture or equipment", 3],
    ["Use of School Property", 1, "Did not report accidental damage", 3],
    ["Use of School Property", 2, "Writing or marking on walls or desks", 8],
    ["Use of School Property", 2, "Damaged another person's property", 8],
    ["Use of School Property", 2, "Misuse of technology or school software", 8],
    ["Use of School Property", 3, "Vandalism of school property", 15],
    ["Use of School Property", 3, "Cyberbullying or inappropriate content online", 20],
    ["Compliance with Assembly Rules", 1, "Talking during prayer or assembly", 2],
    ["Compliance with Assembly Rules", 1, "Not lined up in an orderly way", 1],
    ["Compliance with Assembly Rules", 1, "Not attentive to instructions", 1],
    ["Compliance with Assembly Rules", 2, "Absent from assembly without reason", 5],
    ["Compliance with Assembly Rules", 2, "Disrespect during prayer or the national anthem", 7],
    ["Respect for the Environment", 1, "Littering", 2],
    ["Respect for the Environment", 1, "Gum left on furniture or floors", 2],
    ["Respect for the Environment", 1, "Left the classroom untidy", 1],
    ["Respect for the Environment", 2, "Deliberate mess or damage to grounds or plants", 6],
    ["Respect for Authority & Peers", 1, "Rude tone or backchat", 3],
    ["Respect for Authority & Peers", 1, "Did not follow a reasonable instruction", 3],
    ["Respect for Authority & Peers", 1, "Horseplay – hands, feet or objects not kept to self", 3],
    ["Respect for Authority & Peers", 2, "Unkind behaviour or teasing", 6],
    ["Respect for Authority & Peers", 2, "Rude, abusive or inappropriate language", 8],
    ["Respect for Authority & Peers", 2, "Disrespect toward a member of staff", 10],
    ["Respect for Authority & Peers", 3, "Grave insubordination or contempt of authority", 15],
    ["Respect for Authority & Peers", 3, "Verbal threats or bullying", 15],
    ["Respect for Authority & Peers", 3, "Fighting or physical aggression", 20],
    ["Respect for Authority & Peers", 3, "Alcohol, cigarettes, vapes, edibles or drugs", 20],
    ["Respect for Authority & Peers", 3, "Sexual harassment or inappropriate sexual conduct", 20]
  ];
  const M = [
    ["Uniform Compliance", 1, "Exemplary uniform", 2],
    ["Uniform Compliance", 1, "Full marks at uniform inspection", 3],
    ["Uniform Compliance", 2, "Uniform role model for the month", 5],
    ["Personal Appearance & Grooming", 1, "Neat, regulation grooming", 2],
    ["Personal Appearance & Grooming", 2, "Well-groomed all term", 5],
    ["Punctuality & Attendance", 1, "Prompt to class", 1],
    ["Punctuality & Attendance", 1, "On time every day this week", 2],
    ["Punctuality & Attendance", 2, "Perfect attendance for the month", 6],
    ["Punctuality & Attendance", 2, "Perfect attendance for the term", 10],
    ["Classroom Conduct", 1, "Helpful contribution in class", 2],
    ["Classroom Conduct", 1, "Outstanding homework or class work", 3],
    ["Classroom Conduct", 1, "Clear improvement shown", 3],
    ["Classroom Conduct", 2, "Helped a classmate learn", 5],
    ["Classroom Conduct", 2, "Excellent CAP or project", 6],
    ["Classroom Conduct", 2, "Top of class / academic achievement", 8],
    ["Use of School Property", 1, "Took good care of books and equipment", 2],
    ["Use of School Property", 1, "Honestly reported damage", 3],
    ["Use of School Property", 2, "Helped repair or organise class resources", 5],
    ["Compliance with Assembly Rules", 1, "Reverent during prayer", 1],
    ["Compliance with Assembly Rules", 2, "Led assembly, prayer or a skit well", 6],
    ["Respect for the Environment", 1, "Picked up litter without being asked", 2],
    ["Respect for the Environment", 1, "Classroom tidy duty done well", 2],
    ["Respect for the Environment", 2, "Led a clean-up or environmental project", 6],
    ["Respect for Authority & Peers", 1, "Courtesy and respect", 2],
    ["Respect for Authority & Peers", 1, "Kindness to a classmate", 2],
    ["Respect for Authority & Peers", 2, "Peacemaker – helped resolve a conflict", 6],
    ["Respect for Authority & Peers", 2, "Leadership or service to the school", 8],
    ["Respect for Authority & Peers", 2, "Represented the school (sport, competition, community service)", 10]
  ];
  const RESTORE = ["Restorative conversation", "Written reflection", "Apology (spoken or written)", "Restorative task / made amends",
    "Parent / guardian contacted", "Referred to form teacher", "Referred to Dean / Guidance"];
  // net active demerits this term → step on the correction ladder
  const LADDER = [
    [10, "Step 1", "Form teacher: restorative conversation. The record is visible to the parent in the portal."],
    [20, "Step 2", "Form teacher contacts the parent; written reflection and a behaviour goal."],
    [30, "Step 3", "Dean of Discipline meets the student and parent."],
    [40, "Step 4", "Dean and Guidance Counsellor: behaviour support plan."],
    [50, "Step 5", "Referral to the Principal (National School Code of Conduct)."]
  ];
  const AWARDS = [[20, "Bronze", "Form teacher's commendation"], [40, "Silver", "Dean's commendation at assembly"], [60, "Gold", "Principal's Award certificate"], [80, "VIRTUS Medal", "Highest honour of the term"]];
  const step = (d) => { let s = null; LADDER.forEach((l) => { if (d >= l[0]) s = l; }); return s; };
  const award = (m) => { let a = null; AWARDS.forEach((x) => { if (m >= x[0]) a = x; }); return a; };

  /* ---------- Excel export in the school's Merit-Demerit layout ---------- */
  const xe = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const col = (n) => { let s = ""; n++; while (n) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
  function sheetXml(rows, merges, widths, styles) {
    const body = rows.map((r, i) => `<row r="${i + 1}">${r.map((v, j) => {
      if (v === null || v === undefined || v === "") return "";
      const ref = col(j) + (i + 1), st = styles?.(i, j) || 0;
      if (typeof v === "object" && v.f) return `<c r="${ref}" s="${st}"><f>${xe(v.f)}</f></c>`;
      if (typeof v === "number") return `<c r="${ref}" s="${st}"><v>${v}</v></c>`;
      return `<c r="${ref}" s="${st}" t="inlineStr"><is><t xml:space="preserve">${xe(v)}</t></is></c>`;
    }).join("")}</row>`).join("");
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane xSplit="2" ySplit="5" topLeftCell="C6" activePane="bottomRight" state="frozen"/></sheetView></sheetViews>`
      + `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${body}</sheetData>`
      + (merges.length ? `<mergeCells count="${merges.length}">${merges.map((m) => `<mergeCell ref="${m}"/>`).join("")}</mergeCells>` : "") + `</worksheet>`;
  }
  const hx = (h) => { const i = HOUSES.indexOf(h); return i < 0 ? 6 : 8 + i; };
  const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="5"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><color rgb="FF14254A"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF14254A"/><name val="Calibri"/></font></fonts>
<fills count="11"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFFDE8E6"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE3F4E8"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFF5EDE6"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF4D6"/></patternFill></fill>${HOUSES.map((h) => `<fill><patternFill patternType="solid"><fgColor rgb="FF${HOUSE_COLOUR[h].slice(1)}"/></patternFill></fill>`).join("")}</fills>
<borders count="2"><border/><border><left style="thin"><color rgb="FFC8A27A"/></left><right style="thin"><color rgb="FFC8A27A"/></right><top style="thin"><color rgb="FFC8A27A"/></top><bottom style="thin"><color rgb="FFC8A27A"/></bottom></border></borders>
<cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="13"><xf/>
<xf fontId="2"/>
<xf fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf fontId="1" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf fontId="1" fillId="4" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf borderId="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf borderId="1" applyBorder="1"/>
<xf fontId="1" fillId="5" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>${HOUSES.map((h, i) => `<xf fontId="${HOUSE_TEXT[h] === "#ffffff" ? 3 : 4}" fillId="${6 + i}" borderId="1" applyFont="1" applyFill="1" applyBorder="1"/>`).join("")}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  // groups in the school's sheet order: Demerit L1, Demerit L2, Merit L1, Merit L2/3 (+ Dean referrals)
  const GROUPS = [["demerit1", "Demerit Points - Level 1", "Order Mark (1-5 pts per infraction)", "Total Order Mark", 2],
    ["demerit2", "Demerit Points - Level 2", "Conduct Mark (5-10 pts per infraction)", "Total Conduct Mark", 2],
    ["merit1", "Merit Points - Level 1", "Order Mark (1-5 pts)", "Total Order Mark", 3],
    ["merit2", "Merit Points - Level 2/3", "Conduct Mark (5-10 pts)", "Total Conduct Mark", 3]];
  function classSheet(info, rows) {
    const out = [[`FORM ${String(info.className).toUpperCase()} · VIRTUS (Courage, Excellence) · ${info.term}`], [], ["Student name", "House Assignment"], ["", ""], ["", ""]];
    const merges = ["A1:AQ1", "A3:A5", "B3:B5"]; let c = 2;
    GROUPS.forEach((g) => {
      out[2][c] = g[1]; out[3][c] = g[2]; merges.push(`${col(c)}3:${col(c + 8)}3`, `${col(c)}4:${col(c + 8)}4`);
      CATS.forEach((k, i) => { out[4][c + i] = k; }); out[4][c + 8] = g[3]; c += 9;
    });
    out[2][c] = "Level 3 · Dean referrals"; out[2][c + 1] = "Restored (pts)"; out[2][c + 2] = "NET (merits − demerits)"; out[2][c + 3] = "Correction step";
    [c, c + 1, c + 2, c + 3].forEach((x) => merges.push(`${col(x)}3:${col(x)}5`));
    rows.forEach((r, i) => {
      const R = 6 + i, line = [r.full_name, r.house || ""]; let cc = 2;
      GROUPS.forEach((g) => { CATS.forEach((k) => line.push(r.cells?.[g[0] + "|" + k] || "")); line.push({ f: `SUM(${col(cc)}${R}:${col(cc + 7)}${R})` }); cc += 9; });
      const l3 = CATS.reduce((a, k) => a + (r.cells?.["demerit3|" + k] || 0), 0);
      line.push(l3 || "", r.restored || "", { f: `${col(28)}${R}+${col(37)}${R}-${col(10)}${R}-${col(19)}${R}-${col(38)}${R}` });
      const s = step(r.demerits); line.push(s ? s[1] : "");
      out.push(line);
    });
    const widths = [28, 22, ...Array(36).fill(11), 12, 11, 13, 12];
    const style = (i, j) => i === 0 ? 1 : i >= 2 && i <= 4 ? (j < 2 ? 4 : j < 20 ? 2 : j < 38 ? 3 : 4) : j === 1 ? hx(rows[i - 5]?.house) : (j < 2 ? 6 : (j === 10 || j === 19 || j === 28 || j === 37 || j === 40) ? 7 : 5);
    return sheetXml(out, merges, widths, style);
  }
  function masterSheet(term, all) {
    const out = [[`MASTER SHEET · VIRTUS (Courage, Excellence) · ${term}`], [], ["FORM", "NAME", "HOUSE", "TOTAL DEMERITS LEVEL 1", "TOTAL DEMERITS LEVEL 2", "LEVEL 3 (DEAN)", "TOTAL MERITS LEVEL 1", "TOTAL MERITS LEVEL 2-3", "NET", "CORRECTION STEP", "MERIT AWARD"]];
    all.forEach(([cn, rows]) => rows.forEach((r) => {
      const sum = (g) => CATS.reduce((a, k) => a + (r.cells?.[g + "|" + k] || 0), 0);
      const d1 = sum("demerit1"), d2 = sum("demerit2"), d3 = sum("demerit3"), m1 = sum("merit1"), m2 = sum("merit2");
      const s = step(r.demerits), a = award(r.merits);
      out.push([cn, r.full_name, r.house || "", d1, d2, d3, m1, m2, m1 + m2 - d1 - d2 - d3, s ? s[1] : "", a ? a[1] : ""]);
    }));
    const flat = all.flatMap(([, rows]) => rows);
    return sheetXml(out, ["A1:K1"], [12, 28, 22, 14, 14, 12, 14, 14, 10, 14, 14], (i, j) => i === 0 ? 1 : i === 2 ? 4 : i > 2 ? (j === 2 ? hx(flat[i - 3]?.house) : j < 3 ? 6 : 5) : 0)
      .replace(/<pane[^>]*\/>/, `<pane ySplit="3" topLeftCell="A4" activePane="bottomLeft" state="frozen"/>`);
  }
  function houseSheet(term, houses) {
    const out = [[`HOUSE CUP · ${term}`], [], ["POSITION", "HOUSE", "STUDENTS", "MERITS", "DEMERITS", "HOUSE POINTS"]];
    houses.forEach((h, i) => out.push([i + 1, h.house, h.students, h.merits, h.demerits, h.points]));
    return sheetXml(out, ["A1:F1"], [10, 26, 11, 11, 11, 14], (i, j) => i === 0 ? 1 : i === 2 ? 4 : i > 2 ? (j === 1 ? hx(houses[i - 3]?.house) : 5) : 0)
      .replace(/<pane[^>]*\/>/, "");
  }
  // tiny store-only zip writer
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function zip(files) {
    const enc = new TextEncoder(), parts = [], central = []; let off = 0;
    files.forEach(([name, text]) => {
      const nb = enc.encode(name), data = typeof text === "string" ? enc.encode(text) : text, crc = crc32(data);
      const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(8, 0, true);
      h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nb.length, true);
      parts.push(new Uint8Array(h.buffer), nb, data);
      const cd = new DataView(new ArrayBuffer(46)); cd.setUint32(0, 0x02014b50, true); cd.setUint16(4, 20, true); cd.setUint16(6, 20, true);
      cd.setUint32(16, crc, true); cd.setUint32(20, data.length, true); cd.setUint32(24, data.length, true); cd.setUint16(28, nb.length, true); cd.setUint32(42, off, true);
      central.push(new Uint8Array(cd.buffer), nb); off += 30 + nb.length + data.length;
    });
    const csize = central.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csize, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  }
  function workbook(term, classes, houses) {
    const sheets = [["Master Sheet", masterSheet(term, classes)], ["House Cup", houseSheet(term, houses || [])],
      ...classes.map(([cn, rows]) => [cn, classSheet({ className: cn, term }, rows)])];
    const safe = (n) => n.replace(/[\\/?*[\]:]/g, "-").slice(0, 31);
    const files = [
      ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`],
      ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map(([n], i) => `<sheet name="${xe(safe(n))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
      ["xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ["xl/styles.xml", STYLES],
      ...sheets.map(([, x], i) => [`xl/worksheets/sheet${i + 1}.xml`, x])
    ];
    return zip(files);
  }

  window.VIRTUS = { CATS, SHORT, HOUSES, HOUSE_COLOUR, HOUSE_TEXT, LEVELS, DEMERITS: D, MERITS: M, RESTORE, LADDER, AWARDS, step, award, workbook };
})();
