/*
 * 成績單文字解析：把從學校網頁複製的文字變成一門一門的課。只做解析，比對課程地圖在 app.js。
 *
 * 學校頁面的欄位順序、分隔方式可能改，所以不靠固定欄位，改認「課碼」：
 *   - 每列一門課（Tab、空白或逗號分隔），或每格各佔一行（從手機複製常見）
 *   - 學期可以在每列（1131、113-1、113上、113H），也可以是段落標題（113 學年度第 1 學期）
 *   - 課碼前六碼是課程，後三碼是班別
 * 成績查詢系統（stuinfosys）「歷年學業成績列表」的欄位：
 *   序、學年期、課程代碼、課程名稱、學分數、成績、備註說明、通識向度、遠距、英語授課
 *   學分數寫成 [3]、<3>、3# 的不計入畢業學分（noCredit）；抵免的成績是空的，寫在備註
 * 貼上的內容有表格或整份網頁檔時先用 fromHTML 轉成 Tab 分隔，空的欄位才不會錯位。
 *
 * 成績：等第 C- 以上、百分制 60 以上、通過／抵免 → 已修；沒有成績 → 修課中；不及格、停修 → 不匯入
 */
window.TRANSCRIPT = (function () {
  const CODE = /^(?=(?:.*\d){2})[A-Z]{2}[A-Z0-9]{4}(?:[A-Z0-9]{1,3})?$/;
  const CJK = /[\u3400-\u9fff]/;
  const NUM = /^\d{1,3}(?:\.\d{1,2})?$/;
  const LETTER = /^(?:[A-C][+-]?|D[+-]?|[EFXPSU])$/;
  const FAIL = /不及格|不通過|未通過|不合格|^fail$/i;
  const DROP = /停修|退選|撤選|棄選|棄修/;
  const WAIT = /未到|未送|未評|未登|修課中|修習中|尚無成績/;
  const PASS = /抵免|免修|通過|及格|合格|^pass$/i;
  const KIND = /^(?:必修|選修|必選修|必|選|通識|共同必修|專業必修|專業選修|全|半)$/;
  const SEM = { 1: 1, 2: 2, 3: 3, H: 3, 一: 1, 二: 2, 三: 3, 上: 1, 下: 2, 暑: 3 };

  // 只把全形的英數、括號和空白轉半形；課名裡的「：」「－」照原樣留著
  const clean = (s) => s.replace(/[\u200b-\u200f\ufeff]/g, "").replace(/[\u00a0\u3000]/g, " ")
    .replace(/[０-９Ａ-Ｚａ-ｚ（）＋．＃＜＞［］／，]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
  const upper = (c) => c.toUpperCase().replace(/[－−–—]/g, "-"); // 「A－」
  const isGened = (code) => /^(?:GE|..G)/.test(code); // 通識中心 GE，或第三碼為 G
  const term = (y, s) => (+y >= 90 && +y <= 150 && SEM[s] ? `${+y}-${SEM[s]}` : "");
  function termOf(cell) {
    const m = /^(\d{2,3})[-/.]?([123H上下暑])(?:學期)?$/.exec(cell);
    return m ? term(m[1], m[2]) : "";
  }
  function headingTerm(line) {
    const m = /(\d{2,3})\s*學年度?\s*第?\s*([一二三123上下暑])/.exec(line);
    return m ? term(m[1], m[2]) : termOf(line.trim());
  }
  function splitLine(line) {
    let cells;
    if (line.includes("\t")) cells = line.split("\t");
    else if ((line.match(/,/g) || []).length >= 3) cells = line.split(",").map((c) => c.replace(/^\s*"|"\s*$/g, ""));
    else cells = line.split(/\s+/);
    // 「EE1001301 微積分(上)」黏在同一格時拆開
    return cells.map((c) => c.trim()).filter(Boolean).flatMap((c) => {
      const i = c.indexOf(" ");
      return i > 0 && CODE.test(c.slice(0, i).toUpperCase()) ? [c.slice(0, i), c.slice(i + 1).trim()] : [c];
    });
  }
  // 有標題列（或 Tab 分隔且是學校的欄位順序）時照欄位讀
  const COLS = { term: /學年期|^學期$/, code: /課程代碼|課碼|課號/, name: /課程名稱|科目名稱/, credits: /^學分/, grade: /^(?:成績|等第)$/, remark: /備註/, dim: /向度/ };
  const DEFAULT_COLS = { term: 1, code: 2, name: 3, credits: 4, grade: 5, remark: 6, dim: 7 };
  function readHeader(cells) {
    const cols = {};
    for (const k of Object.keys(COLS)) cols[k] = cells.findIndex((c) => COLS[k].test(c));
    return cols.name >= 0 && cols.credits >= 0 && cols.grade >= 0 ? cols : null;
  }
  function pickCols(raw, cols) {
    if (raw.length < 5) return null;
    const c = cols || (raw.length >= 8 && termOf(raw[1]) && isCode(raw[2].toUpperCase()) ? DEFAULT_COLS : null);
    if (!c || !creditsOf(raw[c.credits] || "") || !raw[c.name]) return null;
    const at = (k) => (c[k] >= 0 && raw[c[k]]) || "";
    return { cells: ["term", "code", "name", "credits", "grade", "remark"].map(at).filter(Boolean), dim: at("dim") };
  }
  // 學分數：3、0.5；[3] 教育學程、<3> 不計學分、3# 不計修習學分
  function creditsOf(c) {
    const m = /^([[<]?)\s*(\d{1,2}(?:\.\d{1,2})?)\s*([\]>]?)\s*(#?)$/.exec(c.replace(/^#\s*(.+)$/, "$1#"));
    return m && +m[2] <= 20 ? { value: Math.round(+m[2] * 2) / 2, noCredit: !!(m[1] || m[4]) } : null;
  }
  const isCode = (c) => CODE.test(c) && !termOf(c);

  // 每格各佔一行：用課碼切成一筆一筆
  function verticalRecords(lines) {
    const codes = lines.map((c, i) => (isCode(c) ? i : -1)).filter((i) => i >= 0);
    const starts = codes.map((i) => {
      let s = i;
      for (let k = 1; k <= 2 && i - k >= 0; k++) if (termOf(lines[i - k])) { s = i - k; break; }
      // 名稱在課碼前面的版面不支援直式；前面的流水號一併算進這一筆
      return s > 0 && /^\d{1,3}$/.test(lines[s - 1]) && codes.length > 1 && +lines[s - 1] === codes.indexOf(i) + 1 ? s - 1 : s;
    });
    let cur = "";
    return starts.map((s, k) => {
      const from = k ? codes[k - 1] + 1 : 0;
      for (let i = from; i < s; i++) { const t = /學年/.test(lines[i]) ? headingTerm(lines[i]) : ""; if (t) cur = t; }
      let end = k + 1 < starts.length ? starts[k + 1] : lines.length;
      for (let i = codes[k] + 1; i < end; i++) if (/學年/.test(lines[i]) && headingTerm(lines[i])) { end = i; break; }
      return { cells: lines.slice(s, end), term: cur };
    });
  }

  function readDim(cell, dims) {
    const m = /^([A-G])\s*[.:-]?\s*(.+)$/.exec(cell);
    const name = m ? m[2] : cell;
    return Object.keys(dims).find((k) => (m ? k === m[1] && name.startsWith(dims[k].slice(0, 2)) : name === dims[k])) || "";
  }

  function readRecord(cells, sectionTerm, dims, dimCell, spaced) {
    const ci = cells.findIndex((c) => isCode(c.toUpperCase()));
    const before = ci >= 0 ? cells.slice(0, ci) : [];
    let after = cells.slice(ci + 1);
    let t = "";
    let ti = -1;
    const pool = ci >= 0 ? before : cells;
    for (let i = 0; i < pool.length && !t; i++) {
      t = termOf(pool[i]);
      if (!t && i + 1 < pool.length && /^\d{2,3}$/.test(pool[i])) { t = term(pool[i], pool[i + 1]); if (t) ti = i + 1; }
      else if (t) ti = i;
    }
    if (ci < 0) { // 沒有課碼（例如抵免）：要有學期才算一門課
      if (!t) return null;
      after = cells.slice(ti + 1);
    } else if (!t) {
      const k = after.findIndex((c) => c.length >= 4 && termOf(c));
      if (k >= 0) { t = termOf(after[k]); after = after.filter((_, i) => i !== k); }
    }
    let ni = after.findIndex((c) => creditsOf(c));
    if (ni < 0) return null;
    // 空白分隔時「日文 1 2 A」：連續兩個小數字，前一個是課名的一部分。可能猜錯，交給使用者確認
    const numbered = !!spaced && ni > 0 && /^[1-9]$/.test(after[ni]) && /^[0-6](?:\.[05])?$/.test(after[ni + 1] || "") && (after.length > ni + 2 || +after[ni + 1] > 0);
    if (numbered) ni++;
    let name = after.slice(0, ni).filter((c) => !KIND.test(c)).join(" ");
    if (!name) name = before.slice(ti + 1).filter((c) => !/^\d+$/.test(c) && !KIND.test(c)).join(" ");
    if (!name || !(CJK.test(name) || /[A-Za-z]{3}/.test(name))) return null;
    const { value: credits, noCredit } = creditsOf(after[ni]);

    const rest = after.slice(ni + 1);
    const text = rest.join(" ");
    const letters = rest.map(upper).filter((c) => LETTER.test(c));
    const score = rest.find((c) => NUM.test(c) && +c <= 100);
    let dim = rest.map((c) => readDim(c, dims)).find(Boolean) || (rest.includes("G") ? "G" : "");
    if (dimCell) dim = (/^[A-G]$/.test(dimCell) ? dimCell : readDim(dimCell, dims)) || dim;
    let grade = "";
    let status;
    // 百分制或「成績未到」又有單獨一個字母：字母是通識向度
    if ((score !== undefined || WAIT.test(text)) && letters.length === 1 && /^[A-F]$/.test(letters[0])) dim = dim || letters.pop();
    // 通識只有一個字母、又沒有欄位可以對照：可能是成績，也可能是向度
    const unsure = dimCell === undefined && !dim && letters.length === 1 && /^[A-F]$/.test(letters[0]) && ci >= 0 && isGened(cells[ci].toUpperCase());
    if (letters.length) {
      grade = letters[0];
      status = /^(?:[A-C][+-]?|P|S)$/.test(grade) ? "done" : "fail";
      if (!dim && letters[1] && /^[A-F]$/.test(letters[1])) dim = letters[1];
    } else if (score !== undefined) {
      grade = score;
      status = +score >= 60 ? "done" : "fail";
    }
    const word = (re) => rest.find((c) => re.test(c));
    if (DROP.test(text)) { status = "drop"; grade = word(DROP); }
    else if (!status) {
      if (FAIL.test(text)) { status = "fail"; grade = word(FAIL) || "不及格"; }
      else if (WAIT.test(text)) { status = "taking"; grade = word(WAIT) || ""; }
      else if (PASS.test(text)) { status = "done"; grade = word(PASS) || "通過"; }
      else status = "taking";
    }
    return { term: t || sectionTerm, code: ci >= 0 ? cells[ci].toUpperCase() : "", name, credits, grade, status, dim, noCredit, unsure: numbered ? "num" : unsure };
  }

  function parse(input, dims = {}) {
    const lines = clean(String(input || "")).split(/\r?\n/).filter((l) => l.trim());
    const rows = [];
    const unread = [];
    const split = lines.map(splitLine);
    const alone = split.filter((c) => c.length <= 2 && c.some((x) => isCode(x.toUpperCase()))).length;
    const inline = split.filter((c) => c.length > 2 && c.some((x) => isCode(x.toUpperCase()))).length;
    if (alone > inline) {
      const flat = lines.flatMap((l) => (l.includes("\t") ? splitLine(l) : [l.trim()]).flatMap((c) => {
        const i = c.indexOf(" ");
        return i > 0 && (isCode(c.slice(0, i).toUpperCase()) || termOf(c.slice(0, i))) ? [c.slice(0, i), c.slice(i + 1).trim()] : [c];
      })).map((c) => (isCode(c.toUpperCase()) ? c.toUpperCase() : c));
      verticalRecords(flat).forEach((x) => {
        const r = readRecord(x.cells, x.term, dims);
        if (r) rows.push(r); else unread.push(x.cells.join(" "));
      });
      return { rows, unread };
    }
    let cur = "";
    let cols = null;
    lines.forEach((l, i) => {
      if (l.includes("\t")) {
        const raw = l.split("\t").map((c) => c.trim().replace(/\s+/g, " "));
        const h = readHeader(raw);
        if (h) { cols = h; return; }
        const pick = pickCols(raw, cols);
        const r = pick && readRecord(pick.cells, cur, dims, pick.dim);
        if (r) { rows.push(r); return; }
      }
      const coded = split[i].some((x) => isCode(x.toUpperCase()));
      const r = readRecord(split[i], cur, dims, undefined, !l.includes("\t"));
      if (r) { rows.push(r); return; }
      const h = !coded && headingTerm(l);
      if (h) { cur = h; return; }
      if (coded) unread.push(split[i].join(" "));
    });
    return { rows, unread };
  }

  // 網頁或剪貼簿裡的表格 → Tab 分隔的文字；沒有課程表格時回傳空字串。DOMParser 不會執行裡面的程式，也不會載入圖片
  function fromHTML(html) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const lines = [...doc.querySelectorAll("tr")].filter((tr) => !tr.querySelector("tr")).map((tr) =>
      [...tr.cells].map((c) => c.textContent.replace(/\s+/g, " ").trim()));
    const text = lines.filter((c) => readHeader(c) || c.some((x) => isCode(x.toUpperCase()))).map((c) => c.join("\t")).join("\n");
    return lines.some((c) => c.some((x) => isCode(x.toUpperCase()))) ? text : "";
  }

  return { parse, fromHTML, isGened, baseCode: (c) => String(c || "").toUpperCase().slice(0, 6) };
})();
