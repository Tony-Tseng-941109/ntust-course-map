/*
 * 化學工程系
 * 來源：課程地圖（20261218）/台科大化學工程系_課程地圖.jpg（114 學年度起適用）
 *
 * - 圖上合併的課（上下、一二）拆成兩門，學分平分。
 * - 第四學年「專題討論課程任選 2」都是 0 學分。
 * 格式說明見 ee.js 開頭。課程 id 定了之後不要改，新增的課接著往後編號。
 */
window.DEPARTMENTS.ch = {
  id: "ch",
  name: "化學工程系",
  short: "化工系",
  college: "工程學院",
  basis: "化學工程系課程地圖（114 學年度起適用）",
  totalCredits: 133,

  required: {
    credits: 79,
    coreName: "各學年必修課",
    note: "各學年必修全修，加上專題討論任選兩門（0 學分）",
    overflowNote: "多修的專題討論（0 學分）",
    years: [
      { year: 1, items: [
        { id: "ch_r1", name: "化學(上)", credits: 3, sem: "一上" },
        { id: "ch_r2", name: "化學(下)", credits: 3, sem: "一下" },
        { id: "ch_r3", name: "微積分(上)", credits: 4, sem: "一上" },
        { id: "ch_r4", name: "微積分(下)", credits: 4, sem: "一下" },
        { id: "ch_r5", name: "物理(上)", credits: 3, sem: "一上" },
        { id: "ch_r6", name: "物理(下)", credits: 3, sem: "一下" },
        { id: "ch_r7", name: "化學實習(上)", credits: 1, sem: "一上" },
        { id: "ch_r8", name: "化學實習(下)", credits: 1, sem: "一下" },
        { id: "ch_r9", name: "物理實習(上)", credits: 1, sem: "一上" },
        { id: "ch_r10", name: "物理實習(下)", credits: 1, sem: "一下" },
        { id: "ch_r11", name: "質能均衡", credits: 3, sem: "一" },
        { id: "ch_r12", name: "化工概論與工程倫理", credits: 0, sem: "一" },
      ]},
      { year: 2, items: [
        { id: "ch_r13", name: "工程數學(一)", credits: 3, sem: "二" },
        { id: "ch_r14", name: "物理化學(上)", credits: 3, sem: "二上" },
        { id: "ch_r15", name: "物理化學(下)", credits: 3, sem: "二下" },
        { id: "ch_r16", name: "有機化學(上)", credits: 3, sem: "二上" },
        { id: "ch_r17", name: "有機化學(下)", credits: 3, sem: "二下" },
        { id: "ch_r18", name: "計算機語言", credits: 3, sem: "二" },
        { id: "ch_r19", name: "化學技術實習(一)", credits: 1, sem: "二" },
        { id: "ch_r20", name: "化學技術實習(二)", credits: 1, sem: "二" },
        { id: "ch_r21", name: "單元操作與輸送現象(一)", credits: 3, sem: "二" },
      ]},
      { year: 3, items: [
        { id: "ch_r22", name: "單元操作與輸送現象(二)", credits: 3, sem: "三" },
        { id: "ch_r23", name: "單元操作與輸送現象(三)", credits: 3, sem: "三" },
        { id: "ch_r24", name: "實務專題(一)", credits: 2, sem: "三" },
        { id: "ch_r25", name: "實務專題(二)", credits: 2, sem: "三" },
        { id: "ch_r26", name: "化工熱力學", credits: 3, sem: "三" },
        { id: "ch_r27", name: "儀器分析", credits: 3, sem: "三" },
        { id: "ch_r28", name: "化學技術實習(三)", credits: 1, sem: "三" },
        { id: "ch_r29", name: "化學技術實習(四)", credits: 1, sem: "三" },
        { id: "ch_r30", name: "反應工程", credits: 3, sem: "三" },
        { id: "ch_r31", name: "程序控制", credits: 3, sem: "三" },
      ]},
      { year: 4, items: [
        { id: "ch_r32", name: "程序設計", credits: 3, sem: "四" },
        { id: "ch_r33", name: "化學工程實習(一)", credits: 1, sem: "四" },
        { id: "ch_r34", name: "化學工程實習(二)", credits: 1, sem: "四" },
      ]},
    ],
    groups: [
      {
        id: "ch_g1", name: "專題討論任選二", unit: "專題討論", need: 2, year: 4,
        items: [
          { id: "ch_p1", name: "生物科技與生醫工程專題討論", credits: 0, sem: "四" },
          { id: "ch_p2", name: "化工製程暨淨零技術專題討論", credits: 0, sem: "四" },
          { id: "ch_p3", name: "光電半導體前瞻科技專題討論", credits: 0, sem: "四" },
        ],
      },
    ],
  },

  elective: {
    credits: 20,
    codePrefixes: [],
    note: "課程地圖列出的建議課，請以當學期實際開課為準",
    years: [
      { year: 1, items: []},
      { year: 2, items: [
        { id: "ch_e1", name: "電工學", credits: 3, sem: "二" },
        { id: "ch_e2", name: "材料科學", credits: 3, sem: "二" },
        { id: "ch_e3", name: "生物技術", credits: 3, sem: "二" },
        { id: "ch_e4", name: "工程數學(二)", credits: 3, sem: "二" },
        { id: "ch_e5", name: "高分子概論", credits: 3, sem: "二" },
        { id: "ch_e6", name: "Python與機器學習的化工應用", credits: 3, sem: "二" },
      ]},
      { year: 3, items: [
        { id: "ch_e7", name: "化工數學", credits: 3, sem: "三" },
        { id: "ch_e8", name: "統計在工程上之應用", credits: 3, sem: "三" },
        { id: "ch_e9", name: "計算機程式與應用", credits: 3, sem: "三" },
        { id: "ch_e10", name: "高分子化學", credits: 3, sem: "三" },
        { id: "ch_e11", name: "無機化學", credits: 3, sem: "三" },
        { id: "ch_e12", name: "電化學", credits: 3, sem: "三" },
        { id: "ch_e13", name: "有機光譜分析", credits: 3, sem: "三" },
        { id: "ch_e14", name: "高分子物性與加工", credits: 3, sem: "三" },
        { id: "ch_e15", name: "生物化學", credits: 3, sem: "三" },
        { id: "ch_e16", name: "軟性光電材料暨電子元件", credits: 3, sem: "三" },
        { id: "ch_e17", name: "環境工程(一)", credits: 3, sem: "三" },
        { id: "ch_e18", name: "界面化學", credits: 3, sem: "三" },
      ]},
      { year: 4, items: [
        { id: "ch_e19", name: "化工製造程序(一)", credits: 3, sem: "四" },
        { id: "ch_e20", name: "固態化學", credits: 3, sem: "四" },
        { id: "ch_e21", name: "奈米化學", credits: 3, sem: "四" },
        { id: "ch_e22", name: "生化工程", credits: 3, sem: "四" },
        { id: "ch_e23", name: "印刷電路板及封裝技術", credits: 3, sem: "四" },
        { id: "ch_e24", name: "環境工程(二)", credits: 3, sem: "四" },
        { id: "ch_e25", name: "化工裝置設計(一)", credits: 3, sem: "四" },
        { id: "ch_e26", name: "電池技術", credits: 3, sem: "四" },
        { id: "ch_e27", name: "有機合成", credits: 3, sem: "四" },
        { id: "ch_e28", name: "半導體元件之製造技術", credits: 3, sem: "四" },
        { id: "ch_e29", name: "環境規劃與管理", credits: 3, sem: "四" },
        { id: "ch_e30", name: "應用熱力學", credits: 3, sem: "四" },
        { id: "ch_e31", name: "工業安全", credits: 1, sem: "四" },
        { id: "ch_e32", name: "化工製程設計數據化與智能化", credits: 3, sem: "四" },
      ]},
    ],
  },
};
