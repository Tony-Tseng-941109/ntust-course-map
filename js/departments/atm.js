/*
 * 應用科技學士學位學程（機械製造組）
 * 來源：課程地圖（20261218）/台科大應用科技學士學位學程(機械製造組)_課程地圖.jpg（114 學年度起適用）
 *
 * - 專業基礎必修和專業必修合併在「專業必修」計算，專業基礎必修標在課程的 note。
 * - 課程地圖沒有列專業選修的課，依課碼認列，修了請自行新增。
 * 格式說明見 ee.js 開頭。課程 id 定了之後不要改，新增的課接著往後編號。
 */
window.DEPARTMENTS.atm = {
  id: "atm",
  name: "應用科技學士學位學程（機械製造組）",
  short: "應科機械製造組",
  college: "學位學程",
  basis: "應用科技學士學位學程機械製造組課程地圖（114 學年度起適用）",
  totalCredits: 130,

  required: {
    credits: 35,
    coreName: "各學年必修課",
    note: "專業基礎必修和專業必修全修；基礎英文(一)可持英檢成績申請免修，畢業前須通過英語檢定（多益 400 分或同等）",
    years: [
      { year: 1, items: [
        { id: "atm_r1", name: "微積分(上) 或 微積分(下)", credits: 4, sem: "一", note: "專業基礎必修" },
        { id: "atm_r2", name: "物理 或 物理(上) 或 物理(下)", credits: 3, sem: "一", note: "專業基礎必修", aka: ["物理", "物理(上)", "物理(下)"] },
        { id: "atm_r3", name: "靜力學", credits: 3, sem: "一", note: "專業基礎必修" },
        { id: "atm_r4", name: "可程式邏輯控制設計", credits: 3, sem: "一" },
      ]},
      { year: 2, items: [
        { id: "atm_r5", name: "工程數學 或 工程數學(一) 或 工程數學(二)", credits: 3, sem: "二", note: "專業基礎必修", aka: ["工程數學", "工程數學(一)", "工程數學(二)"] },
        { id: "atm_r6", name: "材料力學", credits: 3, sem: "二", note: "專業基礎必修" },
        { id: "atm_r7", name: "技能競賽專題(一)", credits: 2, sem: "二" },
        { id: "atm_r8", name: "職業倫理與實務", credits: 2, sem: "二" },
        { id: "atm_r9", name: "基礎英文(一)", credits: 2, sem: "二", note: "可持英檢成績申請免修" },
      ]},
      { year: 3, items: [
        { id: "atm_r10", name: "實務專題(上)", credits: 2, sem: "三" },
        { id: "atm_r11", name: "英語檢定", credits: 0, sem: "三", note: "畢業前通過" },
      ]},
      { year: 4, items: [
        { id: "atm_r12", name: "實務專題(下)", credits: 2, sem: "四" },
        { id: "atm_r13", name: "應用科技校外實習", credits: 6, sem: "四" },
      ]},
    ],
    groups: [],
  },

  elective: {
    credits: 36,
    codePrefixes: ["AT", "ME", "CE"],
    note: "AT/ME/CE 課碼的專業課程，不含第三碼為 G 的通識、各類校外實習和實作課程；課程地圖沒有列出建議課",
    years: [
      { year: 1, items: []},
      { year: 2, items: []},
      { year: 3, items: []},
      { year: 4, items: []},
    ],
  },

  free: { credits: 25, note: "自由選修不含 GE 課碼的通識課" },
};
