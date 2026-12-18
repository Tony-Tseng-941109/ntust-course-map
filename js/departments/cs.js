/*
 * 資訊工程系
 * 來源：課程地圖（20261218）/台科大資訊工程系_課程地圖.jpg（114 學年度起適用）
 *
 * - 圖上合併的課（上下、一二）拆成兩門，學分平分。
 * - 圖上必修的科目分類、選修的領域顏色放在課程的 note。
 * - 共同必修 34＋必修 70＋選修 17＝121，其餘 12 學分任選，只算畢業總學分。
 * 格式說明見 ee.js 開頭。課程 id 定了之後不要改，新增的課接著往後編號。
 */
window.DEPARTMENTS.cs = {
  id: "cs",
  name: "資訊工程系",
  short: "資工系",
  college: "電資學院",
  basis: "資訊工程系課程地圖（114 學年度起適用）",
  totalCredits: 133,

  required: {
    credits: 70,
    coreName: "各學年必修課",
    note: "全部必修",
    years: [
      { year: 1, items: [
        { id: "cs_r1", name: "計算機程式設計", credits: 3, sem: "一", note: "軟體科目" },
        { id: "cs_r2", name: "計算機程式設計實習", credits: 1, sem: "一", note: "軟體科目" },
        { id: "cs_r3", name: "物件導向程式設計", credits: 3, sem: "一", note: "軟體科目" },
        { id: "cs_r4", name: "物件導向程式設計實習", credits: 1, sem: "一", note: "軟體科目" },
        { id: "cs_r5", name: "數位電子導論", credits: 3, sem: "一", note: "硬體科目" },
        { id: "cs_r6", name: "微積分(上)", credits: 4, sem: "一上", note: "數學科目" },
        { id: "cs_r7", name: "微積分(下)", credits: 4, sem: "一下", note: "數學科目" },
        { id: "cs_r8", name: "線性代數", credits: 3, sem: "一", note: "數學科目" },
        { id: "cs_r9", name: "資訊工程導論", credits: 3, sem: "一" },
        { id: "cs_r10", name: "電資概論與工程倫理", credits: 2, sem: "一" },
      ]},
      { year: 2, items: [
        { id: "cs_r11", name: "計算機網路概論", credits: 3, sem: "二", note: "軟體科目" },
        { id: "cs_r12", name: "資料結構", credits: 3, sem: "二", note: "軟體科目" },
        { id: "cs_r13", name: "演算法", credits: 3, sem: "二", note: "軟體科目" },
        { id: "cs_r14", name: "數位系統設計", credits: 3, sem: "二", note: "硬體科目" },
        { id: "cs_r15", name: "計算機組織", credits: 3, sem: "二", note: "硬體科目" },
        { id: "cs_r16", name: "離散數學", credits: 3, sem: "二", note: "數學科目" },
        { id: "cs_r17", name: "機率與統計", credits: 3, sem: "二", note: "數學科目" },
        { id: "cs_r18", name: "工程數學", credits: 3, sem: "二", note: "數學科目" },
      ]},
      { year: 3, items: [
        { id: "cs_r19", name: "軟體工程", credits: 3, sem: "三", note: "軟體科目" },
        { id: "cs_r20", name: "程式語言", credits: 3, sem: "三", note: "軟體科目" },
        { id: "cs_r21", name: "作業系統", credits: 3, sem: "三", note: "軟體科目" },
        { id: "cs_r22", name: "編譯器設計", credits: 3, sem: "三", note: "軟體科目" },
        { id: "cs_r23", name: "資料庫系統", credits: 3, sem: "三", note: "軟體科目" },
        { id: "cs_r24", name: "資工實務專題(上)", credits: 2, sem: "三", note: "總整課程" },
      ]},
      { year: 4, items: [
        { id: "cs_r25", name: "資工實務專題(下)", credits: 2, sem: "四", note: "總整課程" },
      ]},
    ],
    groups: [],
  },

  elective: {
    credits: 17,
    codePrefixes: [],
    note: "課程地圖列出的建議課，請以當學期實際開課為準；標「研究所課程」的是研究所開的課",
    years: [
      { year: 1, items: [
        { id: "cs_e1", name: "Python程式設計", credits: 3, sem: "一" },
        { id: "cs_e2", name: "視窗程式設計", credits: 3, sem: "一" },
      ]},
      { year: 2, items: [
        { id: "cs_e3", name: "Java 程式設計", credits: 3, sem: "二" },
        { id: "cs_e4", name: "多媒體資訊系統導論", credits: 3, sem: "二", note: "視訊、聲訊技術與應用" },
        { id: "cs_e5", name: "電腦圖學導論", credits: 3, sem: "二", note: "視訊、聲訊技術與應用" },
        { id: "cs_e6", name: "基礎電腦圖學", credits: 3, sem: "二", note: "視訊、聲訊技術與應用" },
        { id: "cs_e7", name: "即時系統概論", credits: 3, sem: "二", note: "平行及嵌入式系統" },
      ]},
      { year: 3, items: [
        { id: "cs_e8", name: "行動裝置程式設計", credits: 3, sem: "三" },
        { id: "cs_e9", name: "網路生活與應用程式", credits: 3, sem: "三" },
        { id: "cs_e10", name: "高等資料結構", credits: 3, sem: "三" },
        { id: "cs_e11", name: "遊戲企劃與設計原理", credits: 3, sem: "三", note: "視訊、聲訊技術與應用" },
        { id: "cs_e12", name: "電腦視覺導論", credits: 3, sem: "三", note: "視訊、聲訊技術與應用" },
        { id: "cs_e13", name: "資料科學導論", credits: 3, sem: "三", note: "網路通訊技術" },
        { id: "cs_e14", name: "次世代無線網路概論", credits: 3, sem: "三", note: "網路通訊技術" },
        { id: "cs_e15", name: "資訊安全導論", credits: 3, sem: "三", note: "資訊安全及雲端運算" },
        { id: "cs_e16", name: "密碼學導論", credits: 3, sem: "三", note: "資訊安全及雲端運算" },
        { id: "cs_e17", name: "自動機與形式語言", credits: 3, sem: "三", note: "平行及嵌入式系統" },
        { id: "cs_e18", name: "電腦輔助晶片系統設計", credits: 3, sem: "三", note: "研究所課程・平行及嵌入式系統" },
      ]},
      { year: 4, items: [
        { id: "cs_e19", name: "資料庫設計", credits: 3, sem: "四", note: "研究所課程" },
        { id: "cs_e20", name: "高等資料庫", credits: 3, sem: "四", note: "研究所課程" },
        { id: "cs_e21", name: "高等演算法", credits: 3, sem: "四", note: "研究所課程" },
        { id: "cs_e22", name: "影像處理", credits: 3, sem: "四", note: "研究所課程・視訊、聲訊技術與應用" },
        { id: "cs_e23", name: "人工智慧", credits: 3, sem: "四", note: "研究所課程・智慧型系統與機器學習" },
        { id: "cs_e24", name: "機器學習", credits: 3, sem: "四", note: "研究所課程・智慧型系統與機器學習" },
        { id: "cs_e25", name: "資料探勘", credits: 3, sem: "四", note: "研究所課程・智慧型系統與機器學習" },
        { id: "cs_e26", name: "社群媒體資料分析實務", credits: 3, sem: "四", note: "研究所課程・智慧型系統與機器學習" },
        { id: "cs_e27", name: "計算機模擬", credits: 3, sem: "四", note: "研究所課程・網路通訊技術" },
        { id: "cs_e28", name: "網路通訊協定", credits: 3, sem: "四", note: "研究所課程・網路通訊技術" },
        { id: "cs_e29", name: "計算機網路", credits: 3, sem: "四", note: "研究所課程・網路通訊技術" },
        { id: "cs_e30", name: "數位無線通訊與網路", credits: 3, sem: "四", note: "研究所課程・網路通訊技術" },
        { id: "cs_e31", name: "區塊鏈的介紹及其應用", credits: 3, sem: "四", note: "研究所課程・資訊安全及雲端運算" },
        { id: "cs_e32", name: "惡意威脅分析及安全人工智慧", credits: 3, sem: "四", note: "研究所課程・資訊安全及雲端運算" },
        { id: "cs_e33", name: "高效能儲存系統", credits: 3, sem: "四", note: "研究所課程・平行及嵌入式系統" },
      ]},
    ],
  },
};
