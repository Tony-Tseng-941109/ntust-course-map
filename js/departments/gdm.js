/*
 * 全球發展工程學士學位學程（機械組）
 * 來源：課程地圖（20261218）/台科大全球發展工程學士學位學程(機械組)_課程地圖.jpg（114 學年度起適用）
 *
 * - 圖上合併的課（上下、一二）拆成兩門，學分平分。
 * - 課程地圖沒有列專業選修的課，修了請自行新增。
 * - 「初階數學(一)」只有未通過初階數學會考的人要修；已通過的話請直接標成已修。
 * - 高中背景的學生免修化學，改修圖學、工廠實習（4 學分），這時專業必修變成 87 學分。
 * 格式說明見 ee.js 開頭。課程 id 定了之後不要改，新增的課接著往後編號。
 */
window.DEPARTMENTS.gdm = {
  id: "gdm",
  name: "全球發展工程學士學位學程（機械組）",
  short: "全球發展機械組",
  college: "學位學程",
  basis: "全球發展工程學士學位學程機械組課程地圖（114 學年度起適用）",
  totalCredits: 133,

  required: {
    credits: 86,
    coreName: "各學年必修課",
    note: "各學年必修全修，加上依入學背景的課和四組擇一；高中背景改修圖學、工廠實習，專業必修為 87 學分",
    overflowNote: "擇一的組多修的課、另一種入學背景的必修課",
    years: [
      { year: 1, items: [
        { id: "gdm_r1", name: "微積分(上)", credits: 4, sem: "一上" },
        { id: "gdm_r2", name: "微積分(下)", credits: 4, sem: "一下" },
        { id: "gdm_r3", name: "物理(上)", credits: 3, sem: "一上" },
        { id: "gdm_r4", name: "物理(下)", credits: 3, sem: "一下" },
        { id: "gdm_r5", name: "工程概論及倫理", credits: 2, sem: "一" },
        { id: "gdm_r6", name: "靜力學", credits: 3, sem: "一" },
        { id: "gdm_r7", name: "初階數學(一)", credits: 0, sem: "一", note: "未通過初階數學會考者需修" },
      ]},
      { year: 2, items: [
        { id: "gdm_r8", name: "工程數學(一)", credits: 3, sem: "二" },
        { id: "gdm_r9", name: "工程數學(二)", credits: 3, sem: "二" },
        { id: "gdm_r10", name: "材料力學", credits: 3, sem: "二" },
        { id: "gdm_r11", name: "科技英文", credits: 3, sem: "二" },
        { id: "gdm_r12", name: "熱力學", credits: 3, sem: "二" },
        { id: "gdm_r13", name: "動力學 或 工程動力學", credits: 3, sem: "二", aka: ["動力學", "工程動力學"] },
        { id: "gdm_r14", name: "工程材料(一) 或 工程材料", credits: 3, sem: "二", aka: ["工程材料(一)", "工程材料"] },
        { id: "gdm_r15", name: "機械實習(一)-材料與製造領域", credits: 1, sem: "二" },
        { id: "gdm_r16", name: "機動學", credits: 3, sem: "二" },
        { id: "gdm_r17", name: "應用電子學", credits: 3, sem: "二" },
      ]},
      { year: 3, items: [
        { id: "gdm_r18", name: "機械設計", credits: 3, sem: "三" },
        { id: "gdm_r19", name: "自動控制(一)", credits: 3, sem: "三" },
        { id: "gdm_r20", name: "製造學", credits: 3, sem: "三" },
        { id: "gdm_r21", name: "流體力學", credits: 3, sem: "三" },
        { id: "gdm_r22", name: "熱傳學", credits: 3, sem: "三" },
        { id: "gdm_r23", name: "機械實習(二)-電子與自控領域", credits: 1, sem: "三" },
        { id: "gdm_r24", name: "機械實習(三)-熱流領域", credits: 1, sem: "三" },
      ]},
      { year: 4, items: [
        { id: "gdm_r25", name: "工程整合設計專題", credits: 4, sem: "四", note: "2TOP Summer Program" },
      ]},
    ],
    groups: [
      {
        id: "gdm_g1", name: "依入學背景必修", unit: "背景必修", year: 1,
        paths: [{ name: "非高中背景", ids: ["gdm_p1"] }, { name: "高中背景", ids: ["gdm_p2", "gdm_p3"] }],
        items: [
          { id: "gdm_p1", name: "化學(上) 或 化學", credits: 3, sem: "一", note: "高中背景免修", aka: ["化學(上)", "化學"] },
          { id: "gdm_p2", name: "圖學", credits: 3, sem: "一", note: "高中背景必修" },
          { id: "gdm_p3", name: "工廠實習", credits: 1, sem: "一", note: "高中背景必修" },
        ],
      },
      {
        id: "gdm_g2", name: "初級日文／英語專業課程擇一", unit: "語言課程", year: 1,
        paths: [{ name: "初級日文", ids: ["gdm_p4", "gdm_p5"] }, { name: "英語專業課程", ids: ["gdm_p6"] }],
        items: [
          { id: "gdm_p4", name: "初級日文(一)", credits: 2, sem: "一" },
          { id: "gdm_p5", name: "初級日文(二)", credits: 2, sem: "一" },
          { id: "gdm_p6", name: "英語專業課程(第一學年)", credits: 4, sem: "一" },
        ],
      },
      {
        id: "gdm_g3", name: "程式語言擇一", unit: "程式語言", need: 1, year: 2,
        items: [
          { id: "gdm_p7", name: "程式語言", credits: 3, sem: "二" },
          { id: "gdm_p8", name: "Python程式語言與應用", credits: 3, sem: "二" },
        ],
      },
      {
        id: "gdm_g4", name: "進階日文／英語專業課程擇一", unit: "語言課程", year: 2,
        paths: [{ name: "進階日文", ids: ["gdm_p9", "gdm_p10"] }, { name: "英語專業課程", ids: ["gdm_p11"] }],
        items: [
          { id: "gdm_p9", name: "進階日文(一)", credits: 2, sem: "二" },
          { id: "gdm_p10", name: "進階日文(二)", credits: 2, sem: "二" },
          { id: "gdm_p11", name: "英語專業課程(第二學年)", credits: 4, sem: "二" },
        ],
      },
      {
        id: "gdm_g5", name: "實務專題／校外實習擇一", unit: "專題或實習", year: 4,
        paths: [{ name: "實務專題", ids: ["gdm_p12", "gdm_p13"] }, { name: "校外實習", ids: ["gdm_p14"] }],
        items: [
          { id: "gdm_p12", name: "實務專題(上)", credits: 2, sem: "三上" },
          { id: "gdm_p13", name: "實務專題(下)", credits: 2, sem: "三下" },
          { id: "gdm_p14", name: "校外實習", credits: 4, sem: "四" },
        ],
      },
    ],
  },

  elective: {
    credits: 13,
    codePrefixes: [],
    note: "課程地圖沒有列出建議課，修了請自行新增",
    years: [
      { year: 1, items: []},
      { year: 2, items: []},
      { year: 3, items: []},
      { year: 4, items: []},
    ],
  },
};
