/*
 * 電機工程系（113 學年度入學）
 * 來源：台科大電機工程系_課程地圖.jpg、學生必修課程查詢頁
 *
 * 規則檔格式（各系共用，見「技術手冊.md」第 10 節）：
 *   每門課 { id, name, credits, sem }：id 全站不可重複、改了舊紀錄會對不上；sem 為建議修課時間（「一上」= 大一上）
 *   required.years   核心課程，全部必修，依學年分欄
 *   required.band    （選用）橫跨四個學年的必修列，例如建築設計
 *   required.coreName（選用）畢業門檻表裡「各學年必修」那一列的名稱，預設「核心課程」
 *   required.groups  選組：need 門中選幾門；year 有填就放在該學年欄，沒填就放在下方（wide: true 時整列排開）；unit 是這組課的簡稱
 *   required.overflowNote（選用）設定裡「選組多修的課」那一項的說明
 *                    bindTo：這組的每門課要一對一綁定 bindTo 那組裡已選的一門（課程的 bind 列出可綁哪些）
 *                    選組多修的課，依設定算專業選修或只算總學分
 *                    need 以外的寫法：needCredits: n（組內至少 n 學分，課程學分可以不同）；
 *                    paths: [{ name, ids }]（幾條路線擇一，整條修完才算，例如依入學背景或「專題／校外實習擇一」）
 *   free             （選用）自由選修最低學分 { credits, note }：其他選修＋超過門檻的專業選修
 *   college          科系選單的分組，見 common.js 的 colleges
 *   課程的 aka（選用）「A 或 B」合併成一門時列出各課名，給雙主修／輔系比對用
 *   elective         專業選修；codePrefixes 有填時，自行新增的課會檢查課碼開頭
 *   課程的 note（選用）顯示在方塊上的補充說明，例如領域、學程分類
 */
window.DEPARTMENTS.ee = {
  id: "ee",
  name: "電機工程系",
  short: "電機系",
  college: "電資學院",
  basis: "電機工程系 113 學年度入學的課程地圖與學生必修課程查詢頁",
  totalCredits: 133,

  required: {
    credits: 76,
    note: "核心課程全修，加上工程倫理擇一、正課十選四、實習八選三",
    overflowNote: "正課第 5 門以上、實習第 4 門以上、沒有正課可綁的實習、多修的工程倫理",
    years: [
      { year: 1, items: [
        { id: "calc1", name: "微積分(上)", credits: 4, sem: "一上" },
        { id: "calc2", name: "微積分(下)", credits: 4, sem: "一下" },
        { id: "phys1", name: "物理(上)", credits: 3, sem: "一上" },
        { id: "phys2", name: "物理(下)", credits: 3, sem: "一下" },
        { id: "prog", name: "計算機程式與應用", credits: 3, sem: "一上" },
        { id: "logic", name: "數位邏輯", credits: 3, sem: "一上" },
        { id: "linalg", name: "線性代數", credits: 3, sem: "一下" },
        { id: "proglab", name: "計算機程式與應用實習", credits: 1, sem: "一上" },
      ]},
      { year: 2, items: [
        { id: "circ1", name: "電路學(一)", credits: 3, sem: "二上" },
        { id: "circ2", name: "電路學(二)", credits: 3, sem: "二下" },
        { id: "elec", name: "電子學", credits: 3, sem: "二上" },
        { id: "eleccirc", name: "電子電路", credits: 3, sem: "二下" },
        { id: "diffeq", name: "微分方程", credits: 3, sem: "二上" },
        { id: "prob", name: "機率", credits: 3, sem: "二下" },
        { id: "em", name: "電磁學", credits: 3, sem: "二下" },
        { id: "micro", name: "微算機概論", credits: 3, sem: "二上" },
        { id: "eleclab", name: "電子學實習", credits: 1, sem: "二上" },
        { id: "eleccirclab", name: "電子電路實習", credits: 1, sem: "二下" },
        { id: "microlab", name: "微算機概論實習", credits: 1, sem: "二上" },
      ]},
      { year: 3, items: [
        { id: "machine", name: "電機機械", credits: 3, sem: "三上" },
        { id: "machinelab", name: "電機機械實習", credits: 1, sem: "三上" },
        { id: "proj1", name: "電機實務專題(上)", credits: 2, sem: "三下" },
      ]},
      { year: 4, items: [
        { id: "proj2", name: "電機實務專題(下)", credits: 2, sem: "四上" },
      ]},
    ],
    groups: [
      {
        id: "ethics", name: "工程倫理擇一", short: "擇一", unit: "工程倫理", need: 1, year: 1,
        items: [
          { id: "ethics1", name: "電資概論與工程倫理", credits: 2, sem: "一上" },
          { id: "ethics2", name: "台灣電資產業論壇與工程倫理", credits: 2, sem: "一下" },
        ],
      },
      {
        id: "lectures", name: "正課十選四", need: 4, unit: "正課",
        hint: "選有實習可搭的正課，能同時解決實習綁定。",
        items: [
          { id: "lec_ss", name: "信號與系統", credits: 3, sem: "二下" },
          { id: "lec_power", name: "電力系統", credits: 3, sem: "三上" },
          { id: "lec_mctrl", name: "電機控制", credits: 3, sem: "三下" },
          { id: "lec_ctrl", name: "控制系統", credits: 3, sem: "三上" },
          { id: "lec_comm", name: "通信系統", credits: 3, sem: "三上" },
          { id: "lec_wave", name: "電磁波", credits: 3, sem: "三上" },
          { id: "lec_co", name: "計算機組織", credits: 3, sem: "三下" },
          { id: "lec_ds", name: "資料結構", credits: 3, sem: "三下" },
          { id: "lec_vlsi", name: "超大型積體電路設計導論", credits: 3, sem: "三上" },
          { id: "lec_amic", name: "類比及混合訊號積體電路與系統", credits: 3, sem: "三下" },
        ],
      },
      {
        id: "labs", name: "實習八選三", need: 3, bindTo: "lectures", unit: "實習", bindTitle: "實習綁定",
        bindNote: "每門實習要一對一綁定一門已修、修課中或計劃中的對應正課。「數位系統設計實習」與「超大型積體電路設計實習」可綁「類比及混合訊號積體電路與系統」或「超大型積體電路設計導論」。",
        items: [
          { id: "lab_ss", name: "信號與系統實習", credits: 1, sem: "三上", bind: ["lec_ss"] },
          { id: "lab_power", name: "電力系統實習", credits: 1, sem: "三下", bind: ["lec_power"] },
          { id: "lab_mctrl", name: "電機控制實習", credits: 1, sem: "三下", bind: ["lec_mctrl"] },
          { id: "lab_ctrl", name: "控制系統實習", credits: 1, sem: "三下", bind: ["lec_ctrl"] },
          { id: "lab_comm", name: "通信系統實習", credits: 1, sem: "三下", bind: ["lec_comm"] },
          { id: "lab_wave", name: "電磁波實習", credits: 1, sem: "三上", bind: ["lec_wave"] },
          { id: "lab_dsd", name: "數位系統設計實習", credits: 1, sem: "三上", bind: ["lec_amic", "lec_vlsi"] },
          { id: "lab_vlsi", name: "超大型積體電路設計實習", credits: 1, sem: "三上", bind: ["lec_amic", "lec_vlsi"] },
        ],
      },
    ],
  },

  elective: {
    credits: 16,
    codePrefixes: ["EC", "EE", "ET", "CS"],
    note: "EC/EE/ET/CS 課碼課程，課碼第三碼為 G 的算通識",
    years: [
      { year: 1, items: [
        { id: "el_intro", name: "計算機概論", credits: 3, sem: "一下" },
        { id: "el_r", name: "R程式設計", credits: 3, sem: "一下" },
        { id: "el_syslab", name: "計算機系統實習", credits: 1, sem: "一下" },
        { id: "el_py", name: "Python程式設計", credits: 3, sem: "一下" },
        { id: "el_oop", name: "物件導向程式設計", credits: 3, sem: "一下" },
      ]},
      { year: 2, items: [
        { id: "el_java", name: "Java 程式設計", credits: 3, sem: "二下" },
        { id: "el_javalab", name: "Java 程式設計實習", credits: 1, sem: "二下" },
        { id: "el_mapp", name: "微算機應用", credits: 3, sem: "二下" },
        { id: "el_mapplab", name: "微算機應用實習", credits: 1, sem: "二下" },
        { id: "el_vector", name: "向量分析與複變", credits: 3, sem: "二上" },
      ]},
      { year: 3, items: [
        { id: "el_lan", name: "區域網路", credits: 3, sem: "三" },
        { id: "el_algo", name: "演算法設計與分析", credits: 3, sem: "三" },
        { id: "el_rfic", name: "射頻積體電路設計與實作", credits: 3, sem: "三" },
        { id: "el_pe", name: "電力電子學", credits: 3, sem: "三" },
        { id: "el_power2", name: "電力系統(二)", credits: 3, sem: "三" },
        { id: "el_green", name: "綠能應用實務", credits: 3, sem: "三" },
        { id: "el_matlab", name: "MATLAB於綠色能源之應用", credits: 3, sem: "三" },
        { id: "el_ds", name: "資料科學技術與綠能科技應用", credits: 3, sem: "三" },
        { id: "el_eda", name: "電子設計自動化軟體開發與實作", credits: 3, sem: "三" },
      ]},
      { year: 4, items: [
        { id: "el_dist", name: "工業配電及設計(一)", credits: 3, sem: "四" },
      ]},
    ],
  },
};
