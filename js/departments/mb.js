/*
 * 管理學士班
 * 來源：課程地圖（20261218）/台科大管理學士班_課程地圖.jpg（114 學年度起適用）
 *
 * - 圖上合併的課（上下、一二）拆成兩門，學分平分。
 * - 專業選修 24 學分的組成依入學學年不同（111–113：本班選修 24，其中 9 學分英語授課；114 起：本班 18＋管理學院 6，各含 3 學分英語授課），
 * -   網頁只算合計，組成寫在說明。
 * 格式說明見 ee.js 開頭。課程 id 定了之後不要改，新增的課接著往後編號。
 */
window.DEPARTMENTS.mb = {
  id: "mb",
  name: "管理學士班",
  short: "管理學士班",
  college: "管理學院",
  basis: "管理學士班課程地圖",
  totalCredits: 134,

  required: {
    credits: 70,
    coreName: "各學年必修課",
    note: "全部必修",
    years: [
      { year: 1, items: [
        { id: "mb_r1", name: "經濟學(上)", credits: 3, sem: "一上" },
        { id: "mb_r2", name: "經濟學(下)", credits: 3, sem: "一下" },
        { id: "mb_r3", name: "會計學(上)", credits: 3, sem: "一上" },
        { id: "mb_r4", name: "會計學(下)", credits: 3, sem: "一下" },
        { id: "mb_r5", name: "微積分(上)", credits: 3, sem: "一上" },
        { id: "mb_r6", name: "微積分(下)", credits: 3, sem: "一下" },
        { id: "mb_r7", name: "財務金融概論", credits: 3, sem: "一" },
        { id: "mb_r8", name: "計算機概論", credits: 3, sem: "一" },
        { id: "mb_r9", name: "管理與企業倫理", credits: 3, sem: "一" },
        { id: "mb_r10", name: "資料分析與程式設計入門", credits: 3, sem: "一" },
        { id: "mb_r11", name: "智慧財產權法", credits: 3, sem: "一" },
      ]},
      { year: 2, items: [
        { id: "mb_r12", name: "統計學(上)", credits: 3, sem: "二上" },
        { id: "mb_r13", name: "統計學(下)", credits: 3, sem: "二下" },
        { id: "mb_r14", name: "財務管理", credits: 3, sem: "二" },
        { id: "mb_r15", name: "科技管理概論", credits: 3, sem: "二" },
        { id: "mb_r16", name: "金融科技概論", credits: 3, sem: "二" },
        { id: "mb_r17", name: "投資學", credits: 3, sem: "二" },
        { id: "mb_r18", name: "企業倫理與永續", credits: 3, sem: "二" },
        { id: "mb_r19", name: "專案管理", credits: 3, sem: "二" },
      ]},
      { year: 3, items: [
        { id: "mb_r20", name: "創新與創業管理", credits: 3, sem: "三" },
        { id: "mb_r21", name: "期貨與選擇權", credits: 3, sem: "三" },
        { id: "mb_r22", name: "實務專題(上)", credits: 2, sem: "三下" },
      ]},
      { year: 4, items: [
        { id: "mb_r23", name: "實務專題(下)", credits: 2, sem: "四上" },
        { id: "mb_r24", name: "科技政策", credits: 3, sem: "四" },
      ]},
    ],
    groups: [],
  },

  elective: {
    credits: 24,
    codePrefixes: [],
    note: "111–113 入學：本班選修（MB 課碼）24 學分，其中 9 學分須為英語授課；114 起：本班選修 18＋管理學院選修 6 學分，各含至少 3 學分英語授課。網頁只算合計",
    years: [
      { year: 1, items: [
        { id: "mb_e1", name: "數位行銷", credits: 3, sem: "一" },
        { id: "mb_e2", name: "創意思考", credits: 3, sem: "一" },
        { id: "mb_e3", name: "策略性團隊創意實踐", credits: 3, sem: "一" },
        { id: "mb_e4", name: "商用英文", credits: 3, sem: "一" },
        { id: "mb_e5", name: "品牌管理", credits: 3, sem: "一" },
        { id: "mb_e6", name: "消費者行為", credits: 3, sem: "一" },
      ]},
      { year: 2, items: [
        { id: "mb_e7", name: "基礎理財規劃實務", credits: 3, sem: "二" },
        { id: "mb_e8", name: "金融市場與機構", credits: 3, sem: "二" },
        { id: "mb_e9", name: "資料視覺化理論與應用", credits: 3, sem: "二" },
        { id: "mb_e10", name: "供應鏈管理", credits: 3, sem: "二" },
        { id: "mb_e11", name: "國際企業管理", credits: 3, sem: "二" },
        { id: "mb_e12", name: "財務報表分析", credits: 3, sem: "二" },
      ]},
      { year: 3, items: [
        { id: "mb_e13", name: "數位行銷實務", credits: 3, sem: "三" },
        { id: "mb_e14", name: "演算法", credits: 3, sem: "三" },
        { id: "mb_e15", name: "企業投資分析", credits: 3, sem: "三" },
        { id: "mb_e16", name: "總經指標投資應用", credits: 3, sem: "三" },
        { id: "mb_e17", name: "資料庫管理系統", credits: 3, sem: "三" },
        { id: "mb_e18", name: "企業併購", credits: 3, sem: "三" },
        { id: "mb_e19", name: "區塊鍊與加密貨幣", credits: 3, sem: "三" },
        { id: "mb_e20", name: "人工智慧應用", credits: 3, sem: "三" },
      ]},
      { year: 4, items: [
        { id: "mb_e21", name: "財金計量方法", credits: 3, sem: "四" },
        { id: "mb_e22", name: "金融實務與法規", credits: 3, sem: "四" },
        { id: "mb_e23", name: "蒙地卡羅法與財務應用", credits: 3, sem: "四" },
        { id: "mb_e24", name: "金融科技個案與實務", credits: 3, sem: "四" },
        { id: "mb_e25", name: "選擇權定價與策略", credits: 3, sem: "四" },
      ]},
    ],
  },

  free: { credits: 6, note: "自由選修至少 6 學分" },
};
