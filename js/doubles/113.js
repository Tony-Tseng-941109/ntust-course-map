/*
 * 113 學年度入學：修讀雙主修各系應修科目表
 * 來源：雙主修各系應修科目表/113double.pdf
 *
 * 格式和輔系（js/minors/113.js）相同，另外多了：
 *   group.extra: true     基礎課程：須修習通過，但不算進雙主修應修學分
 *   group.minLabs: n      needCredits 的組裡，標 lab: true 的課至少要修 n 門
 *   group.bindTo: "<組 id>" 實習要綁正課：item.pair 列出可以綁的正課名稱，一門正課只能綁一門實習，
 *                          沒綁到正課的實習不算
 * 這裡是電機、電子、機械、建築、營建；其他系在 others.js。
 */
window.DOUBLES = window.DOUBLES || {};
(function () {
  const lab = (name, credits = 1) => ({ names: Array.isArray(name) ? name : [name], credits, lab: true });

  // 電子系選修清單（113、114 相同）
  const etElectives = [
    lab("基礎電子電路實習"), lab(["電子學實習(二)", "電子電路實習"]), lab("電力電子實習"), lab("積體電路佈局原理與實習"),
    lab("數位信號處理實習"), lab("通信系統實習"), lab("射頻模組實習"), lab("通訊網路實習"), lab("無線通訊網路實習"),
    lab("類比積體電路設計實習"), lab("物聯網平台技術實習"), lab("微波工程實習"), lab("混合雲平台技術實習"),
    lab("應用電子學實習"), lab("嵌入式系統設計實習", 2), lab("FPGA 系統設計實習"), lab("數位邏輯設計實習"),
    lab("光纖光學實習"), lab("光子學工程導論實習"), lab("固態照明實習"), lab("半導體元件製作實習"), lab("光電半導體量測實習"),
    { names: ["通訊系統(一)", "通信系統"], credits: 3 },
    { names: ["電路學(二)"], credits: 3 },
    { names: ["計算機組織"], credits: 3 },
    { names: ["半導體物理與元件(一)", "半導體物理及元件(一)"], credits: 3 },
    { names: ["光電元件"], credits: 3 },
    { names: ["工程近代物理"], credits: 3 },
  ];
  const etBase = [
    { names: ["計算機科學導論", "計算機概論"], credits: 3 },
    { names: ["數位邏輯設計", "數位邏輯"], credits: 3 },
    { names: ["工程數學(二)", "線性代數"], credits: 3 },
    { names: ["電子學(一)", "電子學"], credits: 3 },
    { names: ["計算機程式與應用", "計算機程式", "程式設計", "程式語言", "計算機程式設計"], credits: 3 },
  ];
  const etReq = [
    { names: ["工程數學(一)", "工程數學", "微分方程"], credits: 3 },
    { names: ["微算機原理及應用", "微算機應用"], credits: 3 },
    { names: ["電子學(二)", "電子電路"], credits: 3 },
    { names: ["電路學(一)"], credits: 3 },
    { names: ["電磁學"], credits: 3 },
    { names: ["線性系統", "信號與系統"], credits: 3 },
    { names: ["微算機原理及應用實習", "微算機應用實習"], credits: 1 },
    { names: ["電子學實習(一)", "電子學實習"], credits: 1 },
  ];
  const etProject = { id: "proj", name: "電子實務專題（二選一，4 學分）", needCredits: 4, items: [
    { names: ["電子實務專題(上)"], credits: 2 },
    { names: ["電子實務專題(下)"], credits: 2 },
    { names: ["電子實務校外實習", "電子實務暑期校外實習"], credits: 2 },
  ]};
  const etElec = { id: "elec", name: "專業選修（任選 13 學分，含實習至少 2 門）", needCredits: 13, minLabs: 2, items: etElectives };

  // 電機系：正課十選四、實習八選三（實習要綁對應的正課）
  const IC = ["類比及混合訊號積體電路與系統", "超大型積體電路設計導論"];
  const eeLec = { id: "lec", name: "專業選修：正課十選四", need: 4, items: [
    { names: ["電力系統"], credits: 3, domain: "電力與能源" },
    { names: ["電機控制"], credits: 3, domain: "電力與能源" },
    { names: ["信號與系統"], credits: 3, domain: "控制與自動化" },
    { names: ["控制系統"], credits: 3, domain: "控制與自動化" },
    { names: ["類比及混合訊號積體電路與系統"], credits: 3, domain: "積體電路" },
    { names: ["超大型積體電路設計導論"], credits: 3, domain: "積體電路" },
    { names: ["計算機組織"], credits: 3, domain: "計算機與網路" },
    { names: ["資料結構"], credits: 3, domain: "計算機與網路" },
    { names: ["電磁波"], credits: 3, domain: "通訊與電磁" },
    { names: ["通信系統", "通訊系統(一)"], credits: 3, domain: "通訊與電磁" },
  ]};
  const eeLab = { id: "lab", name: "專業選修：實習八選三（綁對應正課）", need: 3, bindTo: "lec", items: [
    { names: ["電力系統實習"], credits: 1, pair: ["電力系統"] },
    { names: ["電機控制實習"], credits: 1, pair: ["電機控制"] },
    { names: ["信號與系統實習"], credits: 1, pair: ["信號與系統"] },
    { names: ["控制系統實習"], credits: 1, pair: ["控制系統"] },
    { names: ["數位系統設計實習"], credits: 1, pair: IC },
    { names: ["超大型積體電路設計實習"], credits: 1, pair: IC },
    { names: ["電磁波實習"], credits: 1, pair: ["電磁波"] },
    { names: ["通信系統實習"], credits: 1, pair: ["通信系統"] },
  ]};
  const eeReq = [
    { names: ["微分方程", "工程數學(一)", "工程數學"], credits: 3 },
    { names: ["微算機概論", "微算機原理及應用"], credits: 3 },
    { names: ["電路學(一)"], credits: 3 },
    { names: ["電磁學"], credits: 3 },
    { names: ["微算機概論實習", "微算機原理及應用實習"], credits: 1 },
    { names: ["電子學實習", "電子學實習(一)"], credits: 1 },
    { names: ["電機實務專題(上)"], credits: 2 },
    { names: ["電機實務專題(下)"], credits: 2 },
  ];
  const eeBase = [
    { names: ["計算機程式與應用", "計算機程式", "程式設計", "程式語言", "計算機程式設計"], credits: 3 },
    { names: ["數位邏輯", "數位邏輯設計"], credits: 3 },
    { names: ["線性代數", "工程數學(二)"], credits: 3 },
    { names: ["電子學", "電子學(一)"], credits: 3 },
  ];

  const me = {
    name: "機械工程系",
    total: 45,
    note: "應先修至少 6 學分微積分及至少 6 學分物理。圖學、工廠實習在入學前修過可申請免修；機械實習(一)應先修工廠實習。",
    groups: [
      { id: "req", name: "應修科目", all: true, items: [
        { names: ["圖學"], credits: 2 },
        { names: ["工廠實習"], credits: 1 },
        { names: ["靜力學"], credits: 3 },
        { names: ["熱力學"], credits: 3 },
        { names: ["動力學"], credits: 3 },
        { names: ["工程材料(一)"], credits: 3 },
        { names: ["工程數學(一)"], credits: 3 },
        { names: ["機動學"], credits: 3 },
        { names: ["材料力學"], credits: 3 },
        { names: ["應用電子學"], credits: 3 },
        { names: ["機械實習(一)－材料與製造領域", "機械實習(一)"], credits: 1 },
        { names: ["流體力學"], credits: 3 },
        { names: ["機械設計"], credits: 3 },
        { names: ["自動控制(一)"], credits: 3 },
        { names: ["製造學"], credits: 3 },
        { names: ["機械實習(二)－電子與自控領域", "機械實習(二)"], credits: 1 },
        { names: ["熱傳學"], credits: 3 },
        { names: ["機械實習(三)－熱流領域", "機械實習(三)"], credits: 1 },
      ]},
    ],
  };

  const ctItems = (introCredits) => [
    { names: ["營建工程初階設計與實作"], credits: introCredits },
    { names: ["工程靜力學", "靜力學"], credits: 3 },
    { names: ["工程材料"], credits: 3 },
    { names: ["材料力學"], credits: 3 },
    { names: ["結構學"], credits: 3 },
    { names: ["C/VB程式與應用", "FORTRAN程式與應用", "計算機程式與應用"], credits: 3 },
    { names: ["混凝土品質控制"], credits: 3 },
    { names: ["混凝土試驗"], credits: 1 },
    { names: ["工程管理"], credits: 3 },
    { names: ["鋼筋混凝土設計"], credits: 3 },
    { names: ["鋼結構設計"], credits: 3 },
    { names: ["土壤力學"], credits: 3 },
    { names: ["土壤力學試驗"], credits: 1 },
    { names: ["工程規劃與控制"], credits: 3 },
    { names: ["基礎工程"], credits: 3 },
    { names: ["營建工程整合設計實務"], credits: 3 },
  ];
  const ct = (introCredits, total) => ({
    name: "營建工程系",
    total,
    note: "程式課三選一（C/VB、FORTRAN 或工程學院開的計算機程式與應用）。材料力學須先修工程靜力學或靜力學；結構學、鋼筋混凝土設計、鋼結構設計須先修材料力學，且成績達 50 分或 D 以上。",
    groups: [{ id: "req", name: "應修科目", all: true, items: ctItems(introCredits) }],
  });

  const arch = {
    name: "建築系",
    total: 44,
    note: "甲（設計）必修 22 學分；乙到己各課群至少選一科，合計 22 學分以上。",
    groups: [
      { id: "a", name: "甲（設計）必修", all: true, items: [
        { names: ["建築設計(一)"], credits: 3 },
        { names: ["建築設計(二)"], credits: 3 },
        { names: ["建築設計(三)"], credits: 5 },
        { names: ["建築設計(四)"], credits: 5 },
        { names: ["建築設計(五)"], credits: 6 },
      ]},
      { id: "b", name: "乙（建築史）至少一科", need: 1, items: [
        { names: ["西洋建築史"], credits: 3 }, { names: ["近代建築史"], credits: 3 }, { names: ["中國建築史"], credits: 3 },
      ]},
      { id: "c", name: "丙（計畫）至少一科", need: 1, items: [
        { names: ["建築計畫"], credits: 3 }, { names: ["敷地計畫"], credits: 3 },
      ]},
      { id: "d", name: "丁（構造與施工）至少一科", need: 1, items: [
        { names: ["建築材料"], credits: 3 }, { names: ["建築構造"], credits: 3 }, { names: ["營建管理與工程倫理"], credits: 3 },
      ]},
      { id: "e", name: "戊（環境控制）至少一科", need: 1, items: [
        { names: ["環境控制系統(一)"], credits: 3 }, { names: ["環境控制系統(二)"], credits: 3 },
      ]},
      { id: "f", name: "己（結構）至少一科", need: 1, items: [
        { names: ["結構行為(一)"], credits: 3 }, { names: ["結構行為(二)"], credits: 3 },
      ]},
    ],
  };

  // 給 114、115 沿用
  window.DOUBLES._parts = { etElectives, etBase, etReq, etProject, etElec, eeLec, eeLab, eeReq, eeBase, me, ct, arch, lab };

  window.DOUBLES[113] = {
    source: "113 學年度本校學士班學生修讀雙主修各系應修科目表",
    list: {
      ee: {
        name: "電機工程系",
        total: 33,
        note: "專業必修 18 學分＋專業選修 15 學分（正課十選四 12 學分、實習八選三 3 學分）。積體電路領域的兩門實習可綁兩門積體電路正課中的任一門；其他實習要綁對應的正課。另須修習通過五門基礎課程（不算進 33 學分）。",
        groups: [
          { id: "req", name: "專業必修", all: true, items: eeReq },
          eeLec, eeLab,
          { id: "base", name: "基礎課程（須通過，不算進雙主修學分）", all: true, extra: true,
            items: eeBase.concat([{ names: ["計算機概論", "電機機械"], credits: 3 }]) },
        ],
      },
      et: {
        name: "電子工程系",
        total: 37,
        note: "專業必修 24 學分（含電子實務專題 4 學分）＋專業選修 13 學分（含實習至少 2 門）。專題二選一：專題(上)＋(下)，或專題(上)或(下)＋校外實習 2 學分。另須修習通過五門基礎課程（不算進 37 學分）。",
        groups: [
          { id: "req", name: "專業必修", all: true, items: etReq },
          etProject, etElec,
          { id: "base", name: "基礎課程（須通過，不算進雙主修學分）", all: true, extra: true, items: etBase },
        ],
      },
      me,
      arch,
      ct: ct(2, 43),
    },
  };
})();
