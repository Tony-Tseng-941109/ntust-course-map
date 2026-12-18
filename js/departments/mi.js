/*
 * 資訊管理系
 * 來源：課程地圖（20261218）/台科大資訊管理系_課程地圖.jpg（114 學年度起適用）、資管系四年制課程規劃表（110 學年度起入學適用）
 *
 * - 圖上合併的課（上下、一二）拆成兩門，學分平分。
 * - 實務專題(上)(下)圖上各標 3 學分，但加總會變成 60；學校的必修異動表是各 2 學分，合計剛好 58，這裡用 2。
 * - 商科／非商科的必修不同，做成二選一組合；多修另一組的課轉專業選修。
 * 格式說明見 ee.js 開頭。課程 id 定了之後不要改，新增的課接著往後編號。
 */
window.DEPARTMENTS.mi = {
  id: "mi",
  name: "資訊管理系",
  short: "資管系",
  college: "管理學院",
  basis: "資訊管理系課程地圖與四年制課程規劃表",
  totalCredits: 128,

  required: {
    credits: 58,
    coreName: "各學年必修課",
    note: "各學年必修全修，加上依入學背景的兩門：非商科修經濟學、會計學；商科（資管類、商管群）修應用程式語言、程式設計，不得修經濟學、會計學",
    overflowNote: "另一種入學背景的必修課（例如非商科修了應用程式語言）",
    years: [
      { year: 1, items: [
        { id: "mi_r1", name: "微積分(上)", credits: 3, sem: "一上" },
        { id: "mi_r2", name: "微積分(下)", credits: 3, sem: "一下" },
        { id: "mi_r3", name: "管理與企業倫理", credits: 3, sem: "一" },
        { id: "mi_r4", name: "資管導論", credits: 3, sem: "一" },
        { id: "mi_r5", name: "計算機概論", credits: 3, sem: "一" },
        { id: "mi_r6", name: "物件導向程式語言", credits: 3, sem: "一" },
      ]},
      { year: 2, items: [
        { id: "mi_r7", name: "統計學(上)", credits: 3, sem: "二上" },
        { id: "mi_r8", name: "統計學(下)", credits: 3, sem: "二下" },
        { id: "mi_r9", name: "管理數學", credits: 3, sem: "二" },
        { id: "mi_r10", name: "資料結構", credits: 3, sem: "二" },
        { id: "mi_r11", name: "資料庫管理系統", credits: 3, sem: "二" },
        { id: "mi_r12", name: "行動裝置程式設計", credits: 3, sem: "二" },
        { id: "mi_r13", name: "系統分析與設計", credits: 3, sem: "二" },
      ]},
      { year: 3, items: [
        { id: "mi_r14", name: "資訊網路", credits: 3, sem: "三" },
        { id: "mi_r15", name: "作業研究(一)", credits: 3, sem: "三" },
        { id: "mi_r16", name: "實務專題(上)", credits: 2, sem: "三" },
        { id: "mi_r17", name: "管理資訊系統", credits: 3, sem: "三" },
      ]},
      { year: 4, items: [
        { id: "mi_r18", name: "實務專題(下)", credits: 2, sem: "四" },
      ]},
    ],
    groups: [
      {
        id: "mi_g1", name: "依入學背景必修", unit: "背景必修", year: 1,
        paths: [{ name: "非商科", ids: ["mi_p1", "mi_p2"] }, { name: "商科", ids: ["mi_p3", "mi_p4"] }],
        items: [
          { id: "mi_p1", name: "經濟學", credits: 3, sem: "一", note: "非商科" },
          { id: "mi_p2", name: "會計學", credits: 3, sem: "一", note: "非商科" },
          { id: "mi_p3", name: "應用程式語言", credits: 3, sem: "一", note: "商科" },
          { id: "mi_p4", name: "程式設計", credits: 3, sem: "一", note: "商科" },
        ],
      },
    ],
  },

  elective: {
    credits: 30,
    codePrefixes: ["MI"],
    note: "須為本系 MI 課碼；課程地圖列出的建議課，請以當學期實際開課為準",
    years: [
      { year: 1, items: [
        { id: "mi_e1", name: "雲端應用安全導論", credits: 3, sem: "一" },
      ]},
      { year: 2, items: [
        { id: "mi_e2", name: "網頁製作", credits: 3, sem: "二" },
        { id: "mi_e3", name: "演算法", credits: 3, sem: "二" },
        { id: "mi_e4", name: "物聯網架構、技術與實務", credits: 3, sem: "二" },
        { id: "mi_e5", name: "新媒體與社群行銷數據分析", credits: 3, sem: "二" },
      ]},
      { year: 3, items: [
        { id: "mi_e6", name: "人工智慧與商業分析", credits: 3, sem: "三" },
        { id: "mi_e7", name: "人工智慧與深度學習", credits: 3, sem: "三" },
        { id: "mi_e8", name: "人工智慧應用實作", credits: 3, sem: "三" },
        { id: "mi_e9", name: "雲端運算應用與實務", credits: 3, sem: "三" },
        { id: "mi_e10", name: "資訊系統與作業安全", credits: 3, sem: "三" },
        { id: "mi_e11", name: "進階物件導向程式設計", credits: 3, sem: "三" },
        { id: "mi_e12", name: "系統開發與作業安全實務", credits: 3, sem: "三" },
        { id: "mi_e13", name: "決策程序與密碼驗證應用", credits: 3, sem: "三" },
        { id: "mi_e14", name: "企業協作平台應用開發與實務", credits: 3, sem: "三" },
        { id: "mi_e15", name: "離散數學", credits: 3, sem: "三" },
        { id: "mi_e16", name: "軟體工程", credits: 3, sem: "三" },
        { id: "mi_e17", name: "人工智慧", credits: 3, sem: "三" },
        { id: "mi_e18", name: "資料探勘", credits: 3, sem: "三" },
        { id: "mi_e19", name: "軟體安全", credits: 3, sem: "三" },
        { id: "mi_e20", name: "網路安全", credits: 3, sem: "三" },
        { id: "mi_e21", name: "資訊安全管理", credits: 3, sem: "三" },
        { id: "mi_e22", name: "使用者體驗設計", credits: 3, sem: "三" },
        { id: "mi_e23", name: "軟體開發與維運", credits: 3, sem: "三" },
      ]},
      { year: 4, items: [
        { id: "mi_e24", name: "顧客關係管理", credits: 3, sem: "四" },
        { id: "mi_e25", name: "電子化企業", credits: 3, sem: "四" },
        { id: "mi_e26", name: "威脅狩獵", credits: 3, sem: "四" },
        { id: "mi_e27", name: "多媒體系統", credits: 3, sem: "四" },
        { id: "mi_e28", name: "人工智慧技術與商業應用", credits: 3, sem: "四" },
        { id: "mi_e29", name: "大型語言模型與資訊安全系統", credits: 3, sem: "四" },
        { id: "mi_e30", name: "機器學習與大數據分析技術", credits: 3, sem: "四" },
      ]},
    ],
  },
};
