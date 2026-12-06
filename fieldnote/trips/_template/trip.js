/* 新增野外專案的範本（這個資料夾不會被 App 載入）
 *
 * 步驟：
 * 1. 複製 trips/_template 成新資料夾，例如 trips/yangming-2027。
 * 2. 改這個檔案：id 要獨一無二（建議「地點-日期」），D 改成新資料夾路徑。
 * 3. 把地圖放進 maps/、題目用的圖放進 figs/。
 *    沒有地圖也可以：mapLayers 留空時，App 會隱藏地圖與定位相關功能以外的部分照常使用。
 *    要讓定位、地層判讀能用，需要地圖的 TWD97 範圍（geo.js），可請 Claude 協助校正。
 * 4. 在 index.html 的「野外專案」區加上三行 <script>，並把新檔案加到 sw.js 的 CORE 清單。
 */
(function () {
  var D = "trips/新資料夾名稱/";
  FN.registerTrip({
    id: "地點-YYYY-MM-DD",
    folder: D,
    title: "野外名稱",
    course: "課程名稱",
    date: "YYYY-MM-DD",
    dateText: "M 月 D 日（星期）",
    meet: { time: "09:00", place: "集合地點" },
    area: "地區描述",
    teacher: "授課教師",
    bring: ["飲用水", "雨具"],
    reminders: ["注意安全。"],
    start: { name: "集合點", E: 0, N: 0, lat: 0, lon: 0 },   /* E、N 為 TWD97；lat、lon 為 WGS84 */
    nearRadius: 40,
    cover: D + "maps/封面.jpg",
    stops: [
      {
        id: "s1", no: 1, name: "停駐點名稱", minutes: 20, topic: "hazard", pages: "1–2",
        E: 0, N: 0, lat: 0, lon: 0,
        goals: ["學習目標"],
        questions: [
          { q: "一般文字題。", page: 1 },
          { q: "需要在圖上作答的題目。", page: 1, draw: [{ id: "d0", label: "底圖說明", base: D + "figs/圖檔.jpg" }] },
          { q: "用自己拍的照片作答。", page: 2, draw: [{ id: "d0", label: "照片示意", base: "photo" }] },
          { q: "畫示意圖。", page: 2, draw: [{ id: "d0", label: "示意圖", base: "grid" }] }
        ],
        look: ["現場可以注意的重點"],
        notes: [["補充資料標題", "內容"]]
      }
    ],
    geoUnits: [],
    mapPages: {}
  });
})();
