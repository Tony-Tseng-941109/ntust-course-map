/*
 * 114 學年度入學：修讀雙主修各系應修科目表（來源：114double.pdf）
 *
 * 和 113 的差別：
 *   - 電機：微積分(上)(下)、電機機械改為專業必修（29 學分），基礎課程剩四門，總數 44 學分
 *   - 電子：五門基礎課程改列入應修科目表（專業基礎必修 15 學分），總數 52 學分
 *   - 營建：營建工程初階設計與實作改為 3 學分，總數 44 學分
 *   - 機械、建築不變
 */
(function () {
  const P = window.DOUBLES._parts;
  window.DOUBLES[114] = {
    source: "114 學年度本校學士班學生修讀雙主修各系應修科目表",
    list: Object.assign({}, window.DOUBLES[113].list, {
      ee: {
        name: "電機工程系",
        total: 44,
        note: "專業必修 29 學分＋專業選修 15 學分（正課十選四 12 學分、實習八選三 3 學分）。積體電路領域的兩門實習可綁兩門積體電路正課中的任一門（仍須一門實習綁一門正課）；其他實習要綁對應的正課。另須修習通過四門基礎課程（不算進 44 學分）。",
        groups: [
          { id: "req", name: "專業必修", all: true, items: [
            { names: ["微積分(上)"], credits: 4 },
            { names: ["微積分(下)"], credits: 4 },
            { names: ["電機機械"], credits: 3 },
          ].concat(P.eeReq) },
          P.eeLec, P.eeLab,
          { id: "base", name: "基礎課程（須通過，不算進雙主修學分）", all: true, extra: true, items: P.eeBase },
        ],
      },
      et: {
        name: "電子工程系",
        total: 52,
        note: "專業基礎必修 15 學分＋專業必修 24 學分（含電子實務專題 4 學分）＋專業選修 13 學分（含實習至少 2 門）。專題二選一：專題(上)＋(下)，或專題(上)或(下)＋校外實習 2 學分。",
        groups: [
          { id: "base", name: "專業基礎必修", all: true, items: P.etBase },
          { id: "req", name: "專業必修", all: true, items: P.etReq },
          P.etProject, P.etElec,
        ],
      },
      ct: Object.assign({}, window.DOUBLES[113].list.ct, {
        total: 44,
        groups: [{ id: "req", name: "應修科目", all: true, items: window.DOUBLES[113].list.ct.groups[0].items.map((i, k) => (k === 0 ? Object.assign({}, i, { credits: 3 }) : i)) }],
      }),
    }),
  };
})();
