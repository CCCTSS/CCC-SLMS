/* CCC - SLMS: fill the school's lesson plan template (Word .docx) in the browser.
   LessonPlanDoc.build(info) -> Blob. info keys match the template's {{placeholders}}. */
(function () {
  "use strict";
  let cache = null;
  async function parts() {
    if (cache) return cache;
    const bin = Uint8Array.from(atob(window.LP_TEMPLATE_Z), (c) => c.charCodeAt(0));
    const stream = new Blob([bin]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    cache = JSON.parse(await new Response(stream).text());
    return cache;
  }
  const xml = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]))
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
  const KEYS = ["teacher", "department", "subject", "topic", "date", "class", "duration", "teaching_point", "pre_knowledge", "resources",
    "objectives", "set_induction", "teacher_activities", "student_activities", "evaluation", "closure", "homework", "contingency", "follow_up", "reflection"];
  function fill(doc, info) {
    doc = doc.replace(/<w:t>([^<]*\{\{)/g, '<w:t xml:space="preserve">$1');
    KEYS.forEach((k) => {
      const v = xml(String(info[k] ?? "").replace(/\r\n?/g, "\n").trim()).split("\n").join('</w:t><w:br/><w:t xml:space="preserve">');
      doc = doc.split("{{" + k + "}}").join(v);
    });
    return doc;
  }
  async function build(info) {
    const list = (await parts()).map(([name, c]) => {
      if (typeof c === "string") return [name, new Blob([name === "word/document.xml" ? fill(c, info) : c])];
      return [name, new Blob([Uint8Array.from(atob(c.b64), (x) => x.charCodeAt(0))])];
    });
    const zip = await CapSheet.bundle(list);
    return new Blob([zip], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  }
  window.LessonPlanDoc = { build, KEYS };
})();
