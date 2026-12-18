/*
 * 115 學年度入學：修讀輔系各系應修科目表
 * 來源：115ass-sub.pdf
 *
 * 電機、機械、建築輔系和 114 學年度相同，沿用 114.js。
 * 電子輔系有異動：
 *   - 原本「A 或 B」的科目改成單一科目名稱（線性系統或信號與系統除外）
 *   - 新增「得兼充科目」：科目在主系及加修系課程皆為唯一必修科目，且未有其他替代科目者，得以兼充；
 *     其餘科目不得兼充。表上列出的得兼充科目：電子學(一)←電子學、電子學(二)←電子電路、電路學(一)。
 *   實作：shareOnly 的輔系，只有 share: true 的課可以沿用主系的課；其他和主系同名的課不算進輔系，
 *   要從清單裡改修別門。
 * （其他輔系的異動：材料系課碼須為 TX 開頭、科技管理學程改為必修 15 ＋ 選修 6 共 21 學分，這裡沒有做這兩個輔系。）
 */
window.MINORS = window.MINORS || {};
window.MINORS[115] = {
  source: "115 學年度本校學士班學生修讀輔系各系應修科目表",
  list: Object.assign({}, window.MINORS[114].list, {
    et: {
      name: "電子工程系",
      total: 20,
      shareOnly: true,
      note: "20–21 學分：必修及任選必修科目 18 學分，加上任選實習 2–3 學分。只有電子學(一)、電子學(二)、電路學(一) 這類主系也是唯一必修的課可以兼充，其餘和主系相同的課不能兼充。",
      groups: [
        { id: "req", name: "必修", all: true, items: [
          { names: ["電子學(一)", "電子學"], credits: 3, share: true },
          { names: ["電子學(二)", "電子電路"], credits: 3, share: true },
          { names: ["電路學(一)"], credits: 3, share: true },
        ]},
        { id: "pick", name: "任選 3 門", need: 3, items: [
          { names: ["工程數學(一)"], credits: 3 },
          { names: ["工程數學(二)"], credits: 3 },
          { names: ["微算機原理及應用"], credits: 3 },
          { names: ["電磁學"], credits: 3 },
          { names: ["線性系統", "信號與系統"], credits: 3 },
          { names: ["通訊系統(一)"], credits: 3 },
          { names: ["半導體物理與元件(一)", "半導體物理及元件(一)"], credits: 3 },
          { names: ["數位邏輯設計"], credits: 3 },
          { names: ["光電元件"], credits: 3 },
          { names: ["工程近代物理"], credits: 3 },
        ]},
        { id: "labs", name: "實習任選 2 門", need: 2, items: [
          { names: ["電力電子實習"], credits: 1 },
          { names: ["電子儀器學實習"], credits: 1 },
          { names: ["精密儀器學實習"], credits: 1 },
          { names: ["通信系統實習"], credits: 1 },
          { names: ["電子學實習(一)"], credits: 1 },
          { names: ["電子學實習(二)"], credits: 1 },
          { names: ["積體電路佈局原理與實習"], credits: 1 },
          { names: ["數位信號處理實習"], credits: 1 },
          { names: ["無線通訊網路實習"], credits: 1 },
          { names: ["通訊網路實習"], credits: 1 },
          { names: ["射頻模組實習"], credits: 1 },
          { names: ["類比積體電路設計實習"], credits: 1 },
          { names: ["物聯網平台技術實習"], credits: 1 },
          { names: ["微波工程實習"], credits: 1 },
          { names: ["混合雲平台技術實習"], credits: 1 },
          { names: ["應用電子學實習"], credits: 1 },
          { names: ["數位系統設計實習"], credits: 1 },
          { names: ["微算機原理及應用實習"], credits: 1 },
          { names: ["嵌入式系統設計實習"], credits: 2 },
          { names: ["FPGA 系統設計實習"], credits: 1 },
          { names: ["數位邏輯設計實習"], credits: 1 },
          { names: ["光纖光學實習"], credits: 1 },
          { names: ["光子學工程導論實習"], credits: 1 },
          { names: ["固態照明實習"], credits: 1 },
          { names: ["半導體元件製作實習"], credits: 1 },
          { names: ["光電半導體量測實習"], credits: 1 },
        ]},
      ],
    },
  }),
};
