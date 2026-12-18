/*
 * 115 學年度入學：修讀雙主修各系應修科目表（來源：115double.pdf）
 *
 * 只有電子系有異動：科目改成單一名稱，另列「得兼充科目」。專業基礎必修和專業必修的科目，
 * 在主系及加修系皆為唯一必修科目、且沒有其他替代科目者得以兼充；其餘科目不得兼充。
 * 實作：shareOnly，基礎必修、專業必修的課標 share（可以沿用主系的課），選修和專題和主系同名時不算進雙主修。
 * 選修清單裡「電子學實習(二)」「通訊系統(一)」改成單一名稱。
 */
(function () {
  const P = window.DOUBLES._parts;
  const share = (items) => items.map((i) => Object.assign({}, i, { share: true }));
  const elec = P.etElectives.map((i) =>
    i.names[0] === "電子學實習(二)" || i.names[0] === "通訊系統(一)" ? Object.assign({}, i, { names: [i.names[0]] }) : i);
  window.DOUBLES[115] = {
    source: "115 學年度本校學士班學生修讀雙主修各系應修科目表",
    list: Object.assign({}, window.DOUBLES[114].list, {
      et: {
        name: "電子工程系",
        total: 52,
        shareOnly: true,
        note: "專業基礎必修 15 學分＋專業必修 24 學分（含電子實務專題 4 學分）＋專業選修 13 學分（含實習至少 2 門）。基礎必修、專業必修和主系同為唯一必修的課可以兼充；其餘和主系相同的課不得兼充。",
        groups: [
          { id: "base", name: "專業基礎必修", all: true, items: share(P.etBase) },
          { id: "req", name: "專業必修", all: true, items: share(P.etReq) },
          P.etProject,
          Object.assign({}, P.etElec, { items: elec }),
        ],
      },
    }),
  };
})();
