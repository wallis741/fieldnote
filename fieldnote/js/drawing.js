/* FIELDNOTE 圖上作答：底圖（手冊圖片／自己拍的照片／方格紙）＋畫筆、箭頭、文字
 * 座標一律存成 0–1 的比例，與圖片大小無關。
 * 資料格式：{ photo: dataURL 或 "", w, h, items: [{t:"pen",c,pts:[{x,y}]}, {t:"arrow",c,a:{x,y},b:{x,y}}, {t:"text",c,x,y,s}] }
 */
window.FN = window.FN || {};

FN.drawing = (function () {
  var gridURL = null;
  function gridBase() {
    if (gridURL) return gridURL;
    var c = document.createElement("canvas"), W = 1200, H = 900; c.width = W; c.height = H;
    var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
    for (var i = 0; i <= W; i += 30) { x.strokeStyle = i % 150 ? "#e4eae5" : "#c3cec6"; x.lineWidth = i % 150 ? 1 : 2; x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
    for (var j = 0; j <= H; j += 30) { x.strokeStyle = j % 150 ? "#e4eae5" : "#c3cec6"; x.lineWidth = j % 150 ? 1 : 2; x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
    gridURL = c.toDataURL("image/png");
    return gridURL;
  }
  /* 這題目前要用的底圖網址；"" 表示還沒選照片 */
  function baseOf(task, data) {
    if (data && data.photo) return data.photo;
    if (task.base === "grid") return gridBase();
    if (task.base === "photo") return "";
    return task.base;
  }
  function has(data) { return !!(data && ((data.items && data.items.length) || data.photo)); }

  function arrowHead(ax, ay, bx, by, len) {
    var ang = Math.atan2(by - ay, bx - ax), s = 0.45;
    return [[bx, by], [bx - len * Math.cos(ang - s), by - len * Math.sin(ang - s)], [bx - len * Math.cos(ang + s), by - len * Math.sin(ang + s)]];
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* 用 SVG 畫出標註（W、H 為底圖像素大小） */
  function svg(items, W, H) {
    var u = Math.max(W, H), out = "";
    (items || []).forEach(function (it) {
      if (it.t === "pen") out += '<polyline points="' + it.pts.map(function (p) { return (p.x * W).toFixed(1) + "," + (p.y * H).toFixed(1); }).join(" ") + '" fill="none" stroke="' + it.c + '" stroke-width="' + (u * 0.006).toFixed(1) + '" stroke-linecap="round" stroke-linejoin="round"/>';
      if (it.t === "arrow") {
        var ax = it.a.x * W, ay = it.a.y * H, bx = it.b.x * W, by = it.b.y * H, hd = arrowHead(ax, ay, bx, by, u * 0.03);
        out += '<line x1="' + ax + '" y1="' + ay + '" x2="' + bx + '" y2="' + by + '" stroke="' + it.c + '" stroke-width="' + (u * 0.006).toFixed(1) + '" stroke-linecap="round"/>' +
          '<polygon points="' + hd.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ") + '" fill="' + it.c + '"/>';
      }
      if (it.t === "text") out += '<text x="' + (it.x * W) + '" y="' + (it.y * H) + '" font-size="' + (u * 0.032).toFixed(1) + '" font-weight="700" fill="' + it.c + '" stroke="#fff" stroke-width="' + (u * 0.009).toFixed(1) + '" paint-order="stroke" text-anchor="middle" dominant-baseline="middle" font-family="Noto Sans TC, PingFang TC, sans-serif">' + esc(it.s) + "</text>";
    });
    return out;
  }

  function loadImg(src) { return new Promise(function (res) { if (!src) return res(null); var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = src; }); }

  /* 合成成一張 canvas（給 PDF 用） */
  async function toCanvas(task, data) {
    var img = await loadImg(baseOf(task, data)); if (!img) return null;
    var W = img.naturalWidth, H = img.naturalHeight, c = document.createElement("canvas"); c.width = W; c.height = H;
    var x = c.getContext("2d"), u = Math.max(W, H); x.drawImage(img, 0, 0);
    x.lineCap = "round"; x.lineJoin = "round";
    (data.items || []).forEach(function (it) {
      x.strokeStyle = it.c; x.fillStyle = it.c; x.lineWidth = u * 0.006;
      if (it.t === "pen") { x.beginPath(); it.pts.forEach(function (p, i) { if (i) x.lineTo(p.x * W, p.y * H); else x.moveTo(p.x * W, p.y * H); }); x.stroke(); }
      if (it.t === "arrow") {
        var ax = it.a.x * W, ay = it.a.y * H, bx = it.b.x * W, by = it.b.y * H, hd = arrowHead(ax, ay, bx, by, u * 0.03);
        x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke();
        x.beginPath(); x.moveTo(hd[0][0], hd[0][1]); x.lineTo(hd[1][0], hd[1][1]); x.lineTo(hd[2][0], hd[2][1]); x.closePath(); x.fill();
      }
      if (it.t === "text") {
        x.font = "700 " + (u * 0.032) + 'px "Noto Sans TC", "PingFang TC", sans-serif'; x.textAlign = "center"; x.textBaseline = "middle";
        x.lineWidth = u * 0.009; x.strokeStyle = "#fff"; x.strokeText(it.s, it.x * W, it.y * H); x.fillStyle = it.c; x.fillText(it.s, it.x * W, it.y * H);
      }
    });
    return c;
  }
  return { gridBase: gridBase, baseOf: baseOf, has: has, svg: svg, toCanvas: toCanvas };
})();
