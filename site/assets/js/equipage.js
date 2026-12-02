var DATA = JSON.parse(document.getElementById("equipage-data").textContent);
/* Ordre des postes sur le pont : le générateur vérifie qu'il couvre exactement les postes du JSON. */
var ORDER = ["commandement","second","securite","ingenierie","sciences","infirmerie","conseil","transport","operations","observation"];
var CREW = ORDER.map(function (id) {
  var p = DATA.postes.filter(function (q) { return q.id === id; })[0];
  return {
    id: id, station: p.nom, role: p.role,
    voy: [p.officiers.voyager.nom, p.officiers.voyager.grade],
    tng: [p.officiers.tng.nom, p.officiers.tng.grade],
    items: p.elements.map(function (e) { return [e.id, e.type === "agent" ? "a" : "s", e.description || ""]; })
  };
});
var SHIPS = {
  voy: { title: "Équipage du Voyager", elbow: "Voyager", ship: "Série Voyager · quadrant Delta" },
  tng: { title: "Équipage de l'Enterprise", elbow: "Enterprise-D", ship: "Série Next Generation" }
};
var ACCENTS = ["--c1","--c2","--c3","--c4","--c5","--c6"];

function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }

function render(ship) {
  var root = document.documentElement;
  root.setAttribute("data-ship", ship);
  var S = SHIPS[ship];
  document.getElementById("title").textContent = S.title;
  document.getElementById("elbow").textContent = S.elbow;
  document.getElementById("ship").textContent = S.ship;
  document.getElementById("b-voy").setAttribute("aria-pressed", String(ship === "voy"));
  document.getElementById("b-tng").setAttribute("aria-pressed", String(ship === "tng"));

  var agents = 0, skills = 0;
  var html = CREW.map(function (c, i) {
    var who = c[ship];
    var items = c.items.map(function (it) {
      if (it[1] === "a") agents++; else skills++;
      return '<li><span class="tag ' + (it[1] === "a" ? "agent" : "") + '">' + (it[1] === "a" ? "agent" : "skill") + '</span>' +
        '<div class="it"><code>' + esc(it[0]) + '</code><span class="desc">' + esc(it[2]) + '</span></div></li>';
    }).join("");
    return '<article class="card" style="--accent: var(' + ACCENTS[i % ACCENTS.length] + ')">' +
      '<div class="station"><span>' + esc(c.station) + '</span><span>' + c.items.length + '</span></div>' +
      '<h2 class="name">' + esc(who[0]) + '</h2>' +
      '<p class="rank">' + esc(who[1]) + '</p>' +
      '<p class="role">' + esc(c.role) + '</p>' +
      '<ul class="items">' + items + '</ul></article>';
  }).join("");
  document.getElementById("grid").innerHTML = html;
  document.getElementById("legend").innerHTML =
    '<span>' + CREW.length + ' postes</span>' +
    '<span><i class="tag agent">agent</i> ' + agents + ' agents</span>' +
    '<span><i class="tag">skill</i> ' + skills + ' skills</span>';

  renderBridge(ship);
  renderScript();
}

/* pont : un poste par fiche (même ordre que CREW), un décor et une distribution propres à chaque vaisseau.
   Divisions : rouge commandement, or ingénierie/sécurité/opérations, bleu sciences et médecine. */
var DIV = { cmd: "#b3382f", ops: "#d9a42e", sci: "#2f7cc2" };

/* skin, hair (couleur), hs (coiffure), ex (signes distinctifs), div, pips (s plein, h creux), uni (tenue spéciale) */
var CAST = {
  tng: [
    { div: "cmd", pips: "ssss", skin: "#e8bf9a", hair: "#e4e4ea", hs: "sides" },
    { div: "cmd", pips: "sss", skin: "#e2b08a", hair: "#4a2e1c", hs: "short", ex: ["beard"] },
    { div: "ops", pips: "ssh", skin: "#a8704a", hair: "#14100e", hs: "long", ex: ["ridges", "sash"] },
    { div: "ops", pips: "ssh", skin: "#7a4a30", hair: "#141010", hs: "short", ex: ["visor"] },
    { div: "ops", pips: "ssh", skin: "#e6d98e", hair: "#101010", hs: "slick", eye: "#d9b92e", ex: ["palegold"] },
    { div: "sci", pips: "sss", skin: "#f0cfae", hair: "#b5502a", hs: "wave", ex: ["coat"] },
    { div: "sci", pips: "ss", skin: "#e0b896", hair: "#1b1210", hs: "curls" },
    { div: "ops", pips: "", skin: "#e8c2a0", hair: "#5a3b24", hs: "short" },
    { div: "ops", pips: "s", skin: "#f1d3b4", hair: "#6a4528", hs: "shaggy" },
    { div: "sci", pips: "", skin: "#7a4e34", hair: "#222", hs: "none", uni: "guinan", ex: ["hat"], hat: "#7a58b8" }
  ],
  voy: [
    { div: "cmd", pips: "ssss", skin: "#ecc4a0", hair: "#a0502c", hs: "bun" },
    { div: "cmd", pips: "sss", skin: "#c08658", hair: "#17120e", hs: "short", ex: ["tattoo"] },
    { div: "ops", pips: "ssh", skin: "#9a6a44", hair: "#0e0c0c", hs: "bowl", ex: ["pointears", "vulcanbrows"] },
    { div: "ops", pips: "ss", skin: "#d9a47c", hair: "#1a0e0a", hs: "long", ex: ["ridges"] },
    { div: "sci", pips: "", skin: "#f2d8c4", hair: "#e8cf7a", hs: "bunhigh", uni: "seven", ex: ["implant"] },
    { div: "sci", pips: "", skin: "#efe0cc", hair: "#4a3524", hs: "slick", ex: ["holo"] },
    { div: "sci", pips: "", skin: "#d9a06c", hair: "#9a6a2e", hs: "tufts", uni: "neelix", ex: ["spots", "sunburst"] },
    { div: "ops", pips: "ss", skin: "#efc9a6", hair: "#a98350", hs: "short" },
    { div: "ops", pips: "s", skin: "#e0b88a", hair: "#0d0d0d", hs: "short" },
    { div: "sci", pips: "", skin: "#f0d4c6", hair: "#dcc582", hs: "bob", uni: "kes", ex: ["ridgeears"] }
  ]
};
var POS = {
  tng: [[450, 305], [562, 318], [450, 455], [745, 372], [155, 372], [140, 238], [338, 318], [350, 190], [550, 190], [760, 238]],
  voy: [[450, 300], [558, 314], [450, 452], [730, 365], [170, 365], [150, 225], [342, 314], [355, 190], [545, 190], [750, 225]]
};
var SEATS = [0, 1, 6];
var sel = 0;
var view = "bridge";
var curShip = "voy";
function has(s, k) { return (s.ex || []).indexOf(k) >= 0; }
function pair(d, col) {
  return '<path d="' + d + '" fill="' + col + '"/><path d="' + d + '" transform="scale(-1 1)" fill="' + col + '"/>';
}
function pairStroke(d, col, w) {
  return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"/><path d="' + d + '" transform="scale(-1 1)" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"/>';
}

function hairBack(s) {
  var c = s.hair, o = "";
  switch (s.hs) {
    case "long": o += pair("M-12.5 -8L-17 20L-9 20L-9.5 2Z", c); break;
    case "wave": o += pair("M-12.5 -8Q-19 6 -13 17Q-8 21 -8 14L-9.5 2Z", c); break;
    case "bob": o += pair("M-12.6 -8Q-16 4 -11.5 11L-8 10L-9.5 0Z", c); break;
    case "bun": o += '<circle cy="-20.5" r="5.6" fill="' + c + '"/>'; break;
    case "bunhigh": o += '<circle cy="-22" r="6.6" fill="' + c + '"/>'; break;
    case "curls":
      [[-14, 2, 5.5], [14, 2, 5.5], [-14, 11, 5], [14, 11, 5], [-12, -9, 5], [12, -9, 5], [-5, -16, 5.5], [5, -16, 5.5], [0, -17, 5.5], [-15, -3, 5], [15, -3, 5]].forEach(function (k) {
        o += '<circle cx="' + k[0] + '" cy="' + k[1] + '" r="' + k[2] + '" fill="' + c + '"/>';
      });
      break;
  }
  return o;
}
function hairFront(s) {
  var c = s.hair;
  var cap = '<path d="M-12.6 0C-14.2 -15 -6 -17.2 0 -17.2C6 -17.2 14.2 -15 12.6 0Q10.4 -8.4 5 -9.2Q0 -11 -5 -9.2Q-10.4 -8.4 -12.6 0Z" fill="' + c + '"/>';
  switch (s.hs) {
    case "none": return "";
    case "sides": return pair("M-11.5 -6Q-14.5 -2 -12.5 3L-10.6 -1Z", c);
    case "slick": return '<path d="M-12.8 0C-14 -14 -6 -16.4 0 -16.4C6 -16.4 14 -14 12.8 0Q9 -9 3 -10.4Q-4 -9 -12.8 0Z" fill="' + c + '"/>';
    case "bowl": return '<path d="M-13 3C-14.5 -15 -6 -17.5 0 -17.5C6 -17.5 14.5 -15 13 3L11 -1Q9 -7 0 -7.6Q-9 -7 -11 -1Z" fill="' + c + '"/>';
    case "shaggy": return cap + pair("M-12.8 0L-16 6L-11 3Z", c) + pair("M-6 -9L-9 -3L-2 -8Z", c);
    case "tufts": return cap + '<path d="M-9 -14L-11 -24L-4 -16Z M-4 -16L-2 -26L3 -16Z M3 -16L6 -25L10 -14Z" fill="' + c + '"/>';
    case "bob": return '<path d="M-13 3C-14.5 -15 -6 -17.5 0 -17.5C6 -17.5 14.5 -15 13 3L11 -1Q9 -6.6 0 -7Q-9 -6.6 -11 -1Z" fill="' + c + '"/>' + pair("M-12.6 0Q-15 8 -11 12L-9 8L-11 0Z", c);
    default: return cap;
  }
}

function headSVG(s) {
  var skin = s.skin, o = "", edge = "rgba(0,0,0,.28)";
  if (has(s, "sunburst")) {
    for (var k = 0; k < 14; k++) {
      var a = k / 14 * 2 * Math.PI, d = 0.15;
      o += '<polygon points="' + (Math.cos(a - d) * 11).toFixed(1) + "," + (Math.sin(a - d) * 12).toFixed(1) + " " + (Math.cos(a) * 19).toFixed(1) + "," + (Math.sin(a) * 20).toFixed(1) + " " + (Math.cos(a + d) * 11).toFixed(1) + "," + (Math.sin(a + d) * 12).toFixed(1) + '" fill="#b5783a"/>';
    }
  }
  o += hairBack(s);
  /* oreilles */
  if (has(s, "pointears")) o += pair("M10.5 -1L19 -11L11 6Z", skin);
  else if (has(s, "ridgeears")) o += pair("M10.6 -6Q16 -9 15 2Q13.5 7 10.6 5Z", skin) + pairStroke("M12 -4L14 -4M12 -1L14.4 -1M12 2L14 2", edge, 0.9);
  else o += pair("M10.5 -3Q14.6 -3 14 2Q13.4 5 10.5 4Z", skin);
  o += '<ellipse rx="11.4" ry="12.6" fill="' + skin + '"/>';
  /* yeux */
  var eyeW = has(s, "palegold") ? "#f1e8a8" : "#fff";
  var iris = s.eye || "#2a1a10";
  [-4.6, 4.6].forEach(function (x) {
    o += '<ellipse cx="' + x + '" cy="-0.8" rx="2.8" ry="1.9" fill="' + eyeW + '"/><circle cx="' + x + '" cy="-0.8" r="1.35" fill="' + iris + '"/>';
  });
  /* sourcils, nez, bouche */
  var brow = has(s, "vulcanbrows") ? "M-7.8 -3.2L-1.8 -6.6" : "M-7.6 -4.4Q-4.6 -6.4 -1.8 -4.8";
  o += pairStroke(brow, s.hs === "none" || s.hs === "sides" ? "#9a9aa4" : s.hair, 1.3);
  o += '<path d="M0 1.2Q1.7 4 0 4.7" fill="none" stroke="' + edge + '" stroke-width="1" stroke-linecap="round"/>';
  o += '<path d="M-3.2 7.4Q0 9.4 3.2 7.4" fill="none" stroke="#6a2e2a" stroke-width="1.1" stroke-linecap="round"/>';
  /* signes distinctifs */
  if (has(s, "ridges")) o += pairStroke("M-7.2 -8.2Q-4 -11 -0.8 -8.2M-6.4 -5.4Q-4 -7.4 -1.6 -5.4", "#5a3a24", 1.3);
  if (has(s, "visor")) o += '<rect x="-11.6" y="-4.4" width="23.2" height="5.6" rx="2.8" fill="#d9b13a" stroke="#7a5a10" stroke-width=".9"/><path d="M-9 -2.6H9" stroke="#fff3b0" stroke-width="1" opacity=".7"/>';
  if (has(s, "implant")) o += '<path d="M-9 -4.6L-2 -4.6L-2 2.4L-9.6 3.2Z" fill="#b9bdc6" stroke="#6a6e7a" stroke-width=".7"/><circle cx="-5.2" cy="-1.4" r="1.1" fill="#e03030"/><path d="M-9.6 3.2L-10 9" stroke="#b9bdc6" stroke-width="1.2"/>';
  if (has(s, "tattoo")) o += '<path d="M3.6 -9.6Q9 -10.4 10 -4.4M5 -7.4L9.2 -3.6M4.4 -5L7 -2.4" fill="none" stroke="#1b3a6b" stroke-width="1.5" stroke-linecap="round"/>';
  if (has(s, "spots")) o += [[-8, -4], [-6, -9], [-3, -7.5], [6, -8], [8.5, -3.5], [-8.5, 3.5], [8.5, 3.8], [3, -10]].map(function (p) {
    return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1" fill="#9a4a1a"/>';
  }).join("");
  if (has(s, "beard")) o += '<path d="M-11 1.6Q-11.6 14.4 0 15.4Q11.6 14.4 11 1.6Q8.4 9.4 0 9.4Q-8.4 9.4 -11 1.6Z" fill="' + s.hair + '"/><path d="M-3.4 7.4Q0 9.4 3.4 7.4" fill="none" stroke="#6a2e2a" stroke-width="1.1" stroke-linecap="round"/>';
  o += hairFront(s);
  if (has(s, "hat")) {
    o += '<ellipse cy="-10" rx="27" ry="7.4" fill="' + s.hat + '" stroke="#4a3478" stroke-width="1.2"/>' +
      '<path d="M-13.5 -10Q-14 -27 0 -27Q14 -27 13.5 -10Z" fill="' + s.hat + '" stroke="#4a3478" stroke-width="1.2"/>' +
      '<path d="M-13.8 -13.5Q0 -10.6 13.8 -13.5L13.8 -10.4Q0 -7.8 -13.8 -10.4Z" fill="#d9b86a"/>';
  }
  return '<g transform="translate(0 -39)">' + o + "</g>";
}

function torsoSVG(s, ship) {
  var d = DIV[s.div], skin = s.skin, torso, yoke, sleeve, under = null, o = "";
  if (s.uni === "guinan") { torso = "#6a4aa0"; yoke = "#8a6ac0"; sleeve = "#6a4aa0"; }
  else if (s.uni === "neelix") { torso = "#c8782a"; yoke = "#8a4a1a"; sleeve = "#d9a42e"; }
  else if (s.uni === "seven") { torso = "#4b4f5e"; yoke = "#6b6f80"; sleeve = "#3d4150"; }
  else if (s.uni === "kes") { torso = "#7aa0c8"; yoke = "#9ab8d8"; sleeve = "#7aa0c8"; }
  else if (ship === "tng") { torso = d; yoke = "#16161e"; sleeve = d; }
  else { torso = "#1b1b24"; yoke = "#8d93a1"; sleeve = "#2a2a36"; under = d; }
  o += '<path d="M-13 -22Q-26 -12 -21 -4" fill="none" stroke="' + sleeve + '" stroke-width="7.5" stroke-linecap="round"/><path d="M13 -22Q26 -12 21 -4" fill="none" stroke="' + sleeve + '" stroke-width="7.5" stroke-linecap="round"/>';
  o += '<rect x="-4.4" y="-31" width="8.8" height="9" fill="' + skin + '"/>';
  o += '<rect x="-15" y="-27" width="30" height="37" rx="9" fill="' + torso + '"/>';
  if (s.uni === "neelix") o += '<rect x="-12" y="-6" width="9" height="8" fill="#b3382f"/><rect x="3" y="-14" width="9" height="8" fill="#3a7a4a"/><rect x="-11" y="-20" width="8" height="8" fill="#d9a42e"/>';
  if (s.uni === "seven") o += '<path d="M-15 -8H15M0 -27V10" stroke="#8a6ac0" stroke-width="1.4" fill="none"/>';
  if (has(s, "coat")) o += '<path d="M-15 -17L-6 -27L0 -9L6 -27L15 -17V10H-15Z" fill="#e8eef5" opacity=".95"/><path d="M-6 -27L0 -9L6 -27Z" fill="#2f7cc2"/>';
  if (!s.uni && !has(s, "coat")) {
    o += '<path d="M-15 -16V-21Q-15 -27 -9 -27H9Q15 -27 15 -21V-16L8 -21L0 -15L-8 -21Z" fill="' + yoke + '"/>';
    if (under) o += '<path d="M-5.6 -27L0 -16L5.6 -27Z" fill="' + under + '"/>';
    else o += '<rect x="-6" y="-28" width="12" height="2.6" rx="1.3" fill="#c8ccd6"/>';
  }
  if (s.uni === "guinan") o += '<path d="M-15 -22Q0 -12 15 -22" fill="none" stroke="#b49ae0" stroke-width="2"/>';
  o += '<path d="M-4.6 -27L0 -21.4L4.6 -27Z" fill="' + skin + '"/>';
  if (has(s, "sash")) o += '<path d="M-13 -24L-4 -24L13 8L3 8Z" fill="#c3c7d0" stroke="#6a6e78" stroke-width="1"/>';
  if (!s.uni || s.uni === "seven") {
    /* insigne de communication et galons */
    o += '<path d="M0 -4L4.4 4.6L0 2.4L-4.4 4.6Z" transform="translate(8.4 -17) scale(.95)" fill="#e5c95a" stroke="#7a6320" stroke-width=".7"/>';
  }
  var p = s.pips || "";
  for (var i = 0; i < p.length; i++) {
    o += '<circle cx="' + (-11 + i * 3.8) + '" cy="-22.4" r="1.5" fill="' + (p.charAt(i) === "s" ? "#e5c95a" : "none") + '" stroke="#e5c95a" stroke-width=".8"/>';
  }
  return o;
}

function figureBody(s, ship) { return torsoSVG(s, ship) + headSVG(s); }

function figure(i, ship) {
  var s = CAST[ship][i], p = POS[ship][i], c = CREW[i], name = c[ship][0];
  var acc = "var(" + ACCENTS[i % ACCENTS.length] + ")";
  var seat = SEATS.indexOf(i) >= 0;
  var g = '<g class="stn" data-i="' + i + '" tabindex="0" role="button" aria-label="' + esc(name + ", " + c.station) + '" transform="translate(' + p[0] + " " + p[1] + ')" style="--accent:' + acc + '">';
  g += '<circle cy="-8" r="54" fill="transparent"/><circle class="ring" cy="-8" r="50" fill="none" stroke="' + acc + '" stroke-width="3"/>';
  if (seat) g += '<path d="M-25 6V-34Q-25 -54 0 -54Q25 -54 25 -34V6Z" fill="#242432" stroke="' + (i === 0 ? acc : "#3b3b50") + '" stroke-width="2.4"/>';
  g += '<g class="fig' + (has(s, "holo") ? " holo" : "") + '">' + figureBody(s, ship) + "</g>";
  if (seat) {
    g += '<rect x="-23" y="0" width="46" height="17" rx="8" fill="#2d2d3e"/>';
    g += '<rect x="-32" y="-10" width="9" height="24" rx="4.5" fill="#1c1c28" stroke="#3b3b50" stroke-width="1.4"/><rect x="23" y="-10" width="9" height="24" rx="4.5" fill="#1c1c28" stroke="#3b3b50" stroke-width="1.4"/>';
  } else {
    g += '<rect x="-42" y="-4" width="84" height="22" rx="9" fill="#161622" stroke="' + acc + '" stroke-width="2"/>';
    g += '<rect x="-36" y="0" width="72" height="3.5" rx="1.75" fill="' + acc + '"/>';
    g += '<rect x="-34" y="8" width="12" height="6" rx="2" style="fill:var(--c1)" opacity=".85"/><rect x="-18" y="8" width="8" height="6" rx="2" style="fill:var(--c3)" opacity=".85"/><rect x="2" y="8" width="20" height="6" rx="2" style="fill:var(--c2)" opacity=".85"/><rect x="26" y="8" width="8" height="6" rx="2" style="fill:var(--c4)" opacity=".85"/>';
    g += '<circle cx="-21" cy="-5" r="3.4" fill="' + s.skin + '"/><circle cx="21" cy="-5" r="3.4" fill="' + s.skin + '"/>';
  }
  g += '<text class="nm" y="' + (seat ? 50 : 40) + '" text-anchor="middle">' + esc(name) + "</text>";
  g += '<text class="st" y="' + (seat ? 65 : 55) + '" text-anchor="middle">' + esc(c.station) + "</text></g>";
  return g;
}
/* décor */
function rimBlocks(cx, cy, rx, ry, a0, a1, n, w) {
  var o = "";
  for (var k = 0; k < n; k++) {
    var a = (a0 + (a1 - a0) * k / (n - 1)) * Math.PI / 180;
    var px = cx + rx * Math.cos(a), py = cy + ry * Math.sin(a);
    var deg = Math.atan2(ry * Math.cos(a), -rx * Math.sin(a)) * 180 / Math.PI;
    o += '<rect x="' + (-w / 2) + '" y="-3.5" width="' + w + '" height="7" rx="2" transform="translate(' + px.toFixed(1) + " " + py.toFixed(1) + ") rotate(" + deg.toFixed(1) + ')" style="fill:var(--c' + (1 + k % 6) + ')" opacity=".7"/>';
  }
  return o;
}
function stars(pts) {
  return pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="#cfd8ff"/>'; }).join("");
}
function sceneSVG(ship) {
  var o = "";
  if (ship === "tng") {
    o += '<ellipse cx="450" cy="300" rx="410" ry="245" style="fill:#0f0f17;stroke:var(--c1);stroke-width:6"/>';
    o += rimBlocks(450, 300, 392, 228, 196, 344, 24, 20) + rimBlocks(450, 300, 392, 228, 8, 172, 22, 20);
    o += '<ellipse cx="450" cy="302" rx="330" ry="192" style="fill:#151522;stroke:var(--c2);stroke-width:2" opacity=".9"/>';
    o += '<ellipse cx="450" cy="318" rx="170" ry="88" style="fill:#0c0c13;stroke:var(--c1);stroke-width:3"/>';
    o += '<path d="M330 448Q450 498 570 448" fill="none" style="stroke:var(--c4)" stroke-width="7" stroke-linecap="round"/>';
    o += '<path d="M220 112Q450 42 680 112L680 142Q450 78 220 142Z" style="fill:#0b1226;stroke:var(--c4);stroke-width:4"/>';
    o += stars([[300, 100, 1.5], [350, 88, 1], [420, 80, 1.6], [470, 84, 1], [540, 90, 1.5], [610, 100, 1]]);
    o += '<text x="450" y="166" text-anchor="middle" class="cap-t">Écran principal</text>';
  } else {
    o += '<path d="M90 300C90 120 250 78 450 78C650 78 810 120 810 300C810 470 650 530 450 530C250 530 90 470 90 300Z" style="fill:#0e1522;stroke:var(--c1);stroke-width:6"/>';
    o += rimBlocks(450, 304, 352, 208, 196, 344, 22, 22) + rimBlocks(450, 304, 352, 208, 10, 170, 20, 22);
    o += '<ellipse cx="450" cy="302" rx="288" ry="160" style="fill:#111a2a;stroke:var(--c2);stroke-width:2"/>';
    o += '<ellipse cx="450" cy="312" rx="190" ry="96" fill="none" style="stroke:var(--c4);stroke-width:2" stroke-dasharray="2 8" stroke-linecap="round"/>';
    o += '<ellipse cx="450" cy="312" rx="150" ry="74" style="fill:#0b111c;stroke:var(--c1);stroke-width:3"/>';
    o += '<path d="M318 444Q450 406 582 444L610 500Q450 544 290 500Z" style="fill:#172033;stroke:var(--c4);stroke-width:3"/>';
    o += '<path d="M332 462Q450 430 568 462M322 482Q450 452 578 482" fill="none" style="stroke:var(--c4)" stroke-width="1.5" opacity=".6"/>';
    o += '<path d="M205 104H695L724 144H176Z" style="fill:#0a1224;stroke:var(--c4);stroke-width:4"/>';
    o += '<path d="M330 104L322 144M450 104V144M570 104L578 144" style="stroke:var(--c4)" stroke-width="3"/>';
    o += stars([[250, 124, 1.5], [390, 112, 1], [505, 130, 1.6], [640, 118, 1.2], [690, 130, 1]]);
    o += '<text x="450" y="168" text-anchor="middle" class="cap-t">Écran principal</text>';
    o += '<text x="450" y="560" text-anchor="middle" class="cap-t" opacity="0">.</text>';
  }
  return o;
}
function renderBridge(ship) {
  curShip = ship;
  document.getElementById("scene").innerHTML = sceneSVG(ship);
  var order = POS[ship].map(function (p, i) { return i; }).sort(function (a, b) { return POS[ship][a][1] - POS[ship][b][1]; });
  document.getElementById("figs").innerHTML = order.map(function (i) { return figure(i, ship); }).join("");
  showDetail();
}
function showDetail() {
  var src = document.getElementById("grid").children[sel];
  if (!src) return;
  var s = CAST[curShip][sel];
  var portrait = '<svg class="portrait" viewBox="-36 -72 72 86" role="img" aria-label="Portrait"><circle cx="0" cy="-26" r="40" style="fill:var(--accent);opacity:.18"/>' + figureBody(s, curShip) + "</svg>";
  document.getElementById("detail").innerHTML = '<div class="pf" style="' + src.getAttribute("style") + '">' + portrait + '<article class="card" style="' + src.getAttribute("style") + '">' + src.innerHTML + "</article></div>";
  Array.prototype.forEach.call(document.querySelectorAll("#figs .stn"), function (g) {
    g.classList.toggle("sel", Number(g.getAttribute("data-i")) === sel);
  });
}
function applyView() {
  document.getElementById("bridge").hidden = view !== "bridge";
  document.getElementById("grid").hidden = view === "bridge";
  document.getElementById("v-bridge").setAttribute("aria-pressed", String(view === "bridge"));
  document.getElementById("v-cards").setAttribute("aria-pressed", String(view !== "bridge"));
}
var bsvg = document.getElementById("bsvg");
bsvg.addEventListener("click", function (e) {
  var g = e.target.closest(".stn");
  if (g) { sel = Number(g.getAttribute("data-i")); showDetail(); }
});
bsvg.addEventListener("keydown", function (e) {
  var g = e.target.closest(".stn");
  if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); sel = Number(g.getAttribute("data-i")); showDetail(); }
});
document.getElementById("v-bridge").addEventListener("click", function () { view = "bridge"; applyView(); });
document.getElementById("v-cards").addEventListener("click", function () { view = "cards"; applyView(); });

/* ── Démonstration factice : un audit « se lance », en boucle. Rien n'est mesuré ni envoyé. */
var STEPS = [
  ["commandement", "Lancement de l'audit du site de démonstration."],
  ["securite", "Je passe en revue les failles web les plus courantes."],
  ["infirmerie", "Performance : trois pages sont lentes, je mesure."],
  ["conseil", "Accessibilité : le contraste d'un bouton est trop faible."],
  ["securite", "Aucune faille critique. Deux points moyens à relire."],
  ["commandement", "Rapport prêt. Reste la relecture par un humain."]
];
var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
var paused = false, step = -1, timer = null;
function poste(id) { return ORDER.indexOf(id); }
function renderScript() {
  document.getElementById("script").innerHTML = STEPS.map(function (s) {
    var c = CREW[poste(s[0])];
    return '<li><span class="lamp" aria-hidden="true"></span><span><strong>' + esc(c[curShip][0]) + "</strong> (" + esc(c.station) + ") : " + esc(s[1]) + "</span></li>";
  }).join("");
  paint();
}
function paint() {
  var lis = document.querySelectorAll("#script li"), moving = !reduce.matches;
  Array.prototype.forEach.call(lis, function (li, i) {
    var lamp = li.firstChild;
    li.className = moving && i === step ? "active" : "";
    lamp.className = "lamp" + (moving && i === step ? " on" : (moving && i < step ? " done" : ""));
  });
  Array.prototype.forEach.call(document.querySelectorAll("#figs .stn"), function (g) {
    g.classList.toggle("talk", moving && step >= 0 && step < STEPS.length && Number(g.getAttribute("data-i")) === poste(STEPS[step][0]));
  });
  var b = document.getElementById("bubble");
  if (!moving || step < 0 || step >= STEPS.length) { b.classList.remove("show"); return; }
  var i = poste(STEPS[step][0]), p = POS[curShip][i], c = CREW[i];
  b.innerHTML = "<b>" + esc(c[curShip][0]) + "</b>" + esc(STEPS[step][1]);
  b.style.left = Math.max(16, Math.min(84, p[0] / 9)) + "%";
  b.style.top = ((p[1] - 72 - 44) / 526 * 100) + "%";
  b.classList.add("show");
}
function tick() { step = step >= STEPS.length ? 0 : step + 1; paint(); }
function sync() {
  clearInterval(timer); timer = null;
  document.getElementById("pause").hidden = reduce.matches;
  if (reduce.matches) { step = -1; paint(); return; }
  if (step < 0) step = 0;
  paint();
  if (!paused) timer = setInterval(tick, 3200);
}
document.getElementById("pause").addEventListener("click", function () {
  paused = !paused;
  this.setAttribute("aria-pressed", String(paused));
  this.textContent = paused ? "Reprendre" : "Pause";
  sync();
});
if (reduce.addEventListener) reduce.addEventListener("change", sync); else if (reduce.addListener) reduce.addListener(sync);

document.getElementById("b-voy").addEventListener("click", function () { render("voy"); });
document.getElementById("b-tng").addEventListener("click", function () { render("tng"); });
render(DATA.serie_par_defaut === "tng" ? "tng" : "voy");
applyView();
sync();
