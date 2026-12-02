"use strict";
/*
 * courses.js — 兩套八堂課大型仿 MakeCode Arcade 主題課程（共 16 堂）
 *  主題一：星際守護隊（star1 ～ star8，中低年級入門，2–4 年級）
 *  主題二：酷丁狐地城傳說（quest1 ～ quest8，中高年級進階，4–6 年級）
 *  每堂皆含專屬漸進工具箱（toolbox）、承接前一堂的起始專案（starter）與完整可玩參考解答（answer）。
 */
(function () {
  const C = window.ArcBlocks.C;

  /* ---------- Blockly JSON 建構小工具 ---------- */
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
  const ws = (blocks) => ({ blocks: { languageVersion: 0, blocks } });

  const cmp = (op, A, B) => ({ block: b("logic_compare", { OP: op }, { A, B }) });
  const logicOp = (op, A, B) => ({ block: Object.assign(b("logic_operation", { OP: op }, { A, B }), { inline: false }) });
  const notB = (BOOL) => ({ block: b("logic_negate", {}, { BOOL }) });
  const rnd = (a, c) => ({ block: b("math_random_int", {}, { FROM: num(a), TO: num(c) }) });
  const varSet = (name, VALUE) => b("variables_set", { VAR: { name } }, { VALUE });
  const varChg = (name, DELTA) => b("math_change", { VAR: { name } }, { DELTA });
  const fnDef = (name, body, xy) =>
    Object.assign(b("procedures_defnoreturn", { NAME: name }, body && body.length ? { STACK: { block: seq(body) } } : {}), { x: xy[0], y: xy[1] });
  const fnCall = (name) => b("procedures_callnoreturn", {}, {}, { extraState: { name } });

  const spIn = (name) => ({ S: sv(name || "mySprite") });

  /* ---------- 常用邏輯／數學／變數／函式分類 ---------- */
  const CAT_LOGIC = (withElse) =>
    cat("邏輯", "#5b80a5", [
      t("controls_if"),
      ...(withElse ? [t("controls_if", { extraState: { hasElse: true } }), t("controls_if", { extraState: { elseIfCount: 1, hasElse: true } })] : []),
      t("logic_compare", { i: { A: num(0), B: num(0) } }),
      t("logic_operation"),
      t("logic_negate"),
      t("logic_boolean"),
    ]);
  const CAT_MATH = cat("數學", "#5b67a5", [
    t("math_number"),
    t("math_arithmetic", { i: { A: num(1), B: num(1) } }),
    t("math_random_int", { i: { FROM: num(1), TO: num(10) } }),
  ]);
  const CAT_LOOPS = cat("迴圈", "#5ba55b", [
    t("controls_repeat_ext", { i: { TIMES: num(4) } }),
    t("controls_forEach"),
    t("controls_whileUntil"),
  ]);
  const CAT_VARS = { kind: "category", name: "變數", colour: "#a55b80", custom: "VARIABLE" };
  const CAT_FUNCS = { kind: "category", name: "函式", colour: "#995ba5", custom: "PROCEDURE" };

  /* =====================================================================
   *  主題一：星際守護隊（star1 ～ star8）— 中低年級入門（2–4 年級）
   * ===================================================================== */
  function starToolbox(n) {
    const sp = [
      t("a_create", { f: { VAR: { name: "mySprite" }, IMG: "foxShip", KIND: "Player" } }),
      t("a_pos", { i: { ...spIn(), X: num(80), Y: num(96) } }),
      t("a_flag", { f: { F: "stay" }, i: spIn() }),
    ];
    if (n >= 2) {
      sp.push(
        lbl("射擊與敵人"),
        t("a_proj_from", { f: { VAR: { name: "projectile" }, IMG: "laser" }, i: { FROM: sv("mySprite"), VX: num(0), VY: num(-140) } }),
        t("a_proj", { f: { VAR: { name: "enemy" }, IMG: "asteroid" }, i: { VX: num(0), VY: num(42) } }),
        t("a_kind", { f: { KIND: "Enemy" }, i: spIn("enemy") }),
        t("a_set", { f: { P: "x" }, i: { ...spIn("enemy"), V: rnd(12, 148) } }),
        t("a_overlap", { f: { KIND: "Projectile", KIND2: "Enemy" } }),
        t("a_ev_sprite"),
        t("a_ev_other"),
        t("a_destroy", { f: { FX: "fire" }, i: { S: ev("a_ev_other") } })
      );
    }
    if (n >= 3) {
      sp.push(
        lbl("護盾無敵"),
        t("a_invuln", { i: { ...spIn(), MS: num(1000) } }),
        t("a_is_invuln", { i: spIn() })
      );
    }
    if (n >= 4) {
      sp.push(
        lbl("追蹤與速度"),
        t("a_vel", { i: { ...spIn("enemy"), VX: num(40), VY: num(32) } }),
        t("a_follow", { i: { S: sv("enemy"), TARGET: sv("mySprite"), SPEED: num(32) } })
      );
    }
    if (n >= 5) {
      sp.push(t("a_change", { f: { P: "x" }, i: { ...spIn("projectile"), V: num(-5) } }));
    }
    if (n >= 6) {
      sp.push(
        lbl("戰場清場"),
        t("a_count_kind", { f: { KIND: "Enemy" } }),
        t("a_destroy_all", { f: { KIND: "Enemy" } })
      );
    }
    if (n >= 7) {
      sp.push(
        lbl("頭目系統"),
        t("a_hp_set", { i: { S: sv("boss"), V: num(25) } }),
        t("a_hp_change", { i: { S: ev("a_ev_other"), V: num(-1) } }),
        t("a_hp_get", { i: { S: ev("a_ev_other") } })
      );
    }
    if (n >= 8) {
      sp.push(
        t("a_set_img", { f: { IMG: "bossShipRage" }, i: { S: ev("a_ev_other") } }),
        t("a_get", { f: { P: "x" }, i: spIn("boss") })
      );
    }

    const ctl = [t("a_move", { i: { ...spIn(), VX: num(100), VY: num(100) } })];
    if (n >= 2) ctl.push(t("a_button", { f: { BTN: "A", EV: "pressed" } }));
    if (n >= 6) ctl.push(t("a_button", { f: { BTN: "B", EV: "pressed" } }));

    const scene = [
      t("a_bg_color", { f: { COLOR: "15" } }),
      t("a_bg_effect", { f: { FX: "starfield" } }),
    ];
    if (n >= 3) scene.push(t("a_shake"));

    const game = [
      t("a_start"),
      t("a_splash", { i: { TITLE: txt("星際守護隊"), SUB: txt("準備出動") } }),
    ];
    if (n >= 2) game.push(t("a_interval", { f: { MS: 1200 } }), t("a_sound", { f: { SND: "laser" } }));
    if (n >= 7) game.push(t("a_score_reach", { f: { N: 20 } }), t("a_gameover", { f: { WIN: true } }));
    if (n >= 8) game.push(t("a_dialog", { i: { WHO: txt("酷丁狐"), TEXT: txt("任務完成！") } }));
    if (n >= 5) game.push(t("a_banner", { i: { TEXT: txt("武器升級！"), MS: num(1500) } }));

    const info = [];
    if (n >= 2) info.push(t("a_score_set", { i: { V: num(0) } }), t("a_score_change", { i: { V: num(1) } }), t("a_score"));
    if (n >= 3) info.push(t("a_life_set", { i: { V: num(3) } }), t("a_life_change", { i: { V: num(-1) } }), t("a_life"));
    if (n >= 5) info.push(t("a_hud", { i: { LABEL: txt("武器"), VAL: num(1) } }));

    const cats = [
      cat("角色", C.sp, sp),
      cat("控制器", C.ctl, ctl),
      cat("場景", C.scene, scene),
      cat("遊戲", C.game, game),
    ];
    if (info.length) cats.push(cat("資訊", C.info, info));
    if (n >= 3) cats.push(CAT_LOGIC(n >= 4));
    cats.push(CAT_MATH, CAT_VARS);
    if (n >= 7) cats.push(CAT_FUNCS);

    return { kind: "categoryToolbox", contents: cats };
  }

  /* --- 星際守護隊：各堂參考解答建構 --- */
  function starStart(sub, opts) {
    opts = opts || {};
    const list = [
      b("a_bg_color", { COLOR: "15" }),
      b("a_bg_effect", { FX: "starfield" }),
      b("a_create", { VAR: { name: "mySprite" }, IMG: "foxShip", KIND: "Player" }),
      b("a_pos", {}, { S: sv("mySprite"), X: num(80), Y: num(96) }),
      b("a_move", {}, { S: sv("mySprite"), VX: num(100), VY: num(100) }),
      b("a_flag", { F: "stay", ON: true }, { S: sv("mySprite") }),
    ];
    if (opts.score) list.push(b("a_score_set", {}, { V: num(0) }));
    if (opts.life) list.push(b("a_life_set", {}, { V: num(3) }));
    if (opts.weapon) {
      list.push(varSet("武器等級", num(1)));
      list.push(b("a_hud", {}, { LABEL: txt("武器"), VAL: sv("武器等級") }));
    }
    if (opts.bomb) {
      list.push(varSet("炸彈數", num(2)));
      list.push(b("a_hud", {}, { LABEL: txt("炸彈"), VAL: sv("炸彈數") }));
    }
    if (opts.bossFlag) list.push(varSet("魔王戰", num(0)));
    if (opts.rageFlag) list.push(varSet("狂暴", num(0)));
    list.push(b("a_splash", {}, { TITLE: txt("星際守護隊"), SUB: txt(sub) }));
    return hat("a_start", {}, list, [30, 30]);
  }

  function starShootBlock(levelMode) {
    if (levelMode === 1) {
      return hat("a_button", { BTN: "A", EV: "pressed" }, [
        b("a_proj_from", { VAR: { name: "projectile" }, IMG: "laser" }, { FROM: sv("mySprite"), VX: num(0), VY: num(-140) }),
        b("a_sound", { SND: "laser" }),
      ], [440, 30]);
    }
    return hat("a_button", { BTN: "A", EV: "pressed" }, [
      b("controls_if", {}, {
        IF0: cmp("EQ", sv("武器等級"), num(1)),
        DO0: { block: seq([
          b("a_proj_from", { VAR: { name: "projectile" }, IMG: "laser" }, { FROM: sv("mySprite"), VX: num(0), VY: num(-140) }),
        ]) },
        IF1: cmp("EQ", sv("武器等級"), num(2)),
        DO1: { block: seq([
          b("a_proj_from", { VAR: { name: "projectile" }, IMG: "laser2" }, { FROM: sv("mySprite"), VX: num(0), VY: num(-150) }),
          b("a_change", { P: "x" }, { S: sv("projectile"), V: num(-5) }),
          b("a_proj_from", { VAR: { name: "projectile" }, IMG: "laser2" }, { FROM: sv("mySprite"), VX: num(0), VY: num(-150) }),
          b("a_change", { P: "x" }, { S: sv("projectile"), V: num(5) }),
        ]) },
        ELSE: { block: seq([
          b("a_proj_from", { VAR: { name: "projectile" }, IMG: "laser2" }, { FROM: sv("mySprite"), VX: num(0), VY: num(-155) }),
          b("a_proj_from", { VAR: { name: "projectile" }, IMG: "laser" }, { FROM: sv("mySprite"), VX: num(-45), VY: num(-145) }),
          b("a_proj_from", { VAR: { name: "projectile" }, IMG: "laser" }, { FROM: sv("mySprite"), VX: num(45), VY: num(-145) }),
        ]) },
      }, { extraState: { elseIfCount: 1, hasElse: true } }),
      b("a_sound", { SND: "laser" }),
    ], [440, 30]);
  }

  function starAsteroidInterval(checkBoss) {
    const body = [
      b("a_proj", { VAR: { name: "enemy" }, IMG: "asteroid" }, { VX: num(0), VY: num(42) }),
      b("a_kind", { KIND: "Enemy" }, { S: sv("enemy") }),
      b("a_set", { P: "x" }, { S: sv("enemy"), V: rnd(12, 148) }),
    ];
    if (!checkBoss) return hat("a_interval", { MS: 1200 }, body, [30, 300]);
    return hat("a_interval", { MS: 1200 }, [
      b("controls_if", {}, { IF0: cmp("EQ", sv("魔王戰"), num(0)), DO0: { block: seq(body) } }),
    ], [30, 360]);
  }

  function starUfoDroneInterval(checkBoss) {
    const body = [
      b("controls_if", {}, {
        IF0: cmp("EQ", rnd(1, 2), num(1)),
        DO0: { block: seq([
          b("a_create", { VAR: { name: "enemy" }, IMG: "ufo", KIND: "Enemy" }),
          b("a_pos", {}, { S: sv("enemy"), X: rnd(20, 140), Y: num(12) }),
          b("a_vel", {}, { S: sv("enemy"), VX: rnd(-45, 45), VY: num(32) }),
          b("a_flag", { F: "bounce", ON: true }, { S: sv("enemy") }),
        ]) },
        ELSE: { block: seq([
          b("a_create", { VAR: { name: "enemy" }, IMG: "drone", KIND: "Enemy" }),
          b("a_pos", {}, { S: sv("enemy"), X: rnd(16, 144), Y: num(10) }),
          b("a_follow", {}, { S: sv("enemy"), TARGET: sv("mySprite"), SPEED: num(32) }),
        ]) },
      }, { extraState: { hasElse: true } }),
    ];
    if (!checkBoss) return hat("a_interval", { MS: 2800 }, body, [440, 420]);
    return hat("a_interval", { MS: 2800 }, [
      b("controls_if", {}, { IF0: cmp("EQ", sv("魔王戰"), num(0)), DO0: { block: seq(body) } }),
    ], [440, 460]);
  }

  function starHeartBlocks() {
    return [
      hat("a_interval", { MS: 6000 }, [
        b("a_proj", { VAR: { name: "補給" }, IMG: "heart" }, { VX: num(0), VY: num(36) }),
        b("a_kind", { KIND: "Food" }, { S: sv("補給") }),
        b("a_set", { P: "x" }, { S: sv("補給"), V: rnd(14, 146) }),
      ], [30, 460]),
      hat("a_overlap", { KIND: "Player", KIND2: "Food" }, [
        b("a_destroy", { FX: "sparkles" }, { S: ev("a_ev_other") }),
        b("a_sound", { SND: "heal" }),
        b("controls_if", {}, {
          IF0: cmp("LT", { block: b("a_life") }, num(5)),
          DO0: { block: b("a_life_change", {}, { V: num(1) }) },
        }),
      ], [30, 610]),
    ];
  }

  function starPowerUpBlocks(withBomb) {
    const maxWeaponAction = withBomb
      ? seq([
          varChg("炸彈數", num(1)),
          b("a_hud", {}, { LABEL: txt("炸彈"), VAL: sv("炸彈數") }),
          b("a_score_change", {}, { V: num(3) }),
          b("a_banner", {}, { TEXT: txt("炸彈 +1！"), MS: num(1200) }),
        ])
      : seq([
          b("a_score_change", {}, { V: num(3) }),
        ]);
    return [
      hat("a_interval", { MS: 8000 }, [
        b("a_proj", { VAR: { name: "核心" }, IMG: "powerCore" }, { VX: num(0), VY: num(38) }),
        b("a_kind", { KIND: "PowerUp" }, { S: sv("核心") }),
        b("a_set", { P: "x" }, { S: sv("核心"), V: rnd(16, 144) }),
      ], [440, 620]),
      hat("a_overlap", { KIND: "Player", KIND2: "PowerUp" }, [
        b("a_destroy", { FX: "sparkles" }, { S: ev("a_ev_other") }),
        b("a_sound", { SND: "powerUp" }),
        b("controls_if", {}, {
          IF0: cmp("LT", sv("武器等級"), num(3)),
          DO0: { block: seq([
            varChg("武器等級", num(1)),
            b("a_hud", {}, { LABEL: txt("武器"), VAL: sv("武器等級") }),
            b("a_banner", {}, { TEXT: txt("武器升級！"), MS: num(1500) }),
          ]) },
          ELSE: { block: maxWeaponAction },
        }, { extraState: { hasElse: true } }),
      ], [440, 760]),
    ];
  }

  function starGunshipAndBombBlocks(checkBoss) {
    const spawnGunship = [
      b("a_create", { VAR: { name: "砲艇" }, IMG: "gunship", KIND: "Enemy" }),
      b("a_pos", {}, { S: sv("砲艇"), X: rnd(20, 140), Y: num(14) }),
      b("a_vel", {}, { S: sv("砲艇"), VX: rnd(-30, 30), VY: num(20) }),
      b("a_flag", { F: "bounce", ON: true }, { S: sv("砲艇") }),
    ];
    const gunshipFire = [
      b("a_proj_from", { VAR: { name: "敵彈" }, IMG: "enemyShot" }, { FROM: sv("砲艇"), VX: num(0), VY: num(78) }),
      b("a_kind", { KIND: "EnemyShot" }, { S: sv("敵彈") }),
    ];
    return [
      hat("a_interval", { MS: 3600 },
        checkBoss ? [b("controls_if", {}, { IF0: cmp("EQ", sv("魔王戰"), num(0)), DO0: { block: seq(spawnGunship) } })] : spawnGunship,
        [30, 760]
      ),
      hat("a_interval", { MS: 1800 },
        checkBoss ? [b("controls_if", {}, { IF0: cmp("EQ", sv("魔王戰"), num(0)), DO0: { block: seq(gunshipFire) } })] : gunshipFire,
        [30, 920]
      ),
      hat("a_button", { BTN: "B", EV: "pressed" }, [
        b("controls_if", {}, {
          IF0: cmp("GT", sv("炸彈數"), num(0)),
          DO0: { block: seq([
            varChg("炸彈數", num(-1)),
            b("a_hud", {}, { LABEL: txt("炸彈"), VAL: sv("炸彈數") }),
            b("a_score_change", {}, { V: { block: b("a_count_kind", { KIND: "Enemy" }) } }),
            b("a_destroy_all", { KIND: "Enemy" }),
            b("a_destroy_all", { KIND: "EnemyShot" }),
            b("a_shake"),
            b("a_sound", { SND: "explosion" }),
            b("a_banner", {}, { TEXT: txt("超新星衝擊波！"), MS: num(1200) }),
          ]) },
        }),
      ], [440, 940]),
    ];
  }

  function starHurtFn() {
    return fnDef("玩家受傷", [
      b("controls_if", {}, {
        IF0: notB({ block: b("a_is_invuln", {}, spIn()) }),
        DO0: { block: seq([
          b("a_life_change", {}, { V: num(-1) }),
          b("a_shake"),
          b("a_sound", { SND: "hit" }),
          b("a_invuln", {}, { S: sv("mySprite"), MS: num(1000) }),
          b("controls_if", {}, {
            IF0: cmp("GT", sv("武器等級"), num(1)),
            DO0: { block: seq([
              varChg("武器等級", num(-1)),
              b("a_hud", {}, { LABEL: txt("武器"), VAL: sv("武器等級") }),
            ]) },
          }),
        ]) },
      }),
    ], [30, 1080]);
  }

  const starLaserHitEnemy = hat("a_overlap", { KIND: "Projectile", KIND2: "Enemy" }, [
    b("a_destroy", { FX: "none" }, { S: ev("a_ev_sprite") }),
    b("a_destroy", { FX: "fire" }, { S: ev("a_ev_other") }),
    b("a_score_change", {}, { V: num(1) }),
    b("a_sound", { SND: "baDing" }),
  ], [440, 150]);

  const starAns1 = ws([starStart("第一關：星艦啟航")]);

  const starAns2 = ws([
    starStart("第二關：雷射試射", { score: true }),
    starShootBlock(1),
    starAsteroidInterval(false),
    starLaserHitEnemy,
  ]);

  const starAns3 = ws([
    starStart("第三關：護盾告警", { score: true, life: true }),
    starShootBlock(1),
    starAsteroidInterval(false),
    starLaserHitEnemy,
    hat("a_overlap", { KIND: "Player", KIND2: "Enemy" }, [
      b("controls_if", {}, {
        IF0: notB({ block: b("a_is_invuln", {}, spIn()) }),
        DO0: { block: seq([
          b("a_destroy", { FX: "fire" }, { S: ev("a_ev_other") }),
          b("a_life_change", {}, { V: num(-1) }),
          b("a_shake"),
          b("a_sound", { SND: "hit" }),
          b("a_invuln", {}, { S: sv("mySprite"), MS: num(1000) }),
        ]) },
      }),
    ], [440, 290]),
    ...starHeartBlocks(),
  ]);

  const starAns4 = ws([
    starStart("第四關：敵艦來襲", { score: true, life: true }),
    starShootBlock(1),
    starAsteroidInterval(false),
    starLaserHitEnemy,
    hat("a_overlap", { KIND: "Player", KIND2: "Enemy" }, [
      b("controls_if", {}, {
        IF0: notB({ block: b("a_is_invuln", {}, spIn()) }),
        DO0: { block: seq([
          b("a_destroy", { FX: "fire" }, { S: ev("a_ev_other") }),
          b("a_life_change", {}, { V: num(-1) }),
          b("a_shake"),
          b("a_sound", { SND: "hit" }),
          b("a_invuln", {}, { S: sv("mySprite"), MS: num(1000) }),
        ]) },
      }),
    ], [440, 290]),
    starUfoDroneInterval(false),
    ...starHeartBlocks(),
  ]);

  const starAns5 = ws([
    starStart("第五關：武器升級", { score: true, life: true, weapon: true }),
    starShootBlock(2),
    starAsteroidInterval(false),
    starLaserHitEnemy,
    hat("a_overlap", { KIND: "Player", KIND2: "Enemy" }, [
      b("controls_if", {}, {
        IF0: notB({ block: b("a_is_invuln", {}, spIn()) }),
        DO0: { block: seq([
          b("a_destroy", { FX: "fire" }, { S: ev("a_ev_other") }),
          b("a_life_change", {}, { V: num(-1) }),
          b("a_shake"),
          b("a_sound", { SND: "hit" }),
          b("a_invuln", {}, { S: sv("mySprite"), MS: num(1000) }),
          b("controls_if", {}, {
            IF0: cmp("GT", sv("武器等級"), num(1)),
            DO0: { block: seq([
              varChg("武器等級", num(-1)),
              b("a_hud", {}, { LABEL: txt("武器"), VAL: sv("武器等級") }),
            ]) },
          }),
        ]) },
      }),
    ], [440, 290]),
    starUfoDroneInterval(false),
    ...starHeartBlocks(),
    ...starPowerUpBlocks(false),
  ]);

  const starAns6 = ws([
    starStart("第六關：必殺炸彈", { score: true, life: true, weapon: true, bomb: true }),
    starShootBlock(2),
    starAsteroidInterval(false),
    starLaserHitEnemy,
    hat("a_overlap", { KIND: "Player", KIND2: "Enemy" }, [
      b("controls_if", {}, {
        IF0: notB({ block: b("a_is_invuln", {}, spIn()) }),
        DO0: { block: seq([
          b("a_destroy", { FX: "fire" }, { S: ev("a_ev_other") }),
          b("a_life_change", {}, { V: num(-1) }),
          b("a_shake"),
          b("a_sound", { SND: "hit" }),
          b("a_invuln", {}, { S: sv("mySprite"), MS: num(1000) }),
          b("controls_if", {}, {
            IF0: cmp("GT", sv("武器等級"), num(1)),
            DO0: { block: seq([
              varChg("武器等級", num(-1)),
              b("a_hud", {}, { LABEL: txt("武器"), VAL: sv("武器等級") }),
            ]) },
          }),
        ]) },
      }),
    ], [440, 290]),
    hat("a_overlap", { KIND: "Player", KIND2: "EnemyShot" }, [
      b("a_destroy", { FX: "fire" }, { S: ev("a_ev_other") }),
      b("controls_if", {}, {
        IF0: notB({ block: b("a_is_invuln", {}, spIn()) }),
        DO0: { block: seq([
          b("a_life_change", {}, { V: num(-1) }),
          b("a_shake"),
          b("a_sound", { SND: "hit" }),
          b("a_invuln", {}, { S: sv("mySprite"), MS: num(1000) }),
          b("controls_if", {}, {
            IF0: cmp("GT", sv("武器等級"), num(1)),
            DO0: { block: seq([
              varChg("武器等級", num(-1)),
              b("a_hud", {}, { LABEL: txt("武器"), VAL: sv("武器等級") }),
            ]) },
          }),
        ]) },
      }),
    ], [440, 440]),
    starUfoDroneInterval(false),
    ...starHeartBlocks(),
    ...starPowerUpBlocks(true),
    ...starGunshipAndBombBlocks(false),
  ]);

  function starBossSpawn() {
    return hat("a_score_reach", { N: 20 }, [
      b("controls_if", {}, {
        IF0: cmp("EQ", sv("魔王戰"), num(0)),
        DO0: { block: seq([
          varSet("魔王戰", num(1)),
          b("a_destroy_all", { KIND: "Enemy" }),
          b("a_destroy_all", { KIND: "EnemyShot" }),
          b("a_sound", { SND: "boss" }),
          b("a_shake"),
          b("a_banner", {}, { TEXT: txt("警告！暗影母艦現身！"), MS: num(2200) }),
          b("a_create", { VAR: { name: "boss" }, IMG: "bossShip", KIND: "Boss" }),
          b("a_pos", {}, { S: sv("boss"), X: num(80), Y: num(24) }),
          b("a_vel", {}, { S: sv("boss"), VX: num(35), VY: num(0) }),
          b("a_flag", { F: "stay", ON: true }, { S: sv("boss") }),
          b("a_flag", { F: "bounce", ON: true }, { S: sv("boss") }),
          b("a_hp_set", { BAR: true }, { S: sv("boss"), V: num(25) }),
        ]) },
      }),
    ], [440, 1100]);
  }

  const starAns7 = ws([
    starStart("第七關：暗影母艦", { score: true, life: true, weapon: true, bomb: true, bossFlag: true }),
    starShootBlock(2),
    starAsteroidInterval(true),
    starLaserHitEnemy,
    starHurtFn(),
    hat("a_overlap", { KIND: "Player", KIND2: "Enemy" }, [
      b("a_destroy", { FX: "fire" }, { S: ev("a_ev_other") }),
      fnCall("玩家受傷"),
    ], [440, 290]),
    hat("a_overlap", { KIND: "Player", KIND2: "EnemyShot" }, [
      b("a_destroy", { FX: "fire" }, { S: ev("a_ev_other") }),
      fnCall("玩家受傷"),
    ], [440, 390]),
    hat("a_overlap", { KIND: "Player", KIND2: "Boss" }, [
      fnCall("玩家受傷"),
    ], [440, 490]),
    starUfoDroneInterval(true),
    ...starHeartBlocks(),
    ...starPowerUpBlocks(true),
    ...starGunshipAndBombBlocks(true),
    starBossSpawn(),
    hat("a_interval", { MS: 1400 }, [
      b("controls_if", {}, {
        IF0: logicOp("AND", cmp("EQ", sv("魔王戰"), num(1)), cmp("GT", { block: b("a_count_kind", { KIND: "Boss" }) }, num(0))),
        DO0: { block: seq([
          b("a_proj_from", { VAR: { name: "敵彈" }, IMG: "enemyShot" }, { FROM: sv("boss"), VX: num(-35), VY: num(75) }),
          b("a_kind", { KIND: "EnemyShot" }, { S: sv("敵彈") }),
          b("a_proj_from", { VAR: { name: "敵彈" }, IMG: "enemyShot" }, { FROM: sv("boss"), VX: num(0), VY: num(82) }),
          b("a_kind", { KIND: "EnemyShot" }, { S: sv("敵彈") }),
          b("a_proj_from", { VAR: { name: "敵彈" }, IMG: "enemyShot" }, { FROM: sv("boss"), VX: num(35), VY: num(75) }),
          b("a_kind", { KIND: "EnemyShot" }, { S: sv("敵彈") }),
        ]) },
      }),
    ], [440, 1340]),
    hat("a_overlap", { KIND: "Projectile", KIND2: "Boss" }, [
      b("a_destroy", { FX: "fire" }, { S: ev("a_ev_sprite") }),
      b("a_hp_change", {}, { S: ev("a_ev_other"), V: num(-1) }),
      b("a_score_change", {}, { V: num(1) }),
      b("controls_if", {}, {
        IF0: cmp("LTE", { block: b("a_hp_get", {}, { S: ev("a_ev_other") }) }, num(0)),
        DO0: { block: seq([
          b("a_destroy", { FX: "fire" }, { S: ev("a_ev_other") }),
          b("a_sound", { SND: "explosion" }),
          b("a_gameover", { WIN: true }),
        ]) },
      }),
    ], [30, 1340]),
  ]);

  const starAns8 = ws([
    starStart("第八關：最終決戰", { score: true, life: true, weapon: true, bomb: true, bossFlag: true, rageFlag: true }),
    starShootBlock(2),
    starAsteroidInterval(true),
    starLaserHitEnemy,
    starHurtFn(),
    hat("a_overlap", { KIND: "Player", KIND2: "Enemy" }, [
      b("a_destroy", { FX: "fire" }, { S: ev("a_ev_other") }),
      fnCall("玩家受傷"),
    ], [440, 290]),
    hat("a_overlap", { KIND: "Player", KIND2: "EnemyShot" }, [
      b("a_destroy", { FX: "fire" }, { S: ev("a_ev_other") }),
      fnCall("玩家受傷"),
    ], [440, 390]),
    hat("a_overlap", { KIND: "Player", KIND2: "Boss" }, [
      fnCall("玩家受傷"),
    ], [440, 490]),
    starUfoDroneInterval(true),
    ...starHeartBlocks(),
    ...starPowerUpBlocks(true),
    ...starGunshipAndBombBlocks(true),
    starBossSpawn(),
    hat("a_interval", { MS: 1200 }, [
      b("controls_if", {}, {
        IF0: logicOp("AND", cmp("EQ", sv("魔王戰"), num(1)), cmp("GT", { block: b("a_count_kind", { KIND: "Boss" }) }, num(0))),
        DO0: { block: seq([
          b("a_proj_from", { VAR: { name: "敵彈" }, IMG: "enemyShot" }, { FROM: sv("boss"), VX: num(-36), VY: num(75) }),
          b("a_kind", { KIND: "EnemyShot" }, { S: sv("敵彈") }),
          b("a_proj_from", { VAR: { name: "敵彈" }, IMG: "enemyShot" }, { FROM: sv("boss"), VX: num(0), VY: num(82) }),
          b("a_kind", { KIND: "EnemyShot" }, { S: sv("敵彈") }),
          b("a_proj_from", { VAR: { name: "敵彈" }, IMG: "enemyShot" }, { FROM: sv("boss"), VX: num(36), VY: num(75) }),
          b("a_kind", { KIND: "EnemyShot" }, { S: sv("敵彈") }),
          b("controls_if", {}, {
            IF0: cmp("EQ", sv("狂暴"), num(1)),
            DO0: { block: seq([
              b("a_proj_from", { VAR: { name: "敵彈" }, IMG: "enemyShot" }, { FROM: sv("boss"), VX: num(-65), VY: num(65) }),
              b("a_kind", { KIND: "EnemyShot" }, { S: sv("敵彈") }),
              b("a_proj_from", { VAR: { name: "敵彈" }, IMG: "enemyShot" }, { FROM: sv("boss"), VX: num(65), VY: num(65) }),
              b("a_kind", { KIND: "EnemyShot" }, { S: sv("敵彈") }),
              b("controls_if", {}, {
                IF0: cmp("LT", { block: b("a_count_kind", { KIND: "Enemy" }) }, num(2)),
                DO0: { block: seq([
                  b("a_create", { VAR: { name: "護衛" }, IMG: "drone", KIND: "Enemy" }),
                  b("a_pos", {}, { S: sv("護衛"), X: { block: b("a_get", { P: "x" }, { S: sv("boss") }) }, Y: num(34) }),
                  b("a_follow", {}, { S: sv("護衛"), TARGET: sv("mySprite"), SPEED: num(36) }),
                ]) },
              }),
            ]) },
          }),
        ]) },
      }),
    ], [440, 1340]),
    hat("a_overlap", { KIND: "Projectile", KIND2: "Boss" }, [
      b("a_destroy", { FX: "fire" }, { S: ev("a_ev_sprite") }),
      b("a_hp_change", {}, { S: ev("a_ev_other"), V: num(-1) }),
      b("a_score_change", {}, { V: num(1) }),
      b("controls_if", {}, {
        IF0: cmp("LTE", { block: b("a_hp_get", {}, { S: ev("a_ev_other") }) }, num(0)),
        DO0: { block: seq([
          b("a_destroy_all", { KIND: "EnemyShot" }),
          b("a_destroy_all", { KIND: "Enemy" }),
          b("a_destroy", { FX: "sparkles" }, { S: ev("a_ev_other") }),
          b("a_sound", { SND: "explosion" }),
          b("a_shake"),
          b("a_score_change", {}, { V: num(20) }),
          b("a_dialog", {}, { WHO: txt("酷丁狐"), TEXT: txt("暗影母艦被擊落了！我們守護了魔法星球的星空！") }),
          b("a_dialog", {}, { WHO: txt("小貓咪"), TEXT: txt("太帥啦！狐狸星艦是宇宙第一的守護隊！") }),
          b("a_gameover", { WIN: true }),
        ]) },
        IF1: logicOp("AND", cmp("LTE", { block: b("a_hp_get", {}, { S: ev("a_ev_other") }) }, num(12)), cmp("EQ", sv("狂暴"), num(0))),
        DO1: { block: seq([
          varSet("狂暴", num(1)),
          b("a_set_img", { IMG: "bossShipRage" }, { S: ev("a_ev_other") }),
          b("a_vel", {}, { S: ev("a_ev_other"), VX: num(58), VY: num(0) }),
          b("a_sound", { SND: "boss" }),
          b("a_shake"),
          b("a_banner", {}, { TEXT: txt("暗影母艦進入狂暴模式！"), MS: num(2000) }),
        ]) },
      }, { extraState: { elseIfCount: 1 } }),
    ], [30, 1340]),
  ]);

  const starMeta = [
    {
      lesson: 1, name: "星艦啟航", hero: "foxShip",
      desc: "建立星空背景與狐狸星艦，測試四向推進器控制。",
      keys: "方向鍵駕駛星艦",
      story: "庫丁狐收到來自魔法星球的求救訊號！先把「狐狸星艦」開上星空跑道，確認上下左右推進器都能平順移動，而且不會飛出螢幕邊界。",
      goal: "建立星空背景與狐狸星艦，讓方向鍵控制移動並開啟螢幕邊界保護。",
      concepts: ["角色建立", "螢幕座標", "鍵盤移動", "stay 螢幕邊界"],
      checklist: [
        "背景顏色設為黑色，並開啟「星空捲動」特效",
        "建立「狐狸星艦」（Player），擺在畫面下方 (80, 96)",
        "加上「使用按鍵移動」（vx: 100, vy: 100）與「stay in screen」",
        "加上「顯示標題畫面」做為出航開場卡",
      ],
      ans: starAns1,
    },
    {
      lesson: 2, name: "雷射試射", hero: "laser",
      desc: "按 A 鍵發射雷射打碎掉落隕石，打中一顆就加 1 分。",
      keys: "方向鍵移動、A 鍵（空白鍵）射擊",
      story: "小貓咪發現前方漂來一整片太空隕石！庫丁狐立刻幫星艦加裝雷射砲：按下 A 鍵就發射光束，打碎從上方掉下來的隕石！",
      goal: "學會從主角發射子彈、定時生成隕石，以及碰撞摧毀雙方與計分。",
      concepts: ["從角色發射", "定時生成敵人", "類別切換", "重疊摧毀與計分"],
      checklist: [
        "在「當啟動時」設定得分為 0",
        "按 A 鍵時從星艦發射「雷射光束」（vy: -140）並播放雷射音效",
        "每 1200 毫秒放出「隕石」（vy: 42），類別改為 Enemy、x 隨機 12～148",
        "當 Projectile 重疊 Enemy：摧毀雙方（火焰特效）並得分 +1",
      ],
      ans: starAns2,
    },
    {
      lesson: 3, name: "護盾告警", hero: "heart",
      desc: "加入 3 格護盾生命、受傷無敵閃爍，以及愛心補給包。",
      keys: "方向鍵閃躲、A 鍵射擊",
      story: "「差點被隕石擦到！」小貓咪緊張地叫著。庫丁狐為星艦裝上 3 格能量護盾、受傷後 1 秒的無敵閃爍保護，還每隔 6 秒空投愛心補給！",
      goal: "學會生命值設定、用「不是 正在無敵？」防止連環扣血，以及愛心補血上限。",
      concepts: ["生命值系統", "無敵閃爍保護", "邏輯否定", "道具補血上限"],
      checklist: [
        "「當啟動時」將生命設為 3",
        "Player 重疊 Enemy 時，檢查「不是 (mySprite 正在無敵？)」再扣 1 血、搖晃並無敵 1000 毫秒",
        "每 6000 毫秒掉落愛心（類別改為 Food）",
        "Player 吃到 Food 時摧毀愛心、播治療音效，如果生命小於 5 就生命 +1",
      ],
      ans: starAns3,
    },
    {
      lesson: 4, name: "敵艦來襲", hero: "ufo",
      desc: "太空海盜出動！「巡邏幽浮」斜飛反彈，「追蹤無人機」緊追不放。",
      keys: "方向鍵閃躲、A 鍵射擊",
      story: "星際海盜派出兩種偵察戰機！紫色的巡邏幽浮會在螢幕裡斜飛反彈，深紫色的追蹤無人機還會鎖定我們的星艦追過來！",
      goal: "用「隨機取數 1 到 2」搭配「如果…否則」生成反彈幽浮與跟隨無人機。",
      concepts: ["隨機雙分支", "碰牆反彈", "跟隨目標 AI", "多波敵機"],
      checklist: [
        "新增每 2800 毫秒觸發一次的敵艦波次事件",
        "如果「隨機取數 1 到 2 = 1」就生出「巡邏幽浮」並開啟 bounce",
        "「否則」就生出「追蹤無人機」並讓它跟隨 mySprite（速度 32）",
        "確認兩種新敵機類別都是 Enemy，都能被雷射打爆",
      ],
      ans: starAns4,
    },
    {
      lesson: 5, name: "武器升級", hero: "powerCore",
      desc: "收集能量核心升級雷射砲：單發 → 強化雙管 → 三向散射！",
      keys: "方向鍵閃躲、A 鍵射擊",
      story: "庫丁狐拿出最新研發的「能量核心」！只要接到核心就能升級武器，一路進化成三向散射雷射；不過如果不小心受傷，武器等級會降一階喔。",
      goal: "建立「武器等級」變數與 HUD 顯示，利用「否則如果」做出三段式火力。",
      concepts: ["變數與左下角 HUD", "多重條件 (否則如果)", "三向散射向量", "受傷降級"],
      checklist: [
        "建立變數「武器等級 = 1」，並用「顯示狀態」在左下角顯示武器等級",
        "每 8000 毫秒掉落「能量核心」（類別改為 PowerUp）",
        "吃到核心時若武器等級 < 3 就 +1 並顯示橫幅「武器升級！」",
        "改寫 A 鍵射擊：Lv.1 單發、Lv.2 雙管強化雷射、Lv.3 三向散射",
      ],
      ans: starAns5,
    },
    {
      lesson: 6, name: "必殺炸彈", hero: "gunship",
      desc: "會開槍的海盜砲艇進場！危機時刻按 B 鍵施放超新星炸彈清光全場。",
      keys: "方向鍵移動、A 鍵射擊、B 鍵（X）超新星炸彈",
      story: "重裝甲「海盜砲艇」開進戰場，每 1.8 秒就會朝我們發射紅光敵彈！危急時按下 B 鍵引爆「超新星炸彈」，一口氣消滅畫面上所有敵機和敵彈！",
      goal: "實作敵方射擊（EnemyShot）、按 B 鍵全場清除大絕招與數量管理。",
      concepts: ["敵方發射子彈", "畫面數量與全清", "消耗型道具", "滿級核心補炸彈"],
      checklist: [
        "建立變數「炸彈數 = 2」並在左下角 HUD 顯示",
        "每 3600 毫秒生成海盜砲艇（變數「砲艇」），每 1800 毫秒由砲艇發射「紅光敵彈」（EnemyShot）",
        "Player 重疊 EnemyShot 時摧毀敵彈並觸發受傷保護",
        "按 B 鍵時若炸彈數 > 0：扣 1 顆炸彈、得分加場上敵人數、清除全部 Enemy 與 EnemyShot",
      ],
      ans: starAns6,
    },
    {
      lesson: 7, name: "波次與母艦現身", hero: "bossShip",
      desc: "用函式整理受傷程式；得分達到 20 分時，暗影母艦震撼登場！",
      keys: "方向鍵移動、A 鍵射擊、B 鍵炸彈",
      story: "得分達到 20 分！警鈴大作，小怪全數撤退——巨型旗艦「暗影母艦」帶著 25 格血條現身了！先把重複的受傷積木整理成函式，再迎戰母艦吧。",
      goal: "封裝「玩家受傷」函式，並用「當得分達到 20」切換為有血條的 Boss 戰。",
      concepts: ["函式封裝重構", "得分門檻事件", "頭目血條", "三向敵彈齊射"],
      checklist: [
        "建立變數「魔王戰 = 0」，並把扣血與降級程式整理成「玩家受傷」函式",
        "在「當得分達到 20」清光小怪、切換「魔王戰 = 1」並生出 25 血暗影母艦",
        "普通敵機生成加上「如果 魔王戰 = 0」條件，專心打頭目",
        "母艦每 1400 毫秒發射三向紅光敵彈；雷射打中扣 1 血，歸零即過關",
      ],
      ans: starAns7,
    },
    {
      lesson: 8, name: "決戰暗影母艦", hero: "bossShipRage",
      desc: "母艦半血後進入赤紅狂暴五向彈幕模式！擊敗母艦拯救魔法星球！",
      keys: "方向鍵移動、A 鍵射擊、B 鍵炸彈",
      story: "暗影母艦在血量剩一半時會切換成熾紅狂暴形態，不但加速移動、打出五向彈幕，還會召喚無人機護衛！突破極限擊落母艦，收下勝利歡呼吧！",
      goal: "完成二階段狂暴變身、護衛召喚與破關劇情對話，完成完整街機射擊遊戲。",
      concepts: ["二階段 Boss 變身", "條件召喚護衛", "破關對話佇列", "大型專案整合"],
      checklist: [
        "建立變數「狂暴 = 0」；母艦血量 <= 12 且狂暴 = 0 時變身「狂暴母艦」並加速",
        "狂暴階段母艦改發射五向彈幕，且場上敵人少於 2 隻時召喚追蹤無人機",
        "母艦血量歸零時清空敵彈與小怪、播爆炸音效並額外加 20 分",
        "接上庫丁狐與小貓咪的破關慶祝對話框，再宣告遊戲勝利！",
      ],
      ans: starAns8,
    },
  ];

  /* =====================================================================
   *  主題二：酷丁狐地城傳說（quest1 ～ quest8）— 中高年級進階（4–6 年級）
   * ===================================================================== */
  function questToolbox(n) {
    const sp = [
      t("a_create", { f: { VAR: { name: "mySprite" }, IMG: "fox", KIND: "Player" } }),
    ];
    if (n >= 2) {
      sp.push(
        lbl("互動與屬性"),
        t("a_dist", { i: { A: sv("mySprite"), B: sv("elder") } }),
        t("a_say", { i: { ...spIn(), T: txt("體力全滿！"), MS: num(1000) } })
      );
    }
    if (n >= 3) {
      sp.push(
        lbl("火球與戰鬥"),
        t("a_proj_from", { f: { VAR: { name: "fire" }, IMG: "fireball" }, i: { FROM: sv("mySprite"), VX: num(0), VY: num(-130) } }),
        t("a_flag", { f: { F: "destroyOnWall" }, i: spIn("fire") }),
        t("a_overlap", { f: { KIND: "Projectile", KIND2: "Enemy" } }),
        t("a_ev_sprite"),
        t("a_ev_other"),
        t("a_destroy", { f: { FX: "fire" }, i: { S: ev("a_ev_sprite") } }),
        t("a_hp_set", { i: { S: sv("木人"), V: num(3) } }),
        t("a_hp_change", { i: { S: ev("a_ev_other"), V: num(-1) } }),
        t("a_hp_get", { i: { S: ev("a_ev_other") } })
      );
    }
    if (n >= 4) {
      sp.push(
        lbl("切換與無敵"),
        t("a_destroy_all", { f: { KIND: "Enemy" } }),
        t("a_invuln", { i: { ...spIn(), MS: num(1000) } }),
        t("a_is_invuln", { i: spIn() })
      );
    }
    if (n >= 5) {
      sp.push(
        lbl("怪物 AI 與戰利品"),
        t("a_sprites_of", { f: { KIND: "Enemy" } }),
        t("a_follow", { i: { S: sv("怪物"), TARGET: sv("mySprite"), SPEED: num(34) } }),
        t("a_vel", { i: { ...spIn("怪物"), VX: num(0), VY: num(0) } }),
        t("a_pos", { i: { ...spIn("藥水"), X: num(0), Y: num(0) } }),
        t("a_get", { f: { P: "x" }, i: { S: ev("a_ev_other") } })
      );
    }
    if (n >= 7) {
      sp.push(
        lbl("魔王頭目"),
        t("a_kind", { f: { KIND: "EnemyShot" }, i: spIn("敵彈") }),
        t("a_count_kind", { f: { KIND: "Boss" } })
      );
    }
    if (n >= 8) {
      sp.push(t("a_set_img", { f: { IMG: "slimeBossRage" }, i: { S: ev("a_ev_other") } }));
    }

    const ctl = [
      t("a_move", { i: { ...spIn(), VX: num(75), VY: num(75) } }),
      t("a_button", { f: { BTN: "up", EV: "pressed" } }),
      t("a_button", { f: { BTN: "up", EV: "released" } }),
    ];
    if (n >= 2) ctl.push(t("a_button", { f: { BTN: "B", EV: "pressed" } }));
    if (n >= 3) ctl.push(t("a_button", { f: { BTN: "A", EV: "pressed" } }));

    const anim = [
      t("a_anim", { f: { ANIM: "foxFront" }, i: spIn() }),
      t("a_anim_stop", { i: spIn() }),
    ];

    const scene = [
      t("a_tilemap", { f: { MAP: "village" } }),
      t("a_camera", { i: spIn() }),
      t("a_place_random", { f: { TILE: "spawnTile" }, i: spIn() }),
    ];
    if (n >= 2) {
      scene.push(
        t("a_tile", { f: { KIND: "Player", TILE: "chest" } }),
        t("a_ev_loc"),
        t("a_set_tile", { f: { TILE: "grass" }, i: { LOC: ev("a_ev_loc") } })
      );
    }
    if (n >= 3) {
      scene.push(
        t("a_tiles_of", { f: { TILE: "stone" } }),
        t("a_place", { i: { S: sv("木人"), LOC: sv("位置") } })
      );
    }
    if (n >= 4) scene.push(t("a_shake"), t("a_bg_effect", { f: { FX: n >= 7 ? "embers" : "none" } }));
    if (n >= 6) scene.push(t("a_tile_wall", { f: { TILE: "doorLock" } }));
    if (n >= 8) scene.push(t("a_loc", { i: { C: num(10), R: num(5) } }));

    const game = [
      t("a_start"),
      t("a_splash", { i: { TITLE: txt("酷丁狐地城傳說"), SUB: txt("冒險開始") } }),
    ];
    if (n >= 2) game.push(t("a_dialog", { i: { WHO: txt("貓頭鷹村長"), TEXT: txt("歡迎來到陽光村莊！") } }), t("a_sound", { f: { SND: "magicWand" } }));
    if (n >= 4) game.push(t("a_banner", { i: { TEXT: txt("翡翠遺跡迷宮"), MS: num(1800) } }));
    if (n >= 5) game.push(t("a_interval", { f: { MS: 350 } }));
    if (n >= 7) game.push(t("a_gameover", { f: { WIN: true } }));

    const info = [];
    if (n >= 2) {
      info.push(
        t("a_life_set", { i: { V: num(5) } }),
        t("a_life_change", { i: { V: num(-1) } }),
        t("a_life"),
        t("a_score_set", { i: { V: num(0) } }),
        t("a_score_change", { i: { V: num(5) } }),
        t("a_score"),
        t("a_hud", { i: { LABEL: txt("金幣"), VAL: num(0) } })
      );
    }

    const cats = [
      cat("角色", C.sp, sp),
      cat("控制器", C.ctl, ctl),
      cat("動畫", C.anim, anim),
      cat("場景", C.scene, scene),
      cat("遊戲", C.game, game),
    ];
    if (info.length) cats.push(cat("資訊", C.info, info));
    if (n >= 2) cats.push(CAT_LOGIC(true));
    if (n >= 3) cats.push(CAT_LOOPS);
    cats.push(CAT_MATH, CAT_VARS);
    if (n >= 3) cats.push(CAT_FUNCS);

    return { kind: "categoryToolbox", contents: cats };
  }

  /* --- 地城傳說：各堂參考解答建構 --- */
  function questWalkBlocks() {
    const dir = (btn, val, anim, y) => [
      hat("a_button", { BTN: btn, EV: "pressed" }, [
        varSet("朝向", num(val)),
        b("a_anim", { ANIM: anim, MS: 120, LOOP: true }, spIn()),
      ], [440, y]),
      hat("a_button", { BTN: btn, EV: "released" }, [
        b("a_anim_stop", {}, spIn()),
      ], [720, y]),
    ];
    return [
      ...dir("up", 1, "foxBack", 30),
      ...dir("down", 2, "foxFront", 150),
      ...dir("left", 3, "foxLeft", 270),
      ...dir("right", 4, "foxRight", 390),
    ];
  }

  function questFireFn() {
    return fnDef("發射火球", [
      b("controls_if", {}, {
        IF0: cmp("EQ", sv("朝向"), num(1)),
        DO0: { block: b("a_proj_from", { VAR: { name: "fire" }, IMG: "fireball" }, { FROM: sv("mySprite"), VX: num(0), VY: num(-130) }) },
        IF1: cmp("EQ", sv("朝向"), num(2)),
        DO1: { block: b("a_proj_from", { VAR: { name: "fire" }, IMG: "fireball" }, { FROM: sv("mySprite"), VX: num(0), VY: num(130) }) },
        IF2: cmp("EQ", sv("朝向"), num(3)),
        DO2: { block: b("a_proj_from", { VAR: { name: "fire" }, IMG: "fireball" }, { FROM: sv("mySprite"), VX: num(-130), VY: num(0) }) },
        ELSE: { block: b("a_proj_from", { VAR: { name: "fire" }, IMG: "fireball" }, { FROM: sv("mySprite"), VX: num(130), VY: num(0) }) },
      }, { extraState: { elseIfCount: 2, hasElse: true } }),
      b("a_flag", { F: "destroyOnWall", ON: true }, { S: sv("fire") }),
      b("a_sound", { SND: "slash" }),
    ], [30, 560]);
  }

  function questHurtFn() {
    return fnDef("玩家受傷", [
      b("controls_if", {}, {
        IF0: notB({ block: b("a_is_invuln", {}, spIn()) }),
        DO0: { block: seq([
          b("a_life_change", {}, { V: num(-1) }),
          b("a_shake"),
          b("a_sound", { SND: "hit" }),
          b("a_invuln", {}, { S: sv("mySprite"), MS: num(1000) }),
        ]) },
      }),
    ], [30, 790]);
  }

  function questTalkAndVillageEvents() {
    return [
      hat("a_button", { BTN: "B", EV: "pressed" }, [
        b("controls_if", {}, {
          IF0: cmp("LT", { block: b("a_dist", {}, { A: sv("mySprite"), B: sv("elder") }) }, num(28)),
          DO0: { block: seq([
            b("controls_if", {}, {
              IF0: cmp("EQ", sv("任務進度"), num(0)),
              DO0: { block: seq([
                b("a_dialog", {}, { WHO: txt("貓頭鷹村長"), TEXT: txt("酷丁狐你來了！史萊姆王搶走了星光皇冠！") }),
                b("a_dialog", {}, { WHO: txt("貓頭鷹村長"), TEXT: txt("快去左下角打開寶箱拿火焰法杖，再來找我！") }),
                varSet("任務進度", num(1)),
              ]) },
              IF1: cmp("EQ", sv("任務進度"), num(1)),
              DO1: { block: seq([
                b("a_dialog", {}, { WHO: txt("貓頭鷹村長"), TEXT: txt("寶箱就在村莊左下角的草地上，快去拿吧！") }),
              ]) },
              ELSE: { block: seq([
                b("a_dialog", {}, { WHO: txt("貓頭鷹村長"), TEXT: txt("很好！請往右上角的藍色傳送陣進入翡翠迷宮！") }),
                b("a_dialog", {}, { WHO: txt("小貓咪"), TEXT: txt("酷丁狐我們走！去把星光皇冠搶回來！") }),
              ]) },
            }, { extraState: { elseIfCount: 1, hasElse: true } }),
          ]) },
        }),
      ], [440, 520]),
      hat("a_tile", { KIND: "Player", TILE: "chest" }, [
        b("a_set_tile", { TILE: "grass" }, { LOC: ev("a_ev_loc") }),
        b("controls_if", {}, {
          IF0: cmp("LT", sv("任務進度"), num(2)),
          DO0: { block: seq([
            b("a_score_change", {}, { V: num(5) }),
            b("a_hud", {}, { LABEL: txt("金幣"), VAL: { block: b("a_score") } }),
            b("a_sound", { SND: "magicWand" }),
            varSet("任務進度", num(2)),
            b("a_dialog", {}, { WHO: txt("酷丁狐"), TEXT: txt("獲得「火焰法杖」與 5 枚金幣！可以按 A 鍵施放火球了！") }),
          ]) },
        }),
      ], [440, 780]),
      hat("a_tile", { KIND: "Player", TILE: "spring" }, [
        b("controls_if", {}, {
          IF0: cmp("LT", { block: b("a_life") }, num(5)),
          DO0: { block: seq([
            b("a_life_set", {}, { V: num(5) }),
            b("a_sound", { SND: "heal" }),
            b("a_say", {}, { S: sv("mySprite"), T: txt("體力全滿！"), MS: num(1000) }),
          ]) },
        }),
      ], [440, 960]),
    ];
  }

  function questLoadVillageFn() {
    return fnDef("載入村莊", [
      b("a_destroy_all", { KIND: "Enemy" }),
      b("a_destroy_all", { KIND: "NPC" }),
      b("a_destroy_all", { KIND: "Food" }),
      b("a_destroy_all", { KIND: "EnemyShot" }),
      b("a_tilemap", { MAP: "village" }),
      b("a_bg_effect", { FX: "none" }),
      b("a_place_random", { TILE: "spawnTile" }, spIn()),
      b("a_create", { VAR: { name: "elder" }, IMG: "elderOwl", KIND: "NPC" }),
      b("a_place_random", { TILE: "npcTile" }, { S: sv("elder") }),
      b("controls_forEach", { VAR: { name: "位置" } }, {
        LIST: { block: b("a_tiles_of", { TILE: "stone" }) },
        DO: { block: seq([
          b("a_create", { VAR: { name: "木人" }, IMG: "dummy", KIND: "Enemy" }),
          b("a_place", {}, { S: sv("木人"), LOC: sv("位置") }),
          b("a_hp_set", { BAR: true }, { S: sv("木人"), V: num(3) }),
          b("a_set_tile", { TILE: "grass" }, { LOC: sv("位置") }),
        ]) },
      }),
    ], [30, 940]);
  }

  function questLoadDungeonFn(withKeyCheck) {
    const list = [
      b("a_destroy_all", { KIND: "Enemy" }),
      b("a_destroy_all", { KIND: "NPC" }),
      b("a_destroy_all", { KIND: "Food" }),
      b("a_destroy_all", { KIND: "EnemyShot" }),
      b("a_tilemap", { MAP: "dungeon" }),
      b("a_bg_effect", { FX: "none" }),
      b("a_place_random", { TILE: "spawnTile" }, spIn()),
      b("controls_forEach", { VAR: { name: "位置" } }, {
        LIST: { block: b("a_tiles_of", { TILE: "mobSlime" }) },
        DO: { block: seq([
          b("a_create", { VAR: { name: "怪物" }, IMG: "slime", KIND: "Enemy" }),
          b("a_place", {}, { S: sv("怪物"), LOC: sv("位置") }),
          b("a_hp_set", { BAR: true }, { S: sv("怪物"), V: num(3) }),
          b("a_set_tile", { TILE: "dFloor" }, { LOC: sv("位置") }),
        ]) },
      }),
      b("controls_forEach", { VAR: { name: "位置" } }, {
        LIST: { block: b("a_tiles_of", { TILE: "mobBat" }) },
        DO: { block: seq([
          b("a_create", { VAR: { name: "怪物" }, IMG: "bat", KIND: "Enemy" }),
          b("a_place", {}, { S: sv("怪物"), LOC: sv("位置") }),
          b("a_hp_set", { BAR: true }, { S: sv("怪物"), V: num(2) }),
          b("a_set_tile", { TILE: "dFloor" }, { LOC: sv("位置") }),
        ]) },
      }),
    ];
    if (withKeyCheck) {
      list.push(b("controls_if", {}, {
        IF0: cmp("GT", sv("鑰匙數"), num(0)),
        DO0: { block: seq([
          b("a_tile_wall", { TILE: "doorLock", ON: false }),
          b("controls_forEach", { VAR: { name: "位置" } }, {
            LIST: { block: b("a_tiles_of", { TILE: "keyTile" }) },
            DO: { block: b("a_set_tile", { TILE: "dFloor" }, { LOC: sv("位置") }) },
          }),
        ]) },
      }));
    }
    list.push(
      b("a_sound", { SND: "portal" }),
      b("a_banner", {}, { TEXT: txt("翡翠遺跡迷宮"), MS: num(1800) })
    );
    return fnDef("載入迷宮", list, [30, 1220]);
  }

  function questFireHitEnemy(withPotionDrop) {
    const deathSeq = withPotionDrop
      ? [
          b("controls_if", {}, {
            IF0: cmp("LTE", rnd(1, 5), num(2)),
            DO0: { block: seq([
              b("a_create", { VAR: { name: "藥水" }, IMG: "potion", KIND: "Food" }),
              b("a_pos", {}, { S: sv("藥水"), X: { block: b("a_get", { P: "x" }, { S: ev("a_ev_other") }) }, Y: { block: b("a_get", { P: "y" }, { S: ev("a_ev_other") }) } }),
            ]) },
          }),
          b("a_destroy", { FX: "sparkles" }, { S: ev("a_ev_other") }),
          b("a_score_change", {}, { V: num(2) }),
          b("a_hud", {}, { LABEL: txt("金幣"), VAL: { block: b("a_score") } }),
          b("a_sound", { SND: "baDing" }),
        ]
      : [
          b("a_destroy", { FX: "sparkles" }, { S: ev("a_ev_other") }),
          b("a_score_change", {}, { V: num(2) }),
          b("a_hud", {}, { LABEL: txt("金幣"), VAL: { block: b("a_score") } }),
          b("a_sound", { SND: "baDing" }),
        ];
    return hat("a_overlap", { KIND: "Projectile", KIND2: "Enemy" }, [
      b("a_destroy", { FX: "fire" }, { S: ev("a_ev_sprite") }),
      b("a_hp_change", {}, { S: ev("a_ev_other"), V: num(-1) }),
      b("a_sound", { SND: "hit" }),
      b("controls_if", {}, {
        IF0: cmp("LTE", { block: b("a_hp_get", {}, { S: ev("a_ev_other") }) }, num(0)),
        DO0: { block: seq(deathSeq) },
      }),
    ], [440, 1140]);
  }

  function questLoadBossFn(withRage) {
    const list = [
      b("a_destroy_all", { KIND: "Enemy" }),
      b("a_destroy_all", { KIND: "NPC" }),
      b("a_destroy_all", { KIND: "Food" }),
      b("a_destroy_all", { KIND: "EnemyShot" }),
      b("a_tilemap", { MAP: "bossRoom" }),
      b("a_bg_effect", { FX: "embers" }),
      b("a_place_random", { TILE: "spawnTile" }, spIn()),
      b("a_create", { VAR: { name: "魔王" }, IMG: "slimeBoss", KIND: "Boss" }),
      b("a_place_random", { TILE: "bossMark" }, { S: sv("魔王") }),
      b("a_hp_set", { BAR: true }, { S: sv("魔王"), V: num(30) }),
      b("a_follow", {}, { S: sv("魔王"), TARGET: sv("mySprite"), SPEED: num(20) }),
    ];
    if (withRage) list.push(varSet("魔王狂暴", num(0)));
    list.push(
      b("a_sound", { SND: "boss" }),
      b("a_banner", {}, { TEXT: txt("暗黑史萊姆王降臨！"), MS: num(2000) }),
      b("a_dialog", {}, { WHO: txt("暗黑史萊姆王"), TEXT: txt("居然能闖進王座廳？想要星光皇冠，先打敗我吧！") }),
      b("a_dialog", {}, { WHO: txt("酷丁狐"), TEXT: txt("小貓咪小心毒液彈！準備接下我的連環火球！") })
    );
    return fnDef("載入魔王廳", list, [30, 1650]);
  }

  const questAns1 = ws([
    hat("a_start", {}, [
      b("a_tilemap", { MAP: "village" }),
      b("a_create", { VAR: { name: "mySprite" }, IMG: "fox", KIND: "Player" }),
      b("a_place_random", { TILE: "spawnTile" }, spIn()),
      b("a_camera", {}, spIn()),
      b("a_move", {}, { S: sv("mySprite"), VX: num(75), VY: num(75) }),
      varSet("朝向", num(2)),
      b("a_splash", {}, { TITLE: txt("酷丁狐地城傳說"), SUB: txt("第一關：陽光村莊") }),
    ], [30, 30]),
    ...questWalkBlocks(),
  ]);

  const questAns2 = ws([
    hat("a_start", {}, [
      b("a_tilemap", { MAP: "village" }),
      b("a_create", { VAR: { name: "mySprite" }, IMG: "fox", KIND: "Player" }),
      b("a_place_random", { TILE: "spawnTile" }, spIn()),
      b("a_camera", {}, spIn()),
      b("a_move", {}, { S: sv("mySprite"), VX: num(75), VY: num(75) }),
      varSet("朝向", num(2)),
      b("a_life_set", {}, { V: num(5) }),
      b("a_score_set", {}, { V: num(0) }),
      varSet("任務進度", num(0)),
      b("a_hud", {}, { LABEL: txt("金幣"), VAL: num(0) }),
      b("a_create", { VAR: { name: "elder" }, IMG: "elderOwl", KIND: "NPC" }),
      b("a_place_random", { TILE: "npcTile" }, { S: sv("elder") }),
      b("a_splash", {}, { TITLE: txt("酷丁狐地城傳說"), SUB: txt("第二關：村長委託") }),
    ], [30, 30]),
    ...questWalkBlocks(),
    ...questTalkAndVillageEvents(),
  ]);

  const questAns3 = ws([
    hat("a_start", {}, [
      b("a_tilemap", { MAP: "village" }),
      b("a_create", { VAR: { name: "mySprite" }, IMG: "fox", KIND: "Player" }),
      b("a_place_random", { TILE: "spawnTile" }, spIn()),
      b("a_camera", {}, spIn()),
      b("a_move", {}, { S: sv("mySprite"), VX: num(75), VY: num(75) }),
      varSet("朝向", num(2)),
      b("a_life_set", {}, { V: num(5) }),
      b("a_score_set", {}, { V: num(0) }),
      varSet("任務進度", num(0)),
      b("a_hud", {}, { LABEL: txt("金幣"), VAL: num(0) }),
      b("a_create", { VAR: { name: "elder" }, IMG: "elderOwl", KIND: "NPC" }),
      b("a_place_random", { TILE: "npcTile" }, { S: sv("elder") }),
      b("controls_forEach", { VAR: { name: "位置" } }, {
        LIST: { block: b("a_tiles_of", { TILE: "stone" }) },
        DO: { block: seq([
          b("a_create", { VAR: { name: "木人" }, IMG: "dummy", KIND: "Enemy" }),
          b("a_place", {}, { S: sv("木人"), LOC: sv("位置") }),
          b("a_hp_set", { BAR: true }, { S: sv("木人"), V: num(3) }),
          b("a_set_tile", { TILE: "grass" }, { LOC: sv("位置") }),
        ]) },
      }),
      b("a_splash", {}, { TITLE: txt("酷丁狐地城傳說"), SUB: txt("第三關：四向火球") }),
    ], [30, 30]),
    ...questWalkBlocks(),
    ...questTalkAndVillageEvents(),
    questFireFn(),
    hat("a_button", { BTN: "A", EV: "pressed" }, [fnCall("發射火球")], [440, 1080]),
    questFireHitEnemy(false),
  ]);

  function questBase4To8(sub, opts) {
    opts = opts || {};
    const startBody = [
      b("a_create", { VAR: { name: "mySprite" }, IMG: "fox", KIND: "Player" }),
      b("a_camera", {}, spIn()),
      b("a_move", {}, { S: sv("mySprite"), VX: num(75), VY: num(75) }),
      varSet("朝向", num(2)),
      b("a_life_set", {}, { V: num(5) }),
      b("a_score_set", {}, { V: num(0) }),
      varSet("任務進度", num(0)),
      b("a_hud", {}, { LABEL: txt("金幣"), VAL: num(0) }),
    ];
    if (opts.key) {
      startBody.push(varSet("鑰匙數", num(0)));
      startBody.push(b("a_hud", {}, { LABEL: txt("鑰匙"), VAL: num(0) }));
    }
    if (opts.rage) startBody.push(varSet("魔王狂暴", num(0)));
    startBody.push(fnCall("載入村莊"));
    startBody.push(b("a_splash", {}, { TITLE: txt("酷丁狐地城傳說"), SUB: txt(sub) }));

    return [
      hat("a_start", {}, startBody, [30, 30]),
      ...questWalkBlocks(),
      ...questTalkAndVillageEvents(),
      questFireFn(),
      questHurtFn(),
      questLoadVillageFn(),
      questLoadDungeonFn(!!opts.key),
      hat("a_button", { BTN: "A", EV: "pressed" }, [fnCall("發射火球")], [440, 1080]),
      questFireHitEnemy(!!opts.potion),
      hat("a_tile", { KIND: "Player", TILE: "portal" }, [fnCall("載入迷宮")], [440, 1290]),
      hat("a_tile", { KIND: "Player", TILE: "gemT" }, [
        b("a_set_tile", { TILE: "dFloor" }, { LOC: ev("a_ev_loc") }),
        b("a_score_change", {}, { V: num(3) }),
        b("a_hud", {}, { LABEL: txt("金幣"), VAL: { block: b("a_score") } }),
        b("a_sound", { SND: "baDing" }),
      ], [440, 1380]),
      hat("a_overlap", { KIND: "Player", KIND2: "Enemy" }, [fnCall("玩家受傷")], [440, 1510]),
    ];
  }

  const questAns4 = ws(questBase4To8("第四關：翡翠迷宮"));

  function quest5Extras() {
    return [
      hat("a_interval", { MS: 350 }, [
        b("controls_forEach", { VAR: { name: "怪物" } }, {
          LIST: { block: b("a_sprites_of", { KIND: "Enemy" }) },
          DO: { block: b("controls_if", {}, {
            IF0: cmp("LT", { block: b("a_dist", {}, { A: sv("怪物"), B: sv("mySprite") }) }, num(64)),
            DO0: { block: b("a_follow", {}, { S: sv("怪物"), TARGET: sv("mySprite"), SPEED: num(34) }) },
            ELSE: { block: seq([
              b("a_follow", {}, { S: sv("怪物"), TARGET: sv("mySprite"), SPEED: num(0) }),
              b("a_vel", {}, { S: sv("怪物"), VX: rnd(-18, 18), VY: rnd(-18, 18) }),
            ]) },
          }, { extraState: { hasElse: true } }) },
        }),
      ], [440, 1600]),
      hat("a_overlap", { KIND: "Player", KIND2: "Food" }, [
        b("a_destroy", { FX: "sparkles" }, { S: ev("a_ev_other") }),
        b("a_sound", { SND: "heal" }),
        b("controls_if", {}, {
          IF0: cmp("LT", { block: b("a_life") }, num(5)),
          DO0: { block: b("a_life_change", {}, { V: num(1) }) },
          ELSE: { block: seq([
            b("a_score_change", {}, { V: num(2) }),
            b("a_hud", {}, { LABEL: txt("金幣"), VAL: { block: b("a_score") } }),
          ]) },
        }, { extraState: { hasElse: true } }),
      ], [440, 1810]),
      hat("a_tile", { KIND: "Player", TILE: "spike" }, [fnCall("玩家受傷")], [440, 1990]),
    ];
  }

  const questAns5 = ws([
    ...questBase4To8("第五關：警戒智慧", { potion: true }),
    ...quest5Extras(),
  ]);

  function quest6Extras() {
    return [
      hat("a_tile", { KIND: "Player", TILE: "keyTile" }, [
        b("a_set_tile", { TILE: "dFloor" }, { LOC: ev("a_ev_loc") }),
        varChg("鑰匙數", num(1)),
        b("a_hud", {}, { LABEL: txt("鑰匙"), VAL: sv("鑰匙數") }),
        b("a_tile_wall", { TILE: "doorLock", ON: false }),
        b("a_sound", { SND: "unlock" }),
        b("a_banner", {}, { TEXT: txt("獲得黃金鑰匙！鐵門已解鎖！"), MS: num(2000) }),
      ], [440, 2080]),
      hat("a_tile", { KIND: "Player", TILE: "doorLock" }, [
        b("a_set_tile", { TILE: "doorOpen" }, { LOC: ev("a_ev_loc") }),
        b("a_sound", { SND: "unlock" }),
      ], [440, 2240]),
      hat("a_tile", { KIND: "Player", TILE: "portalBack" }, [
        b("a_sound", { SND: "portal" }),
        fnCall("載入村莊"),
        b("a_banner", {}, { TEXT: txt("回到陽光村莊"), MS: num(1500) }),
      ], [440, 2340]),
    ];
  }

  const questAns6 = ws([
    ...questBase4To8("第六關：密室鑰匙", { potion: true, key: true }),
    ...quest5Extras(),
    ...quest6Extras(),
  ]);

  function questShot(vx, vy) {
    return [
      b("a_proj_from", { VAR: { name: "敵彈" }, IMG: "slimeShot" }, { FROM: sv("魔王"), VX: num(vx), VY: num(vy) }),
      b("a_kind", { KIND: "EnemyShot" }, { S: sv("敵彈") }),
    ];
  }

  const questAns7 = ws([
    ...questBase4To8("第七關：熔岩王座", { potion: true, key: true }),
    ...quest5Extras(),
    ...quest6Extras(),
    questLoadBossFn(false),
    hat("a_tile", { KIND: "Player", TILE: "portalBoss" }, [fnCall("載入魔王廳")], [440, 2450]),
    hat("a_tile", { KIND: "Player", TILE: "lava" }, [fnCall("玩家受傷")], [440, 2540]),
    hat("a_overlap", { KIND: "Player", KIND2: "Boss" }, [fnCall("玩家受傷")], [440, 2630]),
    hat("a_overlap", { KIND: "Player", KIND2: "EnemyShot" }, [
      b("a_destroy", { FX: "fire" }, { S: ev("a_ev_other") }),
      fnCall("玩家受傷"),
    ], [440, 2720]),
    hat("a_interval", { MS: 1500 }, [
      b("controls_if", {}, {
        IF0: cmp("GT", { block: b("a_count_kind", { KIND: "Boss" }) }, num(0)),
        DO0: { block: seq([
          ...questShot(0, -72),
          ...questShot(0, 72),
          ...questShot(-72, 0),
          ...questShot(72, 0),
        ]) },
      }),
    ], [30, 1980]),
    hat("a_overlap", { KIND: "Projectile", KIND2: "Boss" }, [
      b("a_destroy", { FX: "fire" }, { S: ev("a_ev_sprite") }),
      b("a_hp_change", {}, { S: ev("a_ev_other"), V: num(-1) }),
      b("a_score_change", {}, { V: num(1) }),
      b("a_hud", {}, { LABEL: txt("金幣"), VAL: { block: b("a_score") } }),
      b("a_sound", { SND: "hit" }),
      b("controls_if", {}, {
        IF0: cmp("LTE", { block: b("a_hp_get", {}, { S: ev("a_ev_other") }) }, num(0)),
        DO0: { block: seq([
          b("a_destroy", { FX: "sparkles" }, { S: ev("a_ev_other") }),
          b("a_sound", { SND: "explosion" }),
          b("a_gameover", { WIN: true }),
        ]) },
      }),
    ], [30, 2240]),
  ]);

  const questAns8 = ws([
    ...questBase4To8("第八關：王者決戰", { potion: true, key: true, rage: true }),
    ...quest5Extras(),
    ...quest6Extras(),
    questLoadBossFn(true),
    hat("a_tile", { KIND: "Player", TILE: "portalBoss" }, [fnCall("載入魔王廳")], [440, 2450]),
    hat("a_tile", { KIND: "Player", TILE: "lava" }, [fnCall("玩家受傷")], [440, 2540]),
    hat("a_overlap", { KIND: "Player", KIND2: "Boss" }, [fnCall("玩家受傷")], [440, 2630]),
    hat("a_overlap", { KIND: "Player", KIND2: "EnemyShot" }, [
      b("a_destroy", { FX: "fire" }, { S: ev("a_ev_other") }),
      fnCall("玩家受傷"),
    ], [440, 2720]),
    hat("a_interval", { MS: 1500 }, [
      b("controls_if", {}, {
        IF0: cmp("GT", { block: b("a_count_kind", { KIND: "Boss" }) }, num(0)),
        DO0: { block: seq([
          ...questShot(0, -72),
          ...questShot(0, 72),
          ...questShot(-72, 0),
          ...questShot(72, 0),
          b("controls_if", {}, {
            IF0: cmp("EQ", sv("魔王狂暴"), num(1)),
            DO0: { block: seq([
              ...questShot(-54, -54),
              ...questShot(54, -54),
              ...questShot(-54, 54),
              ...questShot(54, 54),
              b("controls_if", {}, {
                IF0: cmp("LT", { block: b("a_count_kind", { KIND: "Enemy" }) }, num(2)),
                DO0: { block: seq([
                  b("a_create", { VAR: { name: "小怪" }, IMG: "slime", KIND: "Enemy" }),
                  b("a_pos", {}, { S: sv("小怪"), X: { block: b("a_get", { P: "x" }, { S: sv("魔王") }) }, Y: { block: b("a_get", { P: "y" }, { S: sv("魔王") }) } }),
                  b("a_hp_set", { BAR: true }, { S: sv("小怪"), V: num(2) }),
                ]) },
              }),
            ]) },
          }),
        ]) },
      }),
    ], [30, 1980]),
    hat("a_overlap", { KIND: "Projectile", KIND2: "Boss" }, [
      b("a_destroy", { FX: "fire" }, { S: ev("a_ev_sprite") }),
      b("a_hp_change", {}, { S: ev("a_ev_other"), V: num(-1) }),
      b("a_score_change", {}, { V: num(1) }),
      b("a_hud", {}, { LABEL: txt("金幣"), VAL: { block: b("a_score") } }),
      b("a_sound", { SND: "hit" }),
      b("controls_if", {}, {
        IF0: cmp("LTE", { block: b("a_hp_get", {}, { S: ev("a_ev_other") }) }, num(0)),
        DO0: { block: seq([
          b("a_destroy_all", { KIND: "EnemyShot" }),
          b("a_destroy_all", { KIND: "Enemy" }),
          b("a_destroy", { FX: "sparkles" }, { S: ev("a_ev_other") }),
          b("a_sound", { SND: "explosion" }),
          b("a_shake"),
          b("a_score_change", {}, { V: num(30) }),
          b("a_hud", {}, { LABEL: txt("金幣"), VAL: { block: b("a_score") } }),
          b("a_set_tile", { TILE: "crownTile" }, { LOC: { block: b("a_loc", {}, { C: num(10), R: num(5) }) } }),
          b("a_banner", {}, { TEXT: txt("擊敗史萊姆王！快走上祭壇拾取星光皇冠！"), MS: num(3000) }),
        ]) },
        IF1: logicOp("AND", cmp("LTE", { block: b("a_hp_get", {}, { S: ev("a_ev_other") }) }, num(15)), cmp("EQ", sv("魔王狂暴"), num(0))),
        DO1: { block: seq([
          varSet("魔王狂暴", num(1)),
          b("a_set_img", { IMG: "slimeBossRage" }, { S: ev("a_ev_other") }),
          b("a_follow", {}, { S: ev("a_ev_other"), TARGET: sv("mySprite"), SPEED: num(30) }),
          b("a_sound", { SND: "boss" }),
          b("a_shake"),
          b("a_banner", {}, { TEXT: txt("暗黑史萊姆王狂暴了！"), MS: num(2000) }),
        ]) },
      }, { extraState: { elseIfCount: 1 } }),
    ], [30, 2320]),
    hat("a_tile", { KIND: "Player", TILE: "crownTile" }, [
      b("a_set_tile", { TILE: "bFloor" }, { LOC: ev("a_ev_loc") }),
      b("a_sound", { SND: "magicWand" }),
      b("a_dialog", {}, { WHO: txt("酷丁狐"), TEXT: txt("我們成功奪回「星光皇冠」了！魔法森林終於重見光明！") }),
      b("a_dialog", {}, { WHO: txt("貓頭鷹村長"), TEXT: txt("謝謝你們，酷丁狐與小貓咪！你們是陽光村莊永遠的大英雄！") }),
      b("a_dialog", {}, { WHO: txt("小貓咪"), TEXT: txt("耶！這趟地城大冒險太精采了！") }),
      b("a_gameover", { WIN: true }),
    ], [440, 2860]),
  ]);

  const questMeta = [
    {
      lesson: 1, name: "勇者踏出村莊", hero: "fox",
      desc: "載入陽光村莊地圖，讓酷丁狐依按鍵方向播放四向走路動畫並記錄朝向。",
      keys: "方向鍵在村莊散步",
      story: "傳說中守護魔法森林的「星光皇冠」被暗黑史萊姆王偷走了！酷丁狐來到陽光村莊準備展開大冒險，先學會用方向鍵自由探索村莊，並用變數記住酷丁狐面對的方向！",
      goal: "建立村莊地圖與鏡頭跟隨，結合四向動畫與「朝向」狀態變數。",
      concepts: ["貼圖地圖與鏡頭", "隨機找出生點", "四向動畫切換", "朝向變數"],
      checklist: [
        "載入「陽光村莊」地圖並把酷丁狐放到「勇者起點」上",
        "開啟鏡頭跟隨與四向移動（vx: 75, vy: 75），建立變數「朝向 = 2」",
        "上／下／左／右被按住時分別設朝向為 1／2／3／4 並播對應動畫",
        "放開方向鍵時呼叫「停止動畫」，並加上開頭標題畫面",
      ],
      ans: questAns1,
    },
    {
      lesson: 2, name: "村長委託與村莊寶物", hero: "elderOwl",
      desc: "和村長按 B 鍵對話接任務、開寶箱拿金幣法杖，並去泉水回滿體力。",
      keys: "方向鍵移動、B 鍵（X）和村長說話",
      story: "廣場站著貓頭鷹村長！靠近他按下 B 鍵就會依「任務進度」告訴你不同的提示。先去左下角打開寶箱取得火焰法杖，再去右下角喝一口治療泉水吧！",
      goal: "實作 NPC 距離對話狀態機、生命與金幣 HUD、寶箱和治療泉水。",
      concepts: ["NPC 距離判定", "任務狀態機", "RPG 對話框", "貼圖替換"],
      checklist: [
        "建立生命 5、得分 0、任務進度 0 與左下角「金幣」HUD",
        "放置貓頭鷹村長（NPC）到「村長站點」",
        "按 B 鍵且「距離小於 28」時，依任務進度 0／1／2 顯示對應對話",
        "踩到寶箱換成草地、金幣 +5、進度設為 2；踩到治療泉水補滿 5 生命",
      ],
      ans: questAns2,
    },
    {
      lesson: 3, name: "四向火球與劍氣", hero: "fireball",
      desc: "依朝向發射四方向火球並撞牆消失，擊倒東側練功場的練習木人！",
      keys: "方向鍵移動、A 鍵（空白鍵）發射火球、B 鍵對話",
      story: "村長要請你先在村莊東邊的練功場試試火焰法杖！把「朝向」1～4 轉換成四個方向的火球速度，再封裝成「發射火球」函式，擊倒兩個 3 滴血的練習木人！",
      goal: "封裝「發射火球」函式、設定火球碰牆消失，以及敵人血條與扣血計分。",
      concepts: ["函式封裝射擊", "方向轉向量", "碰牆消失旗標", "角色血條系統"],
      checklist: [
        "在「當啟動時」用迴圈找出所有石頭位置，放置 3 血練習木人並將石頭換成草地",
        "定義「發射火球」函式：依朝向 1／2／3／4 射出四向火球並開啟 destroyOnWall",
        "當 A 鍵被按住時呼叫「發射火球」",
        "火球（Projectile）重疊 Enemy：摧毀火球、扣敵人 1 血，歸零即摧毀並加 2 金幣",
      ],
      ans: questAns3,
    },
    {
      lesson: 4, name: "闖入翡翠迷宮", hero: "gemT",
      desc: "整理載入村莊與載入迷宮函式，走進東北傳送陣進入迷宮搶寶石！",
      keys: "方向鍵移動、A 鍵射火球、B 鍵對話",
      story: "練功結束！只要踏進村莊東北角的藍色傳送陣，畫面就會立刻清空舊角色、切換到陰暗神祕的「翡翠遺跡迷宮」，大量史萊姆與地城蝙蝠正守著閃亮綠寶石！",
      goal: "使用函式封裝多地圖切換與清理，搭配無敵函式保護主角安全。",
      concepts: ["多張地圖切換", "場景清場", "迴圈生雙怪", "受傷無敵函式"],
      checklist: [
        "把重設村莊整理成「載入村莊」函式；把扣血無敵整理成「玩家受傷」函式",
        "定義「載入迷宮」函式：清場、切換「翡翠遺跡迷宮」、用迴圈生史萊姆與蝙蝠",
        "當 Player 重疊「傳送陣」貼圖時呼叫「載入迷宮」",
        "重疊「寶石」貼圖就換成地城石地並加 3 金幣；重疊 Enemy 呼叫「玩家受傷」",
      ],
      ans: questAns4,
    },
    {
      lesson: 5, name: "怪物的警戒智慧", hero: "bat",
      desc: "怪物加入 64 像素警戒追擊與巡邏 AI！打敗怪物機率掉藥水，小心尖刺！",
      keys: "方向鍵閃躲與移動、A 鍵射火球",
      story: "迷宮裡的怪物突然有智慧了！只要靠近它們 64 像素以內就會追過來；拉開距離則會恢復隨機巡邏。打倒它們還有 40% 機率掉落回血藥水喔！",
      goal: "每 350 毫秒掃描所有怪物切換追擊／巡邏，並加入機率掉寶與尖刺陷阱。",
      concepts: ["同類角色陣列迴圈", "距離警戒 AI", "機率掉落道具", "陷阱貼圖"],
      checklist: [
        "每 350 毫秒走訪「所有類別為 Enemy 的角色」：距離 < 64 就追擊，否則隨機慢走",
        "敵人血量歸零時用「隨機取數 1 到 5 <= 2」（40%）在敵人原地掉落生命藥水",
        "Player 吃到 Food 時摧毀藥水、播治療音效，生命 < 5 回 1 血否則加 2 金幣",
        "Player 重疊「尖刺」貼圖時呼叫「玩家受傷」",
      ],
      ans: questAns5,
    },
    {
      lesson: 6, name: "密室鑰匙與機關門", hero: "keyTile",
      desc: "潛入西北密室拿黃金鑰匙解鎖整排鐵門，也能隨時從返程光陣回村莊補血！",
      keys: "方向鍵探索、A 鍵射火球、B 鍵對話",
      story: "通往王座廳的路口被厚重的上鎖鐵門封住了！先探索西北方密室取得「黃金鑰匙」，把整道鐵門變成可通過狀態；體力不夠時還能走西側「返程光陣」回村莊喝泉水！",
      goal: "完成鑰匙變數與 HUD、整批解鎖貼圖牆壁，以及雙向地圖傳送不鎖死。",
      concepts: ["整批貼圖牆壁開關", "雙向傳送循環", "跨房狀態記憶", "開門貼圖動畫"],
      checklist: [
        "建立變數「鑰匙數 = 0」與左下角 HUD",
        "踩到「黃金鑰匙」：鑰匙數 +1、把所有「上鎖鐵門」設為牆 ☐、顯示解鎖橫幅",
        "踩到已解鎖的「上鎖鐵門」貼圖時換成「開啟的門」",
        "踩到「返程光陣」回到村莊；再進迷宮時若已有鑰匙要保持鐵門解鎖",
      ],
      ans: questAns6,
    },
    {
      lesson: 7, name: "踏入熔岩王座廳", hero: "slimeBoss",
      desc: "打開鐵門踏進魔王傳送陣！迎接會追擊並四向噴毒液的 30 血史萊姆王！",
      keys: "方向鍵閃躲熔岩與毒彈、A 鍵連射火球",
      story: "踏過紅色魔王傳送陣，熾熱的「熔岩王座廳」餘燼飛舞！戴著金冠的「暗黑史萊姆王」擁有 30 格超厚血條，一邊追擊一邊向四面八方噴出毒液彈！",
      goal: "串聯三張冒險地圖與火山餘燼特效，完成發射四向彈幕的魔王戰。",
      concepts: ["三地圖完整串聯", "火山餘燼特效", "Boss 四向彈幕", "熔岩角落陷阱"],
      checklist: [
        "新增「載入魔王廳」函式：切換地圖、開啟「火山餘燼」、放置 30 血暗黑史萊姆王",
        "讓魔王以速度 20 跟隨主角，並顯示挑釁對話框",
        "每 1500 毫秒若場上有 Boss，從魔王發射上下左右四向「毒液彈」（EnemyShot）",
        "處理魔王、毒液彈與熔岩的受傷判定；火球把魔王打到 0 血就宣告過關",
      ],
      ans: questAns7,
    },
    {
      lesson: 8, name: "王者決戰與星光皇冠", hero: "crown",
      desc: "魔王半血狂暴八向噴毒＋召喚小怪！打敗牠後親手拾取星光皇冠迎接大結局！",
      keys: "方向鍵走位、A 鍵火球、B 鍵對話",
      story: "最終決戰時刻！暗黑史萊姆王血量降到 15 以下就會變成赤紅狂暴形態，加速追擊並狂噴八向毒液彈、召喚小史萊姆！打倒牠後走上祭壇拾取「星光皇冠」，完成屬於你的地城傳說！",
      goal: "整合二階段狂暴 Boss、祭壇掉落星光皇冠與三角色結局對話。",
      concepts: ["二階段狂暴 AI", "八方向斜射彈幕", "祭壇貼圖觸發結局", "完整 RPG 大作"],
      checklist: [
        "建立變數「魔王狂暴 = 0」；血量 <= 15 時變身「狂暴史萊姆王」並加速到 30",
        "狂暴期間增加斜四向毒液彈，且場上 Enemy < 2 時從魔王位置召喚小史萊姆",
        "擊敗魔王時清空敵彈與小怪，在王座區 (10, 5) 放上「皇冠祭壇」貼圖",
        "主角走上「皇冠祭壇」後播放酷丁狐、村長、小貓咪的大結局對話並過關！",
      ],
      ans: questAns8,
    },
  ];

  /* ---------- 組合輸出成 courses 與 ARC_GAMES ---------- */
  function buildTheme(courseId, title, grade, color, hero, tagline, metaList) {
    const lessons = [];
    for (let i = 0; i < metaList.length; i++) {
      const m = metaList[i];
      const id = courseId + m.lesson;
      const starter = i === 0 ? clone(window.ARC_GAMES.start) : clone(metaList[i - 1].ans);
      const toolbox = courseId === "star" ? starToolbox(m.lesson) : questToolbox(m.lesson);
      const gameObj = {
        id,
        courseId,
        lesson: m.lesson,
        name: `L${m.lesson} ${m.name}`,
        fullName: `${title} L${m.lesson}：${m.name}`,
        shortName: m.name,
        grade,
        color,
        hero: m.hero,
        desc: m.desc,
        keys: m.keys,
        story: m.story,
        goal: m.goal,
        concepts: m.concepts,
        checklist: m.checklist,
        toolbox,
        starter,
        answer: m.ans,
      };
      window.ARC_GAMES[id] = gameObj;
      lessons.push(gameObj);
    }
    return { id: courseId, title, grade, color, hero, tagline, lessons };
  }

  const starCourse = buildTheme(
    "star",
    "星際守護隊",
    "中低年級入門（2–4 年級）",
    "#2e5ce6",
    "foxShip",
    "從零打造縱向捲軸太空射擊大作：駕駛狐狸星艦、升級三向雷射、釋放超新星炸彈，最後擊落雙階段狂暴暗影母艦！",
    starMeta
  );

  const questCourse = buildTheme(
    "quest",
    "酷丁狐地城傳說",
    "中高年級進階（4–6 年級）",
    "#7b3fe4",
    "fox",
    "橫跨村莊、迷宮與熔岩王座三張地圖的俯視角動作 RPG：NPC 對話委託、四向火球、追擊 AI、鑰匙機關門與史萊姆王決戰！",
    questMeta
  );

  window.ARC_COURSES = [starCourse, questCourse];
})();
