/*
 * 材料科學與工程系
 * 來源：課程地圖（20261218）/台科大材料科學與工程系_課程地圖.jpg（114 學年度起適用）
 *
 * - 圖上合併的課（上下、一二）拆成兩門，學分平分。
 * - 實習任選 3 學分：圖上「材料工程校外實習(一)(二)」三、四年級都有列，是同一組課，只放一次（各 9 學分）。
 * - 實習超過 3 學分的部分只算畢業總學分，是推論，請向系辦確認。
 * 格式說明見 ee.js 開頭。課程 id 定了之後不要改，新增的課接著往後編號。
 */
window.DEPARTMENTS.tx = {
  id: "tx",
  name: "材料科學與工程系",
  short: "材料系",
  college: "工程學院",
  basis: "材料科學與工程系課程地圖（114 學年度起適用）",
  totalCredits: 128,

  required: {
    credits: 79,
    coreName: "各學年必修課",
    note: "各學年必修全修，加上人工智慧四選一、三領域任選五科、實習任選 3 學分",
    overflowNote: "人工智慧第 2 門以上、領域課程第 6 門以上、多修的實習",
    years: [
      { year: 1, items: [
        { id: "tx_r1", name: "物理(上)", credits: 3, sem: "一上" },
        { id: "tx_r2", name: "物理(下)", credits: 3, sem: "一下" },
        { id: "tx_r3", name: "化學(上)", credits: 3, sem: "一上" },
        { id: "tx_r4", name: "化學(下)", credits: 3, sem: "一下" },
        { id: "tx_r5", name: "初階數學(一)", credits: 0, sem: "一" },
        { id: "tx_r6", name: "微積分(上)", credits: 4, sem: "一上" },
        { id: "tx_r7", name: "微積分(下)", credits: 4, sem: "一下" },
        { id: "tx_r8", name: "材料科學(一)", credits: 3, sem: "一" },
        { id: "tx_r9", name: "材料科學(二)", credits: 3, sem: "一" },
        { id: "tx_r10", name: "物理實習(上)", credits: 1, sem: "一上" },
        { id: "tx_r11", name: "物理實習(下)", credits: 1, sem: "一下" },
        { id: "tx_r12", name: "化學實習(上)", credits: 1, sem: "一上" },
        { id: "tx_r13", name: "化學實習(下)", credits: 1, sem: "一下" },
      ]},
      { year: 2, items: [
        { id: "tx_r14", name: "有機化學(一)", credits: 3, sem: "二" },
        { id: "tx_r15", name: "工程數學(一)", credits: 3, sem: "二" },
        { id: "tx_r16", name: "工程數學(二)", credits: 3, sem: "二" },
        { id: "tx_r17", name: "材料實驗(一)", credits: 1, sem: "二" },
        { id: "tx_r18", name: "材料力學", credits: 3, sem: "二" },
        { id: "tx_r19", name: "高分子導論", credits: 3, sem: "二" },
        { id: "tx_r20", name: "材料熱力學", credits: 3, sem: "二" },
      ]},
      { year: 3, items: [
        { id: "tx_r21", name: "生涯論壇與職業倫理", credits: 1, sem: "三" },
        { id: "tx_r22", name: "材料物理性質", credits: 3, sem: "三" },
        { id: "tx_r23", name: "結晶與繞射導論", credits: 3, sem: "三" },
        { id: "tx_r24", name: "材料實驗(二)", credits: 1, sem: "三" },
        { id: "tx_r25", name: "材料實驗(三)", credits: 1, sem: "三" },
      ]},
      { year: 4, items: []},
    ],
    groups: [
      {
        id: "tx_g1", name: "人工智慧四選一", unit: "人工智慧", need: 1, year: 2,
        items: [
          { id: "tx_p1", name: "資料到預測:監督式機器學習導論", credits: 3, sem: "二" },
          { id: "tx_p2", name: "數據處理實務之程式應用", credits: 3, sem: "二" },
          { id: "tx_p3", name: "機器學習導論於材料科學應用", credits: 3, sem: "二" },
          { id: "tx_p4", name: "人工智慧導論:材料探索", credits: 3, sem: "二" },
        ],
      },
      {
        id: "tx_g2", name: "領域課程任選五科", unit: "領域課程", need: 5, wide: true, hint: "有機、無機、半導體三個領域合計選五科 15 學分",
        items: [
          { id: "tx_p5", name: "高分子物理", credits: 3, sem: "三", note: "有機領域" },
          { id: "tx_p6", name: "高分子化學", credits: 3, sem: "三", note: "有機領域" },
          { id: "tx_p7", name: "高分子加工", credits: 3, sem: "三", note: "有機領域" },
          { id: "tx_p8", name: "材料熱力學(二)", credits: 3, sem: "三", note: "無機領域" },
          { id: "tx_p9", name: "材料分析", credits: 3, sem: "三", note: "無機領域" },
          { id: "tx_p10", name: "材料動力學與相變化", credits: 3, sem: "三", note: "無機領域" },
          { id: "tx_p11", name: "工業電子學", credits: 3, sem: "三", note: "半導體領域" },
          { id: "tx_p12", name: "半導體材料物理", credits: 3, sem: "三", note: "半導體領域" },
          { id: "tx_p13", name: "半導體元件物理", credits: 3, sem: "三", note: "半導體領域" },
        ],
      },
      {
        id: "tx_g3", name: "實習任選 3 學分", unit: "實習", needCredits: 3, wide: true, hint: "專題或校外實習，合計 3 學分以上",
        items: [
          { id: "tx_p14", name: "材料工程暑期校外實習(一)", credits: 3, sem: "二" },
          { id: "tx_p15", name: "實務專題(上)", credits: 2, sem: "三上" },
          { id: "tx_p16", name: "實務專題(下)", credits: 2, sem: "三下" },
          { id: "tx_p17", name: "材料工程暑期校外實習(二)", credits: 3, sem: "三" },
          { id: "tx_p18", name: "材料工程校外實習(一)", credits: 9, sem: "三、四" },
          { id: "tx_p19", name: "材料工程校外實習(二)", credits: 9, sem: "三、四" },
        ],
      },
    ],
  },

  elective: {
    credits: 15,
    codePrefixes: [],
    note: "課程地圖列出的建議課，請以當學期實際開課為準",
    years: [
      { year: 1, items: [
        { id: "tx_e1", name: "專題實務概論", credits: 1, sem: "一" },
      ]},
      { year: 2, items: [
        { id: "tx_e2", name: "纖維材料與製程", credits: 3, sem: "二" },
        { id: "tx_e3", name: "有機化學(二)", credits: 3, sem: "二" },
        { id: "tx_e4", name: "材料實驗(四)", credits: 2, sem: "二" },
      ]},
      { year: 3, items: [
        { id: "tx_e5", name: "有機光電材料", credits: 3, sem: "三" },
        { id: "tx_e6", name: "陶瓷材料", credits: 3, sem: "三" },
        { id: "tx_e7", name: "醫療器材概論", credits: 3, sem: "三" },
        { id: "tx_e8", name: "軟物質科學", credits: 3, sem: "三" },
        { id: "tx_e9", name: "生物與材料學之交互作用", credits: 3, sem: "三" },
        { id: "tx_e10", name: "材料實驗(五)", credits: 2, sem: "三" },
        { id: "tx_e11", name: "奈米材料導論", credits: 3, sem: "三" },
        { id: "tx_e12", name: "有機化合物的結構鑑定", credits: 3, sem: "三" },
        { id: "tx_e13", name: "固態物理導論", credits: 3, sem: "三" },
        { id: "tx_e14", name: "電子材料", credits: 3, sem: "三" },
        { id: "tx_e15", name: "天然功能性分子與生物3D列印", credits: 3, sem: "三" },
        { id: "tx_e16", name: "電子構裝技術概論與先進構裝技術", credits: 3, sem: "三" },
      ]},
      { year: 4, items: []},
    ],
  },
};
