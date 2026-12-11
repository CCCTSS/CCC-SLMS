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
  // five levels each side; every level is marked 1–5 points (the school sheet's marking scheme).
  // Demerit levels 3–5 follow the T&T National School Discipline Matrix (Minor / Major / Severe).
  const LEVELS = {
    demerit: [[1, "Level 1 · Order Mark", 1, 5], [2, "Level 2 · Conduct Mark", 1, 5], [3, "Level 3 · Major – Dean", 1, 5],
      [4, "Level 4 · Severe – Principal / suspension", 1, 5], [5, "Level 5 · Grave – expulsion review / law enforcement", 1, 5]],
    merit: [[1, "Level 1 · Merit Mark", 1, 5], [2, "Level 2 · Merit Mark – Good Conduct", 1, 5], [3, "Level 3 · Merit Mark – Distinction", 1, 5],
      [4, "Level 4 · Merit Mark – Honour", 1, 5], [5, "Level 5 · Merit Mark – VIRTUS Excellence", 1, 5]]
  };
  // who acts at each level
  const LEVEL_ACTION = {
    demerit: { 1: "Teacher corrects it on the spot with a restorative conversation.",
      2: "Form teacher follows up and informs the parent, who cooperates with the school on discipline (Parents 3).",
      3: "Sent to the Dean of her form (Dean's Desk). The parent is asked to visit the school promptly (Parents 8); the Counsellor may help.",
      4: "Urgent: Head Dean and Principal, parent conference. Suspension applies where the handbook says so (cheating again, technology misuse, fighting, grave insubordination).",
      5: "Urgent: Principal. Suspension or expulsion review; law enforcement, Ministry of Education and social services where the handbook requires (drugs, sexual harassment, serious aggression)." },
    merit: { 1: "Any teacher, any time: catch her being good.", 2: "Good conduct beyond the everyday; counts toward House points.",
      3: "Distinction: listed for the Dean's commendation.", 4: "Honour: listed for the Principal's commendation.", 5: "VIRTUS Excellence: recognised on Presentation Day." }
  };
  // [category, level, behaviour, suggested points (1–5), Student Handbook reference]
  // Levels follow the handbook's own consequences: 1 corrected by the teacher, 2 form teacher + parent,
  // 3 Dean, 4 Principal / suspension, 5 suspension or expulsion and law enforcement.
  const D = [
    ["Uniform Compliance", 1, "Uniform not neat or clean", 1, "Uniforms 1"],
    ["Uniform Compliance", 1, "Sneakers not clean and white", 1, "Uniforms 2"],
    ["Uniform Compliance", 1, "Socks not to regulation (one white pair, 2 in. above the ankle; no double or ankle socks)", 1, "Uniforms 3"],
    ["Uniform Compliance", 1, "Vest or undergarments not white, black or nude", 1, "Uniforms 5"],
    ["Uniform Compliance", 1, "Handbag brought to school", 1, "Uniforms 13"],
    ["Uniform Compliance", 1, "House button missing from the left collar", 1, "Uniforms 14"],
    ["Uniform Compliance", 2, "Skirt altered or not 2 in. below the knee (hems, pockets)", 3, "Uniforms 4"],
    ["Personal Appearance & Grooming", 1, "Hair ties not black or white", 1, "Uniforms 8"],
    ["Personal Appearance & Grooming", 1, "Jewellery not to regulation (one pair of small gold/silver stoppers; simple watch only)", 2, "Uniforms 10"],
    ["Personal Appearance & Grooming", 1, "Adornment of any kind", 2, "Uniforms 12"],
    ["Personal Appearance & Grooming", 2, "Makeup, tinted brows, mascara, eyeliner or lash extensions", 3, "Uniforms 6"],
    ["Personal Appearance & Grooming", 2, "Hairstyle not to regulation (designs, extensions, weave, wig, beads, feed-in braids, edges)", 3, "Uniforms 7"],
    ["Personal Appearance & Grooming", 2, "Hair dyed or bleached", 3, "Uniforms 9"],
    ["Personal Appearance & Grooming", 2, "Long nails, nail polish, acrylic/gel or Mehndi", 3, "Uniforms 11"],
    ["Punctuality & Attendance", 1, "Late for assembly (7:40 a.m.)", 1, "Assembly 1"],
    ["Punctuality & Attendance", 1, "Late or unprepared for class", 1, "Student 3"],
    ["Punctuality & Attendance", 1, "Out of class without a hall pass", 2, "Discipline 4"],
    ["Punctuality & Attendance", 1, "Around the office or staffroom corridor without a valid reason", 1, "Discipline 7"],
    ["Punctuality & Attendance", 2, "Absent without a written excuse from the parent", 2, "Medical"],
    ["Punctuality & Attendance", 2, "Returned after 3+ days' absence without a medical certificate", 2, "Medical"],
    ["Punctuality & Attendance", 2, "Left the grounds to buy from vendors during school hours", 3, "Discipline 10"],
    ["Punctuality & Attendance", 3, "Left the school premises without the Principal's permission", 4, "Discipline 17"],
    ["Punctuality & Attendance", 3, "Irregular attendance (risk of dismissal after three terms)", 4, "Discipline 12"],
    ["Classroom Conduct", 1, "Chewing gum", 1, "Discipline 5"],
    ["Classroom Conduct", 1, "Changing classes noisily or disturbing other classes", 1, "Discipline 6"],
    ["Classroom Conduct", 1, "Running or shouting in the buildings", 1, "Discipline 7"],
    ["Classroom Conduct", 1, "Homework not done", 1, "Student 4"],
    ["Classroom Conduct", 1, "Brought distracting personal property from home", 1, "Discipline 13"],
    ["Classroom Conduct", 2, "CAP / assignment not submitted", 2, "Student 4"],
    ["Classroom Conduct", 2, "Unauthorised sale or collection of money", 2, "Discipline 9"],
    ["Classroom Conduct", 2, "Cell phone at school (confiscated; parent signs the no-cell-phone policy)", 3, "Discipline 14"],
    ["Classroom Conduct", 2, "Books, magazines or content with sexual content", 3, "Discipline 8"],
    ["Classroom Conduct", 3, "Cheating in an examination (disqualified from that exam)", 4, "Discipline 19"],
    ["Classroom Conduct", 4, "Cheating again (automatic suspension)", 5, "Discipline 19"],
    ["Use of School Property", 1, "Accidental damage not reported immediately", 2, "Discipline 11"],
    ["Use of School Property", 2, "Marking or writing on walls, desks or furniture", 3, "Discipline 11"],
    ["Use of School Property", 3, "Vandalism or destroying another person's property (parent pays for the damage)", 4, "Discipline 11"],
    ["Use of School Property", 4, "Technology misuse: cyberbullying, pornography, copyrighted material or altering software (automatic suspension)", 5, "Discipline 21"],
    ["Compliance with Assembly Rules", 1, "Not reverent or attentive during prayer or instructions", 1, "Assembly 2"],
    ["Compliance with Assembly Rules", 1, "Not behaving appropriately when leading assembly", 2, "Assembly 3"],
    ["Compliance with Assembly Rules", 2, "Absent from assembly without reason", 2, "Assembly 1"],
    ["Respect for the Environment", 1, "Littering or leaving the classroom untidy", 1, "Discipline 5"],
    ["Respect for the Environment", 1, "Gum left on furniture or floors", 2, "Discipline 5"],
    ["Respect for the Environment", 2, "Deliberately making a mess of the classroom or grounds", 2, "Discipline 5"],
    ["Respect for Authority & Peers", 1, "Not speaking or behaving respectfully to staff or classmates", 2, "Discipline 1"],
    ["Respect for Authority & Peers", 1, "Hands, feet or objects not kept to herself", 2, "Discipline 2"],
    ["Respect for Authority & Peers", 2, "Unkind behaviour toward a classmate", 2, "Discipline 1"],
    ["Respect for Authority & Peers", 2, "Rude, abusive or inappropriate language (also off premises in uniform)", 3, "Discipline 3"],
    ["Respect for Authority & Peers", 3, "Discourtesy or disrespect to a teacher", 4, "Discipline 12"],
    ["Respect for Authority & Peers", 3, "Verbal aggression or threats", 4, "Discipline 16"],
    ["Respect for Authority & Peers", 4, "Present while others used alcohol, cigarettes, vapes or drugs", 4, "Discipline 15"],
    ["Respect for Authority & Peers", 4, "Grave insubordination or contempt of authority", 5, "Discipline 12"],
    ["Respect for Authority & Peers", 4, "Fighting, assault or physical violence (automatic suspension recommended)", 5, "Discipline 16"],
    ["Respect for Authority & Peers", 5, "Alcohol, cigarettes, vapes, edibles or illegal drugs: using, possessing or distributing", 5, "Discipline 15"],
    ["Respect for Authority & Peers", 5, "Sexual harassment or inappropriate sexual conduct", 5, "Discipline 22"],
    ["Respect for Authority & Peers", 5, "Severe physical or verbal aggression needing law enforcement", 5, "Discipline 16"]
  ];
  // merits reward the handbook's values: respect, responsibility, integrity, courtesy, productivity and performance,
  // and the Carmelite values of prayer, community and service
  const M = [
    ["Uniform Compliance", 1, "Full uniform worn correctly, with house button", 1, "Uniforms"],
    ["Uniform Compliance", 2, "Uniform and grooming fully to handbook standard all month", 2, "Uniforms"],
    ["Personal Appearance & Grooming", 1, "Neat, simple grooming to handbook standard", 1, "Uniforms 6–12"],
    ["Punctuality & Attendance", 1, "Present for 7:40 assembly and on time all week", 1, "Assembly 1"],
    ["Punctuality & Attendance", 2, "Perfect attendance and punctuality for the month", 2, "Student 3"],
    ["Punctuality & Attendance", 3, "Perfect attendance and punctuality for the term", 3, "Student 3"],
    ["Classroom Conduct", 1, "Prepared for class with all materials", 1, "Student 3"],
    ["Classroom Conduct", 1, "All homework and CAPs completed on time", 2, "Student 4"],
    ["Classroom Conduct", 2, "Outstanding class work or CAP", 2, "Student 5 (performance)"],
    ["Classroom Conduct", 2, "Helped a classmate learn", 2, "Student 5 (productivity)"],
    ["Classroom Conduct", 3, "Top of form or outstanding term results", 3, "Student 5 (performance)"],
    ["Classroom Conduct", 3, "Marked improvement in performance", 3, "Student 5 (performance)"],
    ["Classroom Conduct", 4, "Regional or national academic award", 4, "Mission"],
    ["Use of School Property", 1, "Took good care of school property", 1, "Discipline 11"],
    ["Use of School Property", 1, "Honestly reported accidental damage", 2, "Discipline 11 (integrity)"],
    ["Compliance with Assembly Rules", 1, "Reverent and attentive during prayer", 1, "Assembly 2"],
    ["Compliance with Assembly Rules", 2, "Led assembly, prayer or a skit well", 2, "Assembly 3"],
    ["Respect for the Environment", 1, "Kept the classroom and grounds clean", 1, "Discipline 5"],
    ["Respect for the Environment", 2, "Led a clean-up or environmental project", 2, "Discipline 5"],
    ["Respect for Authority & Peers", 1, "Courtesy and respect to staff and classmates", 1, "Student 5 (courtesy)"],
    ["Respect for Authority & Peers", 1, "Resolved a conflict peacefully or sought an adult's help", 2, "Discipline 16"],
    ["Respect for Authority & Peers", 2, "Kindness and service to others", 2, "Ethos (Matthew 25:40)"],
    ["Respect for Authority & Peers", 3, "Service to the school, Church or community", 3, "Carmelite mission: service"],
    ["Respect for Authority & Peers", 3, "Leadership as prefect, house captain or class representative", 3, "Vision"],
    ["Respect for Authority & Peers", 4, "Represented the College with distinction", 4, "Vision"],
    ["Respect for Authority & Peers", 4, "Exceptional act of integrity, courage or compassion", 4, "Student 5 (integrity)"],
    ["Respect for Authority & Peers", 5, "Lived the College's values with zeal all year", 5, "Motto: With zeal I am zealous"],
    ["Respect for Authority & Peers", 5, "Brought honour to the College nationally or internationally", 5, "Vision"]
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
  // groups in the school's sheet order: Demerit L1, Demerit L2, Merit L1, Merit L2 (then Levels 3–5)
  const GROUPS = [["demerit1", "Demerit Points - Level 1", "Order Mark (1-5 pts per infraction)", "Total Order Mark", 2],
    ["demerit2", "Demerit Points - Level 2", "Conduct Mark (1-5 pts per infraction)", "Total Conduct Mark", 2],
    ["merit1", "Merit Points - Level 1", "Merit Mark (1-5 pts)", "Total Merit Mark", 3],
    ["merit2", "Merit Points - Level 2", "Merit Mark - Good Conduct (1-5 pts)", "Total Good Conduct", 3]];
  function classSheet(info, rows) {
    const out = [[`FORM ${String(info.className).toUpperCase()} · VIRTUS (Courage, Excellence) · ${info.term}`], [], ["Student name", "House Assignment"], ["", ""], ["", ""]];
    const merges = ["A1:AV1", "A3:A5", "B3:B5"]; let c = 2;
    GROUPS.forEach((g) => {
      out[2][c] = g[1]; out[3][c] = g[2]; merges.push(`${col(c)}3:${col(c + 8)}3`, `${col(c)}4:${col(c + 8)}4`);
      CATS.forEach((k, i) => { out[4][c + i] = k; }); out[4][c + 8] = g[3]; c += 9;
    });
    const EXTRA = ["Demerits L3 · Major", "Demerits L4 · Severe", "Demerits L5 · Severe", "Merits L3 · Distinction", "Merits L4 · Honour", "Merits L5 · VIRTUS Excellence",
      "Restored (pts)", "NET (merits − demerits)", "Correction step", "Merit award"];
    EXTRA.forEach((t, k) => { out[2][c + k] = t; merges.push(`${col(c + k)}3:${col(c + k)}5`); });
    rows.forEach((r, i) => {
      const R = 6 + i, line = [r.full_name, r.house || ""]; let cc = 2;
      GROUPS.forEach((g) => { CATS.forEach((k) => line.push(r.cells?.[g[0] + "|" + k] || "")); line.push({ f: `SUM(${col(cc)}${R}:${col(cc + 7)}${R})` }); cc += 9; });
      const lv = (g) => CATS.reduce((a, k) => a + (r.cells?.[g + "|" + k] || 0), 0) || "";
      line.push(lv("demerit3"), lv("demerit4"), lv("demerit5"), lv("merit3"), lv("merit4"), lv("merit5"), r.restored || "",
        { f: `${col(28)}${R}+${col(37)}${R}+${col(41)}${R}+${col(42)}${R}+${col(43)}${R}-${col(10)}${R}-${col(19)}${R}-${col(38)}${R}-${col(39)}${R}-${col(40)}${R}` });
      const s = step(r.demerits), a = award(r.merits); line.push(s ? s[1] : "", a ? a[1] : "");
      out.push(line);
    });
    const widths = [28, 22, ...Array(36).fill(11), 12, 12, 12, 12, 12, 13, 11, 13, 12, 12];
    const style = (i, j) => i === 0 ? 1 : i >= 2 && i <= 4 ? (j < 2 ? 4 : j < 20 ? 2 : j < 38 ? 3 : j < 41 ? 2 : j < 44 ? 3 : 4) : j === 1 ? hx(rows[i - 5]?.house) : (j < 2 ? 6 : (j === 10 || j === 19 || j === 28 || j === 37 || j === 45) ? 7 : 5);
    return sheetXml(out, merges, widths, style);
  }
  function masterSheet(term, all) {
    const out = [[`MASTER SHEET · VIRTUS (Courage, Excellence) · ${term}`], [], ["FORM", "NAME", "HOUSE", "DEMERITS L1", "DEMERITS L2", "DEMERITS L3", "DEMERITS L4", "DEMERITS L5", "MERITS L1", "MERITS L2", "MERITS L3", "MERITS L4", "MERITS L5", "NET", "CORRECTION STEP", "MERIT AWARD"]];
    all.forEach(([cn, rows]) => rows.forEach((r) => {
      const sum = (g) => CATS.reduce((a, k) => a + (r.cells?.[g + "|" + k] || 0), 0);
      const d = [1, 2, 3, 4, 5].map((l) => sum("demerit" + l)), m = [1, 2, 3, 4, 5].map((l) => sum("merit" + l));
      const s = step(r.demerits), a = award(r.merits), tot = (x) => x.reduce((p, q) => p + q, 0);
      out.push([cn, r.full_name, r.house || "", ...d, ...m, tot(m) - tot(d), s ? s[1] : "", a ? a[1] : ""]);
    }));
    const flat = all.flatMap(([, rows]) => rows);
    return sheetXml(out, ["A1:P1"], [12, 28, 22, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 10, 14, 14], (i, j) => i === 0 ? 1 : i === 2 ? 4 : i > 2 ? (j === 2 ? hx(flat[i - 3]?.house) : j < 3 ? 6 : 5) : 0)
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

  window.VIRTUS = { CATS, SHORT, HOUSES, HOUSE_COLOUR, HOUSE_TEXT, LEVELS, LEVEL_ACTION, DEMERITS: D, MERITS: M, RESTORE, LADDER, AWARDS, step, award, workbook };
})();
