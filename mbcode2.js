"use strict";
/*
 * mbcode2.js — 主題2「聲音與感應」第六～八堂：在網頁上寫 micro:bit 程式（不用 MakeCode、不用下載）
 *  micro:bit 裡要有第五堂下載的飛行島程式（飛行島擴展 pxt-kdsense 內含接收端第 2 版）。
 *  程式在平板上跑：感應器（傾斜、揮動、揮一拍、旋鈕、五鍵按鍵、超音波）從接收端來，
 *  LED 送回真的 micro:bit，聲音由平板發出（藍牙連著時 micro:bit 不能播聲音），
 *  遊戲（運動會／旋鈕賽車／體感指揮家）放在右邊，用「傳給遊戲」積木把數值送進去。
 *  網址：mbcode2.html?l=6|7|8，加 &easy=1 是低年級版積木，加 &answer=1 載入參考解答。
 */
(function () {
  const $ = (id) => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  const LESSON = ["6", "7", "8"].includes(q.get("l")) ? Number(q.get("l")) : 6;
  const EASY = q.get("easy") === "1";
  const C = { basic: "#1E90FF", input: "#D400D4", led: "#5C2D91", game: "#2F6FD6", sound: "#E63022", easy: "#E8730C", logic: "#00A4A6", loops: "#00AA00", vars: "#DC143C", math: "#9400D3" };
  const INFO = {
    6: { title: "第六堂 micro:bit 運動會", game: "sports.html", cat: "運動會", words: [["打得好", "good"], ["失誤", "miss"]], setup: ["OX50", "EW1"] },
    7: { title: "第七堂 旋鈕賽車", game: "race.html", cat: "賽車", words: [["比賽出發", "go"], ["跑完一圈", "lap"], ["完賽", "end"]], setup: ["OK80", "ED1"] },
    8: { title: "第八堂 體感指揮家", game: "maestro.html", cat: "指揮家", words: [["每一小節", "bar"], ["演奏完畢", "end"]], setup: ["OX60", "EZ1"] },
  }[LESSON];

  // ---------------- 圖示（和 MakeCode 一樣的 5×5） ----------------
  const R = (...rows) => rows.join("");
  const ICON = {
    Heart: R(".#.#.", "#####", "#####", ".###.", "..#.."), SmallHeart: R(".....", ".#.#.", ".###.", "..#..", "....."),
    Yes: R(".....", "....#", "...#.", "#.#..", ".#..."), No: R("#...#", ".#.#.", "..#..", ".#.#.", "#...#"),
    Happy: R(".....", ".#.#.", ".....", "#...#", ".###."), Sad: R(".....", ".#.#.", ".....", ".###.", "#...#"),
    Diamond: R("..#..", ".#.#.", "#...#", ".#.#.", "..#.."), Square: R("#####", "#...#", "#...#", "#...#", "#####"),
    EighthNote: R("..#..", "..##.", "..#.#", "###..", "###.."), QuarterNote: R("..#..", "..#..", "..#..", "###..", "###.."),
    Target: R("..#..", ".###.", "##.##", ".###.", "..#.."), Skull: R(".###.", "#.#.#", "#####", ".###.", ".###."),
  };
  const ARROW = { North: R("..#..", ".###.", "#.#.#", "..#..", "..#.."), East: R("..#..", "...#.", "#####", "...#.", "..#.."),
    South: R("..#..", "..#..", "#.#.#", ".###.", "..#.."), West: R("..#..", ".#...", "#####", ".#...", "..#..") };
  const ICONS = [["愛心", "Heart"], ["小愛心", "SmallHeart"], ["打勾", "Yes"], ["打叉", "No"], ["笑臉", "Happy"], ["哭臉", "Sad"], ["鑽石", "Diamond"], ["正方形", "Square"], ["八分音符", "EighthNote"], ["四分音符", "QuarterNote"], ["標靶", "Target"], ["骷髏", "Skull"]];
  const fix = (s) => (s.length > 25 ? s.slice(0, 25) : s.padEnd(25, "."));
  const ICON_IMG = {};
  function iconThumb(pat) {
    if (ICON_IMG[pat]) return ICON_IMG[pat];
    const cv = document.createElement("canvas"); cv.width = cv.height = 30; const g = cv.getContext("2d");
    g.fillStyle = "#1b2b3a"; g.fillRect(0, 0, 30, 30);
    for (let i = 0; i < 25; i++) { g.fillStyle = fix(pat)[i] === "#" ? "#ff4d4d" : "#33485c"; g.fillRect(2 + (i % 5) * 5.4, 2 + Math.floor(i / 5) * 5.4, 4.4, 4.4); }
    return (ICON_IMG[pat] = cv.toDataURL());
  }
  const DIGIT = { 0: R(".##..", "#..#.", "#..#.", "#..#.", ".##.."), 1: R("..#..", ".##..", "..#..", "..#..", ".###."), 2: R("###..", "...#.", ".##..", "#....", "####."),
    3: R("####.", "...#.", "..#..", "#..#.", ".##.."), 4: R("..##.", ".#.#.", "#..#.", "####.", "...#."), 5: R("####.", "#....", "###..", "...#.", "###.."),
    6: R("...#.", "..#..", ".###.", "#...#", ".###."), 7: R("#####", "...#.", "..#..", ".#...", "#...."), 8: R(".###.", "#...#", ".###.", "#...#", ".###."), 9: R(".###.", "#...#", ".###.", "..#..", ".#...") };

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
    drum: () => { tone(160, 50, 0.25, "sine", 0.4); noise(0.08, 0.15, 900); },
  };
  const FXS = [["叮", "ding"], ["歡呼", "cheer"], ["哎呀", "oops"], ["鼓聲", "drum"]];

  // ---------------- 積木 ----------------
  const st = (type, msg, args, colour, tip) => ({ type, message0: msg, args0: args || [], previousStatement: null, nextStatement: null, inputsInline: true, colour, tooltip: tip || "" });
  const hat = (type, msg, args, colour, tip) => ({ type, message0: msg, args0: args || [], message1: "%1", args1: [{ type: "input_statement", name: "DO" }], colour, tooltip: tip || "" });
  const rep = (type, msg, args, colour, out, tip) => ({ type, message0: msg, args0: args || [], output: out || "Number", inputsInline: true, colour, tooltip: tip || "" });
  const num = (name) => ({ type: "input_value", name, check: "Number" });
  const KEYS = [["A", "1"], ["B", "2"], ["C", "3"], ["D", "4"], ["E", "5"]];
  function defs() {
    return [
      hat("mb_start", "當啟動時", [], C.basic),
      hat("mb_forever", "重複無限次", [], C.basic),
      st("mb_icon", "顯示 圖示 %1", [{ type: "field_dropdown", name: "I", options: () => ICONS.map(([n, k]) => [{ src: iconThumb(ICON[k]), width: 30, height: 30, alt: n }, k]) }], C.basic),
      st("mb_arrow", "顯示 箭頭 %1", [{ type: "field_dropdown", name: "A", options: [["北 ↑", "North"], ["東 →", "East"], ["南 ↓", "South"], ["西 ←", "West"]] }], C.basic),
      st("mb_number", "顯示 數字 %1", [num("N")], C.basic),
      st("mb_clear", "清空 畫面", [], C.basic),
      st("mb_pause", "暫停 %1 毫秒", [num("MS")], C.basic),
      hat("mb_button", "當按鈕 %1 被按下", [{ type: "field_dropdown", name: "B", options: [["A", "A"], ["B", "B"], ["A+B", "AB"]] }], C.input),
      rep("s_accel", "加速度（mg） %1", [{ type: "field_dropdown", name: "D", options: [["x", "x"], ["y", "y"], ["z", "z"]] }], C.input),
      hat("s_onswing", "當揮動", [], C.input, "揮完一下（力道 1500 以上）就執行一次"),
      rep("s_swing", "揮動力道", [], C.input, "Number", "剛剛那一下揮動的最大力道（mg）"),
      hat("s_onbeat", "當揮一拍", [], C.input, "像指揮一樣揮一下，就執行一次"),
      rep("s_gap", "和上一拍的間隔（毫秒）", [], C.input, "Number", "第一拍或停太久是 0"),
      rep("s_knob", "旋鈕數值（P1）", [], C.input, "Number", "0～1023"),
      rep("s_key", "按鍵 %1 被按下", [{ type: "field_dropdown", name: "K", options: KEYS }], C.input, "Boolean", "五鍵按鍵接 P2"),
      rep("s_keynum", "按下的按鍵（0～5）", [], C.input, "Number", "A＝1 … E＝5，沒按是 0"),
      rep("s_sonar", "超音波距離（公分）", [], C.input, "Number", "超音波接 P15"),
      st("mb_plot", "點亮 x %1 y %2", [num("X"), num("Y")], C.led),
      st("mb_unplot", "熄滅 x %1 y %2", [num("X"), num("Y")], C.led),
      st("mb_bar", "顯示長條圖 %1 最大值 %2", [num("V"), num("H")], C.led),
      st("g_send", "傳給遊戲 %1 = %2", [{ type: "field_input", name: "K", text: "x" }, num("V")], C.game, "和 MakeCode 的「藍牙串口 寫入數值」一樣"),
      st("g_word", "傳給遊戲 文字 %1", [{ type: "field_input", name: "W", text: "beat" }], C.game),
      hat("g_on", "當遊戲傳來 %1", [{ type: "field_dropdown", name: "W", options: INFO.words }], C.game),
      st("snd_note", "平板播放 %1 %2 拍", [{ type: "field_dropdown", name: "N", options: NOTES.map(([n, f]) => [n, String(f)]) }, { type: "field_dropdown", name: "BT", options: [["1", "1"], ["1/2", "0.5"], ["2", "2"]] }], C.sound),
      st("snd_fx", "平板播放音效 %1", [{ type: "field_dropdown", name: "F", options: FXS }], C.sound),
      // 低年級：一塊做完
      st("e6_aim", "用傾斜瞄準", [], C.easy, "每 0.05 秒把傾斜 x 傳給遊戲"),
      st("e6_swing", "揮動就出手", [], C.easy, "揮一下，就把力道傳給遊戲"),
      st("e7_wheel", "用旋鈕當方向盤", [], C.easy, "每 0.1 秒把旋鈕傳給遊戲"),
      st("e7_pedal", "用按鍵開車（A 油門 B 煞車 C 氮氣）", [], C.easy, "每 0.1 秒把按下的按鍵傳給遊戲"),
      st("e8_beat", "揮一拍就打拍子", [], C.easy, "揮一拍就告訴遊戲，還幫你算好速度"),
      st("e8_tilt", "用傾斜控制聲部", [], C.easy, "每 0.05 秒把傾斜 x 傳給遊戲"),
    ];
  }
  function generators(G, O) {
    const f = G.forBlock, v = (b, n, d) => G.valueToCode(b, n, O.NONE) || d || "0", body = (b) => G.statementToCode(b, "DO");
    const ev = (name, arg) => (b) => `api.on(${JSON.stringify(name)}, ${arg ? JSON.stringify(arg) + ", " : ""}async () => {\n${body(b)}});\n`;
    f.mb_start = (b) => `api.on("start", async () => {\n${body(b)}});\n`;
    f.mb_forever = (b) => `api.forever(async () => {\n${body(b)}});\n`;
    f.mb_button = (b) => ev("btn", b.getFieldValue("B"))(b);
    f.s_onswing = ev("swing");
    f.s_onbeat = ev("beat");
    f.g_on = (b) => ev("game", b.getFieldValue("W"))(b);
    f.mb_icon = (b) => `await api.icon(${JSON.stringify(b.getFieldValue("I"))});\n`;
    f.mb_arrow = (b) => `await api.arrow(${JSON.stringify(b.getFieldValue("A"))});\n`;
    f.mb_number = (b) => `await api.show(${v(b, "N")});\n`;
    f.mb_clear = () => `api.clear();\n`;
    f.mb_pause = (b) => `await api.pause(${v(b, "MS")});\n`;
    f.mb_plot = (b) => `api.plot(${v(b, "X")}, ${v(b, "Y")}, 255);\n`;
    f.mb_unplot = (b) => `api.plot(${v(b, "X")}, ${v(b, "Y")}, 0);\n`;
    f.mb_bar = (b) => `api.bar(${v(b, "V")}, ${v(b, "H")});\n`;
    f.s_accel = (b) => [`api.accel(${JSON.stringify(b.getFieldValue("D"))})`, O.FUNCTION_CALL];
    f.s_swing = () => [`api.swing()`, O.FUNCTION_CALL];
    f.s_gap = () => [`api.gap()`, O.FUNCTION_CALL];
    f.s_knob = () => [`api.knob()`, O.FUNCTION_CALL];
    f.s_key = (b) => [`api.keyIs(${Number(b.getFieldValue("K"))})`, O.FUNCTION_CALL];
    f.s_keynum = () => [`api.keyNum()`, O.FUNCTION_CALL];
    f.s_sonar = () => [`api.sonar()`, O.FUNCTION_CALL];
    f.g_send = (b) => `api.send(${JSON.stringify(String(b.getFieldValue("K")).trim() || "x")}, ${v(b, "V")});\n`;
    f.g_word = (b) => `api.word(${JSON.stringify(String(b.getFieldValue("W")).trim())});\n`;
    f.snd_note = (b) => `await api.note(${Number(b.getFieldValue("N"))}, ${Number(b.getFieldValue("BT"))});\n`;
    f.snd_fx = (b) => `api.fx(${JSON.stringify(b.getFieldValue("F"))});\n`;
    for (const k of ["e6_aim", "e6_swing", "e7_wheel", "e7_pedal", "e8_beat", "e8_tilt"]) f[k] = () => `api.easy(${JSON.stringify(k)});\n`;
    f.math_random_int = (b) => [`api.randint(${v(b, "FROM")}, ${v(b, "TO")})`, O.FUNCTION_CALL];
    G.INFINITE_LOOP_TRAP = "await api.tick();\n";
    G.addReservedWords("api");
  }
  function code(ws) {
    const G = javascript.javascriptGenerator; G.init(ws); const parts = [];
    for (const b of ws.getTopBlocks(true)) {
      if (!b.isEnabled() || b.isInsertionMarker()) continue;
      if (b.getInput("DO") && /^(mb_|s_|g_)/.test(b.type)) parts.push(G.blockToCode(b));
    }
    return G.finish(parts.join("\n"));
  }

  // ---------------- 工具箱 ----------------
  const B = (type, inputs) => ({ kind: "block", type, inputs });
  const N = (n) => ({ shadow: { type: "math_number", fields: { NUM: n } } });
  const SENS = { 6: [B("s_accel"), B("s_onswing"), B("s_swing")], 7: [B("s_knob"), B("s_key"), B("s_keynum")], 8: [B("s_onbeat"), B("s_gap"), B("s_accel")] }[LESSON];
  const EASYB = { 6: [B("e6_aim"), B("e6_swing")], 7: [B("e7_wheel"), B("e7_pedal")], 8: [B("e8_beat"), B("e8_tilt")] }[LESSON];
  const GAME = [B("g_on"), B("g_send", { V: N(0) }), B("g_word")];
  const TOOLBOX = { kind: "categoryToolbox", contents: [
    { kind: "category", name: "基本", colour: C.basic, contents: [B("mb_start"), B("mb_forever"), B("mb_icon"), B("mb_arrow"), B("mb_number", { N: N(0) }), B("mb_clear"), B("mb_pause", { MS: N(100) })] },
    { kind: "category", name: "輸入", colour: C.input, contents: [B("mb_button"), ...SENS, B("s_sonar")] },
    ...(EASY ? [{ kind: "category", name: INFO.cat, colour: C.easy, contents: [...EASYB, B("g_on")] }] : []),
    { kind: "category", name: "傳給遊戲", colour: C.game, contents: GAME },
    { kind: "category", name: "平板音效", colour: C.sound, contents: [B("snd_note"), B("snd_fx")] },
    { kind: "category", name: "LED", colour: C.led, contents: [B("mb_plot", { X: N(0), Y: N(0) }), B("mb_unplot", { X: N(0), Y: N(0) }), B("mb_bar", { V: N(0), H: N(10) })] },
    { kind: "category", name: "邏輯", colour: C.logic, contents: [B("controls_if"), { kind: "block", type: "controls_if", extraState: { hasElse: true } }, { kind: "block", type: "controls_if", extraState: { elseIfCount: 1, hasElse: true } }, B("logic_compare", { A: N(0), B: N(0) }), B("logic_operation"), B("logic_negate"), B("logic_boolean")] },
    { kind: "category", name: "迴圈", colour: C.loops, contents: [B("controls_repeat_ext", { TIMES: N(4) }), B("controls_whileUntil")] },
    { kind: "category", name: "變數", colour: C.vars, custom: "VARIABLE" },
    { kind: "category", name: "數學", colour: C.math, contents: [B("math_number"), B("math_arithmetic", { A: N(0), B: N(0) }), B("math_round", { NUM: N(0) }), B("math_random_int", { FROM: N(0), TO: N(10) }), B("math_constrain", { VALUE: N(0), LOW: N(0), HIGH: N(10) })] },
  ] };

  // ---------------- 參考解答 ----------------
  const X = (inner) => `<xml xmlns="https://developers.google.com/blockly/xml">${inner}</xml>`;
  const nv = (n) => `<shadow type="math_number"><field name="NUM">${n}</field></shadow>`;
  const icon = (k, next) => `<block type="mb_icon"><field name="I">${k}</field>${next ? `<next>${next}</next>` : ""}</block>`;
  const fx = (k) => `<block type="snd_fx"><field name="F">${k}</field></block>`;
  const on = (w, y, inner) => `<block type="g_on" x="20" y="${y}"><field name="W">${w}</field><statement name="DO">${inner}</statement></block>`;
  const send = (k, valBlock, next) => `<block type="g_send"><field name="K">${k}</field><value name="V">${nv(0)}${valBlock}</value>${next ? `<next>${next}</next>` : ""}</block>`;
  const pause = (ms) => `<block type="mb_pause"><value name="MS">${nv(ms)}</value></block>`;
  const keyIf = (k) => `<block type="s_key"><field name="K">${k}</field></block>`;
  const ANSWERS = {
    6: EASY
      ? X(`<block type="mb_start" x="20" y="20"><statement name="DO"><block type="e6_aim"><next><block type="e6_swing"></block></next></block></statement></block>
        ${on("good", 200, icon("Happy", fx("cheer")))}${on("miss", 340, icon("Sad", fx("oops")))}`)
      : X(`<block type="mb_forever" x="20" y="20"><statement name="DO">${send("x", `<block type="s_accel"><field name="D">x</field></block>`, pause(50))}</statement></block>
        <block type="s_onswing" x="20" y="200"><statement name="DO">${send("s", `<block type="s_swing"></block>`)}</statement></block>
        ${on("good", 330, icon("Happy", fx("cheer")))}${on("miss", 470, icon("Sad", fx("oops")))}`),
    7: EASY
      ? X(`<block type="mb_start" x="20" y="20"><statement name="DO"><block type="e7_wheel"><next><block type="e7_pedal"></block></next></block></statement></block>
        ${on("go", 200, `<block type="mb_arrow"><field name="A">North</field></block>`)}${on("lap", 320, icon("Yes", fx("ding")))}${on("end", 460, icon("Happy", fx("cheer")))}`)
      : X(`<block type="mb_forever" x="20" y="20"><statement name="DO">${send("k", `<block type="s_knob"></block>`,
          `<block type="controls_if"><mutation elseif="2" else="1"></mutation>
            <value name="IF0">${keyIf(1)}</value><statement name="DO0">${send("b", nv(1).replace("shadow", "block").replace("shadow", "block"))}</statement>
            <value name="IF1">${keyIf(2)}</value><statement name="DO1">${send("b", `<block type="math_number"><field name="NUM">2</field></block>`)}</statement>
            <value name="IF2">${keyIf(3)}</value><statement name="DO2">${send("b", `<block type="math_number"><field name="NUM">3</field></block>`)}</statement>
            <statement name="ELSE">${send("b", `<block type="math_number"><field name="NUM">0</field></block>`)}</statement>
            <next>${pause(100)}</next></block>`)}</statement></block>
        ${on("go", 520, `<block type="mb_arrow"><field name="A">North</field></block>`)}${on("lap", 640, icon("Yes", fx("ding")))}${on("end", 780, icon("Happy", fx("cheer")))}`),
    8: EASY
      ? X(`<block type="mb_start" x="20" y="20"><statement name="DO"><block type="e8_beat"><next><block type="e8_tilt"></block></next></block></statement></block>
        ${on("bar", 200, icon("EighthNote", fx("drum")))}${on("end", 340, icon("Happy", fx("cheer")))}`)
      : X(`<variables><variable id="spd">速度</variable></variables>
        <block type="s_onbeat" x="20" y="20"><statement name="DO"><block type="g_word"><field name="W">beat</field><next>
          <block type="controls_if"><value name="IF0"><block type="logic_compare"><field name="OP">GT</field><value name="A">${nv(0)}<block type="s_gap"></block></value><value name="B">${nv(0)}</value></block></value>
          <statement name="DO0"><block type="variables_set"><field name="VAR" id="spd">速度</field><value name="VALUE"><block type="math_arithmetic"><field name="OP">DIVIDE</field><value name="A">${nv(60000)}</value><value name="B">${nv(1)}<block type="s_gap"></block></value></block></value>
            <next>${send("t", `<block type="variables_get"><field name="VAR" id="spd">速度</field></block>`)}</next></block></statement></block></next></block></statement></block>
        <block type="mb_forever" x="20" y="330"><statement name="DO">${send("x", `<block type="s_accel"><field name="D">x</field></block>`, pause(50))}</statement></block>
        ${on("bar", 500, icon("EighthNote", fx("drum")))}${on("end", 640, icon("Happy", fx("cheer")))}`),
  };

  // ---------------- 感應器（從接收端或畫面上的假 micro:bit） ----------------
  const sens = { x: 0, y: 0, z: -1000, swing: 0, gap: 0, knob: 512, key: 0, sonar: 0 };

  // ---------------- 執行 ----------------
  class Stop extends Error {}
  const run = { id: 0, handlers: {}, loops: [], err: null, easy: new Set() };
  const leds = new Array(25).fill(0);
  let showing = 0, easyTimer = 0, tick = 0;
  function draw() { MBRun.setLeds(leds); renderLeds(); }
  function setPat(p) { p = fix(p); for (let i = 0; i < 25; i++) leds[i] = p[i] === "#" ? 255 : 0; draw(); }
  function toGame(text) { const fr = $("game"); if (fr && fr.contentWindow) fr.contentWindow.postMessage({ kd: "fromMb", text }, "*"); }
  const clampI = (v, a, b) => Math.max(a, Math.min(b, Math.round(Number(v) || 0)));

  function makeApi(id) {
    const alive = () => { if (id !== run.id) throw new Stop(); };
    const sleep = (ms) => new Promise((res, rej) => setTimeout(() => (id === run.id ? res() : rej(new Stop())), Math.max(0, ms)));
    const call = (fn) => fn().catch((e) => { if (!(e instanceof Stop)) fail(e); });
    const api = {
      on(kind, a, b) { const fn = b || a, key = b ? kind + ":" + a : kind; (run.handlers[key] = run.handlers[key] || []).push(() => call(fn)); },
      forever(fn) { run.loops.push(async () => { while (true) { alive(); await fn(); await sleep(20); } }); },
      async tick() { alive(); await sleep(0); },
      async pause(ms) { alive(); await sleep(Number(ms) || 0); },
      async icon(k) { alive(); setPat(ICON[k] || ""); await sleep(400); },
      async arrow(k) { alive(); setPat(ARROW[k] || ""); await sleep(400); },
      async show(t) {
        alive(); const s = String(Math.round(Number(t) * 100) / 100); if (s.length === 1 && /\d/.test(s)) { setPat(DIGIT[s]); await sleep(400); return; }
        const ms = (s.length + 1) * 900; MBRun.scroll(s, ms); showing = performance.now() + ms; scrollLocal(s, ms); await sleep(ms); },
      clear() { leds.fill(0); draw(); },
      plot(x, y, b) { x = Math.round(x); y = Math.round(y); if (x < 0 || x > 4 || y < 0 || y > 4) return; leds[y * 5 + x] = clampI(b, 0, 255); draw(); },
      bar(v, h) { bar(Math.abs(Number(v) || 0), Number(h) || 1); },
      accel: (d) => sens[d] || 0,
      swing: () => sens.swing, gap: () => sens.gap, knob: () => sens.knob,
      keyIs: (n) => sens.key === n, keyNum: () => sens.key,
      sonar() { if (!run.sonar) { run.sonar = true; MBRun.write("OU150"); } return sens.sonar; },
      send(k, v) { const n = Math.round((Number(v) || 0) * 100) / 100; toGame(`${k}:${n}\n`); },
      word(w) { if (w) toGame(w + "#"); },
      async note(f, beats) { alive(); tone(f, f, Math.max(0.12, beats * 0.5 * 0.9)); await sleep(beats * 500); },
      fx(k) { (FX[k] || FX.ding)(); },
      easy(k) { run.easy.add(k); },
      randint: (a, b) => { a = Math.round(a); b = Math.round(b); if (a > b) [a, b] = [b, a]; return a + Math.floor(Math.random() * (b - a + 1)); },
    };
    return api;
  }
  function bar(v, h) {
    const n = Math.round(Math.min(1, v / (h || 1)) * 25); leds.fill(0);
    for (let k = 0; k < n; k++) { const row = 4 - Math.floor(k / 5), col = k % 5; leds[row * 5 + col] = 255; }
    draw();
  }
  function scrollLocal(s, ms) { $("ledText").textContent = s; $("ledText").hidden = false; clearTimeout(scrollLocal.t); scrollLocal.t = setTimeout(() => ($("ledText").hidden = true), ms); }
  function fire(key) { (run.handlers[key] || []).forEach((h) => h()); }
  function fail(e) { run.err = e; $("err").hidden = false; $("err").textContent = "程式出錯了：" + ((e && e.message) || e); console.error(e); }

  // 感應器事件：揮動、揮一拍（低年級積木在這裡幫忙傳給遊戲）
  function onSwing(v) {
    sens.swing = v;
    if (run.easy.has("e6_swing")) toGame(`s:${v}\n`);
    fire("swing");
  }
  function onBeat(gap) {
    sens.gap = gap;
    if (run.easy.has("e8_beat")) { toGame("beat#"); if (gap > 0) toGame(`t:${Math.round(60000 / gap)}\n`); }
    fire("beat");
  }
  // 遊戲（iframe）傳來的訊息
  window.addEventListener("message", (e) => {
    const d = e.data; if (!d || d.kd !== "toMb") return;
    const w = String(d.word).trim().toLowerCase(); if (w) fire("game:" + w);
  });
  function start() {
    stop(); $("err").hidden = true; audio();
    const id = ++run.id; run.handlers = {}; run.loops = []; run.err = null; run.easy = new Set(); run.sonar = false;
    leds.fill(0); draw();
    const api = makeApi(id);
    let src;
    try { src = code(ws); } catch (e) { fail(e); return; }
    const AsyncFn = Object.getPrototypeOf(async function () {}).constructor;
    let fn; try { fn = new AsyncFn("api", src); } catch (e) { fail(e); return; }
    fn(api).then(async () => {
      for (const h of run.handlers.start || []) await h();
      run.loops.forEach((L) => L().catch((e) => { if (!(e instanceof Stop)) fail(e); }));
    }).catch((e) => { if (!(e instanceof Stop)) fail(e); });
    $("runBtn").textContent = "↻ 重新執行"; $("cover").hidden = true;
    clearInterval(easyTimer); tick = 0;
    easyTimer = setInterval(() => {   // 低年級積木：定時把數值傳給遊戲
      if (id !== run.id) return; tick++;
      if (run.easy.has("e6_aim") || run.easy.has("e8_tilt")) toGame(`x:${sens.x}\n`);
      if (tick % 2 === 0) {
        if (run.easy.has("e7_wheel")) toGame(`k:${sens.knob}\n`);
        if (run.easy.has("e7_pedal")) toGame(`b:${sens.key}\n`);
      }
    }, 50);
  }
  function stop() { run.id++; clearInterval(easyTimer); }

  // ---------------- 畫面上的 micro:bit ----------------
  function renderLeds() {
    const cells = $("leds").children;
    for (let i = 0; i < 25; i++) { const v = leds[i] / 255; cells[i].style.background = v > 0 ? `rgba(255,${60 + 40 * (1 - v)},${60},${0.25 + 0.75 * v})` : "#33485c"; cells[i].style.boxShadow = v > 0.3 ? `0 0 ${6 * v}px #ff5252` : "none"; }
  }
  MBRun.on("event", (k) => {
    if (k === "A" || k === "B" || k === "AB") fire("btn:" + k);
  });
  MBRun.on("data", (k, p) => {
    const n = p.split(",").map(Number);
    if (k === "X") { [sens.x, sens.y, sens.z] = n; $("simTilt").value = sens.x; $("simTiltV").textContent = sens.x; }
    else if (k === "K") { sens.knob = n[0]; $("simKnob").value = n[0]; $("simKnobV").textContent = n[0]; }
    else if (k === "U") sens.sonar = n[0];
    else if (k === "D") { sens.key = n[0]; markKey(n[0]); }
    else if (k === "W") onSwing(n[0]);
    else if (k === "Z") onBeat(n[0]);
  });
  MBRun.configure({ need: 2, setup: INFO.setup,
    oldNote: "這片 micro:bit 裡沒有接收端：請用第五堂的飛行島專案（加了飛行島擴展）重新下載一次",
    tooOld: "這片 micro:bit 的接收端太舊（可能是主題1 的深海探險）：請用第五堂的飛行島專案重新下載一次",
    checkOk: "有接收端，可以上第六～八堂", byeNote: "micro:bit 已回到第五堂的飛行島" });
  const STEPS = { off: 1, wait: 1, old: 1, switching: 2, reconnect: 2, ready: 3 };
  MBRun.on("state", (s, note, name) => {
    $("mbState").textContent = s === "ready" ? `已就緒（${name || "micro:bit"}）` : note || "未連接";
    $("mbState").className = "mbstate " + (s === "ready" ? "ok" : s === "old" ? "bad" : s === "off" ? "" : "wait");
    $("connBtn").textContent = s === "ready" ? "中斷連接" : "連接 micro:bit";
    $("byeBtn").hidden = s !== "ready";
    document.querySelectorAll(".steps li").forEach((li, i) => { li.className = i + 1 < STEPS[s] ? "done" : i + 1 === STEPS[s] && s !== "off" ? "now" : ""; });
    if (s === "ready") $("steps").querySelectorAll("li").forEach((li) => (li.className = "done"));
  });

  // ---------------- 假 micro:bit（沒有板子也能試） ----------------
  function markKey(n) { document.querySelectorAll("[data-key]").forEach((b) => b.classList.toggle("on", Number(b.dataset.key) === n)); }
  function initSim() {
    document.querySelectorAll(".simrow").forEach((r) => (r.hidden = !r.dataset.l.split(" ").includes(String(LESSON))));
    $("simTilt").oninput = (e) => { sens.x = Number(e.target.value); $("simTiltV").textContent = sens.x; };
    $("simKnob").oninput = (e) => { sens.knob = Number(e.target.value); $("simKnobV").textContent = sens.knob; };
    let down = 0;
    $("simSwing").addEventListener("pointerdown", (e) => { e.preventDefault(); down = performance.now(); });
    $("simSwing").addEventListener("pointerup", () => { if (!down) return; const held = Math.min(800, performance.now() - down); down = 0; onSwing(Math.round(1600 + (held / 800) * 1400)); });
    let lastBeat = 0;
    $("simBeat").addEventListener("pointerdown", (e) => { e.preventDefault(); const now = performance.now(), gap = now - lastBeat; lastBeat = now; onBeat(gap < 2000 ? Math.round(gap) : 0); });
    document.querySelectorAll("[data-key]").forEach((b) => {
      b.addEventListener("pointerdown", (e) => { e.preventDefault(); sens.key = Number(b.dataset.key); markKey(sens.key); });
      const up = () => { if (sens.key === Number(b.dataset.key)) { sens.key = 0; markKey(0); } };
      b.addEventListener("pointerup", up); b.addEventListener("pointerleave", up);
    });
  }

  // ---------------- 介面 ----------------
  let ws;
  const KEY = `kd_mbcode2_l${LESSON}${EASY ? "e" : ""}`;
  const START_XML = '<xml><block type="mb_start" x="20" y="20"></block></xml>';
  function init() {
    Object.assign(Blockly.Msg, {
      LOGIC_OPERATION_AND: "且", LOGIC_OPERATION_OR: "或", VARIABLES_SET: "變數 %1 設為 %2", MATH_CHANGE_TITLE: "變數 %1 改變 %2",
      CONTROLS_IF_MSG_THEN: "那麼", CONTROLS_IF_MSG_ELSE: "否則", CONTROLS_IF_MSG_ELSEIF: "否則如果", CONTROLS_REPEAT_TITLE: "重複 %1 次",
      CONTROLS_REPEAT_INPUT_DO: "執行", MATH_RANDOM_INT_TITLE: "隨機取數 %1 到 %2", MATH_CONSTRAIN_TITLE: "制限 %1 最低 %2 最高 %3", NEW_VARIABLE: "建立變數…",
      MATH_ROUND_OPERATOR_ROUND: "四捨五入", MATH_ROUND_OPERATOR_ROUNDUP: "無條件進位", MATH_ROUND_OPERATOR_ROUNDDOWN: "無條件捨去",
    });
    Blockly.common.defineBlocksWithJsonArray(defs());
    generators(javascript.javascriptGenerator, javascript.Order);
    const theme = Blockly.Theme.defineTheme("kdmb2", { base: Blockly.Themes.Classic, blockStyles: {
      logic_blocks: { colourPrimary: C.logic }, loop_blocks: { colourPrimary: C.loops }, math_blocks: { colourPrimary: C.math },
      variable_blocks: { colourPrimary: C.vars }, variable_dynamic_blocks: { colourPrimary: C.vars }, text_blocks: { colourPrimary: "#B8860B" } } });
    ws = Blockly.inject("blockly", { theme, toolbox: TOOLBOX, renderer: "zelos", trashcan: true, sounds: false, media: "vendor/blockly/media/", zoom: { controls: true, startScale: 0.8, wheel: true }, move: { scrollbars: true, drag: true, wheel: true } });
    let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
    const load = (xml) => Blockly.Xml.domToWorkspace(Blockly.utils.xml.textToDom(xml), ws);
    if (q.get("answer") === "1") { load(ANSWERS[LESSON]); ws.cleanUp(); }
    else if (saved) { try { Blockly.serialization.workspaces.load(JSON.parse(saved), ws); } catch (e) { load(START_XML); } }
    else load(START_XML);
    let t = 0;
    ws.addChangeListener((e) => {
      if (e.isUiEvent) return;
      clearTimeout(t); t = setTimeout(() => {
        try { localStorage.setItem(KEY, JSON.stringify(Blockly.serialization.workspaces.save(ws))); } catch (er) {}
        if ($("autoRun").checked && $("cover").hidden) start();
      }, 700);
    });
    const ledBox = $("leds"); for (let i = 0; i < 25; i++) ledBox.appendChild(document.createElement("i"));
    renderLeds(); initSim();
    $("runBtn").onclick = start; $("coverRun").onclick = start;
    $("stopBtn").onclick = () => { stop(); leds.fill(0); draw(); $("runBtn").textContent = "▶ 執行"; };
    $("connBtn").onclick = () => MBRun.connect();
    $("byeBtn").onclick = () => MBRun.release();
    document.querySelectorAll("[data-btn]").forEach((b) => b.addEventListener("pointerdown", (e) => { e.preventDefault(); fire("btn:" + b.dataset.btn); }));
    $("resetBtn").onclick = () => { if (confirm("清掉現在的積木，重新開始？")) { ws.clear(); load(START_XML); } };
    $("game").src = INFO.game + "?bridge=1";
    $("title").textContent = INFO.title + (EASY ? "（低年級）" : "");
    document.title = INFO.title + " 積木工坊";
    const fit = () => { const box = $("game").parentElement, k = box.clientWidth / 1024; $("game").style.transform = `scale(${k})`; };
    fit(); window.addEventListener("resize", () => { Blockly.svgResize(ws); fit(); });
    $("bigBtn").onclick = () => { document.body.classList.toggle("big"); $("bigBtn").textContent = document.body.classList.contains("big") ? "縮小遊戲" : "放大遊戲"; setTimeout(() => { Blockly.svgResize(ws); fit(); }, 50); };
  }
  window.MBCode = { start, stop, get ws() { return ws; }, code: () => code(ws), leds, sens, fire, onSwing, onBeat, LESSON, EASY };
  init();
})();
