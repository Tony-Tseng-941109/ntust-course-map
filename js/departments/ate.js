/*
 * 應用科技學士學位學程（電資技術組電機電子群）
 * 來源：課程地圖（20261218）/台科大應用科技學士學位學程(電資技術組電機電子群)_課程地圖.jpg（114 學年度起適用）
 *
 * - 專業基礎必修和專業必修合併在「專業必修」計算，專業基礎必修標在課程的 note。
 * - 課程地圖沒有列專業選修的課，依課碼認列，修了請自行新增。
 * 格式說明見 ee.js 開頭。課程 id 定了之後不要改，新增的課接著往後編號。
 */
window.DEPARTMENTS.ate = {
  id: "ate",
  name: "應用科技學士學位學程（電資技術組電機電子群）",
  short: "應科電機電子群",
  college: "學位學程",
  basis: "應用科技學士學位學程電資技術組電機電子群課程地圖（114 學年度起適用）",
  totalCredits: 130,

  required: {
    credits: 32,
    coreName: "各學年必修課",
    note: "專業基礎必修和專業必修全修；基礎英文(一)可持英檢成績申請免修，畢業前須通過英語檢定（多益 400 分或同等）",
    overflowNote: "多修的擇一課程",
    years: [
      { year: 1, items: [
        { id: "ate_r1", name: "微積分(上) 或 微積分(下)", credits: 4, sem: "一", note: "專業基礎必修" },
        { id: "ate_r2", name: "數位邏輯 或 數位邏輯設計", credits: 3, sem: "一", note: "專業基礎必修", aka: ["數位邏輯", "數位邏輯設計"] },
        { id: "ate_r3", name: "可程式邏輯控制設計", credits: 3, sem: "一" },
      ]},
      { year: 2, items: [
        { id: "ate_r4", name: "電子學 或 電子學(一)", credits: 3, sem: "二", note: "專業基礎必修", aka: ["電子學", "電子學(一)"] },
        { id: "ate_r5", name: "技能競賽專題(一)", credits: 2, sem: "二" },
        { id: "ate_r6", name: "職業倫理與實務", credits: 2, sem: "二" },
        { id: "ate_r7", name: "基礎英文(一)", credits: 2, sem: "二", note: "可持英檢成績申請免修" },
      ]},
      { year: 3, items: [
        { id: "ate_r8", name: "實務專題(上)", credits: 2, sem: "三" },
        { id: "ate_r9", name: "英語檢定", credits: 0, sem: "三", note: "畢業前通過" },
      ]},
      { year: 4, items: [
        { id: "ate_r10", name: "實務專題(下)", credits: 2, sem: "四" },
        { id: "ate_r11", name: "應用科技校外實習", credits: 6, sem: "四" },
      ]},
    ],
    groups: [
      {
        id: "ate_g1", name: "計算機基礎課四選一", unit: "計算機基礎課", need: 1, year: 1,
        items: [
          { id: "ate_p1", name: "計算機科學導論", credits: 3, sem: "一", note: "專業基礎必修" },
          { id: "ate_p2", name: "計算機概論", credits: 3, sem: "一", note: "專業基礎必修" },
          { id: "ate_p3", name: "資訊工程導論", credits: 3, sem: "一", note: "專業基礎必修" },
          { id: "ate_p4", name: "計算機程式與應用", credits: 3, sem: "一", note: "專業基礎必修" },
        ],
      },
    ],
  },

  elective: {
    credits: 36,
    codePrefixes: ["AT", "EE", "EC", "ET", "CS"],
    note: "AT/EE/EC/ET/CS 課碼的專業課程，不含第三碼為 G 的通識、各類校外實習和實作課程；課程地圖沒有列出建議課",
    years: [
      { year: 1, items: []},
      { year: 2, items: []},
      { year: 3, items: []},
      { year: 4, items: []},
    ],
  },

  free: { credits: 28, note: "自由選修不含 GE 課碼的通識課" },
};
