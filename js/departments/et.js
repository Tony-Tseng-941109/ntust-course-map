/*
 * 電子工程系
 * 來源：台科大電子工程系_課程地圖.jpg
 *
 * - 圖上：專業必修 ≥ 64 ＋ 工程倫理 2 ＋ 專業選修 ≥ 21 ＋ 自由選修 12 ＋ 共同必修 ＝ 133。
 *   這裡把工程倫理擇一併入「專業必修」計算（合計 66），自由選修 12 學分另列一項（free）。
 * - 必修 64 = 各學年必修 56 ＋（正課＋實習）三選一 4（嵌入式那組 5）＋ 實習任選四 4。
 * - 圖上規定：（正課＋實習）三選一多修的實習可計入實習任選四，多修的正課列入專業選修。
 *   實作上：三選一的實習要配到同一組的正課；沒用到的三選一實習轉去「實習任選四」（overflowTo）。
 * - 圖上合併的課拆成兩門：微積分 4＋4、物理 3＋3、物理實習 1＋1、電路學 3＋3、電子學 3＋3、電子學實習 1＋1。
 * - 「數位系統設計」同時列在三選一和專業選修，只放在三選一（多修時會自動轉專業選修）；
 *   「多媒體資訊系統導論」在選修第三、四學年都有列，只留第三學年。
 * - 「＊」為非經常開授的課程，照圖保留在課名裡。專業選修不檢查課碼。
 * 格式說明見 ee.js 開頭；overflowTo：這組沒算到的課，改去參加另一組的計算。
 */
window.DEPARTMENTS.et = {
  id: "et",
  name: "電子工程系",
  short: "電子系",
  college: "電資學院",
  basis: "電子工程系課程地圖",
  totalCredits: 133,
  free: { credits: 12, note: "自由選修至少 12 學分" },

  required: {
    credits: 66,
    coreName: "各學年必修課",
    note: "專業必修 64（各學年必修、（正課＋實習）三選一、實習任選四）＋ 工程倫理擇一 2；＊為非經常開授之課程",
    overflowNote: "（正課＋實習）三選一多修的正課、實習任選四第 5 門以上、多修的工程倫理（三選一多修的實習會先算進實習任選四）",
    years: [
      { year: 1, items: [
        { id: "et_calc1", name: "微積分(上)", credits: 4, sem: "一上" },
        { id: "et_calc2", name: "微積分(下)", credits: 4, sem: "一下" },
        { id: "et_phys1", name: "物理(上)", credits: 3, sem: "一上" },
        { id: "et_phys2", name: "物理(下)", credits: 3, sem: "一下" },
        { id: "et_prog", name: "計算機程式與應用", credits: 3, sem: "一" },
        { id: "et_logic", name: "數位邏輯設計", credits: 3, sem: "一" },
        { id: "et_logiclab", name: "數位邏輯設計實習", credits: 1, sem: "一" },
        { id: "et_physlab1", name: "物理實習(上)", credits: 1, sem: "一上" },
        { id: "et_physlab2", name: "物理實習(下)", credits: 1, sem: "一下" },
        { id: "et_engmath2", name: "工程數學(二)", credits: 3, sem: "一" },
      ]},
      { year: 2, items: [
        { id: "et_engmath1", name: "工程數學(一)", credits: 3, sem: "二" },
        { id: "et_circ1", name: "電路學(一)", credits: 3, sem: "二上" },
        { id: "et_circ2", name: "電路學(二)", credits: 3, sem: "二下" },
        { id: "et_elec1", name: "電子學(一)", credits: 3, sem: "二上" },
        { id: "et_elec2", name: "電子學(二)", credits: 3, sem: "二下" },
        { id: "et_eleclab1", name: "電子學實習(一)", credits: 1, sem: "二上" },
        { id: "et_eleclab2", name: "電子學實習(二)", credits: 1, sem: "二下" },
        { id: "et_em", name: "電磁學", credits: 3, sem: "二" },
        { id: "et_linsys", name: "線性系統", credits: 3, sem: "二" },
      ]},
      { year: 3, items: [
        { id: "et_proj1", name: "實務專題或校外實習(一)", credits: 2, sem: "三" },
      ]},
      { year: 4, items: [
        { id: "et_proj2", name: "實務專題或校外實習(二)", credits: 2, sem: "四" },
        { id: "et_capstone", name: "電子工程總整課程", credits: 3, sem: "四" },
      ]},
    ],
    groups: [
      {
        id: "et_ethics", name: "工程倫理擇一", short: "擇一", unit: "工程倫理", need: 1, year: 1,
        items: [
          { id: "et_eth1", name: "電資概論與工程倫理", credits: 2, sem: "一" },
          { id: "et_eth2", name: "台灣電資產業論壇與工程倫理", credits: 2, sem: "一" },
          { id: "et_eth3", name: "電資工程倫理與法律實務", credits: 2, sem: "一" },
        ],
      },
      {
        id: "et_pairlec", name: "（正課＋實習）三選一：正課", short: "（正課＋實習）三選一：正課", unit: "正課", need: 1, year: 2,
        items: [
          { id: "et_pc_mc", name: "微算機原理及應用", credits: 3, sem: "二" },
          { id: "et_pc_dsd", name: "數位系統設計", credits: 3, sem: "二" },
          { id: "et_pc_emb", name: "嵌入式系統設計", credits: 3, sem: "二" },
        ],
      },
      {
        id: "et_pairlab", name: "（正課＋實習）三選一：實習", short: "（正課＋實習）三選一：實習", unit: "實習", need: 1, year: 2,
        bindTo: "et_pairlec", overflowTo: "et_labs", bindTitle: "正課＋實習配對",
        bindNote: "（正課＋實習）三選一：實習要和同一組的正課一起修。多修的實習可計入實習任選四，多修的正課列入專業選修。",
        items: [
          { id: "et_pl_mc", name: "微算機原理及應用實習", credits: 1, sem: "二", bind: ["et_pc_mc"] },
          { id: "et_pl_dsd", name: "數位系統設計實習", credits: 1, sem: "二", bind: ["et_pc_dsd"] },
          { id: "et_pl_emb", name: "嵌入式系統設計實習", credits: 2, sem: "二", bind: ["et_pc_emb"] },
        ],
      },
      {
        id: "et_labs", name: "實習任選四", unit: "實習", need: 4, wide: true,
        hint: "＊為非經常開授；（正課＋實習）三選一多修的實習也算在這裡。",
        items: [
          { id: "et_l_cloud", name: "混合雲平台技術實習", credits: 1, sem: "二" },
          { id: "et_l_iot", name: "物聯網平台技術實習", credits: 1, sem: "二" },
          { id: "et_l_dsp", name: "數位信號處理實習", credits: 1, sem: "三" },
          { id: "et_l_photonic", name: "＊光子學工程導論實習", credits: 1, sem: "三" },
          { id: "et_l_semifab", name: "半導體元件製作實習", credits: 1, sem: "三" },
          { id: "et_l_ssl", name: "固態照明實習", credits: 1, sem: "三" },
          { id: "et_l_optsemi", name: "光電半導體量測實習", credits: 1, sem: "三" },
          { id: "et_l_fpga", name: "＊FPGA 系統設計實習", credits: 1, sem: "三" },
          { id: "et_l_appelec", name: "應用電子學實習", credits: 1, sem: "三" },
          { id: "et_l_net", name: "通訊網路實習", credits: 1, sem: "三" },
          { id: "et_l_rf", name: "＊射頻模組實習", credits: 1, sem: "三" },
          { id: "et_l_analogic", name: "＊類比積體電路設計實習", credits: 1, sem: "三" },
          { id: "et_l_layout", name: "積體電路佈局原理與實習", credits: 1, sem: "三" },
          { id: "et_l_comm", name: "通信系統實習", credits: 1, sem: "四" },
          { id: "et_l_pe", name: "電力電子實習", credits: 1, sem: "四" },
          { id: "et_l_circuit", name: "電子電路設計實習", credits: 1, sem: "四" },
          { id: "et_l_microwave", name: "微波工程實習", credits: 1, sem: "四" },
          { id: "et_l_wireless", name: "＊無線通訊網路實習", credits: 1, sem: "四" },
          { id: "et_l_fiber", name: "光纖光學實習", credits: 1, sem: "四" },
        ],
      },
    ],
  },

  elective: {
    credits: 21,
    codePrefixes: [],
    note: "課程地圖列出的建議課，＊為非經常開授；想提早修的選修可以加簽。另有自由選修 12 學分，只算畢業總學分",
    years: [
      { year: 1, items: [
        { id: "ete_csintro", name: "計算機科學導論", credits: 3, sem: "一" },
        { id: "ete_basiclab", name: "基礎電子電路實習", credits: 1, sem: "一" },
      ]},
      { year: 2, items: [
        { id: "ete_modphys", name: "工程近代物理", credits: 3, sem: "二" },
        { id: "ete_ds", name: "資料結構", credits: 3, sem: "二" },
        { id: "ete_co", name: "計算機組織", credits: 3, sem: "二" },
        { id: "ete_os", name: "作業系統", credits: 3, sem: "二" },
        { id: "ete_cpu", name: "＊處理器設計實務", credits: 3, sem: "二" },
        { id: "ete_discrete", name: "離散數學", credits: 3, sem: "二" },
        { id: "ete_complex", name: "＊複變函數", credits: 3, sem: "二" },
      ]},
      { year: 3, items: [
        { id: "ete_arch", name: "＊計算機系統結構設計", credits: 3, sem: "三" },
        { id: "ete_cloudprog", name: "雲端運算程式設計", credits: 3, sem: "三" },
        { id: "ete_fpga", name: "＊FPGA 系統設計與應用", credits: 3, sem: "三" },
        { id: "ete_dl", name: "深度學習原理與實務", credits: 3, sem: "三" },
        { id: "ete_mm", name: "多媒體資訊系統導論", credits: 3, sem: "三" },
        { id: "ete_algo", name: "計算機演算法導論", credits: 3, sem: "三" },
        { id: "ete_internet", name: "網際網路及應用", credits: 3, sem: "三" },
        { id: "ete_innov", name: "＊科技創新實作", credits: 2, sem: "三" },
        { id: "ete_db", name: "資料庫系統", credits: 3, sem: "三" },
        { id: "ete_ai", name: "人工智慧導論", credits: 3, sem: "三" },
        { id: "ete_edge", name: "邊緣運算與加速", credits: 3, sem: "三" },
        { id: "ete_vehicle", name: "智慧車輛電控實務", credits: 3, sem: "三" },
        { id: "ete_cloudiot", name: "雲端物聯網應用實務", credits: 3, sem: "三" },
        { id: "ete_vlsi", name: "＊超大型積體電路設計導論", credits: 3, sem: "三" },
        { id: "ete_photonic", name: "＊光子學工程導論", credits: 3, sem: "三" },
        { id: "ete_fiberintro", name: "＊光纖光學導論", credits: 3, sem: "三" },
        { id: "ete_ssl", name: "＊固態照明原理", credits: 3, sem: "三" },
        { id: "ete_colormeas", name: "＊色彩量測與品質評價", credits: 3, sem: "三" },
        { id: "ete_semi1", name: "半導體物理及元件(一)", credits: 3, sem: "三" },
        { id: "ete_fiberopt", name: "纖維光學導論", credits: 3, sem: "三" },
        { id: "ete_intopt", name: "＊積體光電原理與應用", credits: 3, sem: "三" },
        { id: "ete_optapp", name: "光電應用", credits: 3, sem: "三" },
        { id: "ete_elecmat", name: "＊電子材料", credits: 3, sem: "三" },
        { id: "ete_display", name: "顯示器概論", credits: 3, sem: "三" },
        { id: "ete_semidev", name: "半導體元件", credits: 3, sem: "三" },
        { id: "ete_led", name: "＊LED 照明燈具設計概論", credits: 3, sem: "三" },
        { id: "ete_broadband", name: "光纖寬頻網路接取技術導論", credits: 3, sem: "三" },
        { id: "ete_wave", name: "電磁波", credits: 3, sem: "三" },
        { id: "ete_netanal", name: "＊網路分析", credits: 3, sem: "三" },
        { id: "ete_prob", name: "機率與統計", credits: 3, sem: "三" },
        { id: "ete_ctrl", name: "控制系統", credits: 3, sem: "三" },
        { id: "ete_pe", name: "電力電子學", credits: 3, sem: "三" },
        { id: "ete_circuit", name: "電子電路設計", credits: 3, sem: "三" },
        { id: "ete_comm1", name: "通訊系統(一)", credits: 3, sem: "三" },
        { id: "ete_microfab", name: "＊微電子製程技術", credits: 3, sem: "三" },
        { id: "ete_dsp", name: "數位信號處理之原理及應用", credits: 3, sem: "三" },
        { id: "ete_analog1", name: "類比積體電路設計概論", credits: 3, sem: "三" },
        { id: "ete_analog2", name: "類比積體電路設計與應用", credits: 3, sem: "三" },
        { id: "ete_imgproc", name: "數位影像處理概論", credits: 3, sem: "三" },
        { id: "ete_bio", name: "＊近代生物學", credits: 3, sem: "三" },
      ]},
      { year: 4, items: [
        { id: "ete_comm2", name: "通訊系統(二)", credits: 3, sem: "四" },
        { id: "ete_microwave", name: "＊微波工程", credits: 3, sem: "四" },
        { id: "ete_datacomm", name: "數據通信", credits: 3, sem: "四" },
        { id: "ete_lan", name: "區域網路", credits: 3, sem: "四" },
        { id: "ete_coloreng", name: "色彩工程概論", credits: 3, sem: "四" },
        { id: "ete_semi2", name: "半導體物理及元件(二)", credits: 3, sem: "四" },
        { id: "ete_engopt", name: "工程光學", credits: 3, sem: "四" },
        { id: "ete_optcomm", name: "光通訊導論", credits: 3, sem: "四" },
        { id: "ete_optdev", name: "光電元件", credits: 3, sem: "四" },
        { id: "ete_numerical", name: "數值方法", credits: 3, sem: "四" },
        { id: "ete_embprog", name: "嵌入式系統程式設計", credits: 3, sem: "四" },
      ]},
    ],
  },
};
