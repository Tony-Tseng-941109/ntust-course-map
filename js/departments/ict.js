/*
 * 資通科技國際學士學位學程
 * 來源：課程地圖（20261218）/台科大資通科技國際學士學位學程_課程地圖.jpg（114 學年度起適用）
 *
 * - 圖上合併的課（上下、一二）拆成兩門，學分平分。
 * - 七選四裡的兩組二選一（線性系統／信號與系統、通訊系統(一)／通信系統）各合併成一門，兩門都修也只算一門。
 * - 課程地圖沒有列專業選修的課，依課碼認列，修了請自行新增。
 * 格式說明見 ee.js 開頭。課程 id 定了之後不要改，新增的課接著往後編號。
 */
window.DEPARTMENTS.ict = {
  id: "ict",
  name: "資通科技國際學士學位學程",
  short: "資通國際學程",
  college: "學位學程",
  basis: "資通科技國際學士學位學程課程地圖（114 學年度起適用）",
  totalCredits: 133,

  required: {
    credits: 70,
    coreName: "各學年必修課",
    note: "各學年必修全修，加上工程倫理擇一、專業課程七選四",
    overflowNote: "多修的工程倫理、七選四第 5 門以上",
    years: [
      { year: 1, items: [
        { id: "ict_r1", name: "物理(上)", credits: 3, sem: "一上" },
        { id: "ict_r2", name: "物理(下)", credits: 3, sem: "一下" },
        { id: "ict_r3", name: "微積分(上)", credits: 4, sem: "一上" },
        { id: "ict_r4", name: "微積分(下)", credits: 4, sem: "一下" },
        { id: "ict_r5", name: "線性代數", credits: 3, sem: "一" },
        { id: "ict_r6", name: "計算機程式與應用", credits: 3, sem: "一" },
        { id: "ict_r7", name: "計算機程式與應用實習", credits: 1, sem: "一" },
        { id: "ict_r8", name: "數位邏輯設計", credits: 3, sem: "一" },
      ]},
      { year: 2, items: [
        { id: "ict_r9", name: "離散數學", credits: 3, sem: "二" },
        { id: "ict_r10", name: "機率", credits: 3, sem: "二" },
        { id: "ict_r11", name: "工程數學", credits: 3, sem: "二" },
        { id: "ict_r12", name: "資料結構", credits: 3, sem: "二" },
        { id: "ict_r13", name: "演算法", credits: 3, sem: "二" },
        { id: "ict_r14", name: "計算機網路概論", credits: 3, sem: "二" },
      ]},
      { year: 3, items: [
        { id: "ict_r15", name: "數位系統設計", credits: 3, sem: "三" },
        { id: "ict_r16", name: "微算機概論", credits: 3, sem: "三" },
        { id: "ict_r17", name: "微算機概論實習", credits: 1, sem: "三" },
        { id: "ict_r18", name: "計算機組織", credits: 3, sem: "三" },
        { id: "ict_r19", name: "資通實務專題(上)", credits: 2, sem: "三上" },
        { id: "ict_r20", name: "資通實務專題(下)", credits: 2, sem: "三下" },
      ]},
      { year: 4, items: [
        { id: "ict_r21", name: "國際研修", credits: 0, sem: "四" },
      ]},
    ],
    groups: [
      {
        id: "ict_g1", name: "工程倫理擇一", unit: "工程倫理", need: 1, year: 1,
        items: [
          { id: "ict_p1", name: "電資概論與工程倫理", credits: 2, sem: "一" },
          { id: "ict_p2", name: "電資工程倫理與法律實務", credits: 2, sem: "一" },
          { id: "ict_p3", name: "台灣電資產業論壇與工程倫理", credits: 2, sem: "一" },
        ],
      },
      {
        id: "ict_g2", name: "專業課程七選四", unit: "專業課程", need: 4, wide: true, hint: "第一到四學年都可以修",
        items: [
          { id: "ict_p4", name: "線性系統 或 信號與系統", credits: 3, aka: ["線性系統", "信號與系統"] },
          { id: "ict_p5", name: "通訊系統(一) 或 通信系統", credits: 3, aka: ["通訊系統(一)", "通信系統"] },
          { id: "ict_p6", name: "數位信號處理之原理與應用", credits: 3 },
          { id: "ict_p7", name: "電磁學", credits: 3 },
          { id: "ict_p8", name: "軟體工程", credits: 3 },
          { id: "ict_p9", name: "資料庫系統", credits: 3 },
          { id: "ict_p10", name: "作業系統", credits: 3 },
        ],
      },
    ],
  },

  elective: {
    credits: 22,
    codePrefixes: ["EC", "EE", "ET", "CS", "EO"],
    note: "EC/EE/ET/CS/EO 課碼的課程；課程地圖沒有列出建議課",
    years: [
      { year: 1, items: []},
      { year: 2, items: []},
      { year: 3, items: []},
      { year: 4, items: []},
    ],
  },

  free: { credits: 7, note: "自由選修至少 7 學分" },
};
