"use strict";
/*
 * armcode.js — 主題A「機械夾爪／吊車」第三堂、第八堂：在網頁上拼程式、自己拉控制台按鈕（不用 MakeCode、不用下載）
 *  micro:bit 裡要有第二堂下載的夾爪程式（機械夾爪擴展 pxt-kdarm 內含接收端第 3 版）。
 *  程式在平板上跑；伺服馬達、馬達的指令用 J／W／M／MS 送到接收端，聲音由平板發出（藍牙連著時 micro:bit 不能播聲音）。
 *  接線：S0 手臂、S1 轉台（連續旋轉）、S2 夾爪、P15 超音波、M1 左輪、M2 右輪。
 *  第七堂：車子照預定路線走、到定點夾取（接收端在第六堂下載的程式裡，第七堂不用開 MakeCode）。
 *  網址：armcode.html?l=3|7|8，加 &easy=1 是低年級版積木，加 &answer=1 載入參考解答（含控制台）。
 */
(function () {
  const $ = (id) => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  const LESSON = q.get("l") === "8" ? 8 : q.get("l") === "7" ? 7 : 3;
  const EASY = q.get("easy") === "1";
  const CAR = LESSON >= 7;
  const ROUTE = LESSON === 7;
  const COLS = 4, ROWS = LESSON === 8 ? 4 : 3;
  const C = { basic: "#1E90FF", input: "#D400D4", pad: "#E8730C", arm: "#2E8B57", car: "#C0392B", led: "#5C2D91", sound: "#E63022", logic: "#00A4A6", loops: "#00AA00", vars: "#DC143C", math: "#9400D3", set: "#7F8C8D" };
  const TITLE = LESSON === 8 ? "第八堂 平板遙控吊車" : ROUTE ? "第七堂 照路線走的吊車" : "第三堂 藍牙遙控夾爪";

  // ---------------- 圖示 ----------------
  const R = (...rows) => rows.join("");
  const ICON = {
    Heart: R(".#.#.", "#####", "#####", ".###.", "..#.."), Yes: R(".....", "....#", "...#.", "#.#..", ".#..."),
    No: R("#...#", ".#.#.", "..#..", ".#.#.", "#...#"), Happy: R(".....", ".#.#.", ".....", "#...#", ".###."),
    Sad: R(".....", ".#.#.", ".....", ".###.", "#...#"), Square: R("#####", "#...#", "#...#", "#...#", "#####"),
    North: R("..#..", ".###.", "#.#.#", "..#..", "..#.."), South: R("..#..", "..#..", "#.#.#", ".###.", "..#.."),
    East: R("..#..", "...#.", "#####", "...#.", "..#.."), West: R("..#..", ".#...", "#####", ".#...", "..#.."),
  };
  const ICONS = [["笑臉", "Happy"], ["哭臉", "Sad"], ["愛心", "Heart"], ["打勾", "Yes"], ["打叉", "No"], ["正方形", "Square"], ["箭頭 上", "North"], ["箭頭 下", "South"], ["箭頭 右", "East"], ["箭頭 左", "West"]];
  const ICON_IMG = {};
  function iconThumb(pat) {
    if (ICON_IMG[pat]) return ICON_IMG[pat];
    const cv = document.createElement("canvas"); cv.width = cv.height = 30; const g = cv.getContext("2d");
    g.fillStyle = "#1b2b3a"; g.fillRect(0, 0, 30, 30);
    for (let i = 0; i < 25; i++) { g.fillStyle = pat[i] === "#" ? "#ff4d4d" : "#33485c"; g.fillRect(2 + (i % 5) * 5.4, 2 + Math.floor(i / 5) * 5.4, 4.4, 4.4); }
    return (ICON_IMG[pat] = cv.toDataURL());
  }

  // ---------------- 聲音（平板發聲） ----------------
  const NOTES = [["Do", 262], ["Re", 294], ["Mi", 330], ["Fa", 349], ["Sol", 392], ["La", 440], ["Si", 494], ["高音 Do", 523]];
  let ac = null;
  const audio = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (ac && ac.state === "suspended") ac.resume(); return ac; };
  function tone(f1, f2, dur, type = "triangle", vol = 0.22, delay = 0) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, vol, freq, delay = 0) {
    const a = audio(); if (!a) return;
    const buf = a.createBuffer(1, Math.max(1, Math.floor(a.sampleRate * dur)), a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    f.type = "lowpass"; f.frequency.value = freq; g.gain.value = vol; s.buffer = buf; s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + delay);
  }
  const FX = {
    ding: () => { tone(1320, 1320, 0.25, "sine", 0.25); tone(1980, 1980, 0.3, "sine", 0.12, 0.02); },
    cheer: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.18, "square", 0.08, i * 0.08)); noise(0.8, 0.12, 2400, 0.1); },
    oops: () => tone(440, 180, 0.45, "sawtooth", 0.12),
    beep: () => tone(880, 880, 0.12, "square", 0.1),
    grab: () => { tone(300, 120, 0.18, "square", 0.12); noise(0.1, 0.2, 1200); },
    horn: () => { tone(392, 392, 0.35, "sawtooth", 0.1); tone(494, 494, 0.35, "sawtooth", 0.08); },
  };
  const FXS = [["叮", "ding"], ["歡呼", "cheer"], ["哎呀", "oops"], ["嗶", "beep"], ["夾到了", "grab"], ["喇叭", "horn"]];

  // ================= 控制台（學生自己拉按鈕） =================
  const PAL = ["#e74c3c", "#e67e22", "#f1c40f", "#27ae60", "#16a085", "#2980b9", "#8e44ad", "#7f8c8d"];
  let panel = { next: 1, buttons: [] };   // { id, label, color, c, r, w }
  let editing = false, selId = null;
  const held = new Set();
  const byId = (id) => panel.buttons.find((b) => b.id === id);
  function cellsOf(b) { const out = []; for (let k = 0; k < b.w; k++) out.push(`${b.c + k},${b.r}`); return out; }
  function freeAt(c, r, w, ignore) {
    if (c < 0 || r < 0 || r >= ROWS || c + w > COLS) return false;
    const need = []; for (let k = 0; k < w; k++) need.push(`${c + k},${r}`);
    return !panel.buttons.some((b) => b.id !== ignore && cellsOf(b).some((x) => need.includes(x)));
  }
  function btnOptions() {
    const list = panel.buttons.slice().sort((a, b) => a.r - b.r || a.c - b.c).map((b) => [b.label || "（沒名字）", b.id]);
    list.push(["（沒有按鈕）", "none"]);
    return list;
  }
  // 按鈕改名、刪除後，積木上的下拉選單跟著更新
  function refreshBtnFields(deletedId) {
    if (!ws) return;
    for (const blk of ws.getAllBlocks(false)) {
      const f = blk.getField("BTN"); if (!f) continue;
      let v = f.getValue();
      if (v === deletedId || !btnOptions().some((o) => o[1] === v)) { v = "none"; }
      try { f.getOptions(false); f.setValue(v); f.doValueUpdate_(v); f.forceRerender(); } catch (e) { console.warn(e); }
    }
  }
  function countUses(id) { return ws ? ws.getAllBlocks(false).filter((b) => b.getField("BTN") && b.getFieldValue("BTN") === id).length : 0; }

  function renderPanel() {
    const g = $("grid"); g.innerHTML = "";
    $("padbox").classList.toggle("editing", editing);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const d = document.createElement("div"); d.className = "cell"; d.dataset.c = c; d.dataset.r = r;
      d.style.gridColumn = c + 1; d.style.gridRow = r + 1; g.appendChild(d);
    }
    for (const b of panel.buttons) {
      const el = document.createElement("button");
      el.className = "pb" + (b.id === selId ? " sel" : "") + (held.has(b.id) ? " down" : "");
      el.textContent = b.label || "（沒名字）"; el.style.background = b.color; el.dataset.id = b.id;
      el.style.gridColumn = `${b.c + 1} / span ${b.w}`; el.style.gridRow = b.r + 1;
      g.appendChild(el);
    }
    if (!panel.buttons.length) {
      const e = document.createElement("div"); e.className = "empty";
      e.textContent = editing ? "把上面的顏色拖到格子裡，就多一個按鈕" : "還沒有按鈕：按右上角「編輯按鈕」，自己拉按鈕";
      g.appendChild(e);
    }
    renderEditor();
  }
  function renderEditor() {
    const b = editing && selId ? byId(selId) : null;
    $("editor").hidden = !b; if (!b) return;
    if (document.activeElement !== $("edName")) $("edName").value = b.label;
    $("edColors").querySelectorAll(".sw").forEach((s) => s.classList.toggle("on", s.dataset.col === b.color));
    $("edW1").classList.toggle("on", b.w === 1); $("edW2").classList.toggle("on", b.w === 2);
  }
  function panelChanged() { renderPanel(); refreshBtnFields(); save(); }
  function addButton(c, r, color) {
    if (!freeAt(c, r, 1)) return;
    const n = panel.next++;
    const b = { id: "b" + n, label: "按鈕" + n, color, c, r, w: 1 };
    panel.buttons.push(b); selId = b.id; panelChanged();
    setTimeout(() => { $("edName").focus(); $("edName").select(); }, 30);
  }
  function deleteButton(id) {
    const n = countUses(id);
    if (n && !confirm(`有 ${n} 塊積木用到這個按鈕，刪掉後那些積木會變成「（沒有按鈕）」。要刪嗎？`)) return;
    panel.buttons = panel.buttons.filter((b) => b.id !== id);
    if (selId === id) selId = null;
    renderPanel(); refreshBtnFields(id); save();
  }

  // 拖曳：從調色盤拉新按鈕、在格子之間搬按鈕、拖到垃圾桶刪除
  let drag = null;
  function dropTarget(x, y) {
    const el = document.elementFromPoint(x, y);
    if (!el) return null;
    if (el.closest("#trash")) return { trash: true, el: $("trash") };
    const cell = el.closest(".cell");
    if (cell) return { c: Number(cell.dataset.c), r: Number(cell.dataset.r), el: cell };
    const pb = el.closest(".pb");   // 拖到別的按鈕上：用它的位置
    if (pb) { const b = byId(pb.dataset.id); if (b) { const cell2 = $("grid").querySelector(`.cell[data-c="${b.c}"][data-r="${b.r}"]`); return { c: b.c, r: b.r, el: cell2, onBtn: b.id }; } }
    return null;
  }
  function startDrag(e, kind, data) {
    e.preventDefault();
    const gh = document.createElement("div"); gh.className = "ghost";
    gh.style.background = data.color; gh.textContent = data.label || "";
    gh.style.left = e.clientX + "px"; gh.style.top = e.clientY + "px"; gh.hidden = true;
    document.body.appendChild(gh);
    drag = { kind, data, gh, x0: e.clientX, y0: e.clientY, moved: false, hot: null };
  }
  window.addEventListener("pointermove", (e) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 6) { drag.moved = true; drag.gh.hidden = false; }
    if (!drag.moved) return;
    drag.gh.style.left = e.clientX + "px"; drag.gh.style.top = e.clientY + "px";
    const t = dropTarget(e.clientX, e.clientY);
    if (drag.hot) drag.hot.classList.remove("drop");
    drag.hot = t && t.el ? t.el : null; if (drag.hot) drag.hot.classList.add("drop");
  });
  window.addEventListener("pointerup", (e) => {
    if (!drag) return;
    const d = drag; drag = null; d.gh.remove(); if (d.hot) d.hot.classList.remove("drop");
    if (!d.moved) { if (d.kind === "move") { selId = d.data.id; renderPanel(); } return; }
    const t = dropTarget(e.clientX, e.clientY); if (!t) return;
    if (d.kind === "new") { if (!t.trash) addButton(t.c, t.r, d.data.color); return; }
    const b = byId(d.data.id); if (!b) return;
    if (t.trash) { deleteButton(b.id); return; }
    if (t.onBtn && t.onBtn !== b.id) {   // 兩個按鈕交換位置
      const o = byId(t.onBtn), bc = b.c, br = b.r;
      if (o.w === b.w) { b.c = o.c; b.r = o.r; o.c = bc; o.r = br; selId = b.id; panelChanged(); }
      return;
    }
    if (freeAt(t.c, t.r, b.w, b.id)) { b.c = t.c; b.r = t.r; selId = b.id; panelChanged(); }
    else if (b.w === 2 && freeAt(t.c - 1, t.r, 2, b.id)) { b.c = t.c - 1; b.r = t.r; selId = b.id; panelChanged(); }
  });

  // 遊玩：按下、放開、按住
  function press(id) {
    if (held.has(id)) return;
    held.add(id); markBtn(id, true);
    fire(`btn:${id}:down`);
    startHold(id);
  }
  function release(id) {
    if (!held.has(id)) return;
    held.delete(id); markBtn(id, false);
    fire(`btn:${id}:up`);
  }
  function markBtn(id, on) { const el = $("grid").querySelector(`.pb[data-id="${id}"]`); if (el) el.classList.toggle("down", on); }
  function initPanel() {
    const chips = $("chips");
    PAL.forEach((col) => {
      const ch = document.createElement("button"); ch.className = "chip"; ch.style.background = col; ch.textContent = "+";
      ch.addEventListener("pointerdown", (e) => startDrag(e, "new", { color: col, label: "新按鈕" }));
      ch.addEventListener("click", () => {   // 點一下：放到第一個空格
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (freeAt(c, r, 1)) return addButton(c, r, col);
      });
      chips.appendChild(ch);
      const sw = document.createElement("span"); sw.className = "sw"; sw.style.background = col; sw.dataset.col = col;
      sw.onclick = () => { const b = byId(selId); if (b) { b.color = col; panelChanged(); } };
      $("edColors").appendChild(sw);
    });
    $("grid").addEventListener("pointerdown", (e) => {
      const pb = e.target.closest(".pb"); if (!pb) return;
      const b = byId(pb.dataset.id); if (!b) return;
      if (editing) { startDrag(e, "move", b); return; }
      e.preventDefault(); try { pb.setPointerCapture(e.pointerId); } catch (er) {}
      press(b.id);
      const up = () => { release(b.id); pb.removeEventListener("pointerup", up); pb.removeEventListener("pointercancel", up); };
      pb.addEventListener("pointerup", up); pb.addEventListener("pointercancel", up);
    });
    $("grid").addEventListener("contextmenu", (e) => e.preventDefault());
    $("editBtn").onclick = () => {
      editing = !editing; if (!editing) selId = null;
      held.forEach((id) => release(id));
      $("editBtn").textContent = editing ? "編輯完成" : "編輯按鈕"; $("editBtn").classList.toggle("on", editing);
      $("palette").hidden = !editing; renderPanel();
    };
    $("edName").addEventListener("input", (e) => { const b = byId(selId); if (b) { b.label = e.target.value.trim().slice(0, 6); renderPanel(); refreshBtnFields(); save(); } });
    $("edW1").onclick = () => { const b = byId(selId); if (b) { b.w = 1; panelChanged(); } };
    $("edW2").onclick = () => {
      const b = byId(selId); if (!b) return;
      if (freeAt(b.c, b.r, 2, b.id)) b.w = 2; else if (freeAt(b.c - 1, b.r, 2, b.id)) { b.c -= 1; b.w = 2; } else { alert("旁邊沒有空格，先把旁邊的按鈕搬開"); return; }
      panelChanged();
    };
    $("edDel").onclick = () => { if (selId) deleteButton(selId); };
    $("edOk").onclick = () => { selId = null; renderPanel(); };
  }

  // ================= 硬體：送到接收端，同時更新模擬圖 =================
  const hw = { servo: [90, 90, 90, 90, 90, 90, 90, 90], spin: [0, 0, 0, 0, 0, 0, 0, 0], motor: [0, 0, 0] };
  let sent = {};
  const clampI = (v, a, b) => Math.max(a, Math.min(b, Math.round(Number(v) || 0)));
  function out(key, word) { if (sent[key] === word) return; sent[key] = word; MBRun.write(word); }
  function setServo(n, a) { n = clampI(n, 0, 7); a = clampI(a, 0, 180); hw.servo[n] = a; hw.spin[n] = 0; out("S" + n, `J${n},${a}`); }
  function setSpin(n, s) { n = clampI(n, 0, 7); s = clampI(s, -100, 100); hw.spin[n] = s; out("S" + n, `W${n},${s}`); }
  function setMotor(n, s) { n = clampI(n, 1, 2); s = clampI(s, -100, 100); hw.motor[n] = s; out("M" + n, `M${n},${s}`); }
  function stopAll() {
    hw.motor[1] = hw.motor[2] = 0; hw.spin.fill(0);
    sent = {}; MBRun.write("MS");
  }
  // 低年級積木用的角度與速度（和 pxt-kdarm 擴展的預設值一樣）
  const DEF = { up: 45, down: 90, close: 80, open: 0, turn: 30, car: 50 };
  let cfg = Object.assign({}, DEF);

  // ================= 積木 =================
  const st = (type, msg, args, colour, tip) => ({ type, message0: msg, args0: args || [], previousStatement: null, nextStatement: null, inputsInline: true, colour, tooltip: tip || "" });
  const hat = (type, msg, args, colour, tip) => ({ type, message0: msg, args0: args || [], message1: "%1", args1: [{ type: "input_statement", name: "DO" }], colour, tooltip: tip || "" });
  const rep = (type, msg, args, colour, out, tip) => ({ type, message0: msg, args0: args || [], output: out || "Number", inputsInline: true, colour, tooltip: tip || "" });
  const num = (name) => ({ type: "input_value", name, check: "Number" });
  const BTN = { type: "field_dropdown", name: "BTN", options: btnOptions };
  const SERVOS = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => ["S" + n, String(n)]);
  function defs() {
    return [
      hat("ac_start", "當啟動時", [], C.basic),
      hat("ac_forever", "重複無限次", [], C.basic),
      st("mb_icon", "顯示 圖示 %1", [{ type: "field_dropdown", name: "I", options: () => ICONS.map(([n, k]) => [{ src: iconThumb(ICON[k]), width: 30, height: 30, alt: n }, k]) }], C.basic),
      st("mb_number", "顯示 數字 %1", [num("N")], C.basic),
      st("mb_clear", "清空 畫面", [], C.basic),
      st("mb_pause", "暫停 %1 毫秒", [num("MS")], C.basic),
      // 控制台
      hat("pad_on", "當控制台按鈕 %1 被 %2", [BTN, { type: "field_dropdown", name: "ACT", options: [["按下", "down"], ["放開", "up"]] }], C.pad, "按下去的那一下、或手放開的那一下，執行一次"),
      hat("pad_hold", "當控制台按鈕 %1 按住時（一直重複）", [BTN], C.pad, "手按著不放，就每 0.1 秒執行一次"),
      rep("pad_held", "控制台按鈕 %1 被按住", [BTN], C.pad, "Boolean"),
      // 輸入
      hat("mb_button", "當 micro:bit 按鈕 %1 被按下", [{ type: "field_dropdown", name: "B", options: [["A", "A"], ["B", "B"], ["A+B", "AB"]] }], C.input),
      rep("s_sonar", "超音波距離（公分）", [], C.input, "Number", "超音波接 P15，量不到是 0"),
      // 一般版：自己拼
      st("g_servo", "伺服馬達 %1 轉到 %2 度", [{ type: "field_dropdown", name: "N", options: SERVOS }, num("A")], C.arm, "180° 伺服馬達：0～180 度。S0 手臂、S2 夾爪"),
      st("g_spin", "連續旋轉伺服馬達 %1 速度 %2", [{ type: "field_dropdown", name: "N", options: SERVOS }, num("V")], C.arm, "-100～100，0 是停。S1 轉台"),
      rep("g_angle", "伺服馬達 %1 目前角度", [{ type: "field_dropdown", name: "N", options: SERVOS }], C.arm, "Number"),
      st("g_motor", "馬達 %1 速度 %2", [{ type: "field_dropdown", name: "N", options: [["M1", "1"], ["M2", "2"]] }, num("V")], C.car, "-100～100，0 是停。M1 左輪、M2 右輪"),
      st("g_stop", "全部馬達停止", [], C.arm, "M1、M2 和轉台都停下來"),
      // 低年級：一塊做完
      st("e_turn", "轉台 %1", [{ type: "field_dropdown", name: "D", options: [["左轉", "L"], ["右轉", "R"], ["停止", "S"]] }], C.arm),
      st("e_lift", "手臂 %1", [{ type: "field_dropdown", name: "P", options: [["抬起", "U"], ["放下", "D"]] }], C.arm),
      st("e_step", "手臂慢慢 %1 一點", [{ type: "field_dropdown", name: "P", options: [["抬起", "U"], ["放下", "D"]] }], C.arm, "放在「按住時」裡面，手臂就會慢慢動"),
      st("e_grip", "夾爪 %1", [{ type: "field_dropdown", name: "G", options: [["夾緊", "C"], ["放開", "O"]] }], C.arm),
      st("e_pick", "夾取一次", [], C.arm, "放開 → 放下手臂 → 夾緊 → 抬起"),
      st("e_car", "車子 %1", [{ type: "field_dropdown", name: "M", options: [["前進", "F"], ["後退", "B"], ["左轉", "L"], ["右轉", "R"], ["停止", "S"]] }], C.car),
      st("e_carfor", "車子 %1 走 %2 毫秒後停下", [{ type: "field_dropdown", name: "M", options: [["前進", "F"], ["後退", "B"], ["左轉", "L"], ["右轉", "R"]] }, num("MS")], C.car),
      st("e_setlift", "設定手臂角度 抬起 %1 放下 %2", [num("U"), num("D")], C.set, "每台裝起來不太一樣，試一試再改"),
      st("e_setgrip", "設定夾爪角度 夾緊 %1 放開 %2", [num("C"), num("O")], C.set, "夾太緊伺服馬達會發燙，夾住就好"),
      st("e_setspeed", "設定速度 轉台 %1 車子 %2", [num("T"), num("V")], C.set, "0～100"),
      // 平板
      st("snd_note", "平板播放 %1 %2 拍", [{ type: "field_dropdown", name: "N", options: NOTES.map(([n, f]) => [n, String(f)]) }, { type: "field_dropdown", name: "BT", options: [["1", "1"], ["1/2", "0.5"], ["2", "2"]] }], C.sound),
      st("snd_fx", "平板播放音效 %1", [{ type: "field_dropdown", name: "F", options: FXS }], C.sound),
    ];
  }
  function generators(G, O) {
    const f = G.forBlock, v = (b, n, d) => G.valueToCode(b, n, O.NONE) || d || "0", body = (b) => G.statementToCode(b, "DO");
    const S = JSON.stringify;
    f.ac_start = (b) => `api.on("start", async () => {\n${body(b)}});\n`;
    f.ac_forever = (b) => `api.forever(async () => {\n${body(b)}});\n`;
    f.pad_on = (b) => `api.on(${S("btn:" + b.getFieldValue("BTN") + ":" + b.getFieldValue("ACT"))}, async () => {\n${body(b)}});\n`;
    f.pad_hold = (b) => `api.hold(${S(b.getFieldValue("BTN"))}, async () => {\n${body(b)}});\n`;
    f.pad_held = (b) => [`api.held(${S(b.getFieldValue("BTN"))})`, O.FUNCTION_CALL];
    f.mb_button = (b) => `api.on(${S("mb:" + b.getFieldValue("B"))}, async () => {\n${body(b)}});\n`;
    f.mb_icon = (b) => `await api.icon(${S(b.getFieldValue("I"))});\n`;
    f.mb_number = (b) => `await api.show(${v(b, "N")});\n`;
    f.mb_clear = () => `api.clear();\n`;
    f.mb_pause = (b) => `await api.pause(${v(b, "MS")});\n`;
    f.s_sonar = () => [`api.sonar()`, O.FUNCTION_CALL];
    f.g_servo = (b) => `api.servo(${Number(b.getFieldValue("N"))}, ${v(b, "A")});\n`;
    f.g_spin = (b) => `api.spin(${Number(b.getFieldValue("N"))}, ${v(b, "V")});\n`;
    f.g_angle = (b) => [`api.angle(${Number(b.getFieldValue("N"))})`, O.FUNCTION_CALL];
    f.g_motor = (b) => `api.motor(${Number(b.getFieldValue("N"))}, ${v(b, "V")});\n`;
    f.g_stop = () => `api.stopAll();\n`;
    f.e_turn = (b) => `api.turn(${S(b.getFieldValue("D"))});\n`;
    f.e_lift = (b) => `api.lift(${S(b.getFieldValue("P"))});\n`;
    f.e_step = (b) => `api.liftStep(${S(b.getFieldValue("P"))});\n`;
    f.e_grip = (b) => `api.grip(${S(b.getFieldValue("G"))});\n`;
    f.e_pick = () => `await api.pick();\n`;
    f.e_car = (b) => `api.car(${S(b.getFieldValue("M"))});\n`;
    f.e_carfor = (b) => `await api.carFor(${S(b.getFieldValue("M"))}, ${v(b, "MS")});\n`;
    f.e_setlift = (b) => `api.setLift(${v(b, "U")}, ${v(b, "D")});\n`;
    f.e_setgrip = (b) => `api.setGrip(${v(b, "C")}, ${v(b, "O")});\n`;
    f.e_setspeed = (b) => `api.setSpeed(${v(b, "T")}, ${v(b, "V")});\n`;
    f.snd_note = (b) => `await api.note(${Number(b.getFieldValue("N"))}, ${Number(b.getFieldValue("BT"))});\n`;
    f.snd_fx = (b) => `api.fx(${S(b.getFieldValue("F"))});\n`;
    f.math_random_int = (b) => [`api.randint(${v(b, "FROM")}, ${v(b, "TO")})`, O.FUNCTION_CALL];
    G.INFINITE_LOOP_TRAP = "await api.tick();\n";
    G.addReservedWords("api");
  }
  function code(ws) {
    const G = javascript.javascriptGenerator; G.init(ws); const parts = [];
    for (const b of ws.getTopBlocks(true)) {
      if (!b.isEnabled() || b.isInsertionMarker()) continue;
      if (b.getInput("DO") && /^(ac_|pad_|mb_)/.test(b.type)) parts.push(G.blockToCode(b));
    }
    return G.finish(parts.join("\n"));
  }

  // ---------------- 工具箱 ----------------
  const B = (type, inputs, fields) => ({ kind: "block", type, inputs, fields });
  const N = (n) => ({ shadow: { type: "math_number", fields: { NUM: n } } });
  const ARM = EASY
    ? [B("e_turn"), B("e_turn", null, { D: "S" }), B("e_lift"), B("e_lift", null, { P: "D" }), B("e_step"), B("e_grip"), B("e_grip", null, { G: "O" }), B("e_pick")]
    : [B("g_servo", { A: N(90) }, { N: "0" }), B("g_servo", { A: N(80) }, { N: "2" }), B("g_spin", { V: N(30) }, { N: "1" }), B("g_spin", { V: N(0) }, { N: "1" }), B("g_angle", null, { N: "0" }), B("g_stop")];
  const CARB = EASY
    ? [B("e_car"), B("e_car", null, { M: "S" }), B("e_carfor", { MS: N(1000) })]
    : [B("g_motor", { V: N(50) }, { N: "1" }), B("g_motor", { V: N(50) }, { N: "2" }), B("g_motor", { V: N(0) }, { N: "1" }), B("g_stop")];
  const SETB = [B("e_setlift", { U: N(45), D: N(90) }), B("e_setgrip", { C: N(80), O: N(0) }), B("e_setspeed", { T: N(30), V: N(50) })];
  const TOOLBOX = { kind: "categoryToolbox", contents: [
    { kind: "category", name: "控制台", colour: C.pad, contents: [B("pad_on"), B("pad_on", null, { ACT: "up" }), B("pad_hold"), B("pad_held")] },
    { kind: "category", name: "基本", colour: C.basic, contents: [B("ac_start"), B("ac_forever"), B("mb_icon"), B("mb_number", { N: N(0) }), B("mb_clear"), B("mb_pause", { MS: N(500) })] },
    { kind: "category", name: "夾爪手臂", colour: C.arm, contents: ARM },
    ...(CAR ? [{ kind: "category", name: "車子", colour: C.car, contents: CARB }] : []),
    ...(EASY ? [{ kind: "category", name: "調整", colour: C.set, contents: SETB }] : []),
    { kind: "category", name: "輸入", colour: C.input, contents: [B("mb_button"), B("s_sonar")] },
    { kind: "category", name: "平板音效", colour: C.sound, contents: [B("snd_fx"), B("snd_note")] },
    { kind: "category", name: "邏輯", colour: C.logic, contents: [B("controls_if"), { kind: "block", type: "controls_if", extraState: { hasElse: true } }, B("logic_compare", { A: N(0), B: N(0) }), B("logic_operation"), B("logic_negate"), B("logic_boolean")] },
    { kind: "category", name: "迴圈", colour: C.loops, contents: [B("controls_repeat_ext", { TIMES: N(4) }), B("controls_whileUntil")] },
    { kind: "category", name: "變數", colour: C.vars, custom: "VARIABLE" },
    { kind: "category", name: "數學", colour: C.math, contents: [B("math_number"), B("math_arithmetic", { A: N(0), B: N(0) }), B("math_random_int", { FROM: N(0), TO: N(10) }), B("math_constrain", { VALUE: N(0), LOW: N(0), HIGH: N(180) })] },
  ] };

  // ---------------- 參考解答（控制台 + 積木） ----------------
  const pb = (id, label, color, c, r, w) => ({ id, label, color, c, r, w: w || 1 });
  const ANS_PANEL = ROUTE
    ? { next: 4, buttons: [pb("b1", "出發", "#27ae60", 0, 0, 2), pb("b2", "停", "#e74c3c", 2, 0, 2), pb("b3", "回家", "#2980b9", 0, 1, 2)] }
    : CAR
    ? { next: 13, buttons: [pb("b1", "前進", "#27ae60", 1, 0), pb("b2", "左", "#27ae60", 0, 1), pb("b3", "右", "#27ae60", 2, 1), pb("b4", "後退", "#27ae60", 1, 2),
        pb("b5", "抬起", "#2980b9", 3, 0), pb("b6", "放下", "#2980b9", 3, 1), pb("b7", "夾緊", "#e74c3c", 3, 2), pb("b8", "放開", "#e67e22", 3, 3),
        pb("b9", "轉台左", "#8e44ad", 0, 3), pb("b10", "轉台右", "#8e44ad", 1, 3), pb("b11", "喇叭", "#f1c40f", 2, 3), pb("b12", "停", "#7f8c8d", 1, 1)] }
    : { next: 7, buttons: [pb("b1", "抬起", "#2980b9", 1, 0), pb("b2", "左轉", "#8e44ad", 0, 1), pb("b3", "右轉", "#8e44ad", 2, 1), pb("b4", "放下", "#2980b9", 1, 2),
        pb("b5", "夾緊", "#e74c3c", 3, 0, 1), pb("b6", "放開", "#e67e22", 3, 2, 1)] };
  const X = (inner) => `<xml xmlns="https://developers.google.com/blockly/xml">${inner}</xml>`;
  const nv = (n) => `<shadow type="math_number"><field name="NUM">${n}</field></shadow>`;
  const chain = (...xs) => xs.flat().filter(Boolean).reduceRight((acc, x) => acc ? x.replace(/<\/block>$/, `<next>${acc}</next></block>`) : x, "");
  const fb = (type, fields, values) => `<block type="${type}">${Object.entries(fields || {}).map(([k, v]) => `<field name="${k}">${v}</field>`).join("")}${Object.entries(values || {}).map(([k, v]) => `<value name="${k}">${nv(v)}</value>`).join("")}</block>`;
  let ay = 20;
  const top = (type, fields, inner) => { const y = ay; ay += 40 + 46 * Math.max(1, (inner.match(/<block /g) || []).length); return `<block type="${type}" x="20" y="${y}">${Object.entries(fields).map(([k, v]) => `<field name="${k}">${v}</field>`).join("")}<statement name="DO">${inner}</statement></block>`; };
  const on = (id, act, inner) => top("pad_on", { BTN: id, ACT: act }, inner);
  const hold = (id, inner) => top("pad_hold", { BTN: id }, inner);
  function answers() {
    ay = 20;
    const fx = (k) => fb("snd_fx", { F: k });
    if (ROUTE) {
      // 路線：前進到貨物 → 夾取 → 右轉 → 前進到放貨區 → 放開 → 歡呼
      const stopAll = EASY ? [fb("e_car", { M: "S" }), fb("e_turn", { D: "S" })] : fb("g_stop");
      const go = (m, ms) => EASY ? fb("e_carfor", { M: m }, { MS: ms })
        : [fb("g_motor", { N: "1" }, { V: { F: 50, B: -50, L: 0, R: 50 }[m] }), fb("g_motor", { N: "2" }, { V: { F: 50, B: -50, L: 50, R: 0 }[m] }), fb("mb_pause", {}, { MS: ms }), fb("g_stop")];
      const grab = EASY ? fb("e_pick") : [fb("g_servo", { N: "2" }, { A: 0 }), fb("g_servo", { N: "0" }, { A: 90 }), fb("mb_pause", {}, { MS: 800 }), fb("g_servo", { N: "2" }, { A: 80 }), fb("mb_pause", {}, { MS: 600 }), fb("g_servo", { N: "0" }, { A: 45 }), fb("mb_pause", {}, { MS: 800 })];
      const drop = EASY ? [fb("e_lift", { P: "D" }), fb("mb_pause", {}, { MS: 800 }), fb("e_grip", { G: "O" })] : [fb("g_servo", { N: "0" }, { A: 90 }), fb("mb_pause", {}, { MS: 800 }), fb("g_servo", { N: "2" }, { A: 0 })];
      const parts = [
        top("ac_start", {}, chain(EASY ? fb("e_lift", { P: "U" }) : fb("g_servo", { N: "0" }, { A: 45 }), fb("mb_icon", { I: "North" }))),
        on("b1", "down", chain(go("F", 1500), grab, go("R", 700), go("F", 1000), drop, fx("cheer"))),
        on("b2", "down", chain(stopAll)),
        on("b3", "down", chain(go("B", 1000), go("L", 700), go("B", 1500))),
      ];
      return X(parts.join(""));
    }
    if (EASY) {
      const arm = [
        top("ac_start", {}, chain(fb("e_setlift", {}, { U: 45, D: 90 }), fb("e_lift", { P: "D" }), fb("e_grip", { G: "O" }), fb("mb_icon", { I: "Happy" }))),
        hold(CAR ? "b5" : "b1", fb("e_step", { P: "U" })), hold(CAR ? "b6" : "b4", fb("e_step", { P: "D" })),
        on(CAR ? "b9" : "b2", "down", fb("e_turn", { D: "L" })), on(CAR ? "b9" : "b2", "up", fb("e_turn", { D: "S" })),
        on(CAR ? "b10" : "b3", "down", fb("e_turn", { D: "R" })), on(CAR ? "b10" : "b3", "up", fb("e_turn", { D: "S" })),
        on(CAR ? "b7" : "b5", "down", chain(fb("e_grip", { G: "C" }), fx("grab"))), on(CAR ? "b8" : "b6", "down", fb("e_grip", { G: "O" })),
      ];
      const car = CAR ? [["b1", "F"], ["b2", "L"], ["b3", "R"], ["b4", "B"]].map(([id, m]) => on(id, "down", fb("e_car", { M: m })) + on(id, "up", fb("e_car", { M: "S" })))
        .concat([on("b11", "down", fx("horn")), on("b12", "down", chain(fb("e_car", { M: "S" }), fb("e_turn", { D: "S" })))]) : [];
      return X(arm.join("") + car.join(""));
    }
    const V = `<variables><variable id="ang">手臂角度</variable></variables>`;
    const getA = `<block type="variables_get"><field name="VAR" id="ang">手臂角度</field></block>`;
    const setA = (n) => `<block type="variables_set"><field name="VAR" id="ang">手臂角度</field><value name="VALUE">${nv(n)}</value></block>`;
    const chg = (d) => `<block type="math_change"><field name="VAR" id="ang">手臂角度</field><value name="DELTA">${nv(d)}</value></block>`;
    const lim = `<block type="variables_set"><field name="VAR" id="ang">手臂角度</field><value name="VALUE"><block type="math_constrain"><value name="VALUE">${nv(0)}${getA}</value><value name="LOW">${nv(30)}</value><value name="HIGH">${nv(110)}</value></block></value></block>`;
    const servoA = `<block type="g_servo"><field name="N">0</field><value name="A">${nv(90)}${getA}</value></block>`;
    const sp = (n, s) => fb("g_spin", { N: n }, { V: s }), sv = (n, a) => fb("g_servo", { N: n }, { A: a }), mo = (n, s) => fb("g_motor", { N: n }, { V: s });
    const parts = [
      top("ac_start", {}, chain(setA(90), servoA, sv(2, 0), fb("mb_icon", { I: "Happy" }))),
      hold(CAR ? "b5" : "b1", chain(chg(-3), lim, servoA)), hold(CAR ? "b6" : "b4", chain(chg(3), lim, servoA)),
      on(CAR ? "b9" : "b2", "down", sp(1, -30)), on(CAR ? "b9" : "b2", "up", sp(1, 0)),
      on(CAR ? "b10" : "b3", "down", sp(1, 30)), on(CAR ? "b10" : "b3", "up", sp(1, 0)),
      on(CAR ? "b7" : "b5", "down", chain(sv(2, 80), fx("grab"))), on(CAR ? "b8" : "b6", "down", sv(2, 0)),
    ];
    if (CAR) {
      for (const [id, l, r] of [["b1", 50, 50], ["b2", 0, 50], ["b3", 50, 0], ["b4", -50, -50]]) parts.push(on(id, "down", chain(mo(1, l), mo(2, r))), on(id, "up", chain(mo(1, 0), mo(2, 0))));
      parts.push(on("b11", "down", fx("horn")), on("b12", "down", fb("g_stop")));
    }
    return X(V + parts.join(""));
  }

  // ================= 執行 =================
  const sens = { sonar: 30 };
  class Stop extends Error {}
  const run = { id: 0, handlers: {}, holds: {}, loops: [], sonar: false };
  const leds = new Array(25).fill(0);
  function draw() { MBRun.setLeds(leds); renderLeds(); }
  function setPat(p) { for (let i = 0; i < 25; i++) leds[i] = p[i] === "#" ? 255 : 0; draw(); }
  function fire(key) { (run.handlers[key] || []).forEach((h) => h()); }
  function startHold(id) {
    const rid = run.id;
    for (const fn of run.holds[id] || []) {
      (async () => {
        while (held.has(id) && rid === run.id) { await fn(); await new Promise((r) => setTimeout(r, 100)); }
      })().catch((e) => { if (!(e instanceof Stop)) fail(e); });
    }
  }
  function fail(e) { $("err").hidden = false; $("err").textContent = "程式出錯了：" + ((e && e.message) || e); console.error(e); }
  function makeApi(id) {
    const alive = () => { if (id !== run.id) throw new Stop(); };
    const sleep = (ms) => new Promise((res, rej) => setTimeout(() => (id === run.id ? res() : rej(new Stop())), Math.max(0, ms)));
    const call = (fn) => fn().catch((e) => { if (!(e instanceof Stop)) fail(e); });
    const D = { L: -1, R: 1, S: 0 };
    const api = {
      on(key, fn) { (run.handlers[key] = run.handlers[key] || []).push(() => call(fn)); },
      hold(btn, fn) { (run.holds[btn] = run.holds[btn] || []).push(async () => { alive(); await fn(); }); },
      held: (btn) => held.has(btn),
      forever(fn) { run.loops.push(async () => { while (true) { alive(); await fn(); await sleep(20); } }); },
      async tick() { alive(); await sleep(0); },
      async pause(ms) { alive(); await sleep(Number(ms) || 0); },
      async icon(k) { alive(); setPat(ICON[k] || ""); await sleep(300); },
      async show(t) {
        alive(); const s = String(Math.round(Number(t) * 100) / 100), ms = Math.max(1, s.length) * 700 + 300;
        MBRun.scroll(s, ms); $("ledText").textContent = s; await sleep(ms); $("ledText").textContent = ""; },
      clear() { leds.fill(0); draw(); },
      sonar() { if (!run.sonar) { run.sonar = true; MBRun.write("OU150"); } return sens.sonar; },
      // 一般版
      servo(n, a) { alive(); setServo(n, a); },
      spin(n, s) { alive(); setSpin(n, s); },
      angle: (n) => hw.servo[clampI(n, 0, 7)],
      motor(n, s) { alive(); setMotor(n, s); },
      stopAll() { alive(); stopAll(); },
      // 低年級
      turn(d) { alive(); setSpin(1, (D[d] || 0) * cfg.turn); },
      lift(p) { alive(); setServo(0, p === "U" ? cfg.up : cfg.down); },
      liftStep(p) {
        alive(); const lo = Math.min(cfg.up, cfg.down), hi = Math.max(cfg.up, cfg.down);
        const to = p === "U" ? cfg.up : cfg.down, step = to > hw.servo[0] ? 3 : -3;
        setServo(0, Math.max(lo, Math.min(hi, hw.servo[0] + step)));
      },
      grip(g) { alive(); setServo(2, g === "C" ? cfg.close : cfg.open); },
      async pick() { api.grip("O"); api.lift("D"); await sleep(800); api.grip("C"); await sleep(600); api.lift("U"); await sleep(800); },
      car(m) {
        alive(); const s = cfg.car;
        const [l, r] = { F: [s, s], B: [-s, -s], L: [0, s], R: [s, 0], S: [0, 0] }[m] || [0, 0];
        setMotor(1, l); setMotor(2, r);
      },
      async carFor(m, ms) { api.car(m); await sleep(Number(ms) || 0); api.car("S"); },
      setLift(u, d) { cfg.up = clampI(u, 0, 180); cfg.down = clampI(d, 0, 180); },
      setGrip(c, o) { cfg.close = clampI(c, 0, 180); cfg.open = clampI(o, 0, 180); },
      setSpeed(t, v) { cfg.turn = clampI(t, 0, 100); cfg.car = clampI(v, 0, 100); },
      async note(f, beats) { alive(); tone(f, f, Math.max(0.12, beats * 0.5 * 0.9)); await sleep(beats * 500); },
      fx(k) { (FX[k] || FX.ding)(); },
      randint: (a, b) => { a = Math.round(a); b = Math.round(b); if (a > b) [a, b] = [b, a]; return a + Math.floor(Math.random() * (b - a + 1)); },
    };
    return api;
  }
  function start() {
    stop(); $("err").hidden = true; audio();
    const id = ++run.id; run.handlers = {}; run.holds = {}; run.loops = []; run.sonar = false;
    cfg = Object.assign({}, DEF);
    leds.fill(0); draw();
    const api = makeApi(id);
    let src;
    try { src = code(ws); } catch (e) { fail(e); return; }
    const AsyncFn = Object.getPrototypeOf(async function () {}).constructor;
    let fn; try { fn = new AsyncFn("api", src); } catch (e) { fail(e); return; }
    fn(api).then(async () => {
      for (const h of run.handlers.start || []) await h();
      run.loops.forEach((L) => L().catch((e) => { if (!(e instanceof Stop)) fail(e); }));
      held.forEach((b) => startHold(b));
    }).catch((e) => { if (!(e instanceof Stop)) fail(e); });
    $("runBtn").textContent = "↻ 重新執行";
  }
  function stop() {
    run.id++;
    if (hw.motor[1] || hw.motor[2] || hw.spin.some((s) => s)) stopAll();
  }

  // ================= 模擬圖（上面看、側面看） =================
  const sim = { s0: 90, s2: 0, yaw: 0, x: 165, y: ROUTE ? 290 : 200, h: 0 };
  let lastT = performance.now();
  function elevOf(a) { return Math.max(-30, Math.min(150, 60 - (a - 45) * (75 / 45))); }
  function spreadOf(a) { return Math.max(-5, Math.min(45, 35 * (1 - a / 80))); }
  function drawView(now) {
    const dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
    const ease = (cur, to, rate) => (Math.abs(to - cur) <= rate * dt ? to : cur + Math.sign(to - cur) * rate * dt);
    sim.s0 = ease(sim.s0, hw.servo[0], 200); sim.s2 = ease(sim.s2, hw.servo[2], 300);
    sim.yaw += (hw.spin[1] / 100) * 120 * dt;
    if (CAR) {
      const l = hw.motor[1], r = hw.motor[2], v = ((l + r) / 2) * 1.2, w = ((l - r) / 100) * 110;
      sim.h += w * dt; const rad = (sim.h * Math.PI) / 180;
      sim.x = Math.max(45, Math.min(285, sim.x + Math.sin(rad) * v * dt)); sim.y = Math.max(75, Math.min(325, sim.y - Math.cos(rad) * v * dt));
    }
    const cv = $("armView"), g = cv.getContext("2d");
    g.clearRect(0, 0, 640, 360);
    g.fillStyle = "#0a1c2b"; g.fillRect(0, 0, 320, 360); g.fillStyle = "#08182a"; g.fillRect(320, 0, 320, 360);
    g.fillStyle = "#9db3c8"; g.font = "700 20px sans-serif"; g.fillText("上面看", 12, 28); g.fillText("側面看", 332, 28);
    // 第七堂的場地：出發區、貨物、放貨區
    if (ROUTE) {
      g.strokeStyle = "#5fe1ff"; g.lineWidth = 2; g.setLineDash([6, 5]); g.strokeRect(120, 240, 90, 100); g.setLineDash([]);
      g.fillStyle = "#c0392b"; g.fillRect(150, 70, 30, 30);
      g.fillStyle = "rgba(62,230,154,.25)"; g.fillRect(230, 40, 80, 80);
      g.fillStyle = "#9db3c8"; g.font = "700 15px sans-serif"; g.fillText("出發", 147, 335); g.fillText("貨物", 150, 118); g.fillText("放貨區", 247, 136);
    }
    // 上面看
    const elev = elevOf(sim.s0), spread = spreadOf(sim.s2);
    const reach = 40 + 90 * Math.max(0.15, Math.cos((elev * Math.PI) / 180));
    g.save(); g.translate(CAR ? sim.x : 160, CAR ? sim.y : 200);
    if (CAR) {
      g.rotate((sim.h * Math.PI) / 180);
      g.fillStyle = "#2c3e50"; g.fillRect(-30, -50, 60, 100);
      g.fillStyle = "#111"; [[-38, -40], [30, -40], [-38, 22], [30, 22]].forEach(([x, y]) => g.fillRect(x, y, 8, 22));
      g.fillStyle = "#f1c40f"; g.fillRect(-20, -52, 40, 5);
    }
    g.rotate((sim.yaw * Math.PI) / 180);
    g.fillStyle = "#5d6d7e"; g.beginPath(); g.arc(0, 0, 22, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#3ee69a"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -reach); g.stroke();
    g.strokeStyle = "#ffc94a"; g.lineWidth = 5;
    for (const s of [-1, 1]) { const a = ((s * (spread + 8)) * Math.PI) / 180; g.beginPath(); g.moveTo(0, -reach); g.lineTo(Math.sin(a) * 28, -reach - Math.cos(a) * 28); g.stroke(); }
    g.restore();
    // 側面看
    const px = 400, py = 250, L = 150, e = (elev * Math.PI) / 180, ex = px + Math.cos(e) * L, ey = py - Math.sin(e) * L;
    g.fillStyle = CAR ? "#2c3e50" : "#5d6d7e"; g.fillRect(350, 318, 230, 18);
    if (CAR) { g.fillStyle = "#111"; [[370, 336], [550, 336]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 14, 0, Math.PI * 2); g.fill(); }); }
    g.fillStyle = "#7f8c8d"; g.fillRect(388, py - 8, 24, 318 - py + 8);
    g.strokeStyle = "#3ee69a"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(px, py); g.lineTo(ex, ey); g.stroke();
    g.fillStyle = "#ecf0f1"; g.beginPath(); g.arc(px, py, 7, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#ffc94a"; g.lineWidth = 6;
    for (const s of [-1, 1]) { const a = ((s * (spread + 6)) * Math.PI) / 180; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + Math.sin(a) * 34, ey + Math.cos(a) * 34); g.stroke(); }
    // 數值
    g.fillStyle = "#eef5ff"; g.font = "700 19px sans-serif";
    const lines = [`S0 手臂 ${hw.servo[0]}°`, `S1 轉台 速度 ${hw.spin[1]}`, `S2 夾爪 ${hw.servo[2]}°`];
    if (CAR) lines.push(`M1 ${hw.motor[1]}　M2 ${hw.motor[2]}`);
    lines.forEach((t, i) => g.fillText(t, 440, 50 + i * 26));
    requestAnimationFrame(drawView);
  }

  // ================= 畫面上的 micro:bit、連線 =================
  function renderLeds() {
    const cells = $("leds").children;
    for (let i = 0; i < 25; i++) { const v = leds[i] / 255; cells[i].style.background = v > 0 ? `rgba(255,${60 + 40 * (1 - v)},60,${0.25 + 0.75 * v})` : "#33485c"; }
  }
  MBRun.on("event", (k) => { if (k === "A" || k === "B" || k === "AB") fire("mb:" + k); });
  MBRun.on("data", (k, p) => {
    if (k === "U") { sens.sonar = Number(p) || 0; $("simSonar").value = sens.sonar; $("simSonarV").textContent = sens.sonar; }
    else if (k === "=" && p.startsWith("U,")) sens.sonar = Number(p.slice(2)) || 0;
    else if (k === "F" && !/[:,]J(,|$)/.test(p)) { $("mbState").textContent = "這片 micro:bit 的接收端不是機械夾爪的：請用第二堂的夾爪專案重新下載一次"; $("mbState").className = "mbstate bad"; }
  });
  MBRun.configure({ need: 3, setup: [],
    oldNote: CAR ? "這片 micro:bit 裡沒有接收端：請用第六堂的專案（加了機械夾爪擴展）重新下載一次" : "這片 micro:bit 裡沒有接收端：請用第二堂的夾爪專案（加了機械夾爪擴展）重新下載一次",
    tooOld: "這片 micro:bit 的接收端是別的主題的（例如飛行島）：請用" + (CAR ? "第六堂的專案" : "第二堂的夾爪專案") + "重新下載一次",
    checkOk: "有接收端第 3 版", byeNote: "micro:bit 已回到自己寫的程式" });
  const STEPS = { off: 1, wait: 1, old: 1, switching: 2, reconnect: 2, ready: 3 };
  MBRun.on("state", (s, note, name) => {
    $("mbState").textContent = s === "ready" ? `已就緒（${name || "micro:bit"}）` : note || "未連接";
    $("mbState").className = "mbstate " + (s === "ready" ? "ok" : s === "old" ? "bad" : s === "off" ? "" : "wait");
    $("connBtn").textContent = s === "ready" ? "中斷連接" : "連接 micro:bit";
    $("byeBtn").hidden = s !== "ready";
    document.querySelectorAll(".steps li").forEach((li, i) => { li.className = s === "ready" ? "done" : i + 1 < STEPS[s] ? "done" : i + 1 === STEPS[s] && s !== "off" ? "now" : ""; });
    if (s === "ready") {
      sent = {}; MBRun.write("F?");
      // 重新連上時，把現在的角度、速度再送一次
      setServo(0, hw.servo[0]); setServo(2, hw.servo[2]); setSpin(1, hw.spin[1]);
      if (CAR) { setMotor(1, hw.motor[1]); setMotor(2, hw.motor[2]); }
      if (run.sonar) MBRun.write("OU150");
    }
  });

  // ================= 介面 =================
  let ws = null;
  const KEY = `kd_armcode_l${LESSON}${EASY ? "e" : ""}`;
  const START_XML = '<xml><block type="ac_start" x="20" y="20"></block></xml>';
  function save() {
    if (!ws) return;
    try { localStorage.setItem(KEY, JSON.stringify({ panel, ws: Blockly.serialization.workspaces.save(ws) })); } catch (e) {}
  }
  function init() {
    Object.assign(Blockly.Msg, {
      LOGIC_OPERATION_AND: "且", LOGIC_OPERATION_OR: "或", VARIABLES_SET: "變數 %1 設為 %2", MATH_CHANGE_TITLE: "變數 %1 改變 %2",
      CONTROLS_IF_MSG_THEN: "那麼", CONTROLS_IF_MSG_ELSE: "否則", CONTROLS_IF_MSG_ELSEIF: "否則如果", CONTROLS_REPEAT_TITLE: "重複 %1 次",
      CONTROLS_REPEAT_INPUT_DO: "執行", MATH_RANDOM_INT_TITLE: "隨機取數 %1 到 %2", MATH_CONSTRAIN_TITLE: "限制 %1 最低 %2 最高 %3", NEW_VARIABLE: "建立變數…",
    });
    let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    const ANSWER = q.get("answer") === "1";
    if (ANSWER) panel = JSON.parse(JSON.stringify(ANS_PANEL));
    else if (saved && saved.panel) panel = saved.panel;
    Blockly.common.defineBlocksWithJsonArray(defs());
    generators(javascript.javascriptGenerator, javascript.Order);
    const theme = Blockly.Theme.defineTheme("kdarm", { base: Blockly.Themes.Classic, blockStyles: {
      logic_blocks: { colourPrimary: C.logic }, loop_blocks: { colourPrimary: C.loops }, math_blocks: { colourPrimary: C.math },
      variable_blocks: { colourPrimary: C.vars }, variable_dynamic_blocks: { colourPrimary: C.vars } } });
    ws = Blockly.inject("blockly", { theme, toolbox: TOOLBOX, renderer: "zelos", trashcan: true, sounds: false, media: "vendor/blockly/media/", zoom: { controls: true, startScale: 0.75, wheel: true }, move: { scrollbars: true, drag: true, wheel: true } });
    const load = (xml) => Blockly.Xml.domToWorkspace(Blockly.utils.xml.textToDom(xml), ws);
    if (ANSWER) { load(answers()); ws.cleanUp(); }
    else if (saved && saved.ws) { try { Blockly.serialization.workspaces.load(saved.ws, ws); } catch (e) { load(START_XML); } }
    else load(START_XML);
    let t = 0;
    ws.addChangeListener((e) => {
      if (e.isUiEvent) return;
      clearTimeout(t); t = setTimeout(() => { save(); if ($("autoRun").checked && $("runBtn").textContent !== "▶ 執行") start(); }, 700);
    });
    const ledBox = $("leds"); for (let i = 0; i < 25; i++) ledBox.appendChild(document.createElement("i"));
    renderLeds(); initPanel(); renderPanel();
    $("runBtn").onclick = start;
    $("stopBtn").onclick = () => { stop(); stopAll(); leds.fill(0); draw(); $("runBtn").textContent = "▶ 執行"; };
    $("connBtn").onclick = () => MBRun.connect();
    $("byeBtn").onclick = () => MBRun.release();
    document.querySelectorAll("[data-btn]").forEach((b) => b.addEventListener("pointerdown", (e) => { e.preventDefault(); fire("mb:" + b.dataset.btn); }));
    $("simSonar").oninput = (e) => { sens.sonar = Number(e.target.value); $("simSonarV").textContent = sens.sonar; };
    $("resetBtn").onclick = () => { if (confirm("清掉現在的積木，重新開始？（控制台的按鈕會留著）")) { ws.clear(); load(START_XML); } };
    if (CAR) $("tipPre").innerHTML = "<b>上課前：</b>micro:bit 裡要有第六堂下載的程式（加了機械夾爪擴展，內含接收端），第七、八堂都不用再開 MakeCode。";
    $("title").textContent = TITLE + (EASY ? "（低年級）" : "");
    document.title = TITLE + " 積木工坊";
    $("bigBtn").onclick = () => { document.body.classList.toggle("big"); $("bigBtn").textContent = document.body.classList.contains("big") ? "縮小控制台" : "放大控制台"; setTimeout(() => Blockly.svgResize(ws), 50); };
    window.addEventListener("resize", () => Blockly.svgResize(ws));
    document.addEventListener("visibilitychange", () => { if (document.hidden) { held.forEach((id) => release(id)); stopAll(); } });
    requestAnimationFrame(drawView);
  }
  // 截圖用：一次換掉控制台和積木
  function setState(p, xml) {
    if (p) { panel = JSON.parse(JSON.stringify(p)); selId = null; renderPanel(); }
    if (xml != null) { ws.clear(); Blockly.Xml.domToWorkspace(Blockly.utils.xml.textToDom(xml), ws); }
    refreshBtnFields();
  }
  window.ArmCode = { setState, setEditing: (on) => { if (editing !== !!on) $("editBtn").click(); }, select: (id) => { selId = id; renderPanel(); }, start, stop, get ws() { return ws; }, code: () => code(ws), get panel() { return panel; }, press, release, hw, sens, fire, LESSON, EASY };
  init();
})();
