/*
 * 全球發展工程學士學位學程（材料組）
 * 來源：課程地圖（20261218）/台科大全球發展工程學士學位學程(材料組)_課程地圖.jpg（114 學年度起適用）
 *
 * - 圖上合併的課（上下、一二）拆成兩門，學分平分。
 * - 課程地圖沒有列專業選修的課，修了請自行新增。
 * - 「初階數學(一)」只有未通過初階數學會考的人要修；已通過的話請直接標成已修。
 * - 「化學(上)或化學」圖上標 6 學分，照圖算一門 6 學分，合計才會是 86。
 * 格式說明見 ee.js 開頭。課程 id 定了之後不要改，新增的課接著往後編號。
 */
window.DEPARTMENTS.gdt = {
  id: "gdt",
  name: "全球發展工程學士學位學程（材料組）",
  short: "全球發展材料組",
  college: "學位學程",
  basis: "全球發展工程學士學位學程材料組課程地圖（114 學年度起適用）",
  totalCredits: 133,

  required: {
    credits: 86,
    coreName: "各學年必修課",
    note: "各學年必修全修，加上三組擇一",
    overflowNote: "擇一的組多修的課",
    years: [
      { year: 1, items: [
        { id: "gdt_r1", name: "微積分(上)", credits: 4, sem: "一上" },
        { id: "gdt_r2", name: "微積分(下)", credits: 4, sem: "一下" },
        { id: "gdt_r3", name: "物理(上)", credits: 3, sem: "一上" },
        { id: "gdt_r4", name: "物理(下)", credits: 3, sem: "一下" },
        { id: "gdt_r5", name: "工程概論及倫理", credits: 2, sem: "一" },
        { id: "gdt_r6", name: "材料科學(一)", credits: 3, sem: "一" },
        { id: "gdt_r7", name: "材料科學(二)", credits: 3, sem: "一" },
        { id: "gdt_r8", name: "化學(上) 或 化學", credits: 6, sem: "一", aka: ["化學(上)", "化學"] },
        { id: "gdt_r9", name: "初階數學(一)", credits: 0, sem: "一", note: "未通過初階數學會考者需修" },
      ]},
      { year: 2, items: [
        { id: "gdt_r10", name: "工程數學(一)", credits: 3, sem: "二" },
        { id: "gdt_r11", name: "工程數學(二)", credits: 3, sem: "二" },
        { id: "gdt_r12", name: "材料力學", credits: 3, sem: "二" },
        { id: "gdt_r13", name: "科技英文", credits: 3, sem: "二" },
        { id: "gdt_r14", name: "材料熱力學", credits: 3, sem: "二" },
        { id: "gdt_r15", name: "有機化學 或 有機化學(上) 或 有機化學(一)", credits: 3, sem: "二", aka: ["有機化學", "有機化學(上)", "有機化學(一)"] },
        { id: "gdt_r16", name: "有機化學(下) 或 有機化學(二)", credits: 3, sem: "二", aka: ["有機化學(下)", "有機化學(二)"] },
        { id: "gdt_r17", name: "材料實驗(一)", credits: 1, sem: "二" },
        { id: "gdt_r18", name: "高分子導論", credits: 3, sem: "二" },
        { id: "gdt_r19", name: "材料動力學與相變化", credits: 3, sem: "二" },
      ]},
      { year: 3, items: [
        { id: "gdt_r20", name: "結晶與繞射導論", credits: 3, sem: "三" },
        { id: "gdt_r21", name: "材料物理性質", credits: 3, sem: "三" },
        { id: "gdt_r22", name: "材料實驗(二)", credits: 1, sem: "三" },
        { id: "gdt_r23", name: "材料分析 或 分析化學", credits: 3, sem: "三", aka: ["材料分析", "分析化學"] },
        { id: "gdt_r24", name: "材料實驗(三)", credits: 1, sem: "三" },
        { id: "gdt_r25", name: "半導體材料物理", credits: 3, sem: "三" },
      ]},
      { year: 4, items: [
        { id: "gdt_r26", name: "工程整合設計專題", credits: 4, sem: "四", note: "2TOP Summer Program" },
      ]},
    ],
    groups: [
      {
        id: "gdt_g1", name: "初級日文／英語專業課程擇一", unit: "語言課程", year: 1,
        paths: [{ name: "初級日文", ids: ["gdt_p1", "gdt_p2"] }, { name: "英語專業課程", ids: ["gdt_p3"] }],
        items: [
          { id: "gdt_p1", name: "初級日文(一)", credits: 2, sem: "一" },
          { id: "gdt_p2", name: "初級日文(二)", credits: 2, sem: "一" },
          { id: "gdt_p3", name: "英語專業課程(第一學年)", credits: 4, sem: "一" },
        ],
      },
      {
        id: "gdt_g2", name: "進階日文／英語專業課程擇一", unit: "語言課程", year: 2,
        paths: [{ name: "進階日文", ids: ["gdt_p4", "gdt_p5"] }, { name: "英語專業課程", ids: ["gdt_p6"] }],
        items: [
          { id: "gdt_p4", name: "進階日文(一)", credits: 2, sem: "二" },
          { id: "gdt_p5", name: "進階日文(二)", credits: 2, sem: "二" },
          { id: "gdt_p6", name: "英語專業課程(第二學年)", credits: 4, sem: "二" },
        ],
      },
      {
        id: "gdt_g3", name: "實務專題／校外實習擇一", unit: "專題或實習", year: 4,
        paths: [{ name: "實務專題", ids: ["gdt_p7", "gdt_p8"] }, { name: "校外實習", ids: ["gdt_p9"] }],
        items: [
          { id: "gdt_p7", name: "實務專題(上)", credits: 2, sem: "三上" },
          { id: "gdt_p8", name: "實務專題(下)", credits: 2, sem: "三下" },
          { id: "gdt_p9", name: "校外實習", credits: 4, sem: "四" },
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
