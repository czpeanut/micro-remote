"use strict";
/*
 * courses2.js — 再擴充兩套八堂課主題（共 16 堂），規格和 courses.js 一樣
 *  主題三：貓頭鷹天空郵差（sky1 ～ sky8，低年級入門，1–3 年級）：橫向捲軸飛行
 *  主題四：灰兔跳跳大冒險（hop1 ～ hop8，中年級，3–5 年級）：橫向跳台遊戲
 *  每堂：漸進工具箱（toolbox）、承接上一堂的起始專案（starter）、完整可玩參考解答（answer）。
 *  taskTops：投影片「任務一、二…」各自對應參考解答裡的哪幾組積木（第幾個最上層積木）。
 */
(function () {
  const C = window.ArcBlocks.C;

  /* ---------- Blockly JSON 建構小工具（和 courses.js 相同） ---------- */
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const num = (n) => ({ shadow: { type: "math_number", fields: { NUM: n } } });
  const txt = (s) => ({ shadow: { type: "text", fields: { TEXT: s } } });
  const sv = (name) => ({ block: { type: "variables_get", fields: { VAR: { name } } } });
  const ev = (type) => ({ block: { type } });
  const t = (type, o) => {
    o = o || {};
    const r = { kind: "block", type };
    if (o.f) r.fields = o.f;
    if (o.i) r.inputs = o.i;
    if (o.extraState) r.extraState = o.extraState;
    return r;
  };
  const lbl = (text) => ({ kind: "label", text });
  const cat = (name, colour, contents) => ({ kind: "category", name, colour, contents });
  const b = (type, f, i, extra) => Object.assign({ type, fields: f || {}, inputs: i || {} }, extra || {});
  const seq = (list) => {
    for (let k = list.length - 2; k >= 0; k--) list[k].next = { block: list[k + 1] };
    return list[0];
  };
  const hat = (type, f, body, xy) =>
    Object.assign(b(type, f, body && body.length ? { DO: { block: seq(body) } } : {}), { x: xy[0], y: xy[1] });
  const cmp = (op, A, B) => ({ block: b("logic_compare", { OP: op }, { A, B }) });
  const logicOp = (op, A, B) => ({ block: Object.assign(b("logic_operation", { OP: op }, { A, B }), { inline: false }) });
  const notB = (BOOL) => ({ block: b("logic_negate", {}, { BOOL }) });
  const rnd = (a, c) => ({ block: b("math_random_int", {}, { FROM: num(a), TO: num(c) }) });
  const varSet = (name, VALUE) => b("variables_set", { VAR: { name } }, { VALUE });
  const fnDef = (name, body, xy) =>
    Object.assign(b("procedures_defnoreturn", { NAME: name }, body && body.length ? { STACK: { block: seq(body) } } : {}), { x: xy[0], y: xy[1] });
  const fnCall = (name) => b("procedures_callnoreturn", {}, {}, { extraState: { name } });
  const loc = (c, r) => ({ block: b("a_loc", {}, { C: num(c), R: num(r) }) });
  const getP = (S, P) => ({ block: b("a_get", { P }, { S }) });
  const spIn = (name) => ({ S: sv(name || "mySprite") });

  /* 參考解答：一串 [名稱, 最上層積木]；任務用名稱列出 → 換成第幾個 */
  function pack(list, tasks) {
    const names = list.map((x) => x[0]);
    const taskTops = tasks.map((g) => g.map((n) => {
      const i = names.indexOf(n);
      if (i < 0) throw new Error("任務找不到積木：" + n);
      return i;
    }));
    return { ws: { blocks: { languageVersion: 0, blocks: list.map((x) => clone(x[1])) } }, taskTops };
  }

  const CAT_LOGIC = (withElse) =>
    cat("邏輯", "#5b80a5", [
      t("controls_if"),
      ...(withElse ? [t("controls_if", { extraState: { hasElse: true } })] : []),
      t("logic_compare", { i: { A: num(0), B: num(0) } }),
      t("logic_operation"),
      t("logic_negate"),
    ]);
  const CAT_MATH = cat("數學", "#5b67a5", [
    t("math_number"),
    t("math_random_int", { i: { FROM: num(1), TO: num(10) } }),
  ]);
  const CAT_LOOPS = cat("迴圈", "#5ba55b", [t("controls_forEach")]);
  const CAT_VARS = { kind: "category", name: "變數", colour: "#a55b80", custom: "VARIABLE" };
  const CAT_FUNCS = { kind: "category", name: "函式", colour: "#995ba5", custom: "PROCEDURE" };

  /* =====================================================================
   *  主題三：貓頭鷹天空郵差（sky1 ～ sky8）— 低年級入門（1–3 年級）
   * ===================================================================== */
  function skyToolbox(n) {
    const sp = [
      t("a_create", { f: { VAR: { name: "mySprite" }, IMG: "owl", KIND: "Player" } }),
      t("a_flag", { f: { F: "stay" }, i: spIn() }),
    ];
    if (n >= 2) {
      sp.push(
        lbl("信件"),
        t("a_proj", { f: { VAR: { name: "信件" }, IMG: "letter" }, i: { VX: num(-50), VY: num(0) } }),
        t("a_kind", { f: { KIND: "Food" }, i: spIn("信件") }),
        t("a_set", { f: { P: "y" }, i: { ...spIn("信件"), V: num(60) } }),
        t("a_overlap", { f: { KIND: "Player", KIND2: "Food" } }),
        t("a_ev_other"),
        t("a_destroy", { f: { FX: "sparkles" }, i: { S: ev("a_ev_other") } })
      );
    }
    if (n >= 3) {
      sp.push(
        lbl("烏雲"),
        t("a_proj", { f: { VAR: { name: "烏雲" }, IMG: "stormCloud" }, i: { VX: num(-40), VY: num(0) } }),
        t("a_kind", { f: { KIND: "Enemy" }, i: spIn("烏雲") }),
        t("a_set", { f: { P: "y" }, i: { ...spIn("烏雲"), V: num(60) } }),
        t("a_overlap", { f: { KIND: "Player", KIND2: "Enemy" } }),
        t("a_destroy", { f: { FX: "fire" }, i: { S: ev("a_ev_other") } })
      );
    }
    if (n >= 4) sp.push(t("a_say", { i: { ...spIn(), T: txt("哎呀！"), MS: num(500) } }));
    if (n >= 5) {
      sp.push(
        lbl("麻雀與愛心"),
        t("a_proj", { f: { VAR: { name: "麻雀" }, IMG: "sparrow" }, i: { VX: num(-70), VY: num(0) } }),
        t("a_kind", { f: { KIND: "Enemy" }, i: spIn("麻雀") }),
        t("a_set", { f: { P: "y" }, i: { ...spIn("麻雀"), V: num(60) } }),
        t("a_proj", { f: { VAR: { name: "愛心" }, IMG: "heart" }, i: { VX: num(-40), VY: num(0) } }),
        t("a_kind", { f: { KIND: "PowerUp" }, i: spIn("愛心") }),
        t("a_set", { f: { P: "y" }, i: { ...spIn("愛心"), V: num(60) } }),
        t("a_overlap", { f: { KIND: "Player", KIND2: "PowerUp" } })
      );
    }
    if (n >= 6) {
      sp.push(
        lbl("魔法羽毛"),
        t("a_proj_from", { f: { VAR: { name: "羽毛" }, IMG: "feather" }, i: { FROM: sv("mySprite"), VX: num(120), VY: num(0) } }),
        t("a_overlap", { f: { KIND: "Projectile", KIND2: "Enemy" } }),
        t("a_ev_sprite"),
        t("a_destroy", { i: { S: ev("a_ev_sprite") } })
      );
    }
    if (n >= 7) {
      sp.push(
        lbl("雷雲大王"),
        t("a_create", { f: { VAR: { name: "大王" }, IMG: "stormKing", KIND: "Boss" } }),
        t("a_pos", { i: { ...spIn("大王"), X: num(135), Y: num(60) } }),
        t("a_vel", { i: { ...spIn("大王"), VX: num(0), VY: num(30) } }),
        t("a_flag", { f: { F: "bounce" }, i: spIn("大王") }),
        t("a_hp_set", { i: { ...spIn("大王"), V: num(10) } }),
        t("a_overlap", { f: { KIND: "Projectile", KIND2: "Boss" } }),
        t("a_hp_change", { i: { S: ev("a_ev_other"), V: num(-1) } })
      );
    }
    if (n >= 8) {
      sp.push(
        t("a_proj_from", { f: { VAR: { name: "閃電" }, IMG: "bolt" }, i: { FROM: sv("大王"), VX: num(-90), VY: num(0) } }),
        t("a_kind", { f: { KIND: "EnemyShot" }, i: spIn("閃電") }),
        t("a_overlap", { f: { KIND: "Player", KIND2: "EnemyShot" } }),
        t("a_count_kind", { f: { KIND: "Boss" } }),
        t("a_hp_get", { i: { S: ev("a_ev_other") } })
      );
    }
    const ctl = [t("a_move", { i: { ...spIn(), VX: num(80), VY: num(80) } })];
    if (n >= 6) ctl.push(t("a_button", { f: { BTN: "A", EV: "pressed" } }));
    const anim = [t("a_anim", { f: { ANIM: "owlRight", MS: 150, LOOP: true }, i: spIn() })];
    const scene = [t("a_bg_img", { f: { BG: "skyTown" } }), t("a_scroll", { i: { VX: num(-30), VY: num(0) } })];
    if (n >= 3) scene.push(t("a_shake"));
    const game = [t("a_start")];
    if (n >= 2) game.push(t("a_interval", { f: { MS: 1500 } }), t("a_sound", { f: { SND: "baDing" } }));
    if (n >= 4) game.push(t("a_score_reach", { f: { N: 10 } }), t("a_banner", { i: { TEXT: txt("好棒！"), MS: num(1500) } }), t("a_gameover", { f: { WIN: true } }));
    if (n >= 7) game.push(t("a_splash", { i: { TITLE: txt("雷雲大王來了！"), SUB: txt("用羽毛打敗牠") } }));
    if (n >= 8) game.push(t("a_dialog", { i: { WHO: txt("貓頭鷹"), TEXT: txt("信都送到囉！") } }));
    const info = [];
    if (n >= 2) info.push(t("a_score_set", { i: { V: num(0) } }), t("a_score_change", { i: { V: num(1) } }));
    if (n >= 3) info.push(t("a_life_set", { i: { V: num(3) } }), t("a_life_change", { i: { V: num(-1) } }));
    if (n >= 4) info.push(t("a_countdown", { i: { V: num(60) } }), t("a_cd_end"));
    const cats = [cat("角色", C.sp, sp), cat("控制器", C.ctl, ctl), cat("動畫", C.anim, anim), cat("場景", C.scene, scene), cat("遊戲", C.game, game)];
    if (info.length) cats.push(cat("資訊", C.info, info));
    if (n >= 8) cats.push(CAT_LOGIC(false));
    if (n >= 2) cats.push(CAT_MATH);
    cats.push(CAT_VARS);
    return { kind: "categoryToolbox", contents: cats };
  }

  /* --- 天空郵差：參考解答 --- */
  function skyStart(o) {
    const list = [
      b("a_bg_img", { BG: "skyTown" }),
      b("a_scroll", {}, { VX: num(-30), VY: num(0) }),
      b("a_create", { VAR: { name: "mySprite" }, IMG: "owl", KIND: "Player" }),
      b("a_anim", { ANIM: "owlRight", MS: 150, LOOP: true }, spIn()),
      b("a_move", {}, { ...spIn(), VX: num(80), VY: num(80) }),
      b("a_flag", { F: "stay", ON: true }, spIn()),
    ];
    if (o.score) list.push(b("a_score_set", {}, { V: num(0) }));
    if (o.life) list.push(b("a_life_set", {}, { V: num(3) }));
    if (o.cd) list.push(b("a_countdown", {}, { V: num(o.cd) }));
    return hat("a_start", {}, list, [30, 30]);
  }
  const skyLetterSpawn = () => hat("a_interval", { MS: 1500 }, [
    b("a_proj", { VAR: { name: "信件" }, IMG: "letter" }, { VX: num(-50), VY: num(0) }),
    b("a_kind", { KIND: "Food" }, spIn("信件")),
    b("a_set", { P: "y" }, { ...spIn("信件"), V: rnd(10, 110) }),
  ], [440, 30]);
  const skyLetterGet = () => hat("a_overlap", { KIND: "Player", KIND2: "Food" }, [
    b("a_destroy", { FX: "sparkles" }, { S: ev("a_ev_other") }),
    b("a_score_change", {}, { V: num(1) }),
    b("a_sound", { SND: "baDing" }),
  ], [440, 190]);
  const skyCloudSpawn = () => hat("a_interval", { MS: 2000 }, [
    b("a_proj", { VAR: { name: "烏雲" }, IMG: "stormCloud" }, { VX: num(-40), VY: num(0) }),
    b("a_kind", { KIND: "Enemy" }, spIn("烏雲")),
    b("a_set", { P: "y" }, { ...spIn("烏雲"), V: rnd(10, 110) }),
  ], [30, 330]);
  const skyCloudHit = (say) => hat("a_overlap", { KIND: "Player", KIND2: "Enemy" }, [
    b("a_destroy", { FX: "fire" }, { S: ev("a_ev_other") }),
    b("a_life_change", {}, { V: num(-1) }),
    b("a_shake"),
    b("a_sound", { SND: "hit" }),
    ...(say ? [b("a_say", {}, { ...spIn(), T: txt("哎呀！"), MS: num(500) })] : []),
  ], [440, 330]);
  const skyCdEnd = () => hat("a_cd_end", {}, [b("a_gameover", { WIN: true })], [30, 500]);
  const skyScore10 = () => hat("a_score_reach", { N: 10 }, [
    b("a_banner", {}, { TEXT: txt("送出 10 封信了！好棒！"), MS: num(1500) }),
    b("a_sound", { SND: "powerUp" }),
  ], [440, 520]);
  const skySparrow = () => hat("a_interval", { MS: 3000 }, [
    b("a_proj", { VAR: { name: "麻雀" }, IMG: "sparrow" }, { VX: num(-70), VY: rnd(-20, 20) }),
    b("a_kind", { KIND: "Enemy" }, spIn("麻雀")),
    b("a_set", { P: "y" }, { ...spIn("麻雀"), V: rnd(20, 100) }),
  ], [30, 620]);
  const skyHeartSpawn = () => hat("a_interval", { MS: 7000 }, [
    b("a_proj", { VAR: { name: "愛心" }, IMG: "heart" }, { VX: num(-40), VY: num(0) }),
    b("a_kind", { KIND: "PowerUp" }, spIn("愛心")),
    b("a_set", { P: "y" }, { ...spIn("愛心"), V: rnd(10, 110) }),
  ], [440, 660]);
  const skyHeartGet = () => hat("a_overlap", { KIND: "Player", KIND2: "PowerUp" }, [
    b("a_destroy", { FX: "sparkles" }, { S: ev("a_ev_other") }),
    b("a_life_change", {}, { V: num(1) }),
    b("a_sound", { SND: "heal" }),
  ], [440, 820]);
  const skyFeather = () => hat("a_button", { BTN: "A", EV: "pressed" }, [
    b("a_proj_from", { VAR: { name: "羽毛" }, IMG: "feather" }, { FROM: sv("mySprite"), VX: num(120), VY: num(0) }),
    b("a_sound", { SND: "magicWand" }),
  ], [30, 780]);
  const skyFeatherHit = () => hat("a_overlap", { KIND: "Projectile", KIND2: "Enemy" }, [
    b("a_destroy", {}, { S: ev("a_ev_sprite") }),
    b("a_destroy", { FX: "fire" }, { S: ev("a_ev_other") }),
    b("a_score_change", {}, { V: num(1) }),
  ], [30, 900]);
  const skyBossCome = () => hat("a_score_reach", { N: 15 }, [
    b("a_splash", {}, { TITLE: txt("雷雲大王來了！"), SUB: txt("用羽毛打敗牠") }),
    b("a_create", { VAR: { name: "大王" }, IMG: "stormKing", KIND: "Boss" }),
    b("a_pos", {}, { ...spIn("大王"), X: num(135), Y: num(60) }),
    b("a_vel", {}, { ...spIn("大王"), VX: num(0), VY: num(30) }),
    b("a_flag", { F: "bounce", ON: true }, spIn("大王")),
    b("a_hp_set", { BAR: true }, { ...spIn("大王"), V: num(10) }),
    b("a_sound", { SND: "boss" }),
  ], [440, 960]);
  const skyBossHit = (finale) => hat("a_overlap", { KIND: "Projectile", KIND2: "Boss" }, [
    b("a_destroy", {}, { S: ev("a_ev_sprite") }),
    b("a_hp_change", {}, { S: ev("a_ev_other"), V: num(-1) }),
    b("a_sound", { SND: "hit" }),
    ...(finale ? [b("controls_if", {}, {
      IF0: cmp("LTE", { block: b("a_hp_get", {}, { S: ev("a_ev_other") }) }, num(0)),
      DO0: { block: seq([
        b("a_destroy", { FX: "fire" }, { S: ev("a_ev_other") }),
        b("a_dialog", {}, { WHO: txt("貓頭鷹"), TEXT: txt("雷雲散開了！全部的信都送到囉！") }),
        b("a_gameover", { WIN: true }),
      ]) },
    })] : []),
  ], [30, 1180]);
  const skyBolt = () => hat("a_interval", { MS: 1500 }, [
    b("controls_if", {}, {
      IF0: cmp("GT", { block: b("a_count_kind", { KIND: "Boss" }) }, num(0)),
      DO0: { block: seq([
        b("a_proj_from", { VAR: { name: "閃電" }, IMG: "bolt" }, { FROM: sv("大王"), VX: num(-90), VY: num(0) }),
        b("a_kind", { KIND: "EnemyShot" }, spIn("閃電")),
      ]) },
    }),
  ], [440, 1240]);
  const skyBoltHit = () => hat("a_overlap", { KIND: "Player", KIND2: "EnemyShot" }, [
    b("a_destroy", {}, { S: ev("a_ev_other") }),
    b("a_life_change", {}, { V: num(-1) }),
    b("a_shake"),
    b("a_sound", { SND: "hit" }),
  ], [440, 1420]);

  const skyAns = {
    1: pack([["start", skyStart({})]], [["start"]]),
    2: pack([["start", skyStart({ score: 1 })], ["letter", skyLetterSpawn()], ["get", skyLetterGet()]], [["letter"], ["start", "get"]]),
    3: pack([["start", skyStart({ score: 1, life: 1 })], ["letter", skyLetterSpawn()], ["get", skyLetterGet()], ["cloud", skyCloudSpawn()], ["hit", skyCloudHit(false)]],
      [["cloud"], ["start", "hit"]]),
    4: pack([["start", skyStart({ score: 1, life: 1, cd: 60 })], ["letter", skyLetterSpawn()], ["get", skyLetterGet()], ["cloud", skyCloudSpawn()], ["hit", skyCloudHit(true)],
      ["cdend", skyCdEnd()], ["s10", skyScore10()]], [["start", "cdend"], ["s10"], ["hit"]]),
    5: pack([["start", skyStart({ score: 1, life: 1, cd: 60 })], ["letter", skyLetterSpawn()], ["get", skyLetterGet()], ["cloud", skyCloudSpawn()], ["hit", skyCloudHit(true)],
      ["cdend", skyCdEnd()], ["s10", skyScore10()], ["sparrow", skySparrow()], ["heart", skyHeartSpawn()], ["hget", skyHeartGet()]], [["sparrow"], ["heart", "hget"]]),
  };
  const skyBase6 = (cd) => [["start", skyStart({ score: 1, life: 1, cd })], ["letter", skyLetterSpawn()], ["get", skyLetterGet()], ["cloud", skyCloudSpawn()], ["hit", skyCloudHit(true)],
    ["cdend", skyCdEnd()], ["s10", skyScore10()], ["sparrow", skySparrow()], ["heart", skyHeartSpawn()], ["hget", skyHeartGet()], ["feather", skyFeather()], ["fhit", skyFeatherHit()]];
  skyAns[6] = pack(skyBase6(60), [["feather"], ["fhit"]]);
  skyAns[7] = pack([...skyBase6(120), ["boss", skyBossCome()], ["bhit", skyBossHit(false)]], [["start", "boss"], ["bhit"]]);
  skyAns[8] = pack([...skyBase6(120), ["boss", skyBossCome()], ["bhit", skyBossHit(true)], ["bolt", skyBolt()], ["bolthit", skyBoltHit()]],
    [["bolt"], ["bolthit"], ["bhit"]]);

  const skyMeta = [
    { lesson: 1, name: "起飛！貓頭鷹郵差", hero: "owl",
      desc: "放上天空小鎮背景並讓它捲動，貓頭鷹用方向鍵在天空飛來飛去。",
      keys: "方向鍵飛行",
      story: "魔法森林的郵局最忙的一天！貓頭鷹戴上綠色貝雷帽，背起郵差包，準備飛過天空小鎮。第一步：讓天空動起來，讓貓頭鷹飛起來！",
      goal: "認識「當啟動時」、背景、捲動、建立角色、按鍵移動與動畫。",
      concepts: ["背景圖像", "背景捲動", "建立角色", "按鍵移動"],
      checklist: ["背景設為「天空小鎮」並往左捲動（vx -30）", "建立貓頭鷹角色，播放往右飛的動畫", "用方向鍵飛行（vx 80、vy 80），而且不會飛出螢幕"] },
    { lesson: 2, name: "收信件", hero: "owl",
      desc: "每 1.5 秒有一封信從右邊飛來，貓頭鷹碰到就收下、加 1 分。",
      keys: "方向鍵飛行",
      story: "信件一封一封從右邊飄過來！貓頭鷹要飛過去把信收進郵差包，每收到一封就加 1 分。",
      goal: "學會「當遊戲更新間隔」、發射物、隨機位置與「重疊」事件。",
      concepts: ["每隔一段時間", "發射物", "隨機取數", "重疊事件與得分"],
      checklist: ["每 1500 毫秒從右邊飛來一封信（vx -50），類別設為 Food", "信的 y 隨機 10～110", "貓頭鷹碰到信：信消失、得分 +1、叮咚一聲"] },
    { lesson: 3, name: "小心烏雲", hero: "owl",
      desc: "壞脾氣的小烏雲飄過來了！碰到會少一顆愛心，三顆都沒了就輸了。",
      keys: "方向鍵飛行、躲開烏雲",
      story: "天空突然變暗，一朵朵壞脾氣的小烏雲飄過來！被烏雲撞到會被雷打到，少一顆生命。",
      goal: "加入敵人、生命值，以及碰到敵人時的處理。",
      concepts: ["敵人類別 Enemy", "生命值", "鏡頭搖晃", "受傷音效"],
      checklist: ["開始時生命設為 3", "每 2000 毫秒飄來一朵小烏雲（vx -40），類別 Enemy", "碰到烏雲：烏雲消失、生命 -1、鏡頭搖晃"] },
    { lesson: 4, name: "送信倒數 60 秒", hero: "owl",
      desc: "加上 60 秒倒數，時間到就成功送完今天的信！收到 10 封還有鼓勵橫幅。",
      keys: "方向鍵飛行",
      story: "郵局規定：天黑以前要送完！給遊戲加上 60 秒倒數，撐到時間結束就贏了。收到 10 封信時，畫面上方會出現加油的話。",
      goal: "學會倒數計時、倒數結束事件、得分達到事件與角色說話。",
      concepts: ["倒數計時", "倒數結束", "得分達到", "角色說話"],
      checklist: ["開始時倒數 60 秒，倒數結束就 game over 贏了", "得分達到 10 時，上方橫幅「送出 10 封信了！好棒！」", "被烏雲撞到時，貓頭鷹說「哎呀！」"] },
    { lesson: 5, name: "調皮麻雀與愛心", hero: "owl",
      desc: "飛得歪歪斜斜的調皮麻雀出現了！還好偶爾會飄來愛心可以補生命。",
      keys: "方向鍵飛行",
      story: "一群調皮的麻雀衝過來，牠們飛得歪歪斜斜，很難躲！還好天空偶爾會飄來愛心，吃到可以多一條命。",
      goal: "用隨機速度做出斜飛的敵人，加入補生命的道具。",
      concepts: ["隨機速度 vy", "第二種敵人", "道具 PowerUp", "生命 +1"],
      checklist: ["每 3000 毫秒飛來一隻麻雀：vx -70、vy 隨機 -20～20，類別 Enemy", "每 7000 毫秒飄來一顆愛心，類別 PowerUp", "碰到愛心：愛心消失、生命 +1"] },
    { lesson: 6, name: "魔法羽毛", hero: "owl",
      desc: "按 A 鍵射出魔法羽毛，打中烏雲或麻雀就把牠們趕走並加 1 分！",
      keys: "方向鍵飛行、A 鍵（空白鍵）射羽毛",
      story: "村長送給貓頭鷹一根魔法羽毛！按 A 鍵就能射出羽毛，把擋路的烏雲和麻雀趕走。",
      goal: "學會按鍵事件、從角色發射，以及兩種發射物之間的碰撞。",
      concepts: ["A 鍵事件", "從角色發射", "sprite 和 otherSprite", "打敵人得分"],
      checklist: ["按 A 鍵時從貓頭鷹射出羽毛（vx 120）並播魔法音效", "羽毛（Projectile）碰到敵人（Enemy）：兩個都消失", "趕走一個敵人得分 +1"] },
    { lesson: 7, name: "雷雲大王現身", hero: "owl",
      desc: "得分達到 15 分時，戴著王冠的雷雲大王出現了！羽毛打中牠會扣血。",
      keys: "方向鍵飛行、A 鍵射羽毛",
      story: "轟隆隆！天空中出現一朵戴著王冠的超大雷雲——雷雲大王！牠有 10 格血，在畫面右邊上下飄動。",
      goal: "建立頭目角色：位置、速度、反彈、血量與血條。",
      concepts: ["頭目類別 Boss", "位置與速度", "碰牆反彈", "血量與血條"],
      checklist: ["倒數改成 120 秒", "得分達到 15：顯示標題畫面，建立雷雲大王（Boss）在 x 135、y 60", "大王上下移動（vy 30）並碰牆反彈，血量 10 顯示血條", "羽毛打中大王：羽毛消失、大王血量 -1"] },
    { lesson: 8, name: "晴空大結局", hero: "owl",
      desc: "雷雲大王會射閃電了！把牠的血打到 0，天空放晴，送信任務大成功！",
      keys: "方向鍵飛行、A 鍵射羽毛",
      story: "最後一戰！雷雲大王每 1.5 秒就射出一道閃電。躲開閃電、用羽毛把大王的血打光，讓天空放晴，把最後的信送到！",
      goal: "第一次用「如果」判斷：場上有大王才射閃電、大王血量 0 就勝利。",
      concepts: ["如果…那麼", "畫面中的數量", "比較大小", "勝利結局"],
      checklist: ["每 1500 毫秒：如果場上大王數量 > 0，就從大王射出閃電（vx -90），類別 EnemyShot", "被閃電打中：閃電消失、生命 -1、鏡頭搖晃", "羽毛打中大王後，如果大王血量 <= 0：大王消失、對話、game over 贏了"] },
  ];
  skyMeta.forEach((m) => { m.ans = skyAns[m.lesson]; });

  /* =====================================================================
   *  主題四：灰兔跳跳大冒險（hop1 ～ hop8）— 中年級（3–5 年級）
   * ===================================================================== */
  function hopToolbox(n) {
    const sp = [
      t("a_create", { f: { VAR: { name: "mySprite" }, IMG: "rabbit", KIND: "Player" } }),
      t("a_set", { f: { P: "ay" }, i: { ...spIn(), V: num(350) } }),
    ];
    if (n >= 2) sp.push(t("a_set", { f: { P: "vy" }, i: { ...spIn(), V: num(-200) } }));
    if (n >= 3) sp.push(t("a_set", { f: { P: "vy" }, i: { ...spIn(), V: num(0) } }));
    if (n >= 5) {
      sp.push(
        lbl("蘑菇巡邏兵"),
        t("a_create", { f: { VAR: { name: "蘑菇" }, IMG: "mush", KIND: "Enemy" } }),
        t("a_set", { f: { P: "vx" }, i: { ...spIn("蘑菇"), V: num(-30) } }),
        t("a_flag", { f: { F: "bounce" }, i: spIn("蘑菇") }),
        t("a_overlap", { f: { KIND: "Player", KIND2: "Enemy" } }),
        t("a_ev_other"),
        t("a_get", { f: { P: "vy" }, i: spIn() }),
        t("a_get", { f: { P: "y" }, i: spIn() }),
        t("a_get", { f: { P: "y" }, i: { S: ev("a_ev_other") } }),
        t("a_destroy", { f: { FX: "disintegrate" }, i: { S: ev("a_ev_other") } })
      );
    }
    if (n >= 7) {
      sp.push(
        lbl("洞穴蝙蝠"),
        t("a_create", { f: { VAR: { name: "蝙蝠" }, IMG: "bat", KIND: "Enemy" } }),
        t("a_set", { f: { P: "vy" }, i: { ...spIn("蝙蝠"), V: num(40) } }),
        t("a_flag", { f: { F: "bounce" }, i: spIn("蝙蝠") }),
        t("a_destroy_all", { f: { KIND: "Enemy" } })
      );
    }
    if (n >= 8) {
      sp.push(
        lbl("暴躁熊大王"),
        t("a_create", { f: { VAR: { name: "熊王" }, IMG: "bearBoss", KIND: "Boss" } }),
        t("a_set", { f: { P: "ay" }, i: { ...spIn("熊王"), V: num(350) } }),
        t("a_hp_set", { i: { ...spIn("熊王"), V: num(6) } }),
        t("a_set", { f: { P: "vy" }, i: { ...spIn("熊王"), V: num(-220) } }),
        t("a_set", { f: { P: "vx" }, i: { ...spIn("熊王"), V: num(-60) } }),
        t("a_get", { f: { P: "x" }, i: spIn() }),
        t("a_get", { f: { P: "x" }, i: spIn("熊王") }),
        t("a_count_kind", { f: { KIND: "Boss" } }),
        t("a_overlap", { f: { KIND: "Player", KIND2: "Boss" } }),
        t("a_hp_change", { i: { S: ev("a_ev_other"), V: num(-1) } }),
        t("a_hp_get", { i: { S: ev("a_ev_other") } }),
        t("a_invuln", { i: { S: ev("a_ev_other"), MS: num(800) } }),
        t("a_is_invuln", { i: { S: ev("a_ev_other") } }),
        t("a_destroy", { f: { FX: "fire" }, i: { S: ev("a_ev_other") } })
      );
    }
    const ctl = [
      t("a_move", { i: { ...spIn(), VX: num(80), VY: num(0) } }),
      t("a_button", { f: { BTN: "left", EV: "pressed" } }),
      t("a_button", { f: { BTN: "left", EV: "released" } }),
    ];
    if (n >= 2) ctl.push(t("a_button", { f: { BTN: "A", EV: "pressed" } }));
    const anim = [
      t("a_anim", { f: { ANIM: "rabbitLeft", MS: 100, LOOP: true }, i: spIn() }),
      t("a_anim_stop", { i: spIn() }),
    ];
    const scene = [
      t("a_bg_color", { f: { COLOR: "9" } }),
      t("a_tilemap", { f: { MAP: "hopMeadow" } }),
      t("a_camera", { i: spIn() }),
      t("a_place", { i: { ...spIn(), LOC: loc(1, 5) } }),
    ];
    if (n >= 2) {
      scene.push(
        t("a_hitting", { f: { DIR: "bottom" }, i: spIn() }),
        lbl("貼圖"),
        t("a_tile", { f: { KIND: "Player", TILE: "carrotT" } }),
        t("a_ev_loc"),
        t("a_set_tile", { f: { TILE: "none" }, i: { LOC: ev("a_ev_loc") } })
      );
    }
    if (n >= 3) scene.push(t("a_tile", { f: { KIND: "Player", TILE: "flagT" } }), t("a_tile", { f: { KIND: "Player", TILE: "spike" } }), t("a_loc", { i: { C: num(1), R: num(5) } }));
    if (n >= 4) scene.push(t("a_tile", { f: { KIND: "Player", TILE: "water" } }), t("a_shake"));
    if (n >= 5) scene.push(t("a_tiles_of", { f: { TILE: "mushMark" } }));
    if (n >= 6) scene.push(t("a_tile", { f: { KIND: "Player", TILE: "checkT" } }), t("a_tile", { f: { KIND: "Player", TILE: "springT" } }), t("a_set_tile", { f: { TILE: "checkOn" }, i: { LOC: ev("a_ev_loc") } }));
    if (n >= 7) scene.push(t("a_tilemap", { f: { MAP: "hopCave" } }), t("a_bg_color", { f: { COLOR: "15" } }), t("a_tiles_of", { f: { TILE: "batMark" } }), t("a_tile", { f: { KIND: "Player", TILE: "lava" } }), t("a_tile", { f: { KIND: "Player", TILE: "caveGate" } }));
    if (n >= 8) scene.push(t("a_tilemap", { f: { MAP: "hopArena" } }), t("a_tile", { f: { KIND: "Player", TILE: "goldCarrot" } }), t("a_set_tile", { f: { TILE: "goldCarrot" }, i: { LOC: loc(8, 5) } }));
    const game = [t("a_start")];
    if (n >= 2) game.push(t("a_sound", { f: { SND: "jumpUp" } }));
    if (n >= 3) game.push(t("a_gameover", { f: { WIN: true } }));
    if (n >= 6) game.push(t("a_banner", { i: { TEXT: txt("存檔成功！"), MS: num(1200) } }));
    if (n >= 8) game.push(t("a_interval", { f: { MS: 1800 } }), t("a_splash", { i: { TITLE: txt("暴躁熊大王"), SUB: txt("跳到牠頭上踩 6 下！") } }), t("a_dialog", { i: { WHO: txt("灰兔"), TEXT: txt("黃金紅蘿蔔到手了！") } }));
    const info = [];
    if (n >= 2) info.push(t("a_score_set", { i: { V: num(0) } }), t("a_score_change", { i: { V: num(1) } }));
    if (n >= 3) info.push(t("a_life_set", { i: { V: num(3) } }), t("a_life_change", { i: { V: num(-1) } }));
    const cats = [cat("角色", C.sp, sp), cat("控制器", C.ctl, ctl), cat("動畫", C.anim, anim), cat("場景", C.scene, scene), cat("遊戲", C.game, game)];
    if (info.length) cats.push(cat("資訊", C.info, info));
    if (n >= 2) cats.push(CAT_LOGIC(n >= 5));
    if (n >= 5) cats.push(CAT_LOOPS);
    cats.push(CAT_VARS);
    if (n >= 4) cats.push(CAT_FUNCS);
    return { kind: "categoryToolbox", contents: cats };
  }

  /* --- 灰兔跳跳：參考解答 --- */
  function hopStart1(o) {
    const list = [
      b("a_bg_color", { COLOR: "9" }),
      b("a_tilemap", { MAP: "hopMeadow" }),
      b("a_create", { VAR: { name: "mySprite" }, IMG: "rabbit", KIND: "Player" }),
      b("a_place", {}, { ...spIn(), LOC: loc(1, 5) }),
      b("a_move", {}, { ...spIn(), VX: num(80), VY: num(0) }),
      b("a_set", { P: "ay" }, { ...spIn(), V: num(350) }),
      b("a_camera", {}, spIn()),
    ];
    if (o.score) list.push(b("a_score_set", {}, { V: num(0) }));
    if (o.life) list.push(b("a_life_set", {}, { V: num(3) }));
    if (o.mush) list.push(hopMushLoop());
    if (o.respawn) list.push(varSet("重生點", loc(1, 5)));
    return hat("a_start", {}, list, [30, 30]);
  }
  function hopMushLoop() {
    return b("controls_forEach", { VAR: { name: "位置" } }, {
      LIST: { block: b("a_tiles_of", { TILE: "mushMark" }) },
      DO: { block: seq([
        b("a_create", { VAR: { name: "蘑菇" }, IMG: "mush", KIND: "Enemy" }),
        b("a_place", {}, { S: sv("蘑菇"), LOC: sv("位置") }),
        b("a_set_tile", { TILE: "none" }, { LOC: sv("位置") }),
        b("a_set", { P: "vx" }, { ...spIn("蘑菇"), V: num(-30) }),
        b("a_flag", { F: "bounce", ON: true }, spIn("蘑菇")),
      ]) },
    });
  }
  function hopBatLoop() {
    return b("controls_forEach", { VAR: { name: "位置" } }, {
      LIST: { block: b("a_tiles_of", { TILE: "batMark" }) },
      DO: { block: seq([
        b("a_create", { VAR: { name: "蝙蝠" }, IMG: "bat", KIND: "Enemy" }),
        b("a_place", {}, { S: sv("蝙蝠"), LOC: sv("位置") }),
        b("a_set_tile", { TILE: "none" }, { LOC: sv("位置") }),
        b("a_set", { P: "vy" }, { ...spIn("蝙蝠"), V: num(40) }),
        b("a_flag", { F: "bounce", ON: true }, spIn("蝙蝠")),
      ]) },
    });
  }
  const walkBtn = (btn, anim, y) => hat("a_button", { BTN: btn, EV: "pressed" }, [b("a_anim", { ANIM: anim, MS: 100, LOOP: true }, spIn())], [440, y]);
  const stopBtn = (btn, y) => hat("a_button", { BTN: btn, EV: "released" }, [b("a_anim_stop", {}, spIn())], [440, y]);
  const hopWalk = () => [["left", walkBtn("left", "rabbitLeft", 30)], ["right", walkBtn("right", "rabbitRight", 120)], ["leftUp", stopBtn("left", 210)], ["rightUp", stopBtn("right", 300)]];
  const hopJump = () => hat("a_button", { BTN: "A", EV: "pressed" }, [
    b("controls_if", {}, {
      IF0: { block: b("a_hitting", { DIR: "bottom" }, spIn()) },
      DO0: { block: seq([b("a_set", { P: "vy" }, { ...spIn(), V: num(-200) }), b("a_sound", { SND: "jumpUp" })]) },
    }),
  ], [440, 400]);
  const hopCarrot = () => hat("a_tile", { KIND: "Player", TILE: "carrotT" }, [
    b("a_score_change", {}, { V: num(1) }),
    b("a_set_tile", { TILE: "none" }, { LOC: ev("a_ev_loc") }),
    b("a_sound", { SND: "baDing" }),
  ], [440, 540]);
  const hopFlagWin = () => hat("a_tile", { KIND: "Player", TILE: "flagT" }, [b("a_gameover", { WIN: true })], [440, 680]);
  const hopSpikeRaw = () => hat("a_tile", { KIND: "Player", TILE: "spike" }, [
    b("a_life_change", {}, { V: num(-1) }),
    b("a_sound", { SND: "hit" }),
    b("a_place", {}, { ...spIn(), LOC: loc(1, 5) }),
    b("a_set", { P: "vy" }, { ...spIn(), V: num(0) }),
  ], [440, 770]);
  const hopHurtFn = (respawn) => fnDef("受傷", [
    b("a_life_change", {}, { V: num(-1) }),
    b("a_sound", { SND: "hit" }),
    b("a_shake"),
    b("a_place", {}, { ...spIn(), LOC: respawn ? sv("重生點") : loc(1, 5) }),
    b("a_set", { P: "vy" }, { ...spIn(), V: num(0) }),
  ], [30, 460]);
  const hopTileHurt = (tile, y) => hat("a_tile", { KIND: "Player", TILE: tile }, [fnCall("受傷")], [440, y]);
  const hopStomp = () => hat("a_overlap", { KIND: "Player", KIND2: "Enemy" }, [
    b("controls_if", {}, {
      IF0: logicOp("AND", cmp("GT", getP(sv("mySprite"), "vy"), num(0)), cmp("LT", getP(sv("mySprite"), "y"), getP(ev("a_ev_other"), "y"))),
      DO0: { block: seq([
        b("a_destroy", { FX: "disintegrate" }, { S: ev("a_ev_other") }),
        b("a_set", { P: "vy" }, { ...spIn(), V: num(-150) }),
        b("a_score_change", {}, { V: num(3) }),
      ]) },
      ELSE: { block: fnCall("受傷") },
    }, { extraState: { hasElse: true } }),
  ], [30, 680]);
  const hopCheck = () => hat("a_tile", { KIND: "Player", TILE: "checkT" }, [
    varSet("重生點", ev("a_ev_loc")),
    b("a_set_tile", { TILE: "checkOn" }, { LOC: ev("a_ev_loc") }),
    b("a_banner", {}, { TEXT: txt("存檔成功！"), MS: num(1200) }),
    b("a_sound", { SND: "powerUp" }),
  ], [440, 1040]);
  const hopSpring = () => hat("a_tile", { KIND: "Player", TILE: "springT" }, [
    b("a_set", { P: "vy" }, { ...spIn(), V: num(-330) }),
    b("a_sound", { SND: "jumpUp" }),
  ], [440, 1200]);

  /* 第 7 堂起：開始時只做主角，地圖交給「載入」函式 */
  function hopStart7() {
    return hat("a_start", {}, [
      b("a_create", { VAR: { name: "mySprite" }, IMG: "rabbit", KIND: "Player" }),
      b("a_move", {}, { ...spIn(), VX: num(80), VY: num(0) }),
      b("a_set", { P: "ay" }, { ...spIn(), V: num(350) }),
      b("a_camera", {}, spIn()),
      b("a_score_set", {}, { V: num(0) }),
      b("a_life_set", {}, { V: num(3) }),
      fnCall("載入草原"),
    ], [30, 30]);
  }
  function hopLoadMeadow() {
    return fnDef("載入草原", [
      b("a_bg_color", { COLOR: "9" }),
      b("a_tilemap", { MAP: "hopMeadow" }),
      b("a_destroy_all", { KIND: "Enemy" }),
      varSet("重生點", loc(1, 5)),
      b("a_place", {}, { ...spIn(), LOC: sv("重生點") }),
      hopMushLoop(),
    ], [30, 1300]);
  }
  function hopLoadCave() {
    return fnDef("載入洞穴", [
      b("a_bg_color", { COLOR: "15" }),
      b("a_tilemap", { MAP: "hopCave" }),
      b("a_destroy_all", { KIND: "Enemy" }),
      varSet("重生點", loc(1, 5)),
      b("a_place", {}, { ...spIn(), LOC: sv("重生點") }),
      hopMushLoop(),
      hopBatLoop(),
      b("a_banner", {}, { TEXT: txt("進入螢光洞穴！"), MS: num(1500) }),
    ], [30, 1620]);
  }
  const hopFlagCave = () => hat("a_tile", { KIND: "Player", TILE: "flagT" }, [b("a_sound", { SND: "portal" }), fnCall("載入洞穴")], [440, 680]);
  const hopGateWin = () => hat("a_tile", { KIND: "Player", TILE: "caveGate" }, [b("a_gameover", { WIN: true })], [440, 1380]);
  const hopGateBoss = () => hat("a_tile", { KIND: "Player", TILE: "caveGate" }, [b("a_sound", { SND: "portal" }), fnCall("載入擂台")], [440, 1380]);
  function hopLoadArena() {
    return fnDef("載入擂台", [
      b("a_bg_color", { COLOR: "8" }),
      b("a_tilemap", { MAP: "hopArena" }),
      b("a_destroy_all", { KIND: "Enemy" }),
      varSet("重生點", loc(1, 5)),
      b("a_place", {}, { ...spIn(), LOC: sv("重生點") }),
      b("a_create", { VAR: { name: "熊王" }, IMG: "bearBoss", KIND: "Boss" }),
      b("a_place", {}, { S: sv("熊王"), LOC: loc(12, 5) }),
      b("a_set", { P: "ay" }, { ...spIn("熊王"), V: num(350) }),
      b("a_hp_set", { BAR: true }, { ...spIn("熊王"), V: num(6) }),
      b("a_sound", { SND: "boss" }),
      b("a_splash", {}, { TITLE: txt("暴躁熊大王"), SUB: txt("跳到牠頭上踩 6 下！") }),
    ], [30, 2100]);
  }
  const hopBearJump = () => hat("a_interval", { MS: 1800 }, [
    b("controls_if", {}, {
      IF0: cmp("GT", { block: b("a_count_kind", { KIND: "Boss" }) }, num(0)),
      DO0: { block: seq([
        b("a_set", { P: "vy" }, { ...spIn("熊王"), V: num(-220) }),
        b("controls_if", {}, {
          IF0: cmp("LT", getP(sv("mySprite"), "x"), getP(sv("熊王"), "x")),
          DO0: { block: b("a_set", { P: "vx" }, { ...spIn("熊王"), V: num(-60) }) },
          ELSE: { block: b("a_set", { P: "vx" }, { ...spIn("熊王"), V: num(60) }) },
        }, { extraState: { hasElse: true } }),
      ]) },
    }),
  ], [440, 1500]);
  const hopBearStomp = () => hat("a_overlap", { KIND: "Player", KIND2: "Boss" }, [
    b("controls_if", {}, {
      IF0: logicOp("AND", cmp("GT", getP(sv("mySprite"), "vy"), num(0)), cmp("LT", getP(sv("mySprite"), "y"), getP(ev("a_ev_other"), "y"))),
      DO0: { block: seq([
        b("a_set", { P: "vy" }, { ...spIn(), V: num(-220) }),
        b("controls_if", {}, {
          IF0: notB({ block: b("a_is_invuln", {}, { S: ev("a_ev_other") }) }),
          DO0: { block: seq([
            b("a_hp_change", {}, { S: ev("a_ev_other"), V: num(-1) }),
            b("a_invuln", {}, { S: ev("a_ev_other"), MS: num(800) }),
            b("a_sound", { SND: "hit" }),
            b("a_shake"),
          ]) },
        }),
        b("controls_if", {}, {
          IF0: cmp("LTE", { block: b("a_hp_get", {}, { S: ev("a_ev_other") }) }, num(0)),
          DO0: { block: seq([
            b("a_destroy", { FX: "fire" }, { S: ev("a_ev_other") }),
            b("a_set_tile", { TILE: "goldCarrot" }, { LOC: loc(8, 5) }),
            b("a_banner", {}, { TEXT: txt("打敗熊大王了！快去拿黃金紅蘿蔔！"), MS: num(2500) }),
          ]) },
        }),
      ]) },
      ELSE: { block: fnCall("受傷") },
    }, { extraState: { hasElse: true } }),
  ], [440, 1760]);
  const hopGold = () => hat("a_tile", { KIND: "Player", TILE: "goldCarrot" }, [
    b("a_set_tile", { TILE: "none" }, { LOC: ev("a_ev_loc") }),
    b("a_dialog", {}, { WHO: txt("酷丁狐"), TEXT: txt("灰兔好厲害！你打敗了暴躁熊大王！") }),
    b("a_dialog", {}, { WHO: txt("灰兔"), TEXT: txt("黃金紅蘿蔔到手了！森林又和平了！") }),
    b("a_gameover", { WIN: true }),
  ], [440, 2160]);

  const hopBase = (o) => [["start", hopStart1(o)], ...hopWalk()];
  const hopAns = {
    1: pack(hopBase({}), [["start"], ["left", "right"], ["leftUp", "rightUp"]]),
    2: pack([...hopBase({ score: 1 }), ["jump", hopJump()], ["carrot", hopCarrot()]], [["jump"], ["start", "carrot"]]),
    3: pack([...hopBase({ score: 1, life: 1 }), ["jump", hopJump()], ["carrot", hopCarrot()], ["flag", hopFlagWin()], ["spike", hopSpikeRaw()]], [["flag"], ["start", "spike"]]),
    4: pack([...hopBase({ score: 1, life: 1 }), ["jump", hopJump()], ["carrot", hopCarrot()], ["flag", hopFlagWin()], ["spike", hopTileHurt("spike", 770)], ["hurt", hopHurtFn(false)], ["water", hopTileHurt("water", 860)]],
      [["hurt", "spike"], ["water"]]),
    5: pack([...hopBase({ score: 1, life: 1, mush: 1 }), ["jump", hopJump()], ["carrot", hopCarrot()], ["flag", hopFlagWin()], ["spike", hopTileHurt("spike", 770)], ["hurt", hopHurtFn(false)], ["water", hopTileHurt("water", 860)], ["stomp", hopStomp()]],
      [["start"], ["stomp"]]),
    6: pack([...hopBase({ score: 1, life: 1, mush: 1, respawn: 1 }), ["jump", hopJump()], ["carrot", hopCarrot()], ["flag", hopFlagWin()], ["spike", hopTileHurt("spike", 770)], ["hurt", hopHurtFn(true)], ["water", hopTileHurt("water", 860)], ["stomp", hopStomp()], ["check", hopCheck()], ["spring", hopSpring()]],
      [["start", "hurt", "check"], ["spring"]]),
  };
  const hop7Base = () => [["start", hopStart7()], ...hopWalk(), ["jump", hopJump()], ["carrot", hopCarrot()], ["flag", hopFlagCave()], ["spike", hopTileHurt("spike", 770)], ["hurt", hopHurtFn(true)], ["water", hopTileHurt("water", 860)], ["stomp", hopStomp()], ["check", hopCheck()], ["spring", hopSpring()],
    ["meadow", hopLoadMeadow()], ["cave", hopLoadCave()], ["lava", hopTileHurt("lava", 1290)]];
  hopAns[7] = pack([...hop7Base(), ["gate", hopGateWin()]], [["meadow", "start"], ["cave", "flag"], ["lava", "gate"]]);
  hopAns[8] = pack([...hop7Base(), ["gate", hopGateBoss()], ["arena", hopLoadArena()], ["bearJump", hopBearJump()], ["bearStomp", hopBearStomp()], ["gold", hopGold()]],
    [["arena", "gate"], ["bearJump"], ["bearStomp"], ["gold"]]);

  const hopMeta = [
    { lesson: 1, name: "森林起跑線", hero: "rabbit",
      desc: "載入森林草原地圖，灰兔受重力影響站在草地上，左右走路還會播放動畫。",
      keys: "◀ ▶ 左右走",
      story: "森林裡的「黃金紅蘿蔔」被暴躁熊大王搶走了！灰兔決定出發把它找回來。第一步：走進森林草原，學會左右走路！",
      goal: "貼圖地圖、重力（加速度 ay）、鏡頭跟隨與左右走路動畫。",
      concepts: ["貼圖地圖", "重力 ay", "鏡頭跟隨", "按下／放開事件"],
      checklist: ["背景淺藍色，載入「森林草原」地圖，灰兔放在第 1 欄第 5 列", "左右移動（vx 80、vy 0）、重力 ay 350、鏡頭跟隨", "按住 ◀／▶ 播放往左／往右走的動畫", "放開 ◀／▶ 停止動畫"] },
    { lesson: 2, name: "跳跳兔收紅蘿蔔", hero: "rabbit",
      desc: "按 A 鍵跳起來（只有腳踩在地上才能跳），吃到紅蘿蔔就加 1 分。",
      keys: "◀ ▶ 移動、A 鍵（空白鍵）跳",
      story: "草原上有好多紅蘿蔔，有些還放在木箱上面！灰兔要學會跳躍，把紅蘿蔔通通收集起來。",
      goal: "用「如果」判斷腳有沒有踩在地上，學會重疊貼圖事件。",
      concepts: ["如果…那麼", "碰撞到下方的牆", "速度 vy", "重疊貼圖與 location"],
      checklist: ["按 A 鍵：如果灰兔碰撞到下方的牆，vy 設為 -200 並播跳躍音效", "開始時得分設為 0", "碰到紅蘿蔔：得分 +1，把那一格換成透明"] },
    { lesson: 3, name: "終點旗與尖刺", hero: "rabbit",
      desc: "走到終點旗就過關！踩到尖刺會少一條命，並回到起點。",
      keys: "◀ ▶ 移動、A 鍵跳",
      story: "草原的最右邊插著一支紅色終點旗。可是路上有尖刺！踩到會痛，還會被送回起點。",
      goal: "加入勝利條件與受傷處理：生命、回到起點、速度歸零。",
      concepts: ["勝利條件", "生命值", "放回指定位置", "速度歸零"],
      checklist: ["碰到終點旗：game over 贏了", "開始時生命設為 3", "碰到尖刺：生命 -1、受傷音效、回到第 1 欄第 5 列、vy 設為 0"] },
    { lesson: 4, name: "掉進水裡與受傷函式", hero: "rabbit",
      desc: "把受傷的積木整理成「受傷」函式，尖刺和水坑都呼叫它。",
      keys: "◀ ▶ 移動、A 鍵跳",
      story: "草原上有三個水坑，掉進去也會受傷！同樣的受傷積木要寫兩次太麻煩了，我們把它變成一個「函式」。",
      goal: "認識函式：把重複的積木整理起來，在不同地方呼叫。",
      concepts: ["建立函式", "呼叫函式", "鏡頭搖晃", "重複利用程式"],
      checklist: ["建立函式「受傷」：生命 -1、音效、鏡頭搖晃、回到起點、vy 0", "尖刺改成呼叫「受傷」", "碰到水：呼叫「受傷」"] },
    { lesson: 5, name: "蘑菇巡邏兵", hero: "rabbit",
      desc: "用迴圈在每個蘑菇巢放一隻蘑菇怪來回巡邏，從上面踩扁牠可以加 3 分！",
      keys: "◀ ▶ 移動、A 鍵跳",
      story: "熊大王派了蘑菇巡邏兵守在石頭之間！從上面跳下來踩扁牠們，從側面撞到就會受傷。",
      goal: "用「對於…中的每個」迴圈放敵人，用「且」組合兩個條件判斷踩扁。",
      concepts: ["迴圈與位置陣列", "碰牆反彈", "且（AND）", "如果…否則"],
      checklist: ["開始時：對於每個「蘑菇巢」位置，建立蘑菇（Enemy）放上去、把那格換透明", "蘑菇 vx -30 並碰牆反彈", "碰到敵人：如果灰兔往下掉（vy > 0）且在敵人上面（y 比較小）→ 踩扁、彈起、+3 分；否則呼叫「受傷」"] },
    { lesson: 6, name: "存檔點與彈簧", hero: "rabbit",
      desc: "碰到存檔旗會記住位置，受傷時從存檔點重來；踩到彈簧可以跳得超高！",
      keys: "◀ ▶ 移動、A 鍵跳",
      story: "每次受傷都要從頭開始好累！路上有灰色的存檔旗，碰一下就會變綠色，之後受傷就從這裡重來。還有紅色彈簧，可以把灰兔彈到高高的木箱上！",
      goal: "用變數記住位置（Location），讓函式使用變數。",
      concepts: ["變數存位置", "換貼圖表示狀態", "上方橫幅", "彈簧大跳"],
      checklist: ["開始時建立變數「重生點」= 第 1 欄第 5 列", "「受傷」改成回到「重生點」", "碰到存檔旗：重生點 = location、換成亮起的存檔旗、橫幅「存檔成功！」", "碰到彈簧：vy 設為 -330"] },
    { lesson: 7, name: "螢光洞穴", hero: "rabbit",
      desc: "用「載入草原」「載入洞穴」兩個函式管理關卡；終點旗變成洞穴入口，洞裡有上下飛的蝙蝠和岩漿！",
      keys: "◀ ▶ 移動、A 鍵跳",
      story: "終點旗的後面是一個發著紫光的洞穴！洞穴裡有上下飛的蝙蝠、滾燙的岩漿，最深處是熊大王的洞口。",
      goal: "用函式整理關卡：清除舊敵人、換地圖、重設重生點、放新的敵人。",
      concepts: ["關卡函式", "清除所有敵人", "第二張地圖", "上下巡邏的敵人"],
      checklist: ["建立函式「載入草原」，把背景、地圖、重生點、蘑菇迴圈搬進去；開始時呼叫它", "建立函式「載入洞穴」：黑色背景、洞穴地圖、蘑菇和蝙蝠（vy 40、反彈）", "碰到終點旗改成呼叫「載入洞穴」", "碰到岩漿呼叫「受傷」，走到熊王洞口就 game over 贏了"] },
    { lesson: 8, name: "暴躁熊大王", hero: "rabbit",
      desc: "走進熊王洞口和暴躁熊大王決戰！踩牠的頭 6 下，搶回黃金紅蘿蔔！",
      keys: "◀ ▶ 移動、A 鍵跳",
      story: "熊王擂台到了！暴躁熊大王會一直跳起來撲向灰兔。要跳到牠頭上踩 6 下，才能打敗牠，拿回黃金紅蘿蔔！",
      goal: "整合所學：頭目跳躍 AI、無敵時間、血量判斷與大結局。",
      concepts: ["頭目 AI", "無敵時間", "巢狀如果", "大結局對話"],
      checklist: ["建立函式「載入擂台」：深藍色背景、擂台地圖、熊大王（Boss）6 血、重力 350", "熊王洞口改成呼叫「載入擂台」", "每 1800 毫秒：如果有熊大王，就跳起來（vy -220）並朝灰兔衝（vx ±60）", "踩到熊大王扣 1 血並無敵 800 毫秒；血量 0 就出現黃金紅蘿蔔，拿到後對話並贏了"] },
  ];
  hopMeta.forEach((m) => { m.ans = hopAns[m.lesson]; });

  /* ---------- 組合輸出 ---------- */
  function buildTheme(courseId, title, grade, color, hero, tagline, metaList, toolboxFn) {
    const lessons = [];
    for (let i = 0; i < metaList.length; i++) {
      const m = metaList[i];
      const id = courseId + m.lesson;
      const gameObj = {
        id, courseId, lesson: m.lesson,
        name: `L${m.lesson} ${m.name}`,
        fullName: `${title} L${m.lesson}：${m.name}`,
        shortName: m.name, grade, color, hero: m.hero,
        desc: m.desc, keys: m.keys, story: m.story, goal: m.goal, concepts: m.concepts, checklist: m.checklist,
        toolbox: toolboxFn(m.lesson),
        starter: i === 0 ? clone(window.ARC_GAMES.start) : clone(metaList[i - 1].ans.ws),
        answer: m.ans.ws,
        taskTops: m.ans.taskTops,
      };
      window.ARC_GAMES[id] = gameObj;
      lessons.push(gameObj);
    }
    return { id: courseId, title, grade, color, hero, tagline, lessons };
  }

  const skyCourse = buildTheme("sky", "貓頭鷹天空郵差", "低年級入門（1–3 年級）", "#249ca3", "owl",
    "橫向捲軸飛行：貓頭鷹郵差收信件、躲烏雲和調皮麻雀、射出魔法羽毛，最後打敗雷雲大王讓天空放晴！", skyMeta, skyToolbox);
  const hopCourse = buildTheme("hop", "灰兔跳跳大冒險", "中年級（3–5 年級）", "#e0662c", "rabbit",
    "橫向跳台冒險：重力跳躍、收集紅蘿蔔、踩扁蘑菇兵、存檔點與彈簧、螢光洞穴，最後和暴躁熊大王決戰！", hopMeta, hopToolbox);

  window.ARC_COURSES = (window.ARC_COURSES || []).concat([skyCourse, hopCourse]);
})();
