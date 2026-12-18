/*
 * 工業管理系
 * 來源：課程地圖（20261218）/台科大工業管理系_課程地圖.jpg（114 學年度起適用）
 *
 * - 圖上合併的課（上下、一二）拆成兩門，學分平分。
 * - 圖上「人因工程實習 1」的 1 是重複印的學分，課名用「人因工程實習」。
 * 格式說明見 ee.js 開頭。課程 id 定了之後不要改，新增的課接著往後編號。
 */
window.DEPARTMENTS.im = {
  id: "im",
  name: "工業管理系",
  short: "工管系",
  college: "管理學院",
  basis: "工業管理系課程地圖（114 學年度起適用）",
  totalCredits: 133,

  required: {
    credits: 58,
    coreName: "各學年必修課",
    note: "全部必修",
    years: [
      { year: 1, items: [
        { id: "im_r1", name: "微積分(上)", credits: 3, sem: "一上" },
        { id: "im_r2", name: "微積分(下)", credits: 3, sem: "一下" },
        { id: "im_r3", name: "工業管理概論", credits: 3, sem: "一" },
        { id: "im_r4", name: "管理數學", credits: 3, sem: "一" },
        { id: "im_r5", name: "計算機概論", credits: 2, sem: "一" },
        { id: "im_r6", name: "計算機概論實習", credits: 1, sem: "一" },
        { id: "im_r7", name: "計算機程式", credits: 2, sem: "一" },
        { id: "im_r8", name: "計算機程式實習", credits: 1, sem: "一" },
        { id: "im_r9", name: "經濟學", credits: 3, sem: "一" },
        { id: "im_r10", name: "會計學", credits: 3, sem: "一" },
        { id: "im_r11", name: "管理與企業倫理", credits: 3, sem: "一" },
      ]},
      { year: 2, items: [
        { id: "im_r12", name: "作業研究(一)", credits: 3, sem: "二" },
        { id: "im_r13", name: "作業研究(二)", credits: 3, sem: "二" },
        { id: "im_r14", name: "統計學(一)", credits: 3, sem: "二" },
        { id: "im_r15", name: "統計學(二)", credits: 3, sem: "二" },
        { id: "im_r16", name: "工作研究", credits: 2, sem: "二" },
        { id: "im_r17", name: "工作研究實習", credits: 1, sem: "二" },
        { id: "im_r18", name: "生產與作業管理", credits: 3, sem: "二" },
        { id: "im_r19", name: "人因工程學", credits: 2, sem: "二" },
        { id: "im_r20", name: "人因工程實習", credits: 1, sem: "二" },
      ]},
      { year: 3, items: [
        { id: "im_r21", name: "品質管理", credits: 3, sem: "三" },
        { id: "im_r22", name: "電子化企業概論", credits: 2, sem: "三" },
        { id: "im_r23", name: "電子化企業概論實習", credits: 1, sem: "三" },
        { id: "im_r24", name: "實務專題(上)", credits: 2, sem: "三上" },
        { id: "im_r25", name: "實務專題(下)", credits: 2, sem: "三下" },
      ]},
      { year: 4, items: []},
    ],
    groups: [],
  },

  elective: {
    credits: 41,
    codePrefixes: [],
    note: "課程地圖列出的建議課，請以當學期實際開課為準",
    years: [
      { year: 1, items: []},
      { year: 2, items: [
        { id: "im_e1", name: "管理資訊系統", credits: 3, sem: "二" },
        { id: "im_e2", name: "行銷管理", credits: 3, sem: "二" },
        { id: "im_e3", name: "工程經濟", credits: 3, sem: "二" },
        { id: "im_e4", name: "資訊庫管理系統", credits: 3, sem: "二" },
        { id: "im_e5", name: "物件導向程式設計", credits: 3, sem: "二" },
      ]},
      { year: 3, items: [
        { id: "im_e6", name: "全球運籌管理", credits: 3, sem: "三" },
        { id: "im_e7", name: "物料管理", credits: 3, sem: "三" },
        { id: "im_e8", name: "設施規劃", credits: 3, sem: "三" },
        { id: "im_e9", name: "人力資源管理", credits: 3, sem: "三" },
        { id: "im_e10", name: "電子商務", credits: 3, sem: "三" },
        { id: "im_e11", name: "迴歸分析", credits: 3, sem: "三" },
        { id: "im_e12", name: "智會營運管理", credits: 3, sem: "三" },
        { id: "im_e13", name: "萃思系統創新導論", credits: 3, sem: "三" },
        { id: "im_e14", name: "企業資源規劃", credits: 3, sem: "三" },
        { id: "im_e15", name: "服務創新應用", credits: 3, sem: "三" },
        { id: "im_e16", name: "全面品質管理", credits: 3, sem: "三" },
        { id: "im_e17", name: "供應鏈管理", credits: 3, sem: "三" },
        { id: "im_e18", name: "模擬學", credits: 3, sem: "三" },
        { id: "im_e19", name: "服務科學", credits: 3, sem: "三" },
        { id: "im_e20", name: "工業安全", credits: 3, sem: "三" },
        { id: "im_e21", name: "工業安全衛生法規", credits: 3, sem: "三" },
        { id: "im_e22", name: "資訊社會行為", credits: 3, sem: "三" },
      ]},
      { year: 4, items: [
        { id: "im_e23", name: "工業衛生", credits: 3, sem: "四" },
        { id: "im_e24", name: "生產系統設計", credits: 3, sem: "四" },
        { id: "im_e25", name: "排程理論", credits: 3, sem: "四" },
        { id: "im_e26", name: "精實生產與管理", credits: 3, sem: "四" },
        { id: "im_e27", name: "多變量分析", credits: 3, sem: "四" },
        { id: "im_e28", name: "系統分析", credits: 3, sem: "四" },
        { id: "im_e29", name: "智慧型製造系統", credits: 3, sem: "四" },
        { id: "im_e30", name: "六標準差", credits: 3, sem: "四" },
        { id: "im_e31", name: "人機系統與使用者介面", credits: 3, sem: "四" },
        { id: "im_e32", name: "高等統計學", credits: 3, sem: "四" },
      ]},
    ],
  },
};
