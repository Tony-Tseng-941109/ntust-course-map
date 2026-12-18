/*
 * 113 學年度入學：修讀輔系各系應修科目表
 * 來源：113ass-sub.pdf（113 學年度本校學士班學生修讀輔系各系應修科目表）
 *
 * 格式：
 *   list.<科系 id>   和主系規則檔用同一個 id（ee、et、me、arch）
 *     total          最低修習學分（所有輔系課程學分加總）
 *     groups         各組條件，三種寫法擇一：
 *                      all: true            組內每一門都要修
 *                      need: n              組內至少修 n 門
 *                      needCredits: n       組內至少修 n 學分；minDomains 為至少要跨幾個領域（課程的 domain）
 *     items          { names: [課名, 可替代的課名…], credits }。課名和主系課程地圖同名的課，會自動帶入主系的勾選狀態
 * 其他年度新增一個檔案，例如 js/minors/114.js：window.MINORS[114] = {...}
 */
window.MINORS = window.MINORS || {};
window.MINORS[113] = {
  source: "113 學年度本校學士班學生修讀輔系各系應修科目表",
  list: {
    me: {
      name: "機械工程系",
      total: 24,
      note: "應先修至少 6 學分微積分及至少 6 學分物理。",
      groups: [
        { id: "req", name: "應修科目", all: true, items: [
          { names: ["工程數學(一)"], credits: 3 },
          { names: ["熱力學"], credits: 3 },
          { names: ["動力學"], credits: 3 },
          { names: ["材料力學"], credits: 3 },
          { names: ["流體力學"], credits: 3 },
          { names: ["機械設計"], credits: 3 },
          { names: ["自動控制(一)"], credits: 3 },
          { names: ["製造學"], credits: 3 },
        ]},
      ],
    },

    et: {
      name: "電子工程系",
      total: 20,
      note: "20–21 學分：必修及任選必修科目 18 學分，加上任選實習 2–3 學分。",
      groups: [
        { id: "req", name: "必修", all: true, items: [
          { names: ["電子學", "電子學(一)"], credits: 3 },
          { names: ["電子學(二)", "電子電路"], credits: 3 },
          { names: ["電路學(一)"], credits: 3 },
        ]},
        { id: "pick", name: "任選 3 門", need: 3, items: [
          { names: ["工程數學", "工程數學(一)", "微分方程"], credits: 3 },
          { names: ["工程數學(二)", "線性代數"], credits: 3 },
          { names: ["微算機原理及應用", "微算機應用"], credits: 3 },
          { names: ["電磁學"], credits: 3 },
          { names: ["線性系統", "信號與系統"], credits: 3 },
          { names: ["通訊系統(一)", "通信系統"], credits: 3 },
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
          { names: ["電子學實習(一)", "電子學實習"], credits: 1 },
          { names: ["電子學實習(二)", "電子電路實習"], credits: 1 },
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
          { names: ["微算機原理及應用實習", "微算機應用實習"], credits: 1 },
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

    ee: {
      name: "電機工程系",
      total: 20,
      note: "專業必修 10 學分＋專業選修 10 學分（須跨兩個領域以上）。",
      groups: [
        { id: "req", name: "專業必修", all: true, items: [
          { names: ["電路學(一)"], credits: 3 },
          { names: ["電子學", "電子學(一)"], credits: 3 },
          { names: ["電磁學"], credits: 3 },
          { names: ["電子學實習", "電子學實習(一)"], credits: 1 },
        ]},
        { id: "elec", name: "專業選修", needCredits: 10, minDomains: 2, items: [
          { names: ["電力系統"], credits: 3, domain: "電力與能源領域" },
          { names: ["電力系統實習"], credits: 1, domain: "電力與能源領域" },
          { names: ["電機控制"], credits: 3, domain: "電力與能源領域" },
          { names: ["電機控制實習"], credits: 1, domain: "電力與能源領域" },
          { names: ["信號與系統"], credits: 3, domain: "控制與自動化領域" },
          { names: ["信號與系統實習"], credits: 1, domain: "控制與自動化領域" },
          { names: ["控制系統"], credits: 3, domain: "控制與自動化領域" },
          { names: ["控制系統實習"], credits: 1, domain: "控制與自動化領域" },
          { names: ["類比及混合訊號積體電路與系統"], credits: 3, domain: "積體電路領域" },
          { names: ["數位系統設計實習"], credits: 1, domain: "積體電路領域" },
          { names: ["超大型積體電路設計導論"], credits: 3, domain: "積體電路領域" },
          { names: ["超大型積體電路設計實習"], credits: 1, domain: "積體電路領域" },
          { names: ["計算機組織"], credits: 3, domain: "網路與計算機領域" },
          { names: ["資料結構"], credits: 3, domain: "網路與計算機領域" },
          { names: ["電磁波"], credits: 3, domain: "通訊與電磁領域" },
          { names: ["電磁波實習"], credits: 1, domain: "通訊與電磁領域" },
          { names: ["通信系統", "通訊系統(一)"], credits: 3, domain: "通訊與電磁領域" },
          { names: ["通信系統實習"], credits: 1, domain: "通訊與電磁領域" },
        ]},
      ],
    },

    ct: {
      name: "營建工程系",
      total: 22,
      note: "材料力學須先修工程靜力學或靜力學；結構學、鋼筋混凝土設計、鋼結構設計須先修材料力學，且修課成績達 50 分或 D 以上。",
      groups: [
        { id: "req", name: "必修", all: true, items: [
          { names: ["工程靜力學", "靜力學"], credits: 3 },
          { names: ["材料力學"], credits: 3 },
          { names: ["結構學"], credits: 3 },
          { names: ["鋼筋混凝土設計"], credits: 3 },
          { names: ["混凝土品質控制"], credits: 3 },
          { names: ["混凝土試驗"], credits: 1 },
          { names: ["土壤力學"], credits: 3 },
        ]},
        { id: "pick", name: "任選至少 3 學分", needCredits: 3, items: [
          { names: ["鋼結構設計"], credits: 3 },
          { names: ["工程材料"], credits: 3 },
          { names: ["工程管理"], credits: 3 },
          { names: ["基礎工程"], credits: 3 },
          { names: ["工程規劃與控制"], credits: 3 },
          { names: ["土壤力學試驗"], credits: 1 },
        ]},
      ],
    },

    arch: {
      name: "建築系",
      total: 20,
      note: "甲至己課群選 20 學分以上，其中甲課群至少選二科，其他課群至少各選一科。",
      groups: [
        { id: "a", name: "甲（設計）至少二科", need: 2, items: [
          { names: ["建築設計(一)"], credits: 3 },
          { names: ["建築設計(二)"], credits: 3 },
          { names: ["建築設計(三)"], credits: 5 },
          { names: ["建築設計(四)"], credits: 5 },
          { names: ["建築設計(五)"], credits: 6 },
          { names: ["建築設計(六)"], credits: 6 },
        ]},
        { id: "b", name: "乙（建築史）至少一科", need: 1, items: [
          { names: ["西洋建築史"], credits: 3 },
          { names: ["近代建築史"], credits: 3 },
          { names: ["中國建築史"], credits: 3 },
        ]},
        { id: "c", name: "丙（計畫）至少一科", need: 1, items: [
          { names: ["建築計畫"], credits: 3 },
          { names: ["敷地計畫"], credits: 3 },
        ]},
        { id: "d", name: "丁（構造與施工）至少一科", need: 1, items: [
          { names: ["建築材料"], credits: 3 },
          { names: ["建築構造"], credits: 3 },
          { names: ["營建管理與工程倫理"], credits: 3 },
        ]},
        { id: "e", name: "戊（環境控制）至少一科", need: 1, items: [
          { names: ["環境控制系統(一)"], credits: 3 },
          { names: ["環境控制系統(二)"], credits: 3 },
        ]},
        { id: "f", name: "己（結構）至少一科", need: 1, items: [
          { names: ["結構行為(一)"], credits: 3 },
          { names: ["結構行為(二)"], credits: 3 },
        ]},
      ],
    },
  },
};
