/*
 * 建築系
 * 來源：台科大建築系_課程地圖.jpg
 *
 * - 圖上「上下學期合併」的課（設計素描(一)(二)、建築設計(一)(二)… 等）拆成上下學期各一門。
 * - 「基礎電腦輔助設計(一)」圖上同時列在必修與選修，只算必修（必修合計剛好 86 學分）。
 * - 專業選修不檢查課碼。
 * 格式說明見 ee.js 開頭。
 */
window.DEPARTMENTS.arch = {
  id: "arch",
  name: "建築系",
  short: "建築系",
  college: "設計學院",
  basis: "建築系課程地圖",
  totalCredits: 133,

  required: {
    credits: 86,
    coreName: "各學年必修課",
    note: "全部必修；建築設計(一)～(八) 每學期一門",
    years: [
      { year: 1, items: [
        { id: "ar_struct1", name: "結構行為(一)", credits: 3, sem: "一" },
        { id: "ar_sketch1", name: "設計素描(一)", credits: 1, sem: "一上" },
        { id: "ar_sketch2", name: "設計素描(二)", credits: 1, sem: "一下" },
        { id: "ar_cad1", name: "基礎電腦輔助設計(一)", credits: 3, sem: "一" },
      ]},
      { year: 2, items: [
        { id: "ar_struct2", name: "結構行為(二)", credits: 3, sem: "二" },
        { id: "ar_program", name: "建築計畫", credits: 3, sem: "二" },
        { id: "ar_material", name: "建築材料", credits: 3, sem: "二" },
        { id: "ar_env1", name: "環境控制系統(一)", credits: 3, sem: "二" },
        { id: "ar_western", name: "西洋建築史", credits: 3, sem: "二" },
        { id: "ar_modern", name: "近代建築史", credits: 3, sem: "二" },
      ]},
      { year: 3, items: [
        { id: "ar_construct", name: "建築構造", credits: 3, sem: "三" },
        { id: "ar_site", name: "敷地計畫", credits: 3, sem: "三" },
        { id: "ar_env2", name: "環境控制系統(二)", credits: 3, sem: "三" },
        { id: "ar_chinese", name: "中國建築史", credits: 3, sem: "三" },
        { id: "ar_project", name: "實務專題", credits: 2, sem: "三" },
        { id: "ar_intern", name: "建築暑期校外實習", credits: 3, sem: "三" },
      ]},
      { year: 4, items: [
        { id: "ar_mgmt", name: "營建管理與工程倫理", credits: 3, sem: "四" },
      ]},
    ],
    band: {
      title: "建築設計",
      items: [
        { id: "ar_design1", name: "建築設計(一)", credits: 3, sem: "一上", year: 1 },
        { id: "ar_design2", name: "建築設計(二)", credits: 3, sem: "一下", year: 1 },
        { id: "ar_design3", name: "建築設計(三)", credits: 5, sem: "二上", year: 2 },
        { id: "ar_design4", name: "建築設計(四)", credits: 5, sem: "二下", year: 2 },
        { id: "ar_design5", name: "建築設計(五)", credits: 6, sem: "三上", year: 3 },
        { id: "ar_design6", name: "建築設計(六)", credits: 6, sem: "三下", year: 3 },
        { id: "ar_design7", name: "建築設計(七)", credits: 6, sem: "四上", year: 4 },
        { id: "ar_design8", name: "建築設計(八)", credits: 6, sem: "四下", year: 4 },
      ],
    },
    groups: [],
  },

  elective: {
    credits: 13,
    codePrefixes: [],
    note: "課程地圖列出的建議課；清單外的系上選修可自行新增",
    years: [
      { year: 1, items: [
        { id: "are_math", name: "建築數理", credits: 3, sem: "一" },
        { id: "are_lifedesign", name: "創意生活設計", credits: 3, sem: "一" },
        { id: "are_graphics", name: "建築圖學", credits: 3, sem: "一" },
        { id: "are_lifeplan", name: "創意生活企畫", credits: 3, sem: "一" },
        { id: "are_photo1", name: "建築基礎攝影", credits: 2, sem: "一" },
        { id: "are_color", name: "色彩學", credits: 3, sem: "一" },
        { id: "are_form", name: "形式組構", credits: 3, sem: "一" },
        { id: "are_fab", name: "數位製造工具與應用", credits: 3, sem: "一" },
        { id: "are_structsys", name: "結構系統", credits: 3, sem: "一" },
        { id: "are_present", name: "設計表現方法", credits: 3, sem: "一" },
        { id: "are_photo2", name: "建築專題攝影", credits: 3, sem: "一" },
      ]},
      { year: 2, items: [
        { id: "are_interior1", name: "室內空間設計(一)", credits: 3, sem: "二上" },
        { id: "are_interior2", name: "室內空間設計(二)", credits: 3, sem: "二下" },
        { id: "are_comp1", name: "電腦在建築上之應用(一)", credits: 3, sem: "二上" },
        { id: "are_comp2", name: "電腦在建築上之應用(二)", credits: 3, sem: "二下" },
      ]},
      { year: 3, items: [
        { id: "are_digimodel", name: "數位建築模型", credits: 3, sem: "三" },
        { id: "are_robotparam", name: "機械手臂與參數設計之運用", credits: 3, sem: "三" },
        { id: "are_robotbuild", name: "機械手臂構築流程", credits: 3, sem: "三" },
        { id: "are_estimate", name: "工程估價", credits: 3, sem: "三" },
        { id: "are_info", name: "建築設計資訊處理", credits: 3, sem: "三" },
        { id: "are_community", name: "社區規劃設計", credits: 3, sem: "三" },
        { id: "are_opensys", name: "開放系統的思維方法", credits: 3, sem: "三" },
        { id: "are_interiorplan", name: "室內空間計畫", credits: 3, sem: "三" },
        { id: "are_urban", name: "都市設計概論", credits: 3, sem: "三" },
        { id: "are_digital", name: "數位建築", credits: 3, sem: "三" },
        { id: "are_intmaterial", name: "室內材料與構造", credits: 3, sem: "三" },
        { id: "are_law", name: "建築法規", credits: 3, sem: "三" },
      ]},
      { year: 4, items: [
        { id: "are_taiwan", name: "台灣建築史", credits: 3, sem: "四" },
        { id: "are_travel", name: "建築旅行報導", credits: 3, sem: "四" },
      ]},
    ],
  },
};
