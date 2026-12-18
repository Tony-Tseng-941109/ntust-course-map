/*
 * 課程地圖：狀態管理、畢業門檻計算、畫面繪製、匯入匯出。
 * 全校共同規則在 common.js，各系規則在 departments/*.js。
 * 每個科系的紀錄分開存在瀏覽器 localStorage，可匯出成 JSON。
 */
(() => {
  "use strict";

  const C = window.NTUST_COMMON;
  const DEPTS = window.DEPARTMENTS;
  const APP_ID = "ntust-course-map";
  const LEGACY_APP_ID = "ntust-ee-course-map"; // 只支援電機系時的舊版檔案
  const LEGACY_KEY = "ntust-ee-course-map:v1";
  const has = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
  const keyOf = (dept) => `ntust-course-map:${dept}`; // 舊版「每系一份」的紀錄
  const OLD_DEPT_KEY = "ntust-course-map:dept";
  const PROFILES_KEY = "ntust-course-map:profiles";
  const CURRENT_KEY = "ntust-course-map:current";
  const THEME_KEY = "ntust-course-map:theme"; // 外觀設定，所有紀錄共用
  const pkey = (sid) => `ntust-course-map:p:${sid}`;
  const STATUSES = ["none", "planned", "taking", "done"];
  const RANK = { none: 0, planned: 1, taking: 2, done: 3 };
  const STATUS_LABEL = { none: "未修", planned: "計劃中", taking: "修課中", done: "已修" };
  const YEAR_NAME = ["", "第一學年", "第二學年", "第三學年", "第四學年"];
  const GRADE_NAME = ["", "大一", "大二", "大三", "大四", "大五", "大六"];
  const KIND_LABEL = {
    core: "專業必修", elective: "專業選修", zhRead: "國文", zhWrite: "國文", engTest: "英文能力檢測", pe: "體育",
    english: "英文", gened: "通識", social: "社會實踐", free: "其他選修",
  };

  // ---------------------------------------------------------------- 科系與課程目錄
  let D;            // 目前科系的規則
  let catalog;      // id → 課程（含 kind）
  let order;        // 課程目錄的順序
  let groupOf;      // 選組 id → 選組
  let CORE_TARGET;

  function useDept(id) {
    D = DEPTS[id];
    catalog = Object.create(null);
    order = [];
    groupOf = {};
    const reg = (item, kind, extra) => {
      catalog[item.id] = Object.assign({}, item, { kind }, extra || {});
      order.push(item.id);
    };
    D.required.years.forEach((y) => y.items.forEach((i) => reg(i, "core", { year: y.year })));
    (D.required.band ? D.required.band.items : []).forEach((i) => reg(i, "core", { band: true }));
    D.required.groups.forEach((g) => {
      groupOf[g.id] = g;
      g.items.forEach((i) => reg(i, "group", { group: g.id }));
    });
    D.elective.years.forEach((y) => y.items.forEach((i) => reg(i, "elective", { year: y.year })));
    C.chineseReading.forEach((i) => reg(i, "zhRead"));
    reg(C.chineseWriting, "zhWrite");
    reg(C.englishTest, "engTest");
    const PE_SEMS = ["一上", "一下", "二上", "二下", "三上", "三下", "四上", "四下"];
    for (let k = 1; k <= C.peTimes; k++) {
      reg({ id: "pe" + k, name: `體育（第 ${k} 學期）`, credits: 0, sem: PE_SEMS[k - 1] }, "pe");
    }
    CORE_TARGET = order.filter((i) => catalog[i].kind === "core").reduce((s, i) => s + catalog[i].credits, 0);
  }
  const hasGroups = () => D.required.groups.length > 0;
  const bindGroups = () => D.required.groups.filter((g) => g.bindTo);
  const kindLabel = (e) => (e.kind === "group" ? groupOf[e.group].name : e.kind === "minor" ? e.prog || "輔系" : KIND_LABEL[e.kind]);

  // ---------------------------------------------------------------- 狀態
  const ELECTIVE_ZONES = ["1", "2", "3", "4", "0"];
  const ZONE_NAME = { 0: "未指定學年", 1: "第一學年", 2: "第二學年", 3: "第三學年", 4: "第四學年" };

  function defaultState() {
    return {
      app: APP_ID, version: 2, dept: D.id,
      studentId: "",
      settings: { admissionYear: 113, overflow: "elective", theme: "auto" },
      records: {}, custom: [], electiveLayout: null, double: "", minors: [], minorRecords: {}, minorCustom: [], updatedAt: null, exportedAt: null,
    };
  }

  const isTerm = (t) => typeof t === "string" && /^\d{2,3}-[123]$/.test(t);

  // 檔案或舊紀錄是哪個科系的（舊版沒有 dept 欄位，一律是電機系）
  const deptOfRaw = (raw) => (raw && has(DEPTS, raw.dept) ? raw.dept : "ee");

  const CREDITS_MAX = 20; // 和新增課程的表單相同；離譜的學分會讓進度條畫不出來
  function normalize(raw) {
    const s = defaultState();
    if (!raw || typeof raw !== "object") return s;
    const st = raw.settings || {};
    const adm = parseInt(st.admissionYear, 10);
    if (adm >= 90 && adm <= 150) s.settings.admissionYear = adm;
    if (st.overflow === "free" || st.overflow === "elective") s.settings.overflow = st.overflow;
    if (["auto", "light", "dark"].includes(st.theme)) s.settings.theme = st.theme;
    s.studentId = cleanSid(raw.studentId);
    const recs = raw.records && typeof raw.records === "object" ? raw.records : {};
    for (const [id, r] of Object.entries(recs)) {
      if (!catalog[id] || !r) continue;
      const status = STATUSES.includes(r.status) ? r.status : "none";
      const term = isTerm(r.term) ? r.term : "";
      if (status !== "none" || term) s.records[id] = { status, term };
    }
    (Array.isArray(raw.custom) ? raw.custom : []).forEach((c) => {
      if (!c || !has(C.customCategories, c.cat)) return;
      const name = String(c.name || "").trim().slice(0, 60);
      const credits = Number(c.credits);
      if (!name || !(credits >= 0 && credits <= CREDITS_MAX)) return;
      s.custom.push({
        id: typeof c.id === "string" && c.id ? c.id : newId(),
        cat: c.cat, name, credits: Math.round(credits * 2) / 2,
        code: String(c.code || "").trim().toUpperCase().slice(0, 12),
        dim: c.cat === "gened" && has(C.genedDims, c.dim) ? c.dim : "",
        status: STATUSES.includes(c.status) ? c.status : "done",
        term: isTerm(c.term) ? c.term : "",
      });
    });
    // 專業選修方塊排在哪個學年：{ "0": [...], "1": [...], … }，0 = 未指定學年
    if (raw.electiveLayout && typeof raw.electiveLayout === "object") {
      const lay = {};
      for (const z of ELECTIVE_ZONES) {
        const arr = raw.electiveLayout[z];
        lay[z] = Array.isArray(arr) ? arr.filter((x) => typeof x === "string") : [];
      }
      s.electiveLayout = lay;
    }
    // 雙主修最多一個、輔系最多兩個，都不能是主系，同一個系不能同時是雙主修和輔系；
    // 只有雙主修／輔系才有的課的修課狀態記在 minorRecords
    if (typeof raw.double === "string" && raw.double !== D.id) s.double = raw.double.slice(0, 20);
    if (Array.isArray(raw.minors)) {
      s.minors = [...new Set(raw.minors.filter((x) => typeof x === "string" && x !== D.id && x !== s.double))].slice(0, 2);
    }
    const mrec = raw.minorRecords && typeof raw.minorRecords === "object" ? raw.minorRecords : {};
    for (const [k, r] of Object.entries(mrec)) {
      if (!r || !STATUSES.includes(r.status)) continue;
      const term = isTerm(r.term) ? r.term : "";
      if (r.status !== "none" || term) s.minorRecords[String(k).slice(0, 80)] = { status: r.status, term };
    }
    // 雙主修／輔系「本系開設之選修」自行新增的課；prog 是開課的科系 id
    (Array.isArray(raw.minorCustom) ? raw.minorCustom : []).forEach((c) => {
      if (!c || typeof c.prog !== "string") return;
      const name = String(c.name || "").trim().slice(0, 60);
      const credits = Number(c.credits);
      if (!name || !(credits >= 0 && credits <= CREDITS_MAX)) return;
      s.minorCustom.push({
        id: typeof c.id === "string" && c.id ? c.id : newId(),
        prog: c.prog.slice(0, 20), name, credits: Math.round(credits * 2) / 2,
        code: String(c.code || "").trim().toUpperCase().slice(0, 12),
        status: STATUSES.includes(c.status) ? c.status : "done",
        term: isTerm(c.term) ? c.term : "",
      });
    });
    s.updatedAt = typeof raw.updatedAt === "string" ? raw.updatedAt : null;
    s.exportedAt = typeof raw.exportedAt === "string" ? raw.exportedAt : null;
    return s;
  }

  // 學號只留英數字並轉大寫（也會用在匯出的檔名）
  function cleanSid(v) {
    return String(v || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
  }

  function newId() {
    return "c_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  // ---------------------------------------------------------------- 儲存：一份紀錄 = 一個學號 ＋ 一個科系
  // ntust-course-map:profiles     [{ sid, dept }]，學號建立時就綁定科系，之後不能改科系
  // ntust-course-map:current      目前開啟的學號
  // ntust-course-map:p:<學號>     該學號的修課紀錄
  let storageOk = true;
  function readStore(key) {
    try {
      const txt = localStorage.getItem(key);
      return txt ? JSON.parse(txt) : null;
    } catch (e) {
      storageOk = false;
      return null;
    }
  }
  function writeStore(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      storageOk = true;
    } catch (e) {
      storageOk = false;
    }
  }
  function removeStore(key) {
    try { localStorage.removeItem(key); } catch (e) { /* 不能存取 */ }
  }
  const hasContent = (raw) => !!raw && (Object.keys(raw.records || {}).length > 0 || (raw.custom || []).length > 0);

  const readTheme = () => { const t = readStore(THEME_KEY); return ["auto", "light", "dark"].includes(t) ? t : null; };
  const validProfiles = (list) => list.filter((p) => p && p.sid && cleanSid(p.sid) === p.sid && has(DEPTS, p.dept));

  let profiles = [];
  function saveProfiles() { writeStore(PROFILES_KEY, profiles); }
  const profileOf = (sid) => profiles.find((p) => p.sid === sid);

  // 還沒綁學號的舊紀錄（以前「每系一份」或只有電機系時的格式）
  const oldKeysOf = (dept) => [keyOf(dept)].concat(dept === "ee" ? [LEGACY_KEY] : []);
  function orphanOf(dept) {
    for (const k of oldKeysOf(dept)) {
      const raw = readStore(k);
      if (hasContent(raw) && !profileOf(cleanSid(raw.studentId))) return { key: k, raw };
    }
    return null;
  }
  // 第一次用新版：舊紀錄有學號的直接變成「學號＋科系」的紀錄；沒學號的等建立紀錄時再帶入
  function migrate() {
    for (const dept of Object.keys(DEPTS)) {
      const o = orphanOf(dept);
      const sid = o && cleanSid(o.raw.studentId);
      if (!sid) continue;
      useDept(dept);
      const s = normalize(o.raw);
      s.studentId = sid;
      writeStore(pkey(sid), s);
      profiles.push({ sid, dept });
      oldKeysOf(dept).forEach(removeStore);
    }
    saveProfiles();
    // 舊版記得上次看哪一系：開啟那一系的紀錄
    let last = null;
    try { last = localStorage.getItem(OLD_DEPT_KEY); } catch (e) { /* 不能存取 */ }
    const p = profiles.find((x) => x.dept === last);
    if (p) writeStore(CURRENT_KEY, p.sid);
    removeStore(OLD_DEPT_KEY);
  }

  function persist() {
    if (!state.studentId) return; // 還沒建立紀錄
    writeStore(pkey(state.studentId), state);
    writeStore(CURRENT_KEY, state.studentId);
  }

  // 開啟某個學號的紀錄（外觀設定沿用目前的）
  function openProfile(sid) {
    const p = profileOf(sid);
    if (!p) return;
    const theme = readTheme() || (state ? state.settings.theme : null);
    useDept(p.dept);
    const raw = readStore(pkey(sid));
    state = raw ? normalize(raw) : defaultState();
    state.studentId = sid;
    if (theme) state.settings.theme = theme;
    if (!readTheme()) writeStore(THEME_KEY, state.settings.theme);
    writeStore(CURRENT_KEY, sid);
    histReset();
  }

  // 學號 B11312345 → 入學學年 113
  function admissionFromSid(sid) {
    const m = /^[A-Z](\d{3})/.exec(sid);
    const y = m ? parseInt(m[1], 10) : 0;
    return y >= 90 && y <= 150 ? y : null;
  }

  function createProfile(sid, dept, adopt) {
    const theme = readTheme() || (state ? state.settings.theme : null);
    useDept(dept);
    const o = adopt ? orphanOf(dept) : null;
    state = o ? normalize(o.raw) : defaultState();
    state.studentId = sid;
    if (!o) state.settings.admissionYear = admissionFromSid(sid) || state.settings.admissionYear;
    if (theme) state.settings.theme = theme;
    if (o) oldKeysOf(dept).forEach(removeStore);
    profiles.push({ sid, dept });
    saveProfiles();
    persist();
    histReset();
  }

  // 改學號：紀錄搬到新學號下，科系不變
  function renameProfile(newSid) {
    const old = state.studentId;
    if (newSid === old) return true;
    if (profileOf(newSid)) { alert(`學號 ${newSid} 已經有紀錄了。`); return false; }
    profileOf(old).sid = newSid;
    state.studentId = newSid;
    saveProfiles();
    persist();
    removeStore(pkey(old));
    return true;
  }

  function deleteProfile(sid) {
    profiles = profiles.filter((p) => p.sid !== sid);
    saveProfiles();
    removeStore(pkey(sid));
    if (state.studentId === sid) {
      if (profiles.length) openProfile(profiles[0].sid);
      else {
        const theme = state.settings.theme;
        state = defaultState();
        state.settings.theme = theme;
        removeStore(CURRENT_KEY);
        histReset();
      }
    }
  }

  // 復原用的歷史：每次 save() 記下修改前的整份紀錄。只放在記憶體，切換紀錄或重新整理就清空
  const HIST_MAX = 50;
  const hist = { undo: [], redo: [], last: null };
  function histReset() {
    hist.undo = [];
    hist.redo = [];
    hist.last = state && state.studentId ? JSON.stringify(state) : null;
  }

  let state = null;
  const savedProfiles = readStore(PROFILES_KEY);
  if (Array.isArray(savedProfiles)) {
    profiles = validProfiles(savedProfiles);
  } else {
    migrate();
  }
  if (profiles.length) {
    const cur = readStore(CURRENT_KEY);
    openProfile(profileOf(cur) ? cur : profiles[0].sid);
  } else {
    useDept("ee");
    state = defaultState(); // 還沒有紀錄：會先請使用者建立
  }

  function save() {
    if (["undo", "redo"].includes($("#term-ask").dataset.mode)) hideTermAsk();
    if (track()) state.updatedAt = new Date().toISOString(); // 只換外觀不算修改，其他分頁才不會重新載入
    persist();
    render();
  }

  // ---------------------------------------------------------------- 復原與重做
  // 比較內容時不看時間、外觀和學號（外觀所有紀錄共用；改學號不能用復原改回去）
  function canon(json) {
    const x = JSON.parse(json);
    ["updatedAt", "exportedAt", "studentId"].forEach((k) => delete x[k]);
    delete x.settings.theme;
    const sort = (v) => (Array.isArray(v) ? v.map(sort) : v && typeof v === "object"
      ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sort(v[k])])) : v);
    return JSON.stringify(sort(x));
  }
  function track() {
    if (!state.studentId) return false;
    const now = JSON.stringify(state);
    const changed = !hist.last || canon(hist.last) !== canon(now);
    if (hist.last && changed) {
      hist.undo.push(hist.last);
      if (hist.undo.length > HIST_MAX) hist.undo.shift();
      hist.redo = [];
    }
    hist.last = now;
    return changed;
  }
  // 用一句話說明 a → b 改了什麼
  function describe(aJson, bJson) {
    const [a, b] = [JSON.parse(aJson), JSON.parse(bJson)];
    const flat = (x) => {
      const m = new Map();
      Object.entries(x.records || {}).forEach(([id, r]) => catalog[id] && m.set("r:" + id, { name: catalog[id].name, ...r }));
      Object.entries(x.minorRecords || {}).forEach(([k, r]) => m.set("m:" + k, { name: k.split("@")[0], ...r }));
      (x.custom || []).forEach((c) => m.set("c:" + c.id, c));
      (x.minorCustom || []).forEach((c) => m.set("x:" + c.id, c));
      return m;
    };
    const [fa, fb] = [flat(a), flat(b)];
    const out = [...new Set([...fa.keys(), ...fb.keys()])].map((k) => {
      const p = fa.get(k);
      const q = fb.get(k);
      const own = /^[cx]:/.test(k);
      const name = `「${(q || p).name}」`;
      if (own && !p) return { text: `新增${name}` };
      if (own && !q) return { text: `刪除${name}` };
      const [ps, qs] = [(p && p.status) || "none", (q && q.status) || "none"];
      const [pt, qt] = [(p && p.term) || "", (q && q.term) || ""];
      if (ps !== qs) return { text: `${name}標成${STATUS_LABEL[qs]}`, to: qs };
      if (pt !== qt) return { text: qt ? `${name}學期改成 ${qt}` : `清除${name}的學期` };
      return JSON.stringify(p) !== JSON.stringify(q) ? { text: `修改${name}` } : null;
    }).filter(Boolean);
    if (out.length === 1) return out[0].text;
    if (out.length) return out[0].to && out.every((x) => x.to === out[0].to) ? `${out.length} 門課標成${STATUS_LABEL[out[0].to]}` : `更改 ${out.length} 門課`;
    const set = (x) => JSON.stringify([x.settings.admissionYear, x.settings.overflow, x.double, x.minors]);
    return set(a) !== set(b) ? "更改設定" : "移動選修課的位置";
  }
  function timeTravel(from, to, isUndo) {
    if (!from.length || !state.studentId) return;
    const cur = JSON.stringify(state);
    const target = from.pop();
    to.push(cur);
    const text = isUndo ? describe(target, cur) : describe(cur, target);
    const keep = { sid: state.studentId, theme: state.settings.theme, exportedAt: state.exportedAt };
    state = normalize(JSON.parse(target));
    state.studentId = keep.sid;
    state.settings.theme = keep.theme;
    state.exportedAt = keep.exportedAt;
    state.updatedAt = new Date().toISOString();
    hist.last = JSON.stringify(state);
    persist();
    render();
    if (isUndo) showToast(`已復原：${text}`, "redo", "重做", 8000);
    else showToast(`已重做：${text}`, "undo", "復原", 8000);
  }
  const undo = () => timeTravel(hist.undo, hist.redo, true);
  const redo = () => timeTravel(hist.redo, hist.undo, false);
  const MAC = /Mac|iPhone|iPad/.test(navigator.platform || "");
  function renderHist() {
    const set = (el, label, list, text, key) => {
      el.disabled = !list.length;
      el.title = list.length ? `${label}：${text()}（${key}）` : `沒有可以${label}的修改`;
    };
    const top = (l) => l[l.length - 1];
    set($("#btn-undo"), "復原", hist.undo, () => describe(top(hist.undo), hist.last), MAC ? "⌘Z" : "Ctrl+Z");
    set($("#btn-redo"), "重做", hist.redo, () => describe(hist.last, top(hist.redo)), MAC ? "⇧⌘Z" : "Ctrl+Y");
  }

  // ---------------------------------------------------------------- 條目
  function entryOf(id) {
    const c = catalog[id];
    if (c) {
      const r = state.records[id] || {};
      return Object.assign({}, c, { status: r.status || "none", term: r.term || "", custom: false });
    }
    const x = state.custom.find((e) => e.id === id);
    return x ? Object.assign({}, x, { kind: x.cat, custom: true }) : null;
  }
  function allEntries() {
    return order.map(entryOf).concat(state.custom.map((x) => entryOf(x.id)));
  }

  // 專業選修的學年配置：先照使用者拖過的順序，沒出現過的課放回預設位置
  function electiveLayout() {
    const valid = new Set();
    const lay = { 0: [], 1: [], 2: [], 3: [], 4: [] };
    const saved = state.electiveLayout || {};
    const all = [];
    D.elective.years.forEach((y) => y.items.forEach((i) => all.push([i.id, String(y.year)])));
    state.custom.filter((x) => x.cat === "elective").forEach((x) => all.push([x.id, "0"]));
    all.forEach(([id]) => valid.add(id));
    const placed = new Set();
    for (const z of ELECTIVE_ZONES) {
      (saved[z] || []).forEach((id) => {
        if (valid.has(id) && !placed.has(id)) { lay[z].push(id); placed.add(id); }
      });
    }
    all.forEach(([id, z]) => { if (!placed.has(id)) lay[z].push(id); });
    return lay;
  }
  function zoneOf(id) {
    const lay = electiveLayout();
    return ELECTIVE_ZONES.find((z) => lay[z].includes(id));
  }
  function moveElective(id, zone, index) {
    const lay = electiveLayout();
    for (const z of ELECTIVE_ZONES) lay[z] = lay[z].filter((x) => x !== id);
    const list = lay[zone];
    list.splice(index == null ? list.length : Math.max(0, Math.min(index, list.length)), 0, id);
    state.electiveLayout = lay;
  }

  const byRank = (a, b) => RANK[b.status] - RANK[a.status] || order.indexOf(a.id) - order.indexOf(b.id);
  const sum = (arr) => arr.reduce((s, e) => s + e.credits, 0);

  // 自行新增的專業選修：科系有規定課碼開頭時才檢查
  function electiveCodeOk(code) {
    const pre = D.elective.codePrefixes || [];
    if (!code || !pre.length) return true;
    return pre.includes(code.slice(0, 2)) && code[2] !== "G";
  }

  // ---------------------------------------------------------------- 計算
  // th = 3 只算已修；2 加上修課中；1 再加上計劃中
  function compute(th) {
    const E = allEntries();
    const S = E.filter((e) => RANK[e.status] >= th && RANK[e.status] > 0);
    const ids = new Set(S.map((e) => e.id));
    const of = (kind) => S.filter((e) => e.kind === kind).sort(byRank);
    const role = {};

    // 必修（各學年＋橫跨四年的課，全部要修）
    const coreAll = E.filter((e) => e.kind === "core");
    const coreGot = sum(coreAll.filter((e) => ids.has(e.id)));
    const coreMissing = coreAll.filter((e) => !ids.has(e.id));
    const bandGot = sum(coreAll.filter((e) => e.band && ids.has(e.id)));

    // 選組：每組選 need 門；有 bindTo 的組，每門課要一對一綁定對方組裡已選的一門
    // 二分圖最大匹配，狀態越前面（已修）越優先
    const G = {};
    D.required.groups.forEach((g) => {
      G[g.id] = { sel: S.filter((e) => e.group === g.id).sort(byRank), counted: [] };
    });
    const match = {};   // 綁定方 id → 被綁的課 id
    const matchT = {};  // 被綁的課 id → 綁定方 id
    const boundTargets = new Set();
    bindGroups().forEach((g) => {
      const targetSet = new Set(G[g.bindTo].sel.map((e) => e.id));
      const tryAug = (item, seen) => {
        for (const t of item.bind) {
          if (!targetSet.has(t) || seen.has(t)) continue;
          seen.add(t);
          if (!matchT[t] || tryAug(catalog[matchT[t]], seen)) {
            matchT[t] = item.id;
            match[item.id] = t;
            return true;
          }
        }
        return false;
      };
      G[g.id].sel.forEach((e) => tryAug(e, new Set()));
      G[g.id].counted = G[g.id].sel.filter((e) => match[e.id]).slice(0, g.need);
      G[g.id].counted.forEach((e) => boundTargets.add(match[e.id]));
    });
    // overflowTo：來源組沒算到的課，加進目標組一起算（例如電子系三選一多修的實習 → 實習任選四）
    const fedIds = new Set();
    D.required.groups.filter((g) => !g.bindTo).forEach((g) => {
      D.required.groups.filter((x) => x.overflowTo === g.id).forEach((x) => {
        const c = new Set(G[x.id].counted.map((e) => e.id));
        G[x.id].sel.filter((e) => !c.has(e.id)).forEach((e) => { fedIds.add(e.id); G[g.id].sel.push(e); });
      });
      G[g.id].sel.sort(byRank);
      const sel = G[g.id].sel;
      if (g.paths) {
        const ids = pathOf(g).ids;
        G[g.id].counted = sel.filter((e) => ids.includes(e.id));
      } else if (g.needCredits) {
        // 學分夠了就停，後面多修的算 overflow
        let got = 0;
        G[g.id].counted = sel.filter((e) => { if (got >= g.needCredits) return false; got += e.credits; return true; });
      } else {
        G[g.id].counted = sel.filter((e) => boundTargets.has(e.id))
          .concat(sel.filter((e) => !boundTargets.has(e.id))).slice(0, g.need);
      }
    });

    // 選組多修的課：預設算專業選修（設定可改成只算總學分）
    const overflow = [];
    D.required.groups.forEach((g) => {
      const counted = new Set(G[g.id].counted.map((e) => e.id));
      G[g.id].sel.forEach((e) => {
        if (g.overflowTo && !counted.has(e.id)) return; // 由目標組決定
        if (fedIds.has(e.id) && e.group !== g.id) {
          role[e.id] = counted.has(e.id) ? "transfer" : "overflow";
          if (!counted.has(e.id)) overflow.push(e);
          return;
        }
        if (counted.has(e.id)) role[e.id] = "counted";
        else {
          role[e.id] = g.bindTo && !match[e.id] ? "unbound" : "overflow";
          overflow.push(e);
        }
      });
    });
    const overflowCredits = sum(overflow);
    const toElective = state.settings.overflow === "elective";
    const groupGot = D.required.groups.reduce((s, g) => s + groupState(g, { G }).pro, 0);
    const proGot = coreGot + groupGot;

    // 專業選修
    // 自行新增但課碼不符的不算專業選修，當成其他選修（只算總學分，或自由選修）
    const isElec = (e) => !e.custom || electiveCodeOk(e.code);
    const elec = S.filter((e) => e.kind === "elective" && isElec(e));
    const badElec = S.filter((e) => e.kind === "elective" && !isElec(e));
    const elecGot = sum(elec) + (toElective ? overflowCredits : 0);
    // 自由選修（科系有訂最低學分時）：其他選修，加上超過門檻的專業選修
    const freeGot = sum(of("free")) + sum(badElec) + Math.max(0, elecGot - D.elective.credits) + (toElective ? 0 : overflowCredits);

    // 國文
    const zhRead = of("zhRead");
    const zhReadCounted = zhRead.slice(0, 1);
    const zhWrite = ids.has(C.chineseWriting.id);
    const zhGot = sum(zhReadCounted) + (zhWrite ? C.chineseWriting.credits : 0);

    // 英文、通識、社會實踐、體育
    const enGot = sum(of("english"));
    const gened = of("gened");
    const genedGot = sum(gened);
    const dims = new Set(gened.map((e) => e.dim).filter((d) => C.genedCountedDims.includes(d)));
    const socialGot = sum(of("social"));
    const peGot = of("pe").length;
    const engTest = ids.has(C.englishTest.id);

    const total = sum(S);
    return {
      S, ids, role, match, matchT, G, coreGot, coreMissing, bandGot, overflow, overflowCredits, proGot,
      elecGot, freeGot, elec, zhReadCounted, zhWrite, zhGot, enGot, genedGot, dims, socialGot, peGot, engTest, total,
    };
  }

  // 選組的進度：need 門／needCredits 學分／paths（整組擇一）；proNeed 是這組要算進專業必修的學分，pro 是已算進去的
  function groupState(g, r) {
    const c = r.G[g.id].counted;
    if (g.needCredits) {
      const got = Math.min(sum(c), g.needCredits);
      return { got, need: g.needCredits, unit: "學分", pro: got, proNeed: g.needCredits };
    }
    if (g.paths) {
      const ids = pathOf(g).ids;
      return { got: c.length, need: ids.length, unit: "門", pro: sum(c), proNeed: sum(ids.map((i) => catalog[i])) };
    }
    // 學分較多的課（電子系 2 學分實習）不能拿多的學分補別組的缺
    const proNeed = g.need * g.items[0].credits;
    return { got: c.length, need: g.need, unit: "門", pro: Math.min(sum(c), proNeed), proNeed };
  }
  // paths 的組採用哪一條：已選學分最多的，同分取已修較多的，都沒選取第一條
  function pathOf(g) {
    const score = (x) => x.ids.reduce((s, i) => {
      const e = entryOf(i);
      return s + (e.status === "none" ? 0 : e.credits * 10 + RANK[e.status]);
    }, 0);
    return g.paths.reduce((best, x) => (score(x) > score(best) ? x : best));
  }
  const proTarget = () => CORE_TARGET + D.required.groups.reduce((s, g) => s + groupState(g, R[2]).proNeed, 0);

  function requirements(R) {
    const v = (f) => R.map(f);
    const rows = [
      { key: "total", name: "畢業總學分", unit: "學分", target: D.totalCredits, vals: v((r) => r.total) },
      { key: "pro", name: "專業必修", unit: "學分", target: proTarget(), vals: v((r) => r.proGot) },
    ];
    const band = D.required.band;
    if (hasGroups() || band) {
      const bandTarget = band ? band.items.reduce((s, i) => s + i.credits, 0) : 0;
      rows.push({ key: "core", name: D.required.coreName || "核心課程", unit: "學分", target: CORE_TARGET - bandTarget,
        vals: v((r) => r.coreGot - r.bandGot), sub: true });
      if (band) rows.push({ key: "band", name: band.title, unit: "學分", target: bandTarget, vals: v((r) => r.bandGot), sub: true });
      D.required.groups.forEach((g) => rows.push({
        key: "g_" + g.id, name: g.name + (g.bindTo ? "（已綁定）" : "") + (g.paths && R[2].G[g.id].sel.length ? `（${pathOf(g).name}）` : ""),
        unit: groupState(g, R[2]).unit, target: groupState(g, R[2]).need, vals: v((r) => groupState(g, r).got), sub: true,
      }));
    }
    if (D.elective.credits) rows.push({ key: "elec", name: "專業選修", unit: "學分", target: D.elective.credits, vals: v((r) => r.elecGot) });
    if (D.free) rows.push({ key: "free", name: "自由選修", unit: "學分", target: D.free.credits, vals: v((r) => r.freeGot) });
    rows.push(
      { key: "zh", name: "國文", unit: "學分", target: C.chineseCredits, vals: v((r) => r.zhGot) },
      { key: "en", name: "英文", unit: "學分", target: C.englishCredits, vals: v((r) => r.enGot) },
      { key: "entest", name: "校定英文能力檢測", unit: "次", target: 1, vals: v((r) => (r.engTest ? 1 : 0)) },
      { key: "gened", name: "通識", unit: "學分", target: C.genedCredits, vals: v((r) => r.genedGot) },
      { key: "dims", name: "通識向度（A–F）", unit: "個", target: C.genedDimsNeeded, vals: v((r) => r.dims.size), sub: true },
      { key: "pe", name: "體育", unit: "學期", target: C.peTimes, vals: v((r) => r.peGot) },
      { key: "social", name: "社會實踐", unit: "學分", target: C.socialCredits, vals: v((r) => r.socialGot) },
    );
    return rows;
  }

  // ---------------------------------------------------------------- 學期
  function currentTerm() {
    const d = new Date();
    const m = d.getMonth() + 1;
    const roc = d.getFullYear() - 1911;
    if (m >= 8) return `${roc}-1`;
    if (m === 1) return `${roc - 1}-1`;
    return `${roc - 1}-2`;
  }
  function termLabel(t) {
    const [y, s] = t.split("-").map(Number);
    const g = y - state.settings.admissionYear + 1;
    const grade = GRADE_NAME[g] || "";
    const half = s === 1 ? "上" : s === 2 ? "下" : "暑修";
    return grade ? `${grade}${s === 3 ? " " : ""}${half}` : half === "暑修" ? "暑修" : `${half}學期`;
  }
  function termOptions(extra) {
    const a = state.settings.admissionYear;
    const list = [];
    for (let y = a; y <= a + 5; y++) list.push(`${y}-1`, `${y}-2`, `${y}-3`);
    if (extra && isTerm(extra) && !list.includes(extra)) list.push(extra);
    return list.sort(termCmp);
  }
  function termCmp(a, b) {
    const [ay, as] = a.split("-").map(Number);
    const [by, bs] = b.split("-").map(Number);
    return ay - by || as - bs;
  }
  // 課程地圖建議的學期：「三下」是一個，「三」是上下兩個，「三下、四上」「三、四」是好幾個；
  // 只寫學年但課名有(上)／(下)的，照課名
  function suggestTerms(e) {
    const src = e.sem || (e.kind === "elective" && e.year ? "一二三四"[e.year - 1] : "");
    const inName = /\(([上下])\)$/.exec(String(e.name || "").replace(/（/g, "(").replace(/）/g, ")").trim());
    const out = [];
    src.split("、").forEach((x) => {
      const m = /^([一二三四])([上下])?$/.exec(x);
      if (!m) return;
      const y = state.settings.admissionYear + "一二三四".indexOf(m[1]);
      const half = m[2] || (inName && inName[1]);
      if (half !== "下") out.push(`${y}-1`);
      if (half !== "上") out.push(`${y}-2`);
    });
    return out;
  }
  // 只有一個可能時才自動帶入，其他由 askTerm 問
  const suggestTerm = (e) => { const t = suggestTerms(e); return t.length === 1 ? t[0] : ""; };

  // ---------------------------------------------------------------- 工具
  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => (Math.round(n * 10) / 10).toString();
  const fmtTime = (iso) => {
    const d = new Date(iso);
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  };

  // ---------------------------------------------------------------- 繪製
  let R; // [已修, 含修課中, 含計劃中]
  function render() {
    applyTheme();
    R = [compute(3), compute(2), compute(1)];
    computeMinors();
    renderDept();
    renderHist();
    renderSavebar();
    renderSid();
    renderOverview();
    renderReq();
    renderGap();
    renderMap();
    renderBind();
    renderMinor();
    renderTerms();
  }

  // 頁首、標題等跟科系有關的文字
  function renderDept() {
    document.title = `${D.name}課程地圖｜修課進度`;
    $("#brand-name").textContent = `${D.short}課程地圖`;
    $("#dept-name").textContent = D.name;
    $("#dept-total").textContent = D.totalCredits;
    $("#foot").textContent = `規則依${D.basis}整理，結果請以學校系統和系辦公告為準。`;
    const pre = D.elective.codePrefixes || [];
    $("#code-input").placeholder = pre.length ? `例如 ${pre[1] || pre[0]}4303` : "選填";
    $("#fs-overflow").hidden = !hasGroups();
    $("#overflow-legend").textContent = D.required.overflowNote || "選組多修的課";
    const hasBind = bindGroups().length > 0;
    $("#sec-bind").hidden = !hasBind;
    $("#nav-bind").hidden = !hasBind;
    // 段落編號依顯示的段落重排
    let n = 0;
    document.querySelectorAll("section.step").forEach((sec) => { if (!sec.hidden) sec.querySelector(".n").textContent = ++n; });
  }

  // 頁首的學號：點一下可以切換或建立其他學號的紀錄
  function renderSid() {
    $("#sid").innerHTML = state.studentId
      ? `<button type="button" class="sid-show" data-profile title="切換或建立修課紀錄"><span class="sid-label">學號</span><span class="num">${esc(state.studentId)}</span><span class="sid-dept">${esc(D.short)}</span><span class="sid-hint">切換／新增</span></button>`
      : `<button type="button" class="sid-show is-empty" data-profile><span class="sid-label">學號</span>尚未建立紀錄，按這裡建立</button>`;
  }
  $("#sid").addEventListener("click", (ev) => { if (ev.target.closest("[data-profile]")) openProfiles(); });

  // ---------------------------------------------------------------- 修課紀錄對話框
  const pdlg = $("#dlg-profile");
  const pform = $("#form-profile");
  let setupMode = false;

  function fmtDate(iso) {
    return iso ? fmtTime(iso).slice(0, 10) : "";
  }
  function renderProfileList() {
    const box = $("#profile-list");
    if (!profiles.length) { box.innerHTML = ""; return; }
    box.innerHTML = `<p class="sub-head"><span>這個瀏覽器裡的紀錄</span></p><ul class="plist">${profiles.map((p) => {
      const cur = p.sid === state.studentId;
      const raw = cur ? state : readStore(pkey(p.sid));
      const when = raw && raw.updatedAt ? `<span class="lterm">${fmtDate(raw.updatedAt)}</span>` : "";
      return `<li class="${cur ? "is-current" : ""}"><span class="p-sid">${esc(p.sid)}</span>
        <span class="p-dept">${esc(DEPTS[p.dept].name)}${when}</span>
        ${cur ? `<span class="p-cur">使用中</span>` : `<button type="button" class="btn btn-sm" data-open="${esc(p.sid)}">開啟</button>`}
        <button type="button" class="btn btn-sm btn-ghost" data-del="${esc(p.sid)}">刪除</button></li>`;
    }).join("")}</ul>`;
  }
  function updateAdopt() {
    const o = orphanOf(pform.elements.dept.value);
    const n = o ? Object.keys(o.raw.records || {}).length + (o.raw.custom || []).length : 0;
    $("#adopt-wrap").hidden = !o;
    $("#adopt-text").textContent = o ? `帶入這個瀏覽器裡之前還沒填學號的${DEPTS[pform.elements.dept.value].name}紀錄（${n} 筆）` : "";
  }
  function openProfiles(setup) {
    setupMode = !!setup;
    pdlg.classList.toggle("is-setup", setupMode);
    $("#dlg-profile-title").textContent = setupMode ? "建立修課紀錄" : "修課紀錄";
    $("#profile-new-title").textContent = setupMode ? "學號與科系" : "建立新的紀錄";
    renderProfileList();
    const f = pform.elements;
    f.sid.value = "";
    const cols = C.colleges.map((c) => [c, Object.values(DEPTS).filter((x) => x.college === c)]).filter(([, l]) => l.length);
    f.dept.innerHTML = cols.map(([c, l]) => `<optgroup label="${esc(c)}">${l.map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join("")}</optgroup>`).join("");
    f.dept.value = D.id;
    $("#profile-warn").textContent = "";
    updateAdopt();
    if (!pdlg.open) pdlg.showModal();
    if (setupMode) f.sid.focus();
  }
  pform.elements.dept.addEventListener("change", updateAdopt);
  pform.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const f = pform.elements;
    const sid = cleanSid(f.sid.value);
    const warn = (t) => { $("#profile-warn").textContent = t; f.sid.focus(); };
    if (!sid) return warn("請填學號。");
    const ex = profileOf(sid);
    if (ex) return warn(`學號 ${sid} 已經有紀錄了（綁定${DEPTS[ex.dept].name}），請在上面的清單開啟。`);
    createProfile(sid, f.dept.value, !$("#adopt-wrap").hidden && f.adopt.checked);
    setupMode = false;
    pdlg.close();
    render();
    window.scrollTo(0, 0);
  });
  $("#profile-list").addEventListener("click", (ev) => {
    const o = ev.target.closest("[data-open]");
    if (o) {
      openProfile(o.dataset.open);
      pdlg.close();
      render();
      window.scrollTo(0, 0);
      return;
    }
    const d = ev.target.closest("[data-del]");
    if (d) {
      const sid = d.dataset.del;
      const p = profileOf(sid);
      if (!confirm(`刪除「${sid}・${DEPTS[p.dept].name}」的修課紀錄？\n刪除後無法復原，建議先匯出 JSON 備份。`)) return;
      deleteProfile(sid);
      render();
      if (!profiles.length) openProfiles(true);
      else renderProfileList();
    }
  });
  $("#btn-profile-close").addEventListener("click", () => { if (!setupMode) pdlg.close(); });
  pdlg.addEventListener("cancel", (ev) => { if (setupMode) ev.preventDefault(); }); // 還沒建立紀錄時不能關掉
  pdlg.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && setupMode) ev.preventDefault(); });
  // 瀏覽器會強制放行連續的 Esc，被關掉就再打開
  pdlg.addEventListener("close", () => { if (setupMode && !state.studentId && !pdlg.open) pdlg.showModal(); });
  pdlg.addEventListener("click", (ev) => { if (ev.target === pdlg && !setupMode) pdlg.close(); });
  $("#btn-profile-import").addEventListener("click", () => $("#file-import").click());

  function renderSavebar() {
    const bar = $("#savebar");
    if (!storageOk) {
      bar.innerHTML = "<strong>這個瀏覽器不能自動儲存</strong>，關掉前請先按「匯出 JSON」。";
      return;
    }
    if (!state.studentId) {
      bar.innerHTML = "<strong>還沒建立修課紀錄，勾的課不會儲存</strong>，請先按上面的「學號」建立。";
      return;
    }
    const parts = ["紀錄自動存在這個瀏覽器"];
    if (state.updatedAt) parts.push(`最後修改 ${fmtTime(state.updatedAt)}`);
    if (state.exportedAt) parts.push(`上次匯出 ${fmtTime(state.exportedAt)}`);
    let html = esc(parts.join("　·　"));
    if (state.updatedAt && (!state.exportedAt || state.updatedAt > state.exportedAt)) {
      html += "　·　<strong>有尚未匯出的變更</strong>";
    }
    bar.innerHTML = html;
  }

  function renderOverview() {
    const [d, t, p] = R;
    const T = D.totalCredits;
    const scale = Math.max(T, p.total);
    const pct = (n) => (n / scale) * 100;
    let ticks = "";
    for (let i = 0; i <= scale; i++) {
      const major = i % 10 === 0;
      if (i % 5 !== 0 && i !== T) continue;
      ticks += `<span class="tick${major || i === T ? " major" : ""}" style="left:${pct(i)}%"></span>`;
      if ((major && T - i >= 6) || i === T) {
        ticks += `<span class="tick-n num${i === T ? " end" : i % 20 ? " t-minor" : ""}" style="left:${pct(i)}%">${i}</span>`;
      }
    }
    const left = Math.max(0, T - d.total);
    $("#overview").innerHTML = `
      <div class="figures">
        <div class="fig fig-main">
          <button type="button" class="fig-btn" data-fig="done">
            <span class="fig-label">已修學分<span class="fig-more">查看課程</span></span>
            <span class="fig-value num">${fmt(d.total)}<small>/ ${T}</small></span></button>
          <p class="fig-sub">${left > 0 ? `畢業總學分還差 ${fmt(left)} 學分` : "總學分已達畢業門檻"}</p>
        </div>
        <div class="fig">
          <button type="button" class="fig-btn" data-fig="taking">
            <span class="fig-label">修課中<span class="fig-more">查看課程</span></span>
            <span class="fig-value num">${fmt(t.total - d.total)}</span></button>
        </div>
        <div class="fig">
          <button type="button" class="fig-btn" data-fig="planned">
            <span class="fig-label">計劃中<span class="fig-more">查看課程</span></span>
            <span class="fig-value num">${fmt(p.total - t.total)}</span></button>
        </div>
        <div class="fig">
          <button type="button" class="fig-btn" data-fig="left">
            <span class="fig-label">尚未安排<span class="fig-more">查看缺口</span></span>
            <span class="fig-value num">${fmt(Math.max(0, T - p.total))}</span></button>
        </div>
      </div>
      <div class="ruler" aria-hidden="true">
        <div class="ruler-bar">
          <span class="ruler-seg seg-done" style="width:${pct(d.total)}%"></span>
          <span class="ruler-seg seg-taking" style="width:${pct(t.total - d.total)}%"></span>
          <span class="ruler-seg seg-planned" style="width:${pct(p.total - t.total)}%"></span>
        </div>
        <div class="ruler-ticks">${ticks}</div>
      </div>
      <div class="ruler-key">
        <span><i class="seg-done"></i>已修</span>
        <span><i class="seg-taking"></i>修課中</span>
        <span><i class="seg-planned"></i>計劃中</span>
        <span><i></i>尚未安排</span>
      </div>`;
  }

  function minibar(vals, target) {
    const w = (n) => Math.min(100, (n / target) * 100);
    const [a, b, c] = vals.map((x) => Math.min(x, target));
    return `<div class="minibar">
      <span class="seg-done" style="width:${w(a)}%"></span>
      <span class="seg-taking" style="width:${w(b) - w(a)}%"></span>
      <span class="seg-planned" style="width:${w(c) - w(b)}%"></span></div>`;
  }

  function stateText(r) {
    const [d, , p] = r.vals;
    if (d >= r.target) return `<span class="state-ok">達成</span>`;
    if (p >= r.target) return `<span class="state-plan">修完即達成</span>`;
    return `<span class="state-due">還差 ${fmt(r.target - p)} ${r.unit}</span>`;
  }

  function renderReq() {
    const rows = requirements(R).map((r) => {
      const [d, t, p] = r.vals;
      return `<tr class="${r.sub ? "r-sub" : ""}">
        <td class="r-name">${esc(r.name)}</td>
        <td class="r-bar">${minibar(r.vals, r.target)}</td>
        <td class="r-num">${fmt(d)}</td>
        <td class="r-num">${t - d ? "+" + fmt(t - d) : "–"}</td>
        <td class="r-num">${p - t ? "+" + fmt(p - t) : "–"}</td>
        <td class="r-num">${fmt(r.target)} <span class="unit">${r.unit}</span></td>
        <td class="r-state">${stateText(r)}</td></tr>`;
    }).join("");
    $("#req").innerHTML = `<table class="req">
      <thead><tr><th>項目</th><th class="r-bar">進度</th><th class="r-num">已修</th><th class="r-num">修課中</th>
      <th class="r-num">計劃中</th><th class="r-num">需要</th><th>狀態</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  function semNote(e) {
    return e.sem ? `<span class="meta">建議 ${esc(e.sem)}</span>` : "";
  }

  function renderGap() {
    const P = R[2];
    const items = [];
    const add = (title, need, body) => items.push(`<div class="gap-item"><h3><span>${esc(title)}</span><span class="num">${need}</span></h3>${body}</div>`);
    const list = (arr, fn) => `<ul>${arr.map((e) => `<li>${fn ? fn(e) : esc(e.name) + semNote(e)}</li>`).join("")}</ul>`;

    if (P.coreMissing.length) {
      add("專業必修", `${fmt(sum(P.coreMissing))} 學分`,
        list(P.coreMissing, (e) => `${esc(e.name)}<span class="meta">${fmt(e.credits)} 學分${e.sem ? " · 建議 " + esc(e.sem) : ""}</span>`));
    }
    let groupNeedCred = 0;
    D.required.groups.forEach((g) => {
      const st = groupState(g, P);
      const need = st.need - st.got;
      if (need <= 0) return;
      groupNeedCred += st.proNeed - st.pro;
      if (g.paths) {
        const none = !P.G[g.id].sel.length;
        const left = (x) => x.ids.filter((i) => !P.ids.has(i)).map((i) => `${esc(catalog[i].name)}（${fmt(catalog[i].credits)} 學分）`).join("、");
        const use = none ? g.paths : [pathOf(g)];
        add(g.name, `${need} 門`, `<p>${none ? "下列擇一組修完。" : `目前採用「${esc(use[0].name)}」，還要修：`}</p><ul>${use.map((x) => `<li>${none ? esc(x.name) + "：" : ""}${left(x)}</li>`).join("")}</ul>`);
        return;
      }
      if (g.needCredits) {
        const opts = g.items.filter((l) => !P.ids.has(l.id)).map((l) => catalog[l.id]);
        add(g.name, `${fmt(need)} 學分`, `<p>${g.hint ? esc(g.hint) + "。" : ""}</p>${list(opts, (e) => `${esc(e.name)}<span class="meta">${fmt(e.credits)} 學分</span>`)}`);
        return;
      }
      if (!g.bindTo) {
        const opts = g.items.filter((l) => !P.ids.has(l.id)).map((l) => catalog[l.id]);
        add(g.name, `${need} 門`, `<p>從下列擇 ${need} 門。${g.hint ? esc(g.hint) : ""}</p>${list(opts)}`);
        return;
      }
      const tUnit = groupOf[g.bindTo].unit || "課";
      const ready = [];
      const later = [];
      g.items.filter((l) => !P.ids.has(l.id)).forEach((l) => {
        const free = l.bind.filter((b) => P.ids.has(b) && !P.matchT[b]);
        if (free.length) ready.push(`${esc(l.name)}<span class="meta">可綁 ${free.map((b) => esc(catalog[b].name)).join("／")}</span>`);
        else later.push(`${esc(l.name)}<span class="meta">要先修 ${l.bind.map((b) => esc(catalog[b].name)).join(" 或 ")}</span>`);
      });
      const unbound = P.G[g.id].sel.filter((l) => P.role[l.id] === "unbound");
      add(g.name, `${need} 門`,
        (unbound.length ? `<p>${unbound.map((l) => esc(l.name)).join("、")}還沒有${tUnit}可以綁定。</p>` : "") +
        (ready.length ? `<p>已有${tUnit}，可以直接修：</p><ul>${ready.map((x) => `<li>${x}</li>`).join("")}</ul>` : "") +
        (later.length ? `<p>需要另外修對應${tUnit}：</p><ul>${later.map((x) => `<li>${x}</li>`).join("")}</ul>` : ""));
    });
    const elecNeed = D.elective.credits - P.elecGot;
    if (elecNeed > 0) {
      const opts = [];
      D.elective.years.forEach((y) => y.items.forEach((i) => { if (!P.ids.has(i.id)) opts.push(catalog[i.id]); }));
      const pre = D.elective.codePrefixes || [];
      add("專業選修", `${fmt(elecNeed)} 學分`,
        opts.length === 0 ? `<p>課程地圖沒有列建議課，${pre.length ? `${pre.join("/")} 課碼的課` : "系上選修"}修了請在課程地圖的「專業選修」新增。</p>` : `<p>課程地圖建議課（${pre.length ? `清單外的 ${pre.join("/")} 課碼課程也算` : "清單外的系上選修也算，可以自行新增"}）：</p>${list(opts, (e) => `${esc(e.name)}<span class="meta">${fmt(e.credits)} 學分</span>`)}`);
    }
    const freeNeed = D.free ? D.free.credits - P.freeGot : 0;
    if (freeNeed > 0) add("自由選修", `${fmt(freeNeed)} 學分`, `<p>${esc(D.free.note)}。超過門檻的專業選修也算在內，其餘請在「其他選修」新增。</p>`);
    const zhNeed = C.chineseCredits - P.zhGot;
    if (zhNeed > 0) {
      const miss = [];
      if (!P.zhReadCounted.length) miss.push("閱讀課程四選一：" + C.chineseReading.map((e) => e.name).join("、"));
      if (!P.zhWrite) miss.push(C.chineseWriting.name);
      add("國文", `${fmt(zhNeed)} 學分`, `<ul>${miss.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>`);
    }
    if (P.enGot < C.englishCredits) add("英文", `${fmt(C.englishCredits - P.enGot)} 學分`, "<p>語言中心英文課程，修完在課程地圖的「英文」新增。</p>");
    if (!P.engTest) add("校定英文能力檢測", "1 次", "<p>0 學分，通過後在課程地圖勾選。</p>");
    const gNeed = C.genedCredits - P.genedGot;
    const dNeed = C.genedDimsNeeded - P.dims.size;
    if (gNeed > 0 || dNeed > 0) {
      const missingDims = C.genedCountedDims.filter((d) => !P.dims.has(d));
      add("通識", gNeed > 0 ? `${fmt(gNeed)} 學分` : `${dNeed} 個向度`,
        (gNeed > 0 ? `<p>還差 ${fmt(gNeed)} 學分。</p>` : "") +
        (dNeed > 0 ? `<p>還要再修 ${dNeed} 個不同向度，尚未修過：</p>${list(missingDims.map((d) => ({ name: `${d}　${C.genedDims[d]}` })), (e) => esc(e.name))}` : ""));
    }
    if (P.peGot < C.peTimes) add("體育", `${C.peTimes - P.peGot} 學期`, "<p>0 學分，每學期一門。</p>");
    if (P.socialGot < C.socialCredits) add("社會實踐", `${fmt(C.socialCredits - P.socialGot)} 學分`, "<p>通識中心社會實踐課程。</p>");

    const totalNeed = D.totalCredits - P.total;
    if (totalNeed > 0) {
      const credNeed = sum(P.coreMissing) + groupNeedCred + Math.max(0, elecNeed) + Math.max(0, freeNeed) + Math.max(0, zhNeed) +
        Math.max(0, C.englishCredits - P.enGot) + Math.max(0, gNeed) + Math.max(0, C.socialCredits - P.socialGot);
      const free = Math.max(0, totalNeed - credNeed);
      add("畢業總學分", `${fmt(totalNeed)} 學分`,
        `<p>上面各項合計 ${fmt(credNeed)} 學分${free > 0 ? `，另外還要 <strong>${fmt(free)}</strong> 學分任選（其他選修、多修的通識或專業選修都算）` : ""}。</p>`);
    }
    minorGapItems().forEach((x) => add(x.title, x.need, x.body));
    $("#gap").innerHTML = items.length
      ? `<div class="gap">${items.join("")}</div>`
      : `<p class="gap-done">所有畢業門檻都已安排好了。</p>`;
  }

  // 一門課
  function courseHTML(id, draggable) {
    const e = entryOf(id);
    const P = R[2];
    const meta = [];
    if (e.custom && e.code) meta.push(esc(e.code));
    if (e.kind === "gened" && e.dim) meta.push(`${e.dim} ${esc(C.genedDims[e.dim])}`);
    if (!e.custom && e.note) meta.push(`<span class="cnote">${esc(e.note)}</span>`);
    if (e.term) meta.push(`${esc(e.term)}`);
    if (e.status !== "none" && e.status !== "done") meta.push(STATUS_LABEL[e.status]);
    const r = P.role[id];
    const dest = state.settings.overflow === "elective" ? "轉專業選修" : "轉其他選修";
    if (e.kind === "group") {
      const g = groupOf[e.group];
      if (g.bindTo) {
        const tUnit = groupOf[g.bindTo].unit || "課";
        if (r === "counted") meta.push(`<span class="tag">綁 ${esc(catalog[P.match[id]].name)}</span>`);
        if (r === "overflow") meta.push(`<span class="tag">${P.match[id] ? `綁 ${esc(catalog[P.match[id]].name)}，` : ""}${dest}</span>`);
        if (r === "unbound") meta.push(`<span class="warn">沒有${tUnit}可綁，${dest}</span>`);
        if (r === "transfer") meta.push(`<span class="tag">計入${esc(groupOf[g.overflowTo].name)}</span>`);
      } else {
        if (r === "counted" && !g.year) meta.push(`<span class="tag">計入必修</span>`);
        if (r === "overflow") meta.push(`<span class="tag">${dest}</span>`);
      }
    }
    if (e.kind === "zhRead" && e.status !== "none" && !P.zhReadCounted.some((x) => x.id === id)) meta.push(`<span class="tag">轉其他選修</span>`);
    if (e.kind === "elective" && e.custom && !electiveCodeOk(e.code)) meta.push(`<span class="warn">課碼不符，不算專業選修，只算${D.free ? "自由選修" : "總學分"}</span>`);
    return `<div class="course is-${e.status}${draggable ? " is-draggable" : ""}"${draggable ? ` data-drag="${esc(id)}"` : ""}>
      <button type="button" class="mark s-${e.status}" data-mark="${esc(id)}" aria-label="${esc(e.name)}：${STATUS_LABEL[e.status]}，按一下${e.status === "done" ? "改回未修" : "標成已修"}"></button>
      <button type="button" class="cbody" data-edit="${esc(id)}">
        <span class="cname">${esc(e.name)}</span><span class="ccred">${fmt(e.credits)}</span>
        <span class="cmeta">${meta.join("　")}</span>
      </button></div>`;
  }
  const courses = (ids) => ids.map((id) => courseHTML(id)).join(""); // 不能直接傳 courseHTML：map 的索引會被當成 draggable
  const customOf = (cat) => state.custom.filter((x) => x.cat === cat).map((x) => x.id);
  const addBtn = (cat, label) => `<button type="button" class="add" data-add="${cat}">＋ 新增${label || C.customCategories[cat].label}課程</button>`;
  const tally = (got, target, unit) => `<span class="tally">${fmt(got)} <span class="of">/ ${fmt(target)}${unit ? " " + unit : ""}</span></span>`;

  function renderMap() {
    const [d, , P] = R;
    const out = [];

    // 專業必修
    const gNum = (g) => { const x = groupState(g, d); return `<span class="num">${fmt(x.got)} / ${fmt(groupState(g, P).need)}${x.unit === "學分" ? " 學分" : ""}</span>`; };
    const groupHTML = (g) => `<p class="sub-head"><span>${esc(g.short || g.name)}</span>${gNum(g)}</p>${courses(g.items.map((i) => i.id))}`;
    const yearCols = D.required.years.map((y) => {
      let html = `<div class="year-col"><h4>${YEAR_NAME[y.year]}</h4>${courses(y.items.map((i) => i.id))}`;
      D.required.groups.filter((g) => g.year === y.year).forEach((g) => (html += groupHTML(g)));
      return html + "</div>";
    }).join("");
    let band = "";
    if (D.required.band) {
      const b = D.required.band;
      const target = b.items.reduce((s, i) => s + i.credits, 0);
      band = `<div class="band">
        <p class="sub-head"><span>${esc(b.title)}</span><span class="num">${fmt(d.bandGot)} / ${fmt(target)} 學分</span></p>
        <div class="years">${[1, 2, 3, 4].map((y) => `<div class="year-col">${courses(b.items.filter((i) => i.year === y).map((i) => i.id))}</div>`).join("")}</div></div>`;
    }
    const pairGroups = D.required.groups.filter((g) => !g.year && !g.wide);
    const wideGroups = D.required.groups.filter((g) => !g.year && g.wide);
    out.push(`<div class="block">
      <div class="block-head"><h3>專業必修</h3>${tally(d.proGot, proTarget(), "學分")}
        <span class="rule-note">已修學分；${esc(D.required.note)}</span></div>
      <div class="years">${yearCols}</div>${band}
      ${pairGroups.length ? `<div class="pair">${pairGroups.map((g) => `<div>${groupHTML(g)}</div>`).join("")}</div>` : ""}
      ${wideGroups.map((g) => `<div class="group-wide"><p class="sub-head"><span>${esc(g.name)}${g.hint ? `<span class="zone-note">${esc(g.hint)}</span>` : ""}</span>${gNum(g)}</p>
        <div class="cols-3">${courses(g.items.map((i) => i.id))}</div></div>`).join("")}</div>`);


    // 專業選修
    const ov = state.settings.overflow === "elective" && d.overflowCredits > 0
      ? `；另有 ${fmt(d.overflowCredits)} 學分由多修的${[...new Set(D.required.groups.map((g) => g.unit || g.short || g.name))].join("／")}轉入` : "";
    const lay = electiveLayout();
    const zoneCred = (z) => sum(lay[z].map(entryOf).filter((e) => e.status !== "none"));
    const dz = (z) => lay[z].map((id) => courseHTML(id, true)).join("");
    const elecCols = ["1", "2", "3", "4"].map((z) => `<div class="year-col">
        <h4 class="zone-head"><span>${ZONE_NAME[z]}</span>${zoneCred(z) ? `<span class="num">${fmt(zoneCred(z))} 學分</span>` : ""}</h4>
        <div class="dz-list" data-zone="${z}">${dz(z)}</div></div>`).join("");
    out.push(`<div class="block">
      <div class="block-head"><h3>專業選修</h3>${(D.elective.credits ? tally(d.elecGot, D.elective.credits, "學分") : `<span class="tally">${fmt(d.elecGot)} <span class="of">學分</span></span>`)}
        <span class="rule-note">${esc(D.elective.note)}${ov}。方塊可以拖到其他學年（手機請長按後拖曳）</span></div>
      <div class="years">${elecCols}</div>
      <p class="sub-head zone-sub"><span>${ZONE_NAME[0]}</span><span class="zone-note">新增的課會先放這裡，再拖到修課的學年</span></p>
      <div class="dz-list dz-grid" data-zone="0">${dz("0")}</div>${addBtn("elective")}</div>`);

    // 共同必修
    out.push(`<div class="block">
      <div class="block-head"><h3>共同必修</h3></div>
      <div class="cols-3">
        <div>
          <p class="sub-head"><span>國文</span><span class="num">${fmt(d.zhGot)} / ${C.chineseCredits}</span></p>
          <p class="sub-head sub-minor"><span>閱讀課程四選一</span></p>
          ${courses(C.chineseReading.map((i) => i.id))}
          <p class="sub-head sub-minor"><span>必修</span></p>
          ${courses([C.chineseWriting.id])}
          <p class="sub-head"><span>校定英文能力檢測</span><span class="num">${d.engTest ? 1 : 0} / 1</span></p>
          ${courses([C.englishTest.id])}
        </div>
        <div>
          <p class="sub-head"><span>英文</span><span class="num">${fmt(d.enGot)} / ${C.englishCredits}</span></p>
          ${courses(customOf("english")) || `<p class="empty-note">還沒有新增英文課程</p>`}${addBtn("english")}
          <p class="sub-head"><span>社會實踐</span><span class="num">${fmt(d.socialGot)} / ${C.socialCredits}</span></p>
          ${courses(customOf("social")) || `<p class="empty-note">還沒有新增社會實踐課程</p>`}${addBtn("social")}
        </div>
        <div>
          <p class="sub-head"><span>體育</span><span class="num">${d.peGot} / ${C.peTimes} 學期</span></p>
          ${courses(Array.from({ length: C.peTimes }, (_, k) => "pe" + (k + 1)))}
        </div>
      </div></div>`);

    // 通識
    const dimCells = Object.keys(C.genedDims).map((k) => {
      const counted = C.genedCountedDims.includes(k);
      const nDone = d.S.filter((e) => e.kind === "gened" && e.dim === k).length;
      const nAll = P.S.filter((e) => e.kind === "gened" && e.dim === k).length;
      const cls = !counted ? "extra" : nDone ? "has" : nAll ? "plan" : "";
      const n = nAll ? `${nDone}${nAll > nDone ? `＋${nAll - nDone}` : ""} 門` : "–";
      return `<div class="dim ${cls}"><span class="num">${k}</span><span class="dim-name">${esc(C.genedDims[k])}${counted ? "" : "（不算向度）"}</span><span class="dim-n">${n}</span></div>`;
    }).join("");
    out.push(`<div class="block">
      <div class="block-head"><h3>通識</h3>${tally(d.genedGot, C.genedCredits, "學分")}
        <span class="tally">${d.dims.size} <span class="of">/ ${C.genedDimsNeeded} 向度</span></span>
        <span class="rule-note">A–F 至少四個向度各修一門；實心為已修，框線為修課中或計劃中</span></div>
      <div class="dims">${dimCells}</div>
      <div class="cols-3">${courses(customOf("gened"))}</div>${addBtn("gened")}</div>`);

    // 其他選修
    out.push(`<div class="block">
      <div class="block-head"><h3>其他選修</h3><span class="tally">${fmt(sum(d.S.filter((e) => e.kind === "free")))} <span class="of">學分</span></span>
        <span class="rule-note">外系、學程或其他不屬於上面類別的課，${D.free ? `算自由選修（至少 ${D.free.credits} 學分，超過門檻的專業選修也算）` : "只算畢業總學分"}</span></div>
      <div class="cols-3">${courses(customOf("free"))}</div>${addBtn("free")}</div>`);

    $("#map").innerHTML = out.join("");
  }

  // ---------------------------------------------------------------- 雙主修與輔系
  // 規則在 js/doubles/<入學學年>.js 和 js/minors/<入學學年>.js，寫法相同。課和主系同名時，直接沿用主系的勾選狀態（同一門課）；
  // 只有雙主修／輔系才有的課另外記在 state.minorRecords（以正規化的課名為鍵，同名的課共用），不算進主系畢業學分。
  const MINOR_MAX = 2;
  const normName = (s) => String(s).replace(/[\s＊*]/g, "").replace(/（/g, "(").replace(/）/g, ")");
  const minorRules = () => (window.MINORS || {})[state.settings.admissionYear] || null;
  const doubleRules = () => (window.DOUBLES || {})[state.settings.admissionYear] || null;
  const minorDef = (id) => { const r = minorRules(); return r && has(r.list, id) ? r.list[id] : null; };
  const doubleDef = (id) => { const r = doubleRules(); return r && has(r.list, id) ? r.list[id] : null; };
  const ruleYears = (o) => Object.keys(o || {}).filter((k) => /^\d+$/.test(k)).sort();
  const minorYears = () => ruleYears(window.MINORS);
  const doubleYears = () => ruleYears(window.DOUBLES);
  const activeMinors = () => state.minors.filter((id) => id !== D.id && id !== state.double && minorDef(id));
  // 雙主修在前、輔系在後
  function programs() {
    const out = [];
    if (state.double && state.double !== D.id && doubleDef(state.double)) {
      out.push({ type: "double", label: "雙主修", id: state.double, def: doubleDef(state.double) });
    }
    activeMinors().forEach((id) => out.push({ type: "minor", label: "輔系", id, def: minorDef(id) }));
    return out;
  }

  // 主系課程（含自行新增的）依課名索引；同名的課全部留著，由 minorItem 依課碼和狀態挑
  function mainNameMap() {
    const m = new Map();
    allEntries().forEach((e) => (e.aka || [e.name]).forEach((n) => {
      const k = normName(n);
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(e);
    }));
    return m;
  }
  const codeIn = (code, pre) => !!code && pre.includes(code.slice(0, 2)) && code[2] !== "G";
  // 「本系開設之選修」自行新增的課：沒填課碼先算，課碼不符就不算
  const openCodeOk = (code, pre) => !code || codeIn(code, pre);

  // shareOnly（例如 115 電子輔系、雙主修）：只有 share 的課能沿用（兼充）主系的課，
  // 其他和主系同名的課標成「不得兼充」，不算進去
  // ownCode（例如材料系 TX）：一定要修該系課碼的課，主系同名的課不沿用，另外記在「課名@課碼」
  function minorItem(item, nm, def, g) {
    const own = item.ownCode || (g && g.ownCode) || (def && def.ownCode) || null;
    const keyOfName = (n) => normName(n) + (own ? "@" + own[0] : "");
    const base = { key: keyOfName(item.names[0]), own, names: item.names, name: item.names.join(" 或 "), credits: item.credits, domain: item.domain || "",
      share: !!item.share, lab: !!item.lab, pair: item.pair || null, combo: item.combo || null };
    // 可替代的課名有好幾個時，取狀態最前面的那一門
    const best = (arr) => arr.reduce((x, y) => (!x || RANK[y.status] > RANK[x.status] ? y : x), null);
    const same = item.names.flatMap((n) => nm.get(normName(n)) || []);
    let e = best(own ? same.filter((x) => codeIn(x.code, own)) : same);
    // combo：主系有這幾門就一起看，狀態取最落後的一門
    if (item.combo && !own) {
      const parts = item.combo.map((n) => best(nm.get(normName(n)) || []));
      if (parts.every(Boolean)) e = best([...(e ? [e] : []), parts.reduce((x, y) => (RANK[y.status] < RANK[x.status] ? y : x))]);
    }
    if (e) {
      if (def && def.shareOnly && !item.share) return Object.assign(base, { blocked: e, status: "none", term: "" });
      return Object.assign(base, { linked: e, status: e.status, term: e.term });
    }
    if (own && same.length) base.needCode = own.join("/");
    for (const n of item.names) {
      const r = state.minorRecords[keyOfName(n)];
      if (r) return Object.assign(base, { key: keyOfName(n), status: r.status, term: r.term });
    }
    return Object.assign(base, { status: "none", term: "" });
  }

  // 一個雙主修／輔系每組的課：規則列出的課，加上 open 組裡自行新增的課、主系自行新增且課碼符合的課
  function programItems(p, nm) {
    const lists = p.def.groups.map((g) => g.items.map((i) => minorItem(i, nm, p.def, g)));
    const used = new Set(lists.flat().map((it) => it.linked && it.linked.id).filter(Boolean));
    p.def.groups.forEach((g, gi) => {
      if (!g.open) return;
      state.custom.map((x) => entryOf(x.id)).filter((e) => !used.has(e.id) && codeIn(e.code, g.open)).forEach((e) => {
        lists[gi].push({ key: "c:" + e.id, names: [e.name], name: e.name, credits: e.credits, domain: "", linked: e, status: e.status, term: e.term });
      });
      state.minorCustom.filter((x) => x.prog === p.id).forEach((x) => {
        lists[gi].push({ key: "x:" + x.id, names: [x.name], name: x.name, credits: x.credits, domain: "", extraId: x.id, code: x.code,
          badCode: !openCodeOk(x.code, g.open), status: x.status, term: x.term });
      });
      // 同名的課只算一次：清單上已經勾的優先，其次是狀態最前面、最早新增的
      const isExtra = (it) => /^[cx]:/.test(it.key);
      const listed = new Set(lists.flat().filter((it) => !isExtra(it) && it.status !== "none").flatMap((it) => it.names.map(normName)));
      const kept = new Set();
      lists[gi].filter((it) => isExtra(it) && it.status !== "none" && !it.badCode)
        .sort((a, b) => RANK[b.status] - RANK[a.status])
        .forEach((it) => {
          const k = normName(it.name);
          if (listed.has(k) || kept.has(k)) it.dup = true;
          else kept.add(k);
        });
    });
    return lists;
  }

  // 實習綁正課（一門正課只能綁一門實習）：二分圖匹配，回傳綁到正課的實習
  function bindLabs(labs, lecs) {
    const owner = new Map();
    const can = (lab, lec) => (lab.pair || []).some((n) => lec.names.some((x) => normName(x) === normName(n)));
    const assign = (lab, seen) => {
      for (const lec of lecs) {
        if (seen.has(lec.key) || !can(lab, lec)) continue;
        seen.add(lec.key);
        const cur = owner.get(lec.key);
        if (!cur || assign(cur, seen)) { owner.set(lec.key, lab); return true; }
      }
      return false;
    };
    labs.forEach((l) => assign(l, new Set()));
    return new Set(owner.values());
  }

  // th 同主系：3 只算已修、2 加修課中、1 加計劃中
  function computeMinor(p, th, nm) {
    const def = p.def;
    const taken = (it) => RANK[it.status] >= th && RANK[it.status] > 0 && !it.badCode && !it.dup;
    const lists = programItems(p, nm);
    const seen = new Set();
    const byId = {};
    let total = 0;
    const groups = def.groups.map((g, gi) => {
      const items = lists[gi];
      let t = items.filter(taken);
      if (g.bindTo && byId[g.bindTo]) {
        const ok = bindLabs(t, byId[g.bindTo].taken);
        t.forEach((it) => { if (!ok.has(it)) it.unbound = true; });
        t = t.filter((it) => ok.has(it));
      }
      if (!g.extra) t.forEach((it) => { if (!seen.has(it.key)) { seen.add(it.key); total += it.credits; } });
      let got, need, unit, ok, domains = 0, labs = 0;
      if (g.optional) { got = sum(t); need = null; unit = "學分"; ok = true; }
      else if (g.all) { got = t.length; need = items.length; unit = "門"; ok = got >= need; }
      else if (g.needCredits) {
        got = sum(t); need = g.needCredits; unit = "學分";
        domains = new Set(t.map((it) => it.domain)).size;
        labs = t.filter((it) => it.lab).length;
        ok = got >= need && domains >= (g.minDomains || 0) && labs >= (g.minLabs || 0);
      } else { got = t.length; need = g.need; unit = "門"; ok = got >= need; }
      const r = { g, items, taken: t, got, need, unit, ok, domains, labs };
      if (g.id) byId[g.id] = r;
      return r;
    });
    return { type: p.type, label: p.label, id: p.id, def, groups, total, ok: total >= def.total && groups.every((x) => x.ok) };
  }

  // 只屬於雙主修／輔系的課（沒有對應的主系課程），給「依學期」用
  // unplanned：改列還沒修的；skip：不看的雙主修／輔系（p => 布林）
  function minorOnlyEntries(unplanned, skip) {
    const nm = mainNameMap();
    const out = new Map();
    programs().filter((p) => !skip || !skip(p)).forEach((p) => programItems(p, nm).forEach((list) => list.forEach((it) => {
      if (!it.linked && !it.blocked && (it.status === "none") === !!unplanned && !out.has(it.key)) {
        out.set(it.key, { id: "m:" + it.key, name: it.name, credits: it.credits, status: it.status, term: it.term, kind: "minor", prog: p.label, progName: p.def.name });
      }
    })));
    return [...out.values()];
  }

  function minorTile(it) {
    if (it.blocked) {
      const b = it.blocked;
      return `<div class="course is-blocked" title="和主系課程相同，依規定不得兼充">
        <span class="mark s-${b.status}" aria-hidden="true"></span>
        <button type="button" class="cbody" data-edit="${esc(b.id)}">
          <span class="cname">${esc(it.name)}</span><span class="ccred">${fmt(it.credits)}</span>
          <span class="cmeta"><span class="warn">主系課程，不得兼充</span>${b.status !== "none" ? "　主系" + STATUS_LABEL[b.status] : ""}</span>
        </button></div>`;
    }
    const meta = [];
    if (it.term) meta.push(esc(it.term));
    if (it.status !== "none" && it.status !== "done") meta.push(STATUS_LABEL[it.status]);
    if (it.domain) meta.push(esc(it.domain));
    if (it.code) meta.push(esc(it.code));
    if (it.badCode) meta.push(`<span class="warn">課碼不符，不算</span>`);
    if (it.dup) meta.push(`<span class="warn">和其他課同名，不重複算</span>`);
    if (it.needCode) meta.push(`<span title="主系有同名的課，但要修這個課碼的課才算">需 ${esc(it.needCode)} 課碼，不沿用主系</span>`);
    if (it.combo) meta.push(`或 ${it.combo.map(esc).join("＋")}`);
    if (it.unbound) meta.push(`<span class="warn">沒有可綁的正課，不算</span>`);
    if (it.linked) meta.push(`<span class="tag">${it.share ? "兼充主系課程" : "主系課程"}</span>`);
    const mark = it.linked ? `data-mark="${esc(it.linked.id)}"` : `data-mmark="${esc(it.key)}"`;
    const edit = it.linked ? `data-edit="${esc(it.linked.id)}"` : it.extraId ? `data-mxedit="${esc(it.extraId)}"` : `data-medit="${esc(it.key)}" data-mname="${esc(it.name)}"`;
    return `<div class="course is-${it.status}">
      <button type="button" class="mark s-${it.status}" ${mark} aria-label="${esc(it.name)}：${STATUS_LABEL[it.status]}"></button>
      <button type="button" class="cbody" ${edit}>
        <span class="cname">${esc(it.name)}</span><span class="ccred">${fmt(it.credits)}</span>
        <span class="cmeta">${meta.join("　")}</span>
      </button></div>`;
  }

  let MR = []; // 每個雙主修／輔系 [已修, 含修課中, 含計劃中]
  function computeMinors() {
    const nm = mainNameMap();
    MR = programs().map((p) => [3, 2, 1].map((th) => computeMinor(p, th, nm)));
  }

  function minorState(m) {
    const [d, , p] = m;
    if (d.ok) return `<span class="state-ok">達成</span>`;
    if (p.ok) return `<span class="state-plan">修完即達成</span>`;
    return `<span class="state-due">${p.total < p.def.total ? `還差 ${fmt(p.def.total - p.total)} 學分` : "條件未達成"}</span>`;
  }

  function renderMinor() {
    const box = $("#minor");
    const mr = minorRules();
    const dr = doubleRules();
    const adm = state.settings.admissionYear;
    const pick = `<button type="button" class="btn btn-sm" data-minor-settings>選擇雙主修／輔系</button>`;
    if (!mr && !dr) {
      box.innerHTML = `<div class="card minor-empty"><p>還沒有 ${adm} 學年度入學的雙主修、輔系規則（雙主修有：${doubleYears().join("、") || "無"}；輔系有：${minorYears().join("、") || "無"} 學年度）。</p></div>`;
      return;
    }
    if (!MR.length) {
      box.innerHTML = `<div class="card minor-empty"><p>還沒有選雙主修或輔系。雙主修最多 1 個、輔系最多 ${MINOR_MAX} 個，學分另外計算，不算進主系的畢業學分。</p>${pick}</div>`;
      return;
    }
    const sources = [];
    if (MR.some((m) => m[0].type === "double")) sources.push(dr.source);
    if (MR.some((m) => m[0].type === "minor")) sources.push(mr.source);
    box.innerHTML = MR.map((m) => {
      const [d, , p] = m;
      const def = d.def;
      const groups = d.groups.map((gd, gi) => {
        const pg = p.groups[gi];
        const extra = (gd.g.minDomains ? `・${gd.domains} / ${gd.g.minDomains} 個領域` : "") + (gd.g.minLabs ? `・實習 ${gd.labs} / ${gd.g.minLabs} 門` : "");
        return `<p class="sub-head${gd.g.extra ? " sub-minor" : ""}"><span>${esc(gd.g.name)}${gd.g.minDomains ? `<span class="zone-note">至少跨 ${gd.g.minDomains} 個領域</span>` : ""}</span>
          <span class="num${pg.ok ? "" : " is-due"}">${fmt(gd.got)}${gd.need == null ? "" : ` / ${fmt(gd.need)}`} ${gd.unit}${extra}</span></p>
          <div class="cols-3">${pg.items.map(minorTile).join("")}</div>${gd.g.open ? `
          <button type="button" class="add" data-madd="${esc(d.id)}">＋ 新增 ${esc(gd.g.open.join("／"))} 課碼的其他課程</button>` : ""}`;
      }).join("");
      return `<div class="block">
        <div class="block-head"><h3>${d.label}：${esc(def.name)}</h3>${tally(d.total, def.total, "學分")}${minorState(m)}
          <span class="rule-note">${esc(def.note)}${def.shareOnly || def.ownCode ? "" : " 課名和主系相同的課會直接沿用主系的勾選。"}</span></div>
        ${groups}</div>`;
    }).join("") + `<p class="minor-foot">${pick}<span class="hint">依「${sources.map(esc).join("」「")}」整理。</span></p>`;
  }

  // 「還缺什麼」裡的雙主修／輔系項目
  function minorGapItems() {
    return MR.filter((m) => !m[2].ok).map((m) => {
      const p = m[2];
      const lines = p.groups.filter((x) => !x.ok).map((x) => {
        const left = x.items.filter((it) => it.status === "none" && !it.blocked);
        let short;
        if (x.g.needCredits) {
          const more = [];
          if (x.got < x.need) more.push(`還差 ${fmt(x.need - x.got)} 學分`);
          if (x.domains < (x.g.minDomains || 0)) more.push(`還要再跨 ${x.g.minDomains - x.domains} 個領域`);
          if (x.labs < (x.g.minLabs || 0)) more.push(`還要再修 ${x.g.minLabs - x.labs} 門實習`);
          short = `${x.g.name}：${more.join("，")}`;
        } else short = `${x.g.name}：還差 ${x.need - x.got} 門`;
        return `<li>${esc(short)}<span class="meta">可選：${left.slice(0, 8).map((it) => esc(it.name)).join("、")}${left.length > 8 ? " 等" : ""}</span></li>`;
      });
      if (p.total < p.def.total) lines.push(`<li>${p.label}總學分還差 ${fmt(p.def.total - p.total)} 學分</li>`);
      return { title: `${p.label}：${p.def.name}`, need: p.total < p.def.total ? `${fmt(p.def.total - p.total)} 學分` : "條件", body: `<ul>${lines.join("")}</ul>` };
    });
  }

  function stMark(e) {
    return `<span class="st"><i class="mark s-${e.status}"></i>${STATUS_LABEL[e.status]}${e.term ? " " + esc(e.term) : ""}</span>`;
  }

  function renderBind() {
    const P = R[2];
    const groups = bindGroups();
    if (!groups.length) { $("#bind").innerHTML = ""; return; }
    const g = groups[0]; // 目前規則只有電機系「實習綁正課」一組
    const unit = g.unit || "課";
    const tUnit = groupOf[g.bindTo].unit || "課";
    $("#bind-title").textContent = g.bindTitle || "綁定檢查";
    $("#bind-note").textContent = g.bindNote || "";
    const rows = g.items.map((l) => {
      const e = entryOf(l.id);
      const lecs = l.bind.map((b) => {
        const le = entryOf(b);
        return `<div>${esc(le.name)}　${stMark(le)}</div>`;
      }).join("");
      let res;
      const r = P.role[l.id];
      if (e.status === "none") {
        const free = l.bind.filter((b) => P.ids.has(b) && !P.matchT[b]);
        res = free.length ? `<span class="muted">未修；修了可綁 ${free.map((b) => esc(catalog[b].name)).join("／")}</span>` : `<span class="muted">未修</span>`;
      } else if (r === "counted") res = `<span class="res-ok">綁定 ${esc(catalog[P.match[l.id]].name)}</span>`;
      else if (r === "transfer") res = `<span class="res-ok">計入${esc(groupOf[g.overflowTo].name)}</span>`;
      else if (r === "overflow" && P.match[l.id]) res = `綁定 ${esc(catalog[P.match[l.id]].name)}，已超過 ${g.need} 門`;
      else if (r === "overflow") res = `已超過，${state.settings.overflow === "elective" ? "轉專業選修" : "轉其他選修"}`;
      else res = `<span class="res-bad">沒有可綁的${tUnit}</span>`;
      return `<tr><td>${esc(l.name)}</td><td>${stMark(e)}</td><td>${lecs}</td><td>${res}</td></tr>`;
    }).join("");
    $("#bind").innerHTML = `<p class="bind-sum"><span>已綁定 ${P.G[g.id].counted.length} / ${g.need} 門（含修課中、計劃中）</span></p>
      <table class="bind"><thead><tr><th>${esc(unit)}</th><th>狀態</th><th>可綁定的${esc(tUnit)}</th><th>結果</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  const termEntries = () => allEntries().concat(minorOnlyEntries()).filter((e) => e.status !== "none");
  // 還沒排的課（未修），拖到學期卡片就排進去
  const unplannedEntries = () => allEntries().filter((e) => e.status === "none").concat(minorOnlyEntries(true));
  // 已經修夠（含計劃中）的類別不列，和「還缺什麼」一致：國文閱讀四選一、選組、已達成的雙主修／輔系。
  // 專業選修一律列出，多修的仍算畢業總學分
  function poolEntries() {
    const P = R[2];
    const met = (g) => { const s = groupState(g, P); return s.got >= s.need; };
    // 這組夠了，但還有別組要靠它（實習要綁的正課、多修會轉過去的組）時仍然要列
    const done = new Set(D.required.groups.filter((g) => met(g) && (!g.overflowTo || met(groupOf[g.overflowTo])) &&
      D.required.groups.every((x) => x.bindTo !== g.id || met(x))).map((g) => g.id));
    const progDone = (p) => MR.some((m) => m[2].type === p.type && m[2].id === p.id && m[2].ok);
    return allEntries().filter((e) => e.status === "none" && !(e.kind === "zhRead" && P.zhReadCounted.length) && !(e.kind === "group" && done.has(e.group)))
      .concat(minorOnlyEntries(true, progDone));
  }
  let poolKind = ""; // 目前看的分類
  const poolLabel = (e) => (e.progName ? `${e.prog}：${e.progName}` : kindLabel(e));
  // 點課名開編輯視窗用的屬性，交給共用的點擊處理
  const editAttr = (e) => (e.kind !== "minor" ? `data-edit="${esc(e.id)}"`
    : e.id.startsWith("m:x:") ? `data-mxedit="${esc(e.id.slice(4))}"` : `data-medit="${esc(e.id.slice(2))}" data-mname="${esc(e.name)}"`);
  function renderPool() {
    const groups = new Map();
    poolEntries().forEach((e) => { const k = poolLabel(e); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(e); });
    if (!groups.has(poolKind)) poolKind = groups.size ? [...groups.keys()][0] : "";
    const old = $("#pool-list");
    const top = old && old.dataset.kind === poolKind ? old.scrollTop : 0;
    const left = old ? $("#pool .pool-tabs").scrollLeft : 0;
    const tiles = (groups.get(poolKind) || []).map((e) => {
      const sug = suggestTerms(e);
      return `<li><button type="button" class="ptile" data-tdrag="${esc(e.id)}" ${editAttr(e)}><span class="pt-name">${esc(e.name)}</span>
        <span class="pt-meta">${fmt(e.credits)} 學分${sug.length ? `・建議 ${sug.map((t) => esc(termLabel(t))).join("、")}` : ""}</span></button></li>`;
    }).join("");
    $("#pool").innerHTML = `<div class="pool-head"><h3>還沒排的課</h3><span class="small muted">拖到下面的學期就排進去；計劃中的課拖回這裡會取消（手機請長按再拖）。已經修夠的類別不列，想多修請到課程地圖點課名</span></div>` +
      (groups.size ? `<div class="pool-tabs" role="group" aria-label="課程分類">${[...groups].map(([k, l]) =>
        `<button type="button" class="pool-tab" data-pool="${esc(k)}" aria-pressed="${k === poolKind}">${esc(k)} <span class="num">${l.length}</span></button>`).join("")}</div>
      <ul class="pool-list" id="pool-list" data-kind="${esc(poolKind)}">${tiles}</ul>` : `<p class="muted small">課程地圖上需要的課都排好了。</p>`);
    if (top) $("#pool-list").scrollTop = top;
    const tabs = $("#pool .pool-tabs");
    if (tabs) { // 手機上分類列是橫向捲動的：留在原位，並確保看得到目前的分類
      tabs.scrollLeft = left;
      const b = tabs.querySelector("[aria-pressed=true]").getBoundingClientRect();
      const s = tabs.getBoundingClientRect();
      if (b.right > s.right) tabs.scrollLeft += b.right - s.right + 8;
      else if (b.left < s.left) tabs.scrollLeft -= s.left - b.left + 8;
    }
  }
  $("#pool").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-pool]");
    if (!b) return;
    poolKind = b.dataset.pool;
    renderPool();
    [...document.querySelectorAll("[data-pool]")].find((x) => x.dataset.pool === poolKind).focus();
  });

  // 改一門課的狀態與學期（主系、自行新增、雙主修／輔系的課存在不同地方）
  function setEntry(e, next) {
    const key = e.kind === "minor" ? e.id.slice(2) : "";
    const custom = key.startsWith("x:") ? state.minorCustom.find((c) => "x:" + c.id === key) : e.custom ? state.custom.find((c) => c.id === e.id) : null;
    const store = key ? state.minorRecords : state.records;
    if (custom) Object.assign(custom, next);
    else if (next.status === "none" && !next.term) delete store[key || e.id];
    else store[key || e.id] = next;
  }
  const planEntry = (id) => termEntries().concat(unplannedEntries()).find((e) => e.id === id);
  // 可以放的地方：其他學期；計劃中的課也可以放回「還沒排的課」
  const canDrop = (e, to) => (to === "pool" ? e.status === "planned" : e.status === "none" || (e.term || "") !== to);
  function dropOnTerm(id, to) {
    const e = planEntry(id);
    if (!e || !canDrop(e, to)) return;
    if (to === "pool") {
      setEntry(e, { status: "none", term: "" });
      poolKind = poolLabel(e);
      save();
      offerUndo(`「${e.name}」已取消安排`);
      return;
    }
    // 新排的課依學期決定狀態：過去是已修、本學期是修課中、之後是計劃中；已經有狀態的課只改學期
    const cmp = to ? termCmp(to, currentTerm()) : 1;
    const status = e.status !== "none" ? e.status : cmp < 0 ? "done" : cmp === 0 ? "taking" : "planned";
    setEntry(e, { status, term: to });
    save();
    const total = sum(termEntries().filter((x) => (x.term || "") === to));
    offerUndo(`「${e.name}」${to ? `排到 ${to}` : "改成沒填學期"}（${STATUS_LABEL[status]}）${to ? `，該學期共 ${fmt(total)} 學分` : ""}`);
  }

  let termKeys = []; // 畫面上有的學期，拖曳時的學期列用
  function renderTerms() {
    renderPool();
    const groups = {};
    termEntries().forEach((e) => {
      const k = e.term || "";
      (groups[k] = groups[k] || []).push(e);
    });
    const now = currentTerm();
    const a = state.settings.admissionYear;
    const card = (k, order) => {
      const list = groups[k] || [];
      const cred = sum(list);
      const items = list.map((e) => `<li data-tdrag="${esc(e.id)}"><i class="mark s-${e.status}"></i>
        <span><button type="button" class="tname" ${editAttr(e)}>${esc(e.name)}</button><span class="cat">${esc(kindLabel(e))}${e.status !== "done" ? "・" + STATUS_LABEL[e.status] : ""}</span></span>
        <span class="num">${fmt(e.credits)}</span></li>`).join("");
      const label = k ? esc(termLabel(k)) + (k === now ? "・本學期" : "") : "學年期";
      return `<div class="term${k === now ? " term-now" : ""}${list.length ? "" : " is-empty"}" data-term-drop="${k}"${order ? ` style="--o:${order}"` : ""}>
        <div class="term-head"><span class="num">${k || "未填"}</span>
          <span class="term-cred">${label}<br>${list.length ? `<span class="num">${fmt(cred)}</span> 學分・${list.length} 門` : "沒有課程"}</span></div>
        ${list.length ? `<ul>${items}</ul><button type="button" class="btn btn-sm term-mark" data-term-mark="${k}">${k ? "整學期標記" : "一次標記"}</button>` : ""}</div>`;
    };
    // 2 列 × 4 欄，照時間順序：一上 一下 二上 二下 ／ 三上 三下 四上 四下
    const main = [];
    const mainKeys = new Set();
    for (let g = 0; g < 4; g++) {
      for (const sem of [1, 2]) {
        const k = `${a + g}-${sem}`;
        mainKeys.add(k);
        main.push(card(k, g * 2 + sem));
      }
    }
    // 四年以外的學期（延畢、暑修）和沒填學期的課放在下面
    // 已經超過（或快要超過）四年的人，本學期和下學期就算還沒有課也要列出來，才拖得進去
    const [ny, ns] = now.split("-").map(Number);
    const ahead = [now, ns === 1 ? `${ny}-2` : `${ny + 1}-1`].filter((k) => termCmp(k, `${a + 3}-2`) > 0);
    const extra = [...new Set(Object.keys(groups).filter((k) => k && !mainKeys.has(k)).concat(ahead))].sort(termCmp);
    if (groups[""]) extra.push("");
    // 拖曳時多列出這學年的暑修，平常不放空的卡片
    const keys = new Set([...mainKeys, ...extra.filter(Boolean), `${ny}-3`]);
    termKeys = [...keys].sort(termCmp).concat(groups[""] ? [""] : []).map((k) => ({ k, cred: sum(groups[k] || []) }));
    $("#terms").innerHTML = `<div class="terms-grid">${main.join("")}</div>` +
      (extra.length ? `<p class="sub-head terms-extra-head"><span>其他學期</span></p><div class="terms-grid">${extra.map((k) => card(k)).join("")}</div>` : "");
  }

  // ---------------------------------------------------------------- 主題
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  function applyTheme() {
    const t = state.settings.theme;
    const dark = t === "dark" || (t === "auto" && mq.matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }
  mq.addEventListener("change", applyTheme);

  // ---------------------------------------------------------------- 互動：課程
  const dlg = $("#dlg-course");
  const form = $("#form-course");
  let editing = null; // { id } 或 { cat }（新增）

  function fillTermSelect(sel, current) {
    sel.innerHTML = `<option value="">未填</option>` +
      termOptions(current).map((t) => `<option value="${t}">${t}（${esc(termLabel(t))}）</option>`).join("");
    sel.value = current || "";
  }

  function openCourse(id) {
    const e = entryOf(id);
    if (!e) return;
    editing = { id };
    setupDialog(e.custom ? e.cat : null, e);
    $("#dlg-course-title").textContent = e.custom ? `編輯${C.customCategories[e.cat].label}課程` : e.name;
    dlg.showModal();
  }

  // 只屬於輔系的課：只能改狀態和學年期
  function openMinorCourse(key, name) {
    const r = state.minorRecords[key] || { status: "none", term: "" };
    editing = { minorKey: key };
    setupDialog(null, { name, status: r.status, term: r.term });
    const e = planEntry("m:" + key);
    $("#dlg-course-title").textContent = `${name}（${(e && e.prog) || "輔系"}）`;
    dlg.showModal();
  }

  // 雙主修／輔系「本系開設之選修」：自行新增或編輯
  function openMinorExtra(prog, id) {
    const p = programs().find((x) => x.id === prog);
    const g = p && p.def.groups.find((x) => x.open);
    if (!g) return;
    const x = id && state.minorCustom.find((c) => c.id === id);
    editing = { minorProg: prog, minorId: id || "" };
    dlg.dataset.prefix = g.open.join("/");
    setupDialog("minor", x || { name: "", credits: 3, code: "", status: "done", term: "" });
    $("#dlg-course-title").textContent = `${x ? "編輯" : "新增"}${p.def.name}（${p.label}）課程`;
    $("#btn-delete").hidden = !x;
    dlg.showModal();
    if (!x) form.elements.name.focus();
  }

  function openAdd(cat) {
    editing = { cat };
    setupDialog(cat, { name: "", credits: cat === "social" ? 1 : cat === "gened" || cat === "english" ? 2 : 3, code: "", dim: "", status: "done", term: "" });
    $("#dlg-course-title").textContent = `新增${C.customCategories[cat].label}課程`;
    $("#btn-delete").hidden = true;
    dlg.showModal();
    form.elements.name.focus();
  }

  function setupDialog(cat, e) {
    dlg.classList.toggle("is-catalog", !cat);
    dlg.classList.toggle("is-gened", cat === "gened");
    dlg.dataset.cat = cat || "";
    $("#btn-delete").hidden = !cat;
    const f = form.elements;
    f.name.required = !!cat;
    f.credits.required = !!cat;
    f.name.value = e.name || "";
    f.credits.value = e.credits ?? "";
    f.code.value = e.code || "";
    f.dim.innerHTML = `<option value="">未選</option>` + Object.entries(C.genedDims).map(([k, v]) => `<option value="${k}">${k}　${esc(v)}</option>`).join("");
    f.dim.value = e.dim || "";
    form.querySelector(`input[name=status][value=${e.status || "none"}]`).checked = true;
    fillTermSelect(f.term, e.term);
    const isElective = e.kind === "elective" || cat === "elective";
    dlg.classList.toggle("is-elective", isElective);
    f.zone.innerHTML = ELECTIVE_ZONES.map((z) => `<option value="${z}">${ZONE_NAME[z]}</option>`).join("");
    f.zone.value = isElective ? (e.id ? zoneOf(e.id) : "0") : "0";
    updateWarn();
  }

  function updateWarn() {
    const f = form.elements;
    const cat = dlg.dataset.cat;
    let w = "";
    const code = f.code.value.trim().toUpperCase();
    if (cat === "elective" && code && !electiveCodeOk(code)) w = `這個課碼不是 ${D.elective.codePrefixes.join("/")} 開頭，或第三碼為 G（通識），不算專業選修。`;
    if (cat === "minor") {
      const pre = dlg.dataset.prefix;
      if (!code) w = `請填課碼確認：只有 ${pre} 開頭的課才算。`;
      else if (!codeIn(code, pre.split("/"))) w = `這個課碼不是 ${pre} 開頭，或第三碼為 G（通識），不會計入。`;
      else {
        const p = programs().find((x) => x.id === editing.minorProg);
        const nameKey = normName(f.name.value);
        if (p && p.def.groups.some((g) => g.items.some((i) => i.names.some((n) => normName(n) === nameKey)))) w = "清單裡已經有這門課，直接勾選就好；兩邊都勾只會算一次。";
        else if (state.minorCustom.some((c) => c.prog === editing.minorProg && c.id !== editing.minorId && normName(c.name) === nameKey)) w = "已經新增過同名的課，只會算一次。";
      }
    }
    if (cat === "gened" && !f.dim.value) w = "沒選向度的通識課只算學分，不算向度。";
    $("#dlg-warn").textContent = w;
  }
  form.addEventListener("input", updateWarn);

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const f = form.elements;
    const status = form.querySelector("input[name=status]:checked").value;
    const term = f.term.value;
    if (editing.minorKey) {
      if (status === "none" && !term) delete state.minorRecords[editing.minorKey];
      else state.minorRecords[editing.minorKey] = { status, term };
      dlg.close();
      save();
      return;
    }
    if (editing.minorProg) {
      const credits = Math.round(Number(f.credits.value) * 2) / 2;
      const name = f.name.value.trim();
      if (!name || !(credits >= 0)) return;
      const data = { name, credits, code: f.code.value.trim().toUpperCase(), status, term };
      const x = state.minorCustom.find((c) => c.id === editing.minorId);
      if (editing.minorId && !x) { dlg.close(); alert("這門課已經在別的分頁刪除了。"); return; }
      if (x) Object.assign(x, data);
      else state.minorCustom.push(Object.assign({ id: newId(), prog: editing.minorProg }, data));
      dlg.close();
      save();
      return;
    }
    if (editing.id && catalog[editing.id]) {
      if (status === "none" && !term) delete state.records[editing.id];
      else state.records[editing.id] = { status, term };
    } else {
      const credits = Math.round(Number(f.credits.value) * 2) / 2;
      const name = f.name.value.trim();
      if (!name || !(credits >= 0)) return;
      const data = {
        name, credits, code: f.code.value.trim().toUpperCase(),
        dim: dlg.dataset.cat === "gened" ? f.dim.value : "", status, term,
      };
      const old = editing.id && state.custom.find((x) => x.id === editing.id);
      if (old) Object.assign(old, data);
      else if (!editing.cat) { dlg.close(); alert("這門課已經在別的分頁刪除了。"); return; }
      else {
        editing.id = newId();
        state.custom.push(Object.assign({ id: editing.id, cat: editing.cat }, data));
      }
    }
    if (dlg.classList.contains("is-elective") && f.zone.value !== zoneOf(editing.id)) {
      moveElective(editing.id, f.zone.value);
    }
    dlg.close();
    save();
  });
  $("#btn-cancel").addEventListener("click", () => dlg.close());
  $("#btn-delete").addEventListener("click", () => {
    const x = editing.minorProg ? state.minorCustom.find((c) => c.id === editing.minorId) : state.custom.find((c) => c.id === editing.id);
    if (!x || !confirm(`刪除「${x.name}」？`)) return;
    if (editing.minorProg) state.minorCustom = state.minorCustom.filter((c) => c !== x);
    else state.custom = state.custom.filter((c) => c.id !== editing.id);
    dlg.close();
    save();
    offerUndo(`已刪除「${x.name}」`);
  });

  // 課程地圖只寫學年時，勾選後問一下是哪個學期，點一下就填好；不理它就維持未填
  let termAskTimer = 0;
  function hideTermAsk() {
    clearTimeout(termAskTimer);
    $("#term-ask").hidden = true;
    $("#term-ask").dataset.mode = "";
  }
  function askTerm(e) {
    const opts = suggestTerms(e);
    const box = $("#term-ask");
    if (opts.length < 2) return hideTermAsk();
    box.innerHTML = `<span class="ta-text">「${esc(e.name)}」是哪個學期修的？</span>
      <span class="ta-btns">${opts.map((t) => `<button type="button" class="btn btn-sm" data-ask-term="${t}">${esc(termLabel(t))}</button>`).join("")}
      <button type="button" class="btn btn-sm btn-ghost" data-ask-term="">先不填</button></span>`;
    box.dataset.mode = "term";
    box.dataset.id = e.id;
    box.dataset.sid = state.studentId;
    box.hidden = false;
    clearTimeout(termAskTimer);
    termAskTimer = setTimeout(hideTermAsk, 15000);
  }
  function showToast(text, action, label, ms) {
    const box = $("#term-ask");
    clearTimeout(termAskTimer);
    box.innerHTML = `<span class="ta-text">${esc(text)}</span><span class="ta-btns"><button type="button" class="btn btn-sm" data-hist="${action}">${label}</button></span>`;
    box.dataset.mode = action;
    box.hidden = false;
    termAskTimer = setTimeout(hideTermAsk, ms);
  }
  // 一次改很多或刪除之後提醒可以復原，要在 save() 之後呼叫
  const offerUndo = (text) => showToast(text, "undo", "復原", 30000);
  $("#btn-undo").addEventListener("click", undo);
  $("#btn-redo").addEventListener("click", redo);
  document.addEventListener("keydown", (ev) => {
    if (!(ev.metaKey || ev.ctrlKey) || ev.altKey || drag) return;
    if (document.querySelector("dialog[open]") || ev.target.closest("input, textarea, select")) return; // 打字時用瀏覽器自己的復原
    const k = ev.key.toLowerCase();
    if (k !== "z" && !(k === "y" && !ev.shiftKey)) return;
    ev.preventDefault();
    if (k === "y" || ev.shiftKey) redo(); else undo();
  });
  $("#term-ask").addEventListener("click", (ev) => {
    const h = ev.target.closest("[data-hist]");
    if (h) {
      hideTermAsk();
      if (h.dataset.hist === "undo") undo(); else redo();
      return;
    }
    const b = ev.target.closest("[data-ask-term]");
    if (!b) return;
    const { id, sid } = $("#term-ask").dataset;
    const t = b.dataset.askTerm;
    hideTermAsk();
    if (!t || sid !== state.studentId) return;
    const x = state.custom.find((c) => c.id === id) || state.records[id];
    if (!x) return;
    x.term = t;
    save();
  });

  document.addEventListener("click", (ev) => {
    if (suppressClick) { suppressClick = false; ev.preventDefault(); ev.stopPropagation(); return; }
    const mark = ev.target.closest("[data-mark]");
    if (mark) {
      const id = mark.dataset.mark;
      const e = entryOf(id);
      const next = e.status === "done" ? "none" : "done";
      if (e.custom) {
        state.custom.find((x) => x.id === id).status = next;
      } else {
        const term = e.term || (next === "done" ? suggestTerm(e) : "");
        if (next === "none" && !term) delete state.records[id];
        else state.records[id] = { status: next, term };
      }
      save();
      const now = entryOf(id);
      if (next === "done" && !now.term) askTerm(now);
      else hideTermAsk();
      return;
    }
    const mmark = ev.target.closest("[data-mmark]");
    if (mmark) {
      const k = mmark.dataset.mmark;
      const x = k.startsWith("x:") && state.minorCustom.find((c) => "x:" + c.id === k);
      if (x) { x.status = x.status === "done" ? "none" : "done"; save(); return; }
      const r = state.minorRecords[k] || { status: "none", term: "" };
      const next = r.status === "done" ? "none" : "done";
      if (next === "none" && !r.term) delete state.minorRecords[k];
      else state.minorRecords[k] = { status: next, term: r.term };
      save();
      return;
    }
    const medit = ev.target.closest("[data-medit]");
    if (medit) return openMinorCourse(medit.dataset.medit, medit.dataset.mname);
    const mxedit = ev.target.closest("[data-mxedit]");
    if (mxedit) return openMinorExtra(state.minorCustom.find((c) => c.id === mxedit.dataset.mxedit).prog, mxedit.dataset.mxedit);
    const madd = ev.target.closest("[data-madd]");
    if (madd) return openMinorExtra(madd.dataset.madd);
    if (ev.target.closest("[data-minor-settings]")) return $("#btn-settings").click();
    const edit = ev.target.closest("[data-edit]");
    if (edit) return openCourse(edit.dataset.edit);
    const add = ev.target.closest("[data-add]");
    if (add) return openAdd(add.dataset.add);
  });

  // ---------------------------------------------------------------- 設定
  const sdlg = $("#dlg-settings");
  const sform = $("#form-settings");
  $("#btn-settings").addEventListener("click", () => {
    const f = sform.elements;
    f.admissionYear.value = state.settings.admissionYear;
    f.studentId.value = state.studentId;
    $("#settings-dept").textContent = `科系：${D.name}（建立紀錄時綁定，不能更改）`;
    sform.querySelector(`input[name=overflow][value=${state.settings.overflow}]`).checked = true;
    sform.querySelector(`input[name=theme][value=${state.settings.theme}]`).checked = true;
    f.double.dataset.want = state.double;
    f.minor1.dataset.want = state.minors[0] || "";
    f.minor2.dataset.want = state.minors[1] || "";
    fillMinorSelects();
    sdlg.showModal();
  });
  $("#btn-settings-cancel").addEventListener("click", () => sdlg.close());
  // 雙主修、輔系選單：依設定的入學學年找規則（改了入學學年要重新整理選項）
  function fillSelect(sel, rules) {
    const opts = rules ? Object.entries(rules.list).filter(([id]) => id !== D.id) : [];
    const v = sel.dataset.want;
    sel.innerHTML = `<option value="">不修</option>` + C.colleges.map((col) => {
      const in_ = opts.filter(([id]) => ((DEPTS[id] || {}).college || "學位學程") === col);
      return in_.length ? `<optgroup label="${esc(col)}">${in_.map(([id, m]) => `<option value="${esc(id)}">${esc(m.name)}</option>`).join("")}</optgroup>` : "";
    }).join("");
    sel.value = opts.some(([id]) => id === v) ? v : "";
    sel.disabled = !rules;
  }
  function fillMinorSelects() {
    const f = sform.elements;
    const adm = parseInt(f.admissionYear.value, 10);
    const mr = (window.MINORS || {})[adm];
    const dr = (window.DOUBLES || {})[adm];
    $("#minor-hint").textContent = [
      dr ? `雙主修最多 1 個` : `還沒有 ${adm} 學年度的雙主修規則（目前有：${doubleYears().join("、") || "無"}）`,
      mr ? `輔系最多 ${MINOR_MAX} 個` : `還沒有 ${adm} 學年度的輔系規則（目前有：${minorYears().join("、") || "無"}）`,
    ].join("；") + "。同一個系不能同時是雙主修和輔系，學分都另外計算，不算進主系畢業學分。";
    fillSelect(f.double, dr);
    [f.minor1, f.minor2].forEach((sel) => fillSelect(sel, mr));
  }
  sform.elements.admissionYear.addEventListener("change", fillMinorSelects);
  [sform.elements.double, sform.elements.minor1, sform.elements.minor2].forEach((sel) =>
    sel.addEventListener("change", () => { sel.dataset.want = sel.value; }));
  sform.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const f = sform.elements;
    const dbl = f.double.disabled ? state.double : f.double.value;
    if (dbl && !f.minor1.disabled && [f.minor1.value, f.minor2.value].includes(dbl)) {
      alert("同一個系不能同時是雙主修和輔系。");
      return;
    }
    const sid = cleanSid(f.studentId.value);
    if (!sid) { alert("學號不能空白。"); return; }
    if (!renameProfile(sid)) return;
    const adm = parseInt(f.admissionYear.value, 10);
    if (adm >= 90 && adm <= 150) state.settings.admissionYear = adm;
    state.settings.overflow = sform.querySelector("input[name=overflow]:checked").value;
    state.settings.theme = sform.querySelector("input[name=theme]:checked").value;
    writeStore(THEME_KEY, state.settings.theme);
    // 該入學學年沒有規則時（選單停用），保留原本的選擇
    state.double = dbl && dbl !== D.id ? dbl : "";
    if (!f.minor1.disabled) state.minors = [...new Set([f.minor1.value, f.minor2.value].filter((x) => x && x !== D.id))];
    state.minors = state.minors.filter((x) => x !== state.double);
    sdlg.close();
    save();
  });
  $("#btn-reset").addEventListener("click", () => {
    if (!confirm(`清除 ${state.studentId} 的所有修課紀錄？學號、科系、雙主修／輔系的選擇和其他設定會保留。建議先匯出 JSON 備份；清除後可以按「復原」救回，但重新整理網頁後就不行。`)) return;
    const { settings, double, minors } = state;
    const sid = state.studentId;
    state = defaultState();
    state.settings = settings;
    state.studentId = sid;
    state.double = double;
    state.minors = minors;
    sdlg.close();
    save();
    offerUndo("已清除所有修課紀錄");
  });

  // ---------------------------------------------------------------- 匯入匯出
  $("#btn-export").addEventListener("click", () => {
    const now = new Date();
    state.exportedAt = now.toISOString();
    if (!state.updatedAt) state.updatedAt = state.exportedAt;
    const out = Object.assign({}, state, { app: APP_ID, version: 2, dept: D.id });
    const blob = new Blob([JSON.stringify(out, null, 2)], { type: "application/json" });
    const p = (n) => String(n).padStart(2, "0");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${state.studentId || "未填學號"}_${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    persist();
    renderSavebar();
  });

  const fileInput = $("#file-import");
  $("#btn-import").addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", async () => {
    const file = fileInput.files[0];
    fileInput.value = "";
    if (!file) return;
    let raw;
    try {
      raw = JSON.parse(await file.text());
    } catch (e) {
      alert("這個檔案不是有效的 JSON。");
      return;
    }
    if (!raw || typeof raw !== "object" || (raw.app && raw.app !== APP_ID && raw.app !== LEGACY_APP_ID) || (!raw.records && !raw.custom)) {
      alert("這個 JSON 不是這個課程地圖匯出的修課紀錄。");
      return;
    }
    if (raw.dept && !has(DEPTS, raw.dept)) {
      alert(`這個檔案是「${raw.dept}」科系的紀錄，這個網頁還沒有這個科系的規則。`);
      return;
    }
    // 檔案的學號＋科系決定匯入到哪一份紀錄；學號已綁定別的科系就不能匯入
    const dept = deptOfRaw(raw);
    const deptName = DEPTS[dept].name;
    let sid = cleanSid(raw.studentId);
    if (!sid) { // 沒填學號時匯出的舊檔：只能匯入目前開啟、同科系的紀錄
      if (!state.studentId) { alert("這個檔案沒有學號。請先填學號、選科系建立紀錄，再匯入。"); return; }
      if (dept !== D.id) { alert(`這個檔案是${deptName}的紀錄，目前開啟的 ${state.studentId} 綁定${D.name}，不能匯入。`); return; }
      sid = state.studentId;
    }
    const ex = profileOf(sid);
    if (ex && ex.dept !== dept) {
      alert(`學號 ${sid} 已綁定${DEPTS[ex.dept].name}，這個檔案是${deptName}的紀錄，不能匯入。`);
      return;
    }
    const prevDept = D.id;
    useDept(dept);
    const next = normalize(raw);
    next.studentId = sid;
    const n = Object.values(next.records).filter((r) => r.status !== "none").length + next.custom.length +
      Object.values(next.minorRecords).filter((r) => r.status !== "none").length + next.minorCustom.length;
    const msg = ex
      ? `匯入「${file.name}」到 ${sid}・${deptName}，共 ${n} 筆修課紀錄。\n這個學號目前的紀錄會被取代，確定匯入？`
      : `匯入「${file.name}」，共 ${n} 筆修課紀錄。\n會建立新的紀錄「${sid}・${deptName}」，確定匯入？`;
    if (!confirm(msg)) { useDept(prevDept); return; }
    next.settings.theme = state.settings.theme;
    if (!ex) { profiles.push({ sid, dept }); saveProfiles(); }
    // 取代現有紀錄時可以復原
    const replaced = !ex ? null : sid === state.studentId ? JSON.stringify(state) : JSON.stringify(Object.assign(normalize(readStore(pkey(sid))), { studentId: sid }));
    const sameProfile = sid === state.studentId;
    state = next;
    state.exportedAt = new Date().toISOString(); // 剛從檔案載入，視為與檔案一致
    persist();
    if (sameProfile) track();
    else {
      histReset();
      if (replaced && canon(replaced) !== canon(hist.last)) hist.undo.push(replaced);
    }
    if (pdlg.open) { setupMode = false; pdlg.close(); }
    render();
    if (replaced && hist.undo.length) offerUndo("已匯入，取代了原本的紀錄");
    window.scrollTo(0, 0);
  });

  // ---------------------------------------------------------------- 貼上成績單
  // 解析在 transcript.js；這裡負責對到課程地圖、預覽、套用
  const TR = window.TRANSCRIPT;
  const tdlg = $("#dlg-paste");
  let pasted = null; // [{ …解析結果, target, pick, dim, why, hint }]
  // 各系自己的課碼開頭，用來判斷清單外的課是不是專業選修（有規定課碼的系用 codePrefixes）。
  const OWN_CODE = { arch: "AD", me: "ME", et: "ET", ct: "CT", cs: "CS", ch: "CH", tx: "TX", im: "IM", ba: "BA", mb: "MB", dti: "DT", dtc: "DT", fl: "FL" };
  const matchName = (n) => normName(String(n).normalize("NFKC")).toLowerCase()
    .replace(/\((?:1|i)\)/g, "(一)").replace(/\((?:2|ii)\)/g, "(二)").replace(/\((?:3|iii)\)/g, "(三)").replace(/\((?:4|iv)\)/g, "(四)")
    .replace(/[‧・·:、,.\-—–]/g, "");

  function ownElective(code) {
    if (!code || TR.isGened(code)) return false;
    const pre = (D.elective.codePrefixes || []).length ? D.elective.codePrefixes : OWN_CODE[D.id] ? [OWN_CODE[D.id]] : [];
    return codeIn(code, pre);
  }

  // 一列成績對到哪裡。target：課程代號、new:<類別>、own:<已新增的課 id>；
  // 雙主修／輔系：m:<minorRecords 的鍵>、m:x:<自行新增的課 id>、newm:<科系>（新增一門）
  const isNew = (t) => /^newm?:/.test(t);
  const minorEntry = (t) => minorOnlyEntries().concat(minorOnlyEntries(true)).find((e) => e.id === t);
  function matchRows(rows) {
    const byName = new Map();
    order.forEach((id) => {
      const e = catalog[id];
      if (e.kind !== "pe") (e.aka || [e.name]).forEach((n) => { const k = matchName(n); if (!byName.has(k)) byName.set(k, id); });
    });
    const used = new Map();   // target → 列
    const seen = new Map();   // 清單外的課：課碼或課名 → 列
    const peIds = order.filter((id) => catalog[id].kind === "pe");
    const nm = mainNameMap();
    const progs = programs();
    const minorItems = progs.flatMap((p) => programItems(p, nm).flat()).filter((it) => !it.linked && !it.blocked);
    // 只屬於雙主修／輔系的課：先找自行新增的，再找規則列出的；規則指定課碼時課碼也要符合
    const minorOf = (k, base) => minorItems.find((it) => it.extraId && ((base && TR.baseCode(it.code) === base) || matchName(it.name) === k)) ||
      minorItems.find((it) => !it.extraId && it.names.some((n) => matchName(n) === k) && (!it.own || codeIn(base, it.own)));
    const out = rows.map((r, i) => Object.assign({ i }, r)).sort((a, b) => (a.term && b.term ? termCmp(a.term, b.term) : 0) || a.i - b.i);
    out.forEach((r) => {
      r.pick = r.status === "done" || r.status === "taking" ? r.status : "skip";
      r.why = { fail: "不及格", drop: "停修或退選" }[r.status] || "";
      if (r.noCredit) { r.pick = "skip"; r.why = "不計入畢業學分"; }
      const k = matchName(r.name);
      const base = TR.baseCode(r.code);
      const live = r.pick !== "skip";
      r.target = "";
      const sameCode = base && state.custom.find((c) => !used.has("own:" + c.id) && TR.baseCode(c.code) === base);
      const mi = minorOf(k, base);
      // 主系有同名的課，但課碼是雙主修／輔系指定的：算雙主修／輔系那一門
      if (byName.has(k) && !sameCode && !(mi && mi.own)) r.target = byName.get(k);
      else if (/^體育/.test(r.name) || /^PE/.test(base)) {
        // 體育一學期一門：先找同學期已經勾的，再找空的
        const free = peIds.filter((id) => !used.has(id));
        r.target = free.find((id) => r.term && entryOf(id).status !== "none" && entryOf(id).term === r.term) || free.find((id) => entryOf(id).status === "none") || "new:free";
        if (!live) r.target = free[0] || "new:free";
      } else {
        const own = state.custom.find((c) => !used.has("own:" + c.id) && ((base && TR.baseCode(c.code) === base) || matchName(c.name) === k));
        const open = progs.find((p) => p.def.groups.some((g) => g.open && codeIn(base, g.open)));
        if (own) r.target = "own:" + own.id;
        else if (mi) {
          r.target = "m:" + mi.key;
          if (ownElective(base)) { r.check = true; if (live) r.why = "也可以改算主系的專業選修，請確認"; }
        } else if (open && !ownElective(base)) r.target = "newm:" + open.id;
        else if (TR.isGened(base) || r.dim) r.target = "new:gened";
        else if (/社會實踐/.test(r.name)) r.target = "new:social";
        else if (/^FE/.test(base) || (/^CC/.test(base) && /英語|英文/.test(r.name))) r.target = "new:english";
        else {
          r.target = ownElective(base) ? "new:elective" : "new:free";
          // 課名相近的（例如「實務專題(上)」和「電機實務專題(上)」）提示使用者確認
          const near = order.find((id) => catalog[id].kind !== "pe" && !used.has(id) && k.length >= 3 && (catalog[id].aka || [catalog[id].name]).some((n) => {
            const m = matchName(n);
            return m.length >= 3 && Math.abs(m.length - k.length) <= 4 && /實習/.test(m) === /實習/.test(k) && (m.includes(k) || k.includes(m));
          }));
          if (near) r.hint = near;
          const sure = r.target === "new:elective" && (D.elective.codePrefixes || []).length;
          r.check = !base || !!near || (r.target === "new:elective" && !sure);
          if (r.check && live) r.why = !base ? "沒有課程代碼，請選擇類別" : near ? "課程地圖上沒有同名的課" : "不在課程地圖上，依課碼當成專業選修";
        }
      }
      if (r.unsure) { r.check = true; r.why = r.why || (r.unsure === "num" ? "課名結尾有數字，請確認課名和學分" : "單獨的字母可能是成績，也可能是通識向度，請確認狀態"); }
      if (!live) return;
      // 重修或同一門課出現兩次：只留狀態較前面的一列
      const key = isNew(r.target) ? "n:" + (base || k) : r.target;
      const bag = isNew(r.target) ? seen : used;
      const prev = bag.get(key);
      if (prev) {
        const lose = RANK[r.status] > RANK[prev.status] ? prev : r;
        lose.pick = "skip";
        lose.why = "同一門課已有另一列";
        if (lose === prev) bag.set(key, r);
      } else bag.set(key, r);
    });
    return out;
  }

  const CAT_TARGETS = Object.keys(C.customCategories).map((c) => ["new:" + c, `新增到「${C.customCategories[c].label}」`]);
  function targetName(t) {
    if (t.startsWith("new:")) return CAT_TARGETS.find((x) => x[0] === t)[1];
    if (t.startsWith("newm:")) { const p = programs().find((x) => x.id === t.slice(5)); return p ? `新增到「${p.label}：${p.def.name}」` : ""; }
    if (t.startsWith("m:")) { const e = minorEntry(t); return e ? `${e.name}（${e.prog}：${e.progName}）` : ""; }
    if (t.startsWith("own:")) { const c = state.custom.find((x) => x.id === t.slice(4)); return c ? `已新增的「${c.name}」（${C.customCategories[c.cat].label}）` : ""; }
    return `${catalog[t].name}（${kindLabel(catalog[t])}）`;
  }
  function targetOptions(cur) {
    const opt = (v) => `<option value="${esc(v)}"${v === cur ? " selected" : ""}>${esc(targetName(v))}</option>`;
    const kinds = {};
    order.forEach((id) => { const l = kindLabel(catalog[id]); (kinds[l] = kinds[l] || []).push(id); });
    return `${state.custom.length ? `<optgroup label="已新增的課">${state.custom.map((c) => opt("own:" + c.id)).join("")}</optgroup>` : ""}
      <optgroup label="新增一門課">${CAT_TARGETS.map((x) => opt(x[0])).join("")}${programs().filter((p) => p.def.groups.some((g) => g.open)).map((p) => opt("newm:" + p.id)).join("")}</optgroup>
      ${programs().length ? `<optgroup label="雙主修／輔系">${minorOnlyEntries().concat(minorOnlyEntries(true)).map((e) => `<option value="${esc(e.id)}"${e.id === cur ? " selected" : ""}>${esc(`${e.name}（${e.prog}：${e.progName}）`)}</option>`).join("")}</optgroup>` : ""}
      ${Object.entries(kinds).map(([l, ids]) => `<optgroup label="課程地圖：${esc(l)}">${ids.map(opt).join("")}</optgroup>`).join("")}`;
  }
  const isGenedRow = (r) => r.target === "new:gened" || (r.target.startsWith("own:") && (state.custom.find((c) => c.id === r.target.slice(4)) || {}).cat === "gened");
  const currentOf = (t) => (isNew(t) ? null : t.startsWith("m:") ? minorEntry(t) || null : entryOf(t.startsWith("own:") ? t.slice(4) : t));
  // 套用後紀錄會不會變（重貼一次時，已經一樣的不用再看）
  // 紀錄比成績單前面（已修、成績單是重修中）時，連學期也照原本的
  const keepsTerm = (r, e) => !!e && !!e.term && RANK[e.status] > RANK[r.pick];
  function changes(r) {
    const e = currentOf(r.target);
    return !e || RANK[r.pick] > RANK[e.status] || (!!r.term && r.term !== e.term && !keepsTerm(r, e)) || (isGenedRow(r) && !!r.dim && r.dim !== e.dim) || (e.custom && !e.code && !!r.code);
  }

  function pasteRowHTML(r) {
    const e = currentOf(r.target);
    const notes = [];
    if (r.why) notes.push(esc(r.why));
    if (r.hint && r.target !== r.hint) notes.push(`是課程地圖的「${esc(catalog[r.hint].name)}」嗎？ <button type="button" class="linkish" data-use-hint="${r.i}">是，改成這門</button>`);
    if (r.pick !== "skip") {
      if (e && e.credits !== r.credits) notes.push(`學分不同：成績單 ${fmt(r.credits)}、紀錄 ${fmt(e.credits)}，以紀錄為準`);
      if (isGenedRow(r) && !r.dim && !(e && e.dim)) notes.push("沒有向度，只算學分");
      if (!r.term) notes.push("沒有學期");
      if (/^(?:m|newm):/.test(r.target)) notes.push("算在雙主修／輔系，不算主系畢業學分");
    }
    const sel = (v, l) => `<option value="${v}"${r.pick === v ? " selected" : ""}>${l}</option>`;
    return `<li class="prow${r.pick === "skip" ? " is-skip" : ""}" data-row="${r.i}">
      <div class="p-course"><span class="p-name">${esc(r.name)}</span>
        <span class="p-meta">${[r.term, r.code, `${fmt(r.credits)} 學分`, r.grade && `成績 ${r.grade}`].filter(Boolean).map(esc).join("・")}</span></div>
      <select data-pick aria-label="${esc(r.name)}的狀態">${sel("done", "已修")}${sel("taking", "修課中")}${sel("skip", "不匯入")}</select>
      <div class="p-target"><select data-target aria-label="${esc(r.name)}對到的課"><option value="${esc(r.target)}" selected>${esc(targetName(r.target))}</option></select>
        ${isGenedRow(r) ? `<select data-dim aria-label="${esc(r.name)}的通識向度"><option value="">向度</option>${Object.entries(C.genedDims).map(([k, v]) => `<option value="${k}"${k === (r.dim || (e && e.dim)) ? " selected" : ""}>${k}　${esc(v)}</option>`).join("")}</select>` : ""}</div>
      ${notes.length ? `<p class="p-note">${notes.join("；")}</p>` : ""}</li>`;
  }
  function groupOfRow(r) {
    if (r.pick === "skip") return "skip";
    if (r.check && changes(r)) return "check";
    return changes(r) ? "ok" : "same";
  }
  function renderPaste() {
    const g = { check: [], ok: [], same: [], skip: [] };
    pasted.forEach((r) => g[r.group].push(r));
    const block = (k, title, open) => (g[k].length ? `<details${open ? " open" : ""}><summary>${title}<span class="num">${g[k].length} 門</span></summary><ul class="prows">${g[k].map(pasteRowHTML).join("")}</ul></details>` : "");
    $("#paste-rows").innerHTML =
      block("check", "請確認", true) + block("ok", "已經對好", !g.check.length) + block("same", "和現有紀錄相同", false) + block("skip", "不匯入", false) +
      (pasted.unread.length ? `<details><summary>讀不懂的內容<span class="num">${pasted.unread.length} 行</span></summary><ul class="prows">${pasted.unread.slice(0, 30).map((l) => `<li class="p-note">${esc(l.slice(0, 120))}</li>`).join("")}</ul></details>` : "");
    updatePasteSum();
  }
  function updatePasteSum() {
    const live = pasted.filter((r) => r.pick !== "skip");
    const of = (st) => live.filter((r) => r.pick === st);
    const n = live.filter(changes).length;
    $("#paste-sum").innerHTML = `讀到 <strong>${pasted.length}</strong> 門課：已修 ${of("done").length} 門 ${fmt(sum(of("done")))} 學分，修課中 ${of("taking").length} 門 ${fmt(sum(of("taking")))} 學分。`;
    $("#btn-paste-apply").textContent = n ? `套用 ${n} 門` : "沒有需要更新的課";
    $("#btn-paste-apply").disabled = !n;
  }
  function pasteStep(two) {
    $("#paste-step1").hidden = two;
    $("#paste-step2").hidden = !two;
    $("#paste-title").textContent = two ? "確認成績單" : "貼上成績單";
    tdlg.querySelector(".dlg-list-body").scrollTop = 0;
  }
  function parsePaste(text) {
    const warn = $("#paste-warn");
    warn.textContent = "";
    const x = TR.parse(text, C.genedDims);
    if (!x.rows.length) {
      warn.textContent = text.trim() ? "找不到課程。請確認複製的是「歷年學業成績列表」，而且包含課程代碼、名稱和學分。" : "請先貼上成績單。";
      return;
    }
    pasted = matchRows(x.rows);
    pasted.unread = x.unread;
    pasted.forEach((r) => { r.group = groupOfRow(r); });
    renderPaste();
    pasteStep(true);
  }

  $("#btn-paste").addEventListener("click", () => {
    if (!state.studentId) return openProfiles(true);
    $("#paste-text").value = "";
    $("#paste-warn").textContent = "";
    pasteStep(false);
    tdlg.showModal();
    $("#paste-text").focus();
  });
  $("#btn-paste-close").addEventListener("click", () => tdlg.close());
  tdlg.addEventListener("close", () => { pasted = null; $("#paste-text").value = ""; $("#paste-rows").innerHTML = ""; }); // 不留成績
  $("#btn-paste-back").addEventListener("click", () => pasteStep(false));
  $("#btn-paste-parse").addEventListener("click", () => parsePaste($("#paste-text").value));
  // 從網頁複製的內容帶有表格，直接用表格讀，空白欄位才不會錯位
  $("#paste-text").addEventListener("paste", (ev) => {
    const html = ev.clipboardData && ev.clipboardData.getData("text/html");
    const text = html && TR.fromHTML(html);
    if (!text) return;
    ev.preventDefault();
    ev.target.value = text;
    parsePaste(text);
  });
  $("#btn-paste-file").addEventListener("click", () => $("#file-paste").click());
  $("#file-paste").addEventListener("change", async () => {
    const file = $("#file-paste").files[0];
    $("#file-paste").value = "";
    if (!file) return;
    if (file.size > 5e6) { $("#paste-warn").textContent = "檔案太大，不像是成績網頁。"; return; }
    const raw = await file.text();
    const text = /<\/?[a-z]/i.test(raw) ? TR.fromHTML(raw) : raw;
    $("#paste-text").value = text;
    parsePaste(text || "x");
  });
  const rowOf = (el) => pasted.find((r) => r.i === +el.closest("[data-row]").dataset.row);
  const redrawRow = (r, focus) => {
    const li = $(`#paste-rows [data-row="${r.i}"]`);
    li.outerHTML = pasteRowHTML(r);
    if (focus) $(`#paste-rows [data-row="${r.i}"] ${focus}`).focus();
    updatePasteSum();
  };
  // 選項很多（整張課程地圖），點到才填
  const fillTargets = (ev) => {
    const s = ev.target.closest("[data-target]");
    if (s && s.options.length === 1) s.innerHTML = targetOptions(rowOf(s).target);
  };
  $("#paste-rows").addEventListener("pointerdown", fillTargets);
  $("#paste-rows").addEventListener("focusin", fillTargets);
  $("#paste-rows").addEventListener("change", (ev) => {
    const r = rowOf(ev.target);
    if (ev.target.matches("[data-pick]")) { r.pick = ev.target.value; redrawRow(r, "[data-pick]"); }
    else if (ev.target.matches("[data-target]")) { r.target = ev.target.value; redrawRow(r, "[data-target]"); }
    else if (ev.target.matches("[data-dim]")) { r.dim = ev.target.value; redrawRow(r, "[data-dim]"); }
  });
  $("#paste-rows").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-use-hint]");
    if (!b) return;
    const r = rowOf(b);
    r.target = r.hint;
    redrawRow(r, "[data-target]");
  });

  $("#btn-paste-apply").addEventListener("click", () => {
    const live = pasted.filter((r) => r.pick !== "skip");
    // 預覽開著時，對到的課可能在別的分頁被刪掉了：重新找一次
    live.forEach((r) => { if (!isNew(r.target) && !currentOf(r.target)) r.target = matchRows([r])[0].target; });
    const dupes = live.filter((r, i) => !isNew(r.target) && live.findIndex((x) => x.target === r.target) !== i);
    if (dupes.length && !confirm(`有 ${dupes.length} 門課和其他列對到同一門：${dupes.map((r) => r.name).join("、")}。\n同一門只會記一次，確定套用？`)) return;
    let n = 0;
    live.forEach((r) => {
      if (!changes(r)) return;
      n++;
      const e = currentOf(r.target);
      // 已經是已修的不會被改回修課中
      const status = e && RANK[e.status] > RANK[r.pick] ? e.status : r.pick;
      const term = keepsTerm(r, e) ? e.term : r.term || (e ? e.term : "");
      if (e && e.kind === "minor") { setEntry(e, { status, term }); return; }
      if (e && !e.custom) { state.records[r.target] = { status, term }; return; }
      if (e) {
        const c = state.custom.find((x) => x.id === e.id);
        Object.assign(c, { status, term, code: c.code || TR.baseCode(r.code) });
        if (c.cat === "gened" && r.dim) c.dim = r.dim;
        return;
      }
      if (r.target.startsWith("newm:")) {
        state.minorCustom.push({ id: newId(), prog: r.target.slice(5), name: r.name.slice(0, 60), credits: r.credits, code: TR.baseCode(r.code), status, term });
        return;
      }
      const cat = r.target.slice(4);
      const c = { id: newId(), cat, name: r.name.slice(0, 60), credits: r.credits, code: TR.baseCode(r.code), dim: cat === "gened" ? r.dim : "", status, term };
      state.custom.push(c);
      if (cat === "elective" && term) { // 放到修課的學年
        const y = parseInt(term, 10) - state.settings.admissionYear + 1;
        if (y >= 1 && y <= 4) moveElective(c.id, String(y));
      }
    });
    tdlg.close();
    save();
    offerUndo(`已從成績單更新 ${n} 門課`);
    window.scrollTo(0, 0);
  });

  // ---------------------------------------------------------------- 整學期一次標記
  const mdlg = $("#dlg-mark");
  const mform = $("#form-mark");
  let marking = ""; // 正在標記的學年期，空字串是「未填」

  function openMark(k) {
    marking = k;
    const list = termEntries().filter((e) => (e.term || "") === k);
    if (!list.length) return;
    // 最常見的是學期結束：修課中 → 已修；學期開始：計劃中 → 修課中。先勾好這些課
    const from = ["taking", "planned", "done"].find((st) => list.some((e) => e.status === st));
    $("#mark-title").textContent = k ? `${k}（${termLabel(k)}）整學期標記` : "沒填學期的課一次標記";
    $("#mark-list").innerHTML = list.sort((a, b) => RANK[a.status] - RANK[b.status]).map((e) => `<li><label class="mrow">
      <input type="checkbox" value="${esc(e.id)}"${e.status === from ? " checked" : ""}>
      <span class="m-name">${esc(e.name)}<span class="cat">${esc(kindLabel(e))}・${STATUS_LABEL[e.status]}</span></span>
      <span class="num">${fmt(e.credits)}</span></label></li>`).join("");
    mform.querySelector(`input[name=mstatus][value=${from === "planned" ? "taking" : from === "taking" ? "done" : "keep"}]`).checked = true;
    const sel = mform.elements.mterm;
    fillTermSelect(sel, "");
    sel.options[0].textContent = "不變";
    if (k) sel.querySelector(`option[value="${k}"]`)?.remove();
    updateMark();
    mdlg.showModal();
  }
  function markPlan() {
    const ids = new Set([...mform.querySelectorAll("#mark-list input:checked")].map((x) => x.value));
    const to = mform.querySelector("input[name=mstatus]:checked").value;
    const term = mform.elements.mterm.value;
    return { to, term, list: termEntries().filter((e) => ids.has(e.id) && (e.term || "") === marking &&
      ((to !== "keep" && e.status !== to) || (term && term !== e.term))) };
  }
  function updateMark() {
    const boxes = [...mform.querySelectorAll("#mark-list input")];
    const on = boxes.filter((x) => x.checked).length;
    const all = $("#mark-all");
    all.checked = on === boxes.length;
    all.indeterminate = on > 0 && on < boxes.length;
    const { list } = markPlan();
    $("#mark-count").textContent = `已選 ${on} / ${boxes.length} 門`;
    $("#btn-mark-apply").textContent = list.length ? `套用 ${list.length} 門` : "沒有要更改的課";
    $("#btn-mark-apply").disabled = !list.length;
  }
  mform.addEventListener("change", (ev) => {
    if (ev.target.id === "mark-all") mform.querySelectorAll("#mark-list input").forEach((x) => { x.checked = ev.target.checked; });
    updateMark();
  });
  mform.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const { to, term, list } = markPlan();
    if (!list.length) return;
    list.forEach((e) => {
      setEntry(e, { status: to === "keep" ? e.status : to, term: term || e.term });
    });
    mdlg.close();
    save();
    offerUndo([`${list.length} 門課`, to !== "keep" && `標成${STATUS_LABEL[to]}`, term && `移到 ${term}`].filter(Boolean).join("，").replace("，", "已"));
  });
  $("#btn-mark-cancel").addEventListener("click", () => mdlg.close());
  $("#terms").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-term-mark]");
    if (b) openMark(b.dataset.termMark);
  });

  // ---------------------------------------------------------------- 列印
  // 列印時只印 #print-sheet（其他內容在 style.css 的 @media print 隱藏）。直接按瀏覽器的列印也會走 beforeprint
  const prdlg = $("#dlg-print");
  const prform = $("#form-print");
  const PRINT_KEY = "ntust-course-map:print";
  const printOpts = () => Object.assign({ sid: true, gap: true, terms: true }, readStore(PRINT_KEY) || {});

  function buildSheet(o) {
    const [d, t, p] = R;
    const now = new Date();
    const date = `${now.getFullYear()}/${now.getMonth() + 1}/${now.getDate()}`;
    const plus = (x) => (x > 0 ? fmt(x) : "–");
    const row = (name, vals, need, unit, sub, state) => `<tr${sub ? ' class="ps-sub"' : ""}><td>${esc(name)}</td><td class="n">${fmt(vals[0])}</td>
      <td class="n">${plus(vals[1] - vals[0])}</td><td class="n">${plus(vals[2] - vals[1])}</td><td class="n">${fmt(need)} ${unit}</td><td>${state}</td></tr>`;
    const stateOf = (vals, need, unit) => (vals[0] >= need ? "✓ 達成" : vals[2] >= need ? "修完即達成" : `<strong>還差 ${fmt(need - vals[2])} ${unit}</strong>`);
    const reqs = requirements(R).map((r) => row(r.name, r.vals, r.target, r.unit, r.sub, stateOf(r.vals, r.target, r.unit))).join("");
    const progs = MR.map((m) => {
      const vals = m.map((x) => x.total);
      const need = m[0].def.total;
      const state = m[0].ok ? "✓ 達成" : m[2].ok ? "修完即達成" : vals[2] < need ? stateOf(vals, need, "學分") : "<strong>條件未達成</strong>";
      return row(`${m[0].label}：${m[0].def.name}`, vals, need, "學分", false, state);
    }).join("");
    const head = "<thead><tr><th>項目</th><th class=\"n\">已修</th><th class=\"n\">修課中</th><th class=\"n\">計劃中</th><th class=\"n\">需要</th><th>狀態</th></tr></thead>";

    // 缺口沿用畫面上「還缺什麼」的內容；必修全列，其他選項太多時只列前幾門
    const gaps = [...document.querySelectorAll("#gap .gap-item")].map((el) => {
      const [title, need] = [...el.querySelectorAll("h3 > span")].map((x) => x.textContent.trim());
      const bare = (x) => { const c = x.cloneNode(true); c.querySelectorAll(".meta").forEach((m) => m.remove()); return c.textContent.replace(/\s+/g, " ").trim(); };
      const lis = [...el.querySelectorAll("li")].map((x) => {
        const isProg = /^(雙主修|輔系)：/.test(title);
        return isProg ? x.textContent.replace(/\s+/g, " ").replace("可選：", "，可選：").trim() : bare(x);
      });
      const max = title === "專業必修" ? Infinity : 10;
      const list = lis.slice(0, max).join(/^(雙主修|輔系)：/.test(title) ? "；" : "、") + (lis.length > max ? ` 等 ${lis.length} 項` : "");
      const note = [...el.querySelectorAll("p")].map(bare).join(" ").replace(/^還差 [\d.]+ 學分。\s*/, "").trim(); // 「還差」已經有一欄
      return `<tr><td>${esc(title)}</td><td class="nw">${esc(need)}</td><td>${esc([note, list].filter(Boolean).join(" ") || "任選即可")}</td></tr>`;
    }).join("");

    const groups = new Map();
    termEntries().forEach((e) => { const k = e.term || ""; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(e); });
    const keys = [...groups.keys()].filter(Boolean).sort(termCmp).concat(groups.has("") ? [""] : []);
    const terms = keys.map((k) => {
      const list = groups.get(k);
      return `<table class="ps-term"><thead><tr><th colspan="2">${k ? `${k}（${esc(termLabel(k))}）` : "沒填學期"}</th><th class="n">${fmt(sum(list))} 學分</th></tr></thead>
        <tbody>${list.map((e) => `<tr><td>${esc(e.name)}<span class="ps-kind">${esc(kindLabel(e))}</span></td><td class="nw">${STATUS_LABEL[e.status]}</td><td class="n">${fmt(e.credits)}</td></tr>`).join("")}</tbody></table>`;
    }).join("");

    $("#print-sheet").innerHTML = `
      <header class="ps-head"><h1>修課進度摘要</h1>
        <p>國立臺灣科技大學 ${esc(D.name)}</p>
        <p>${[o.sid && state.studentId && `學號 ${esc(state.studentId)}`, `${state.settings.admissionYear} 學年度入學`, `列印日期 ${date}`].filter(Boolean).join("　")}</p></header>
      <p class="ps-total">已修 <strong>${fmt(d.total)}</strong> / ${D.totalCredits} 學分　修課中 <strong>${fmt(t.total - d.total)}</strong>　計劃中 <strong>${fmt(p.total - t.total)}</strong>　尚未安排 <strong>${fmt(Math.max(0, D.totalCredits - p.total))}</strong></p>
      <h2>畢業門檻</h2><table class="ps-req">${head}<tbody>${reqs}</tbody></table>
      ${progs ? `<h2>雙主修與輔系</h2><p class="ps-note">學分另外計算，不算進主系的畢業學分。</p><table class="ps-req">${head}<tbody>${progs}</tbody></table>` : ""}
      ${o.gap ? `<h2>還缺什麼</h2>${gaps ? `<p class="ps-note">已修、修課中、計劃中都算進來之後，還沒安排到的部分。</p><table class="ps-gap"><thead><tr><th>項目</th><th>還差</th><th>內容</th></tr></thead><tbody>${gaps}</tbody></table>` : "<p>所有畢業門檻都已安排好了。</p>"}` : ""}
      <p class="ps-foot">自行整理的進度，規則依${esc(D.basis)}，結果以學校系統和系辦公告為準。</p>
      ${o.terms && terms ? `<section class="ps-terms"><h2>各學期修課清單</h2><div class="ps-grid">${terms}</div></section>` : ""}`;
    // 存成 PDF 時瀏覽器會用標題當檔名
    document.title = ["修課進度", o.sid && state.studentId, D.short, date.replace(/\//g, "-")].filter(Boolean).join("_");
  }
  $("#btn-print").addEventListener("click", () => {
    if (!state.studentId) return openProfiles(true);
    const o = printOpts();
    ["sid", "gap", "terms"].forEach((k) => { prform.elements[k].checked = o[k]; });
    prdlg.showModal();
  });
  $("#btn-print-cancel").addEventListener("click", () => prdlg.close());
  prform.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const o = {};
    ["sid", "gap", "terms"].forEach((k) => { o[k] = prform.elements[k].checked; });
    writeStore(PRINT_KEY, o);
    prdlg.close();
    buildSheet(o);
    window.print();
  });
  window.addEventListener("beforeprint", () => {
    if (state.studentId) buildSheet(printOpts());
    else $("#print-sheet").innerHTML = "<p>還沒有修課紀錄，請先建立紀錄再列印。</p>";
  });
  window.addEventListener("afterprint", () => {
    $("#print-sheet").innerHTML = "";
    document.title = `${D.name}課程地圖｜修課進度`;
  });

  // ---------------------------------------------------------------- 總覽數字 → 課程清單
  const ldlg = $("#dlg-list");
  const FIG_TITLE = { done: "已修", taking: "修課中", planned: "計劃中" };

  function openFigList(kind) {
    let html;
    if (kind === "left") {
      const P = R[2];
      const items = [...document.querySelectorAll("#gap .gap-item h3")].map((h) => {
        const [t, n] = h.querySelectorAll("span");
        return `<li class="lrow"><span>${esc(t.textContent)}</span><span class="num">${esc(n.textContent)}</span></li>`;
      });
      $("#dlg-list-title").textContent = `尚未安排 ${fmt(Math.max(0, D.totalCredits - P.total))} 學分`;
      html = items.length
        ? `<p class="hint">已修、修課中、計劃中都算進來之後，各項門檻還缺的部分：</p><ul class="llist">${items.join("")}</ul>
           <button type="button" class="btn btn-sm" id="btn-goto-gap">看完整的「還缺什麼」</button>`
        : `<p class="gap-done">所有畢業門檻都已安排好了。</p>`;
    } else {
      const list = allEntries().filter((e) => e.status === kind);
      const groups = {};
      list.forEach((e) => (groups[kindLabel(e)] = groups[kindLabel(e)] || []).push(e));
      const labelOrder = ["專業必修", ...D.required.groups.map((g) => g.name), "專業選修", "國文", "英文", "英文能力檢測", "通識", "體育", "社會實踐", "其他選修"];
      const labels = [...new Set(labelOrder)].filter((l) => groups[l]);
      $("#dlg-list-title").textContent = `${FIG_TITLE[kind]} ${fmt(sum(list))} 學分・${list.length} 門`;
      html = list.length ? labels.map((l) => {
        const g = groups[l].slice().sort((a, b) => (a.term || "9").localeCompare(b.term || "9"));
        return `<div class="lgroup"><p class="sub-head"><span>${esc(l)}</span><span class="num">${fmt(sum(g))} 學分</span></p>
          <ul class="llist">${g.map((e) => `<li><button type="button" class="lrow" data-list-edit="${esc(e.id)}">
            <span>${esc(e.name)}${e.term ? `<span class="lterm">${esc(e.term)}</span>` : ""}</span>
            <span class="num">${fmt(e.credits)}</span></button></li>`).join("")}</ul></div>`;
      }).join("") : `<p class="empty-note">沒有${FIG_TITLE[kind]}的課。</p>`;
    }
    $("#dlg-list-body").innerHTML = html;
    ldlg.showModal();
  }

  $("#overview").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-fig]");
    if (b) openFigList(b.dataset.fig);
  });
  ldlg.addEventListener("click", (ev) => {
    if (ev.target === ldlg) return ldlg.close(); // 點對話框外面關閉
    const row = ev.target.closest("[data-list-edit]");
    if (row) {
      ldlg.close();
      openCourse(row.dataset.listEdit);
      return;
    }
    if (ev.target.closest("#btn-goto-gap")) {
      ldlg.close();
      $("#sec-gap").scrollIntoView();
    }
  });
  $("#btn-list-close").addEventListener("click", () => ldlg.close());

  // ---------------------------------------------------------------- 拖拉專業選修、學期規劃
  // 滑鼠：按住移動超過 6px 開始拖；觸控：長按 350ms 後開始拖（避免和捲動衝突）
  let drag = null;
  let suppressClick = false;

  function dropTarget(x, y) {
    const el = document.elementFromPoint(x, y);
    if (drag.plan) {
      const z = el && el.closest("[data-term-drop]");
      return z && canDrop(drag.plan, z.dataset.termDrop) ? { list: z, to: z.dataset.termDrop } : null;
    }
    const list = el && el.closest(".dz-list");
    if (!list) return null;
    const tiles = [...list.querySelectorAll(".course[data-drag]")].filter((t) => t !== drag.tile);
    let index = tiles.length;
    for (let i = 0; i < tiles.length; i++) {
      const r = tiles[i].getBoundingClientRect();
      if (y < r.top || (y < r.bottom && x < r.left + r.width / 2 && list.classList.contains("dz-grid")) ||
          (y < r.top + r.height / 2 && !list.classList.contains("dz-grid"))) { index = i; break; }
    }
    return { list, zone: list.dataset.zone, index, before: tiles[index] || null };
  }

  // 拖曳學期時在畫面下方顯示所有學期，不用捲動頁面也放得到
  function showDock() {
    const dock = document.createElement("div");
    dock.className = "term-dock";
    const now = currentTerm();
    dock.innerHTML = termKeys.map(({ k, cred }) => `<div class="td-item${k === now ? " is-now" : ""}${canDrop(drag.plan, k) ? "" : " is-off"}" data-term-drop="${k}">
      <span class="num">${k || "未填"}</span><span>${k ? esc(termLabel(k)) : ""} ${fmt(cred)} 學分</span></div>`).join("") +
      (canDrop(drag.plan, "pool") ? `<div class="td-item" data-term-drop="pool"><span class="num">取消</span><span>放回還沒排</span></div>` : "");
    document.body.appendChild(dock);
    return dock;
  }
  // 停在上下緣就持續捲動，不必一直移動手指
  function autoScroll() {
    if (!drag || !drag.started) return;
    const bottom = drag.dock ? drag.dock.getBoundingClientRect().top : window.innerHeight;
    const edge = drag.dock ? 50 : 70;
    const dy = drag.y < 70 ? -14 : drag.y > bottom - edge && drag.y < (drag.dock ? bottom : Infinity) ? 14 : 0;
    if (!dy) return;
    window.scrollBy({ top: dy, behavior: "instant" });
    moveDrag(drag.x, drag.y);
  }

  function beginDrag() {
    const r = drag.tile.getBoundingClientRect();
    if (drag.planId) {
      drag.plan = planEntry(drag.planId);
      if (!drag.plan) { drag = null; return; }
      hideTermAsk();
      drag.dock = showDock();
    }
    drag.started = true;
    drag.scroller = setInterval(autoScroll, 16);
    drag.dx = drag.x - r.left;
    drag.dy = drag.y - r.top;
    let ghost;
    if (drag.plan) {
      ghost = document.createElement("div");
      ghost.className = "ptile drag-ghost";
      ghost.textContent = drag.plan.name;
      drag.dx = 20;
      drag.dy = 52; // 浮在游標上方，才不會蓋住要放的學期
    } else {
      ghost = drag.tile.cloneNode(true);
      ghost.classList.add("drag-ghost");
      ghost.removeAttribute("data-drag");
      ghost.style.width = r.width + "px";
    }
    document.body.appendChild(ghost);
    drag.ghost = ghost;
    drag.ph = document.createElement("div");
    drag.ph.className = "drag-ph";
    drag.ph.style.height = r.height + "px";
    drag.tile.classList.add("is-dragging");
    document.body.classList.add("is-drag-active");
    if (navigator.vibrate && drag.touch) navigator.vibrate(10);
    moveDrag(drag.x, drag.y);
  }

  function moveDrag(x, y) {
    drag.ghost.style.transform = `translate(${x - drag.dx}px, ${y - drag.dy}px) rotate(1.5deg)`;
    const t = dropTarget(x, y);
    document.querySelectorAll(".is-over").forEach((l) => l.classList.remove("is-over"));
    if (drag.plan) {
      if (t) t.list.classList.add("is-over");
    } else if (t) {
      t.list.classList.add("is-over");
      if (t.before) t.list.insertBefore(drag.ph, t.before);
      else t.list.appendChild(drag.ph);
    } else if (drag.ph.parentNode) {
      drag.ph.remove();
    }
    drag.target = t;
  }

  function endDrag(commit) {
    if (!drag) return;
    clearTimeout(drag.timer);
    if (drag.started) {
      clearInterval(drag.scroller);
      if (drag.dock) drag.dock.remove();
      drag.ghost.remove();
      drag.ph.remove();
      drag.tile.classList.remove("is-dragging");
      document.body.classList.remove("is-drag-active");
      document.querySelectorAll(".is-over").forEach((l) => l.classList.remove("is-over"));
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 0);
      const t = drag.target;
      const { id, planId } = drag;
      drag = null;
      if (commit && t && planId) dropOnTerm(planId, t.to);
      else if (commit && t) {
        moveElective(id, t.zone, t.index);
        save();
      }
      return;
    }
    drag = null;
  }

  document.addEventListener("pointerdown", (ev) => {
    if (ev.button !== 0 || drag) return;
    const tile = ev.target.closest(".course[data-drag], [data-tdrag]");
    if (!tile) return;
    drag = { id: tile.dataset.drag, planId: tile.dataset.tdrag, tile, x: ev.clientX, y: ev.clientY, sx: ev.clientX, sy: ev.clientY,
      touch: ev.pointerType !== "mouse", started: false, pointerId: ev.pointerId };
    if (drag.touch) drag.timer = setTimeout(() => { if (drag && !drag.started) beginDrag(); }, 350);
  });
  document.addEventListener("pointermove", (ev) => {
    if (!drag || ev.pointerId !== drag.pointerId) return;
    drag.x = ev.clientX;
    drag.y = ev.clientY;
    const moved = Math.hypot(ev.clientX - drag.sx, ev.clientY - drag.sy);
    if (!drag.started) {
      if (!drag.touch && moved > 6) beginDrag();
      else if (drag.touch && moved > 10) endDrag(false); // 手指在長按前就移動 = 捲動頁面
      return;
    }
    ev.preventDefault();
    moveDrag(ev.clientX, ev.clientY);
  });
  document.addEventListener("pointerup", (ev) => { if (drag && ev.pointerId === drag.pointerId) endDrag(true); });
  document.addEventListener("pointercancel", () => endDrag(false));
  // 拖曳中阻止觸控捲動
  document.addEventListener("touchmove", (ev) => { if (drag && drag.started) ev.preventDefault(); }, { passive: false });
  document.addEventListener("contextmenu", (ev) => { if (drag) ev.preventDefault(); });
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && drag) endDrag(false); });

  // ---------------------------------------------------------------- 多個分頁同步
  // 別的分頁改了同一份紀錄時重新讀取，避免把舊內容整份寫回去蓋掉
  function syncFromStore() {
    const list = readStore(PROFILES_KEY);
    if (!Array.isArray(list)) return;
    profiles = validProfiles(list);
    const switchTo = (sid) => {
      [dlg, sdlg, ldlg, pdlg, tdlg, mdlg, prdlg].forEach((x) => { if (x.open) x.close(); });
      openProfile(sid);
      hideTermAsk();
    };
    const cur = readStore(CURRENT_KEY);
    const fallback = profileOf(cur) ? cur : profiles.length ? profiles[0].sid : "";
    if (!state.studentId) {
      if (!fallback) return;
      setupMode = false;
      switchTo(fallback);
    } else if (!profileOf(state.studentId)) { // 在別的分頁刪除或改了學號
      if (fallback) switchTo(fallback);
      else {
        [dlg, sdlg, ldlg, tdlg, mdlg, prdlg].forEach((x) => { if (x.open) x.close(); });
        state = defaultState();
        state.settings.theme = readTheme() || "auto";
        histReset();
        hideTermAsk();
        render();
        openProfiles(true);
        return;
      }
    } else {
      const raw = readStore(pkey(state.studentId));
      const theme = readTheme();
      const same = !raw || (raw.updatedAt === state.updatedAt && raw.exportedAt === state.exportedAt);
      if (same) { // 只換了外觀
        if (theme && theme !== state.settings.theme) { state.settings.theme = theme; applyTheme(); }
        if (pdlg.open) renderProfileList();
        return;
      }
      endDrag(false);
      openProfile(state.studentId);
      hideTermAsk(); // 別的分頁有新內容，openProfile 已清掉歷史，避免復原時蓋掉
    }
    render();
    if (pdlg.open) renderProfileList();
  }
  window.addEventListener("storage", (ev) => {
    if (ev.key && ev.key !== CURRENT_KEY && ev.key !== PRINT_KEY && ev.key.startsWith("ntust-course-map:")) syncFromStore();
  });
  window.addEventListener("focus", syncFromStore);
  window.addEventListener("pageshow", (ev) => { if (ev.persisted) syncFromStore(); });

  // 開發檢查用：主控台可呼叫 __courseMap.compute(3)
  window.__courseMap = { compute, get state() { return state; } };

  render();
  if (!profiles.length) openProfiles(true); // 第一次使用：先建立紀錄（學號＋科系）
})();
