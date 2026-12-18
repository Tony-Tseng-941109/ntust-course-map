/*
 * 企業管理系
 * 來源：課程地圖（20261218）/台科大企業管理系_課程地圖.jpg（114 學年度起適用）、企管系「112 學年度起入學新生適用」修業規定、114 學年度專業必修科目課程規劃表
 *
 * - 圖上合併的課（上下、一二）拆成兩門，學分平分。
 * - 課程地圖和學校修業規定不一致，以修業規定為準：專業必修 71 學分（圖上寫 58）；圖上漏了「管理與企業倫理」3 學分，
 * -   多列了「企管校外實習」2 學分（108 學年度已刪除的必修）。
 * - 專業選修沒有最低學分；「商事法」是必修，不再列在選修。
 * - 「本系 BA 課碼課程須達 71 學分」「實習學分不得超過 9 學分」寫在說明，網頁不檢查。
 * 格式說明見 ee.js 開頭。課程 id 定了之後不要改，新增的課接著往後編號。
 */
window.DEPARTMENTS.ba = {
  id: "ba",
  name: "企業管理系",
  short: "企管系",
  college: "管理學院",
  basis: "企業管理系課程地圖與 112 學年度起適用的修業規定",
  totalCredits: 128,

  required: {
    credits: 71,
    coreName: "各學年必修課",
    note: "各學年必修全修，加上實務課程二選一。另外本系課程（BA 課碼）合計須達 71 學分、實習學分最多 9 學分，網頁不檢查",
    overflowNote: "實務課程二選一，多修的另一種",
    years: [
      { year: 1, items: [
        { id: "ba_r1", name: "管理與企業倫理", credits: 3, sem: "一上" },
        { id: "ba_r2", name: "數位商業與行銷", credits: 3, sem: "一上" },
        { id: "ba_r3", name: "商業品牌故事力：英語實務寫作", credits: 2, sem: "一上" },
        { id: "ba_r4", name: "經濟學(上)", credits: 3, sem: "一上" },
        { id: "ba_r5", name: "經濟學(下)", credits: 3, sem: "一下" },
        { id: "ba_r6", name: "微積分", credits: 3, sem: "一下" },
        { id: "ba_r7", name: "商業品牌故事力：英語口說訓練", credits: 2, sem: "一下" },
      ]},
      { year: 2, items: [
        { id: "ba_r8", name: "統計學(上)", credits: 3, sem: "二上" },
        { id: "ba_r9", name: "統計學(下)", credits: 3, sem: "二下" },
        { id: "ba_r10", name: "成本會計", credits: 3, sem: "二上" },
        { id: "ba_r11", name: "行銷資料科學", credits: 3, sem: "二上" },
        { id: "ba_r12", name: "管理會計", credits: 3, sem: "二下" },
        { id: "ba_r13", name: "行銷管理", credits: 3, sem: "二下" },
        { id: "ba_r14", name: "人力資源管理", credits: 3, sem: "二下" },
      ]},
      { year: 3, items: [
        { id: "ba_r15", name: "領導學", credits: 3, sem: "三上" },
        { id: "ba_r16", name: "財務管理", credits: 3, sem: "三上" },
        { id: "ba_r17", name: "供應鏈管理", credits: 3, sem: "三上" },
        { id: "ba_r18", name: "統計實務分析", credits: 3, sem: "三上" },
        { id: "ba_r19", name: "商事法", credits: 3, sem: "三下" },
        { id: "ba_r20", name: "科技創新創業", credits: 3, sem: "三下" },
        { id: "ba_r21", name: "人工智慧應用", credits: 3, sem: "三下" },
      ]},
      { year: 4, items: [
        { id: "ba_r22", name: "策略管理", credits: 3, sem: "四上" },
        { id: "ba_r23", name: "人工智慧應用實作", credits: 3, sem: "四上" },
      ]},
    ],
    groups: [
      {
        id: "ba_g1", name: "實務課程二選一", unit: "實務課程", year: 4,
        paths: [{ name: "實務專題", ids: ["ba_p1", "ba_p2"] }, { name: "企管校外實習", ids: ["ba_p3"] }],
        items: [
          { id: "ba_p1", name: "實務專題(上)", credits: 2, sem: "三下" },
          { id: "ba_p2", name: "實務專題(下)", credits: 2, sem: "四上" },
          { id: "ba_p3", name: "企管校外實習", credits: 4, sem: "三下、四上", note: "須為一般簽約校外實習" },
        ],
      },
    ],
  },

  elective: {
    credits: 0,
    codePrefixes: [],
    note: "沒有最低學分，修到畢業總學分 128 為止；課程地圖列出的建議課，請以當學期實際開課為準",
    years: [
      { year: 1, items: []},
      { year: 2, items: []},
      { year: 3, items: []},
      { year: 4, items: []},
      { year: 0, items: [
        { id: "ba_e1", name: "民法概要", credits: 2 },
        { id: "ba_e2", name: "管理數學", credits: 3 },
        { id: "ba_e3", name: "商用英文", credits: 3 },
        { id: "ba_e4", name: "貨幣銀行", credits: 3 },
        { id: "ba_e5", name: "證券管理", credits: 3 },
        { id: "ba_e6", name: "企業概論", credits: 3 },
        { id: "ba_e7", name: "中等會計學(一)", credits: 3 },
        { id: "ba_e8", name: "廣告研究", credits: 3 },
        { id: "ba_e9", name: "創新與創業實務", credits: 3 },
        { id: "ba_e10", name: "內容創作與管理", credits: 3 },
        { id: "ba_e11", name: "影音創客與行銷實作", credits: 3 },
        { id: "ba_e12", name: "行動商業應用開發入門", credits: 3 },
        { id: "ba_e13", name: "商業文書軟體進階應用", credits: 0.5 },
        { id: "ba_e14", name: "商業試算表進階應用", credits: 0.5 },
        { id: "ba_e15", name: "商業簡報之進階應用", credits: 0.5 },
        { id: "ba_e16", name: "談判學", credits: 3 },
        { id: "ba_e17", name: "行銷研究", credits: 3 },
        { id: "ba_e18", name: "零售業管理", credits: 3 },
        { id: "ba_e19", name: "服務業行銷", credits: 3 },
        { id: "ba_e20", name: "企業分析與診斷", credits: 3 },
        { id: "ba_e21", name: "經營管理實務", credits: 3 },
        { id: "ba_e22", name: "國際企業概論", credits: 3 },
        { id: "ba_e23", name: "組織變革管理", credits: 3 },
        { id: "ba_e24", name: "覺察力與自我覺察", credits: 3 },
        { id: "ba_e25", name: "進入職場實務演練", credits: 1 },
      ]},
    ],
  },
};
