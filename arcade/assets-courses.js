"use strict";
/*
 * assets-courses.js — 兩套八堂課大型主題（「星際守護隊」、「酷丁狐地城傳說」）擴充素材與 RPG 地圖
 *  載入於 assets.js 之後，將新圖片、分類、地圖合併進 window.ARC_ASSETS。
 */
(function () {
  const AS = window.ARC_ASSETS;
  if (!AS) return;

  function addImg(key, name, rows, catName) {
    const h = rows.length;
    const w = h ? rows[0].length : 0;
    for (let i = 0; i < h; i++) {
      if (rows[i].length !== w) throw new Error(`素材 ${key} 第 ${i} 列寬度不一致`);
    }
    const d = rows.join("");
    if (!/^[0-9a-f]+$/i.test(d)) throw new Error(`素材 ${key} 含有不合法色碼`);
    AS.img[key] = { w, h, n: name, d: d.toLowerCase() };
    if (catName && AS.cat[catName] && !AS.cat[catName].includes(key)) {
      AS.cat[catName].push(key);
    }
  }

  /* ==================== 主題一：星際守護隊素材 ==================== */
  // 16x16 狐狸星艦（橘白狐耳造型＋淺藍駕駛艙＋尾焰）
  addImg("foxShip", "狐狸星艦", [
    "0000000110000000",
    "0000001991000000",
    "00f0019999100f00",
    "0f4f01911910f4f0",
    "0f44f199991f44f0",
    "0f444119911444f0",
    "f44114444441144f",
    "f41991444419914f",
    "f41991411419914f",
    "f44114111141144f",
    "f44444444444444f",
    "0ff4441111444ff0",
    "000ff444444ff000",
    "0000f55ff55f0000",
    "0000054004500000",
    "0000002002000000"
  ], "char");

  // 4x10 雷射光束
  addImg("laser", "雷射光束", [
    "0990",
    "9119",
    "9119",
    "9119",
    "9119",
    "9999",
    "6996",
    "0660",
    "0660",
    "0880"
  ], "thing");

  // 6x10 強化雷射
  addImg("laser2", "強化雷射", [
    "005500",
    "051150",
    "511115",
    "511115",
    "551155",
    "455554",
    "045540",
    "044440",
    "004400",
    "002200"
  ], "thing");

  // 6x6 紅光敵彈
  addImg("enemyShot", "紅光敵彈", [
    "002200",
    "023320",
    "231132",
    "231132",
    "023320",
    "002200"
  ], "thing");

  // 16x12 巡邏幽浮
  addImg("ufo", "巡邏幽浮", [
    "00000ffffff00000",
    "0000f999999f0000",
    "000f91199999f000",
    "000f99999999f000",
    "0fffaaaaaaaaaff0",
    "faaa55aaaa55aaaf",
    "faaaaaaaaaaaaaaf",
    "fcccccccccccccaf",
    "0ff66ff66ff66ff0",
    "000ff00ff00ff000",
    "0000000000000000",
    "0000000000000000"
  ], "enemy");

  // 14x14 追蹤無人機
  addImg("drone", "追蹤無人機", [
    "00f00000000f00",
    "0f2f00ff00f2f0",
    "00fcfccccfcf00",
    "00fccccccccccf",
    "0fcccffffffccf",
    "fcccff2222ffcc",
    "fcccff2112ffcc",
    "fcccff2222ffcc",
    "0fcccffffffccf",
    "00fccccccccccf",
    "00fcfccccfcf00",
    "0f4f00ff00f4f0",
    "00f00000000f00",
    "00000000000000"
  ], "enemy");

  // 18x16 海盜砲艇
  addImg("gunship", "海盜砲艇", [
    "000000ffffff000000",
    "0000ff888888ff0000",
    "00ff8884444888ff00",
    "0f88884455448888f0",
    "f8888844224488888f",
    "f8844884444884488f",
    "f8844888888884488f",
    "f88888cccccc88888f",
    "0ff88c666666c88ff0",
    "00f88c699996c88f00",
    "00f88cccccccc88f00",
    "00f4f0ff88ff0f4f00",
    "00f2f00f44f00f2f00",
    "000f000f22f000f000",
    "00000000ff00000000",
    "000000000000000000"
  ], "enemy");

  // 32x24 暗影母艦
  addImg("bossShip", "暗影母艦", [
    "0000000000ffffffffffff0000000000",
    "00000000ffccccccccccccff00000000",
    "000000ffccaaaaaaaaaaaaccff000000",
    "0000ffcca888aaaaaaaa888accff0000",
    "00ffcca888888aaaaaa888888accff00",
    "0ffcca88cccc88aaaa88cccc88accff0",
    "fcca88cc9999c88aa88c9999cc88accf",
    "fcca88c911199c8aa8c991119c88accf",
    "fcca88c999999ccffcc999999c88accf",
    "fccaa88cccccc669966cccccc88aaccf",
    "fccaaa88888869911996888888aaaccf",
    "fccccaa888886911119688888aaccccf",
    "0fccccaaaaaa69911996aaaaaaccccf0",
    "0ffccccaaaaac669966caaaaaccccff0",
    "00f88cccaaaaaccccccfaaaaccc88f00",
    "00f88fccccaaaaaaaaaaaaccccf88f00",
    "00f66f0fffccccaaaaccccfff0f66f00",
    "00f99f0000f88fccccf88f0000f99f00",
    "000ff00000f66f0ff0f66f00000ff000",
    "0000000000f99f0000f99f0000000000",
    "00000000000ff000000ff00000000000",
    "00000000000000000000000000000000",
    "00000000000000000000000000000000",
    "00000000000000000000000000000000"
  ], "enemy");

  // 32x24 狂暴母艦
  addImg("bossShipRage", "狂暴母艦", [
    "0000000000ffffffffffff0000000000",
    "00000000ffeeeeeeeeeeeeff00000000",
    "000000ffee222222222222eeff000000",
    "0000ffee2444222222224442eeff0000",
    "00ffee24444442222224444442eeff00",
    "0ffee244eeee44222244eeee442eeff0",
    "fee244ee5555e442244e5555ee442eef",
    "fee244e511155e4224e551115e442eef",
    "fee244e555555eeffee555555e442eef",
    "fee2244eeeeee225522eeeeee4422eef",
    "fee22244444425511552444444222eef",
    "feeee2244444251111524444422eeeef",
    "0feeee22222225511552222222eeeef0",
    "0ffeeee22222e225522e22222eeeeff0",
    "00f44eee22222eeeeee22222eee44f00",
    "00f44feeee222222222222eeeef44f00",
    "00f55f0fffeeee2222eeeefff0f55f00",
    "00f11f0000f44feeeef44f0000f11f00",
    "000ff00000f55f0ff0f55f00000ff000",
    "0000000000f22f0000f22f0000000000",
    "00000000000ff000000ff00000000000",
    "00000000000000000000000000000000",
    "00000000000000000000000000000000",
    "00000000000000000000000000000000"
  ], "enemy");

  // 12x12 能量核心
  addImg("powerCore", "能量核心", [
    "00000ff00000",
    "0000f55f0000",
    "000f5995f000",
    "00f591195f00",
    "0f59111195f0",
    "f5911661195f",
    "f5911661195f",
    "0f59111195f0",
    "00f591195f00",
    "000f5445f000",
    "0000f44f0000",
    "00000ff00000"
  ], "thing");

  // 12x12 超新星炸彈
  addImg("bombItem", "超新星炸彈", [
    "000005500000",
    "0000f44f0000",
    "000fffff0000",
    "00faaaaaaf00",
    "0fa11aaaaaf0",
    "fa11aaaaaaaf",
    "faaaaaaaaaaf",
    "faaaa55aaaaf",
    "0faaa55aaaf0",
    "00faaaaaaf00",
    "000ffffff000",
    "000000000000"
  ], "thing");

  /* ==================== 主題二：酷丁狐地城傳說素材 ==================== */
  // 16x16 貓頭鷹村長
  addImg("elderOwl", "貓頭鷹村長", [
    "00000ffffff00000",
    "000ffaaaaaaaff00",
    "00fa11111111aaf0",
    "0f111eeeeee111f0",
    "0f1eeeeeee1111f0",
    "feef11feef11feef",
    "fef1f1feef1f1fef",
    "feef11f55f11feef",
    "0fefff1551fffef0",
    "0faaf111111faaf0",
    "0faaf111111f5af0",
    "0faaaaaaaaaef5f0",
    "0faaa555aaaefff0",
    "0faaaaaaaaafef00",
    "00fffaaaafffef00",
    "0000f55f55ffef00"
  ], "char");

  // 10x10 勇者火球
  addImg("fireball", "勇者火球", [
    "0000220000",
    "0022442200",
    "0244554420",
    "0245115420",
    "2451111542",
    "2451111542",
    "0245115420",
    "0244554420",
    "0022442200",
    "0000220000"
  ], "thing");

  // 8x8 毒液彈
  addImg("slimeShot", "毒液彈", [
    "00ffff00",
    "0fa77af0",
    "fa7177af",
    "f71777af",
    "fa7777af",
    "faaaaaaf",
    "0fccccf0",
    "00ffff00"
  ], "thing");

  // 16x12 地城蝙蝠
  addImg("bat", "地城蝙蝠", [
    "00f0000000000f00",
    "0fcf00f000f00fcf",
    "fcaf0faffaf0facf",
    "fcaafaaaaaaafaaf",
    "fcaaaaf5f5faaaaf",
    "0fcaaaaaaaaaacf0",
    "00ffcaaaaaacff00",
    "0000fccccccf0000",
    "0000f0f1f1f00000",
    "0000000000000000",
    "0000000000000000",
    "0000000000000000"
  ], "enemy");

  // 16x16 練習木人
  addImg("dummy", "練習木人", [
    "00000ffffff00000",
    "0000f555555f0000",
    "000f54444445f000",
    "000f54f44f45f000",
    "000f54444445f000",
    "0000ffffffff0000",
    "0ffffffffffffff0",
    "f444f111111f444f",
    "0ffff112211ffff0",
    "0000f125521f0000",
    "0000f112211f0000",
    "0000f444444f0000",
    "00000ffeeff00000",
    "000000feef000000",
    "000000feef000000",
    "00000ffffff00000"
  ], "enemy");

  // 32x32 暗黑史萊姆王
  addImg("slimeBoss", "暗黑史萊姆王", [
    "00000000000ff00ff00ff00000000000",
    "0000000000f55ff55ff55f0000000000",
    "0000000000f5255555525f0000000000",
    "0000000000f5555995555f0000000000",
    "0000000000ffffffffffff0000000000",
    "00000000ffaaaaaaaaaaaaff00000000",
    "000000ffaaaaaaaaaaaaaaaaaff00000",
    "0000ffaaaaaaaaaaaaaaaaaaaaaff000",
    "000faaaa11aaaaaaaaaaaa11aaaaaf00",
    "00faaaaaaaaaaaaaaaaaaaaaaaaaaaf0",
    "00faaaaaaffffaaaaaaaffffaaaaaaf0",
    "0faaaaaaf1155faaaaaf5511faaaaaaf",
    "0faaaaaaf1555faaaaaf5551faaaaaaf",
    "0faaaaaaf5525faaaaaf5255faaaaaaf",
    "faaaaaaaaaffffaaaaaaffffaaaaaaaf",
    "faaaaaaaaaaaaaaaaaaaaaaaaaaaaaaf",
    "faaaaaaaaaaaaffffffaaaaaaaaaaaaf",
    "faaaaaaaaaaaf222222faaaaaaaaaaaf",
    "faaaaaaaaaaf22111122faaaaaaaaaaf",
    "faaaaaaaaaaafffffff1faaaaaaaaaaf",
    "faaacccaaaaaaaaaaaaaaaacccaaaaaf",
    "faaccccaaaaaaaaaaaaaaaaccccaaaaf",
    "fcccccccaaaaaaaaaaaaaaacccccccaf",
    "0fccccccccccccccccccccccccccccf0",
    "00fccccccccccccccccccccccccccf00",
    "000ffffffffffffffffffffffffff000",
    "00000000000000000000000000000000",
    "00000000000000000000000000000000",
    "00000000000000000000000000000000",
    "00000000000000000000000000000000",
    "00000000000000000000000000000000",
    "00000000000000000000000000000000"
  ], "enemy");

  // 32x32 狂暴史萊姆王
  addImg("slimeBossRage", "狂暴史萊姆王", [
    "00000000000ff00ff00ff00000000000",
    "0000000000f55ff55ff55f0000000000",
    "0000000000f5255555525f0000000000",
    "0000000000f5555225555f0000000000",
    "0000000000ffffffffffff0000000000",
    "00000000ff222222222222ff00000000",
    "000000ff22222222222222222ff00000",
    "0000ff222224422222244222222ff000",
    "000f2222112222222222221122222f00",
    "00f222222222222222222222222222f0",
    "00f222222ffff2222222ffff222222f0",
    "0f222222f5511f22222f1155f222222f",
    "0f222222f5551f22222f1555f222222f",
    "0f222222f5555f22222f5555f222222f",
    "f22222222ffff2222222ffff2222222f",
    "f222222222222222222222222222222f",
    "f22222222222ffffffff22222222222f",
    "f2222222222f11111111f2222222222f",
    "f222222222f1555555551f222222222f",
    "f2222222222fffffffffff222222222f",
    "f222eee22222222222222222eee2222f",
    "f22eeee22222222222222222eeee222f",
    "feeeeee22222222222222222eeeeee2f",
    "0feeeeeeeeeeeeeeeeeeeeeeeeeeeef0",
    "00feeeeeeeeeeeeeeeeeeeeeeeeeef00",
    "000ffffffffffffffffffffffffff000",
    "00000000000000000000000000000000",
    "00000000000000000000000000000000",
    "00000000000000000000000000000000",
    "00000000000000000000000000000000",
    "00000000000000000000000000000000",
    "00000000000000000000000000000000"
  ], "enemy");

  // 12x12 生命藥水
  addImg("potion", "生命藥水", [
    "0000ffff0000",
    "0000feee0000",
    "0000f99f0000",
    "000f9119f000",
    "00f991199f00",
    "0f92222229f0",
    "0f22122222f0",
    "0f22122222f0",
    "0f22222222f0",
    "00f222222f00",
    "000ffffff000",
    "000000000000"
  ], "thing");

  // 16x16 星光皇冠
  addImg("crown", "星光皇冠", [
    "0000000000000000",
    "0000000550000000",
    "00f000f55f000f00",
    "0f5f00f99f00f5f0",
    "0f55f0f55f0f55f0",
    "0f55ff5555ff55f0",
    "f55555511555555f",
    "f59955599555995f",
    "f55555555555555f",
    "f45555555555554f",
    "f44444444444444f",
    "0ffffffffffffff0",
    "0000000000000000",
    "0000000000000000",
    "0000000000000000",
    "0000000000000000"
  ], "thing");

  /* ==================== 主題二：16x16 貼圖（Tile） ==================== */
  addImg("houseWall", "木屋牆壁", [
    "eeeeeeeeeeeeeeee",
    "eddddddddddddeee",
    "eddddeeeeeedddde",
    "edddde9999edddde",
    "edddde9119edddde",
    "edddde9999edddde",
    "eddddeeeeeedddde",
    "edddddddddddddde",
    "eeeeeeeeeeeeeeee",
    "edddddddddddddde",
    "eddddeeeeeedddde",
    "edddde4444edddde",
    "edddde4454edddde",
    "edddde4444edddde",
    "edddde4444edddde",
    "eeeeeeeeeeeeeeee"
  ], "tile");

  addImg("houseRoof", "紅磚屋頂", [
    "2222222222222222",
    "2444422444422444",
    "eeeeeeeeeeeeeeee",
    "4422222442222244",
    "2224442222444222",
    "eeeeeeeeeeeeeeee",
    "2244442244442244",
    "2442222442222442",
    "eeeeeeeeeeeeeeee",
    "4422444422444422",
    "2224422224422224",
    "eeeeeeeeeeeeeeee",
    "2444422444422444",
    "4422224422224422",
    "eeeeeeeeeeeeeeee",
    "ffffffffffffffff"
  ], "tile");

  addImg("dFloor", "地城石地", [
    "cccccccccccccccc",
    "cbbbbbbccbbbbbbc",
    "cbddddbcbddddbbc",
    "cbddddbcbddddbbc",
    "cbbbbbbccbbbbbbc",
    "cccccccccccccccc",
    "bbbbccbbbbbbccbb",
    "dddbcbdddddbcbdd",
    "dddbcbdddddbcbdd",
    "bbbbccbbbbbbccbb",
    "cccccccccccccccc",
    "cbbbbbbccbbbbbbc",
    "cbddddbcbddddbbc",
    "cbddddbcbddddbbc",
    "cbbbbbbccbbbbbbc",
    "cccccccccccccccc"
  ], "tile");

  addImg("dWall", "地城石牆", [
    "ffffffffffffffff",
    "fccbccccfccbcccc",
    "fcbbccccfcbbcccc",
    "fcccccccfccccccc",
    "ffffffffffffffff",
    "ccccfccbccccfccb",
    "ccccfcbbccccfcbb",
    "ccccfcccccccfccc",
    "ffffffffffffffff",
    "fccbccccfccbcccc",
    "fcbbccccfcbbcccc",
    "fcccccccfccccccc",
    "ffffffffffffffff",
    "ccccfccbccccfccb",
    "ccccfcccccccfccc",
    "ffffffffffffffff"
  ], "tile");

  addImg("bFloor", "王座石板", [
    "5555555555555555",
    "5cccccccccccccc5",
    "5caaaaaaaaaaaac5",
    "5caabbbbbbbbaac5",
    "5cabccccccccbac5",
    "5cabcbbbbbbcbac5",
    "5cabcbaaaabcbac5",
    "5cabcba55abcbac5",
    "5cabcba55abcbac5",
    "5cabcbaaaabcbac5",
    "5cabcbbbbbbcbac5",
    "5cabccccccccbac5",
    "5caabbbbbbbbaac5",
    "5caaaaaaaaaaaac5",
    "5cccccccccccccc5",
    "5555555555555555"
  ].map((r, i) => i === 0 || i === 15 ? "cccccccccccccccc" : "c" + r.slice(1, 15) + "c"), "tile");

  addImg("bWall", "熔岩柱牆", [
    "ffffffffffffffff",
    "fee22eefee22eeff",
    "fe4444efe4444eff",
    "fee22eefee22eeff",
    "ffffffffffffffff",
    "2eefee22eefee22e",
    "44efe4444efe4444",
    "2eefee22eefee22e",
    "ffffffffffffffff",
    "fee22eefee22eeff",
    "fe4444efe4444eff",
    "fee22eefee22eeff",
    "ffffffffffffffff",
    "eeffeeeeeeffeeee",
    "ffffffffffffffff",
    "ffffffffffffffff"
  ], "tile");

  addImg("torch", "火把磚", [
    "ffffffffffffffff",
    "fcccc5555ccccccf",
    "fccc551155cccccf",
    "fccc541145cccccf",
    "fcccc4224ccccccf",
    "fccccceeeccccccf",
    "fccccceeeccccccf",
    "fccccceeeccccccf",
    "ffffffffffffffff",
    "fccceeeeeeeeeccf",
    "fccce4444444eccf",
    "fccceeeeeeeeeccf",
    "ffffffffffffffff",
    "fccccccccccccccf",
    "fccccccccccccccf",
    "ffffffffffffffff"
  ], "tile");

  addImg("portal", "傳送陣", [
    "7777777777777777",
    "7777666666667777",
    "7776999999996777",
    "7769911991199677",
    "7699199669919967",
    "7691966a66919167",
    "769196aa16991967",
    "769966a11a669967",
    "769966a11a669967",
    "769196aa16991967",
    "7691966a66919167",
    "7699199669919967",
    "7769911991199677",
    "7776999999996777",
    "7777666666667777",
    "7777777777777777"
  ], "tile");

  addImg("portalBack", "返程光陣", [
    "cccccccccccccccc",
    "cccc66666666cccc",
    "ccc6777777776ccc",
    "cc677117711776cc",
    "c67717799771776c",
    "c67179911997176c",
    "c67179111197176c",
    "c67799155199776c",
    "c67799155199776c",
    "c67179111197176c",
    "c67179911997176c",
    "c67717799771776c",
    "cc677117711776cc",
    "ccc6777777776ccc",
    "cccc66666666cccc",
    "cccccccccccccccc"
  ], "tile");

  addImg("portalBoss", "魔王傳送陣", [
    "cccccccccccccccc",
    "cccc22222222cccc",
    "ccc2444444442ccc",
    "cc244554455442cc",
    "c244544a4454442c",
    "c2454aa11aa4542c",
    "c2454a1111a4542c",
    "c244aa1551aa442c",
    "c244aa1551aa442c",
    "c2454a1111a4542c",
    "c2454aa11aa4542c",
    "c244544a4454442c",
    "cc244554455442cc",
    "ccc2444444442ccc",
    "cccc22222222cccc",
    "cccccccccccccccc"
  ], "tile");

  addImg("keyTile", "黃金鑰匙", [
    "cccccccccccccccc",
    "cccccccccccccccc",
    "ccccccffffcccccc",
    "cccccf5555fccccc",
    "ccccf55ff55fcccc",
    "ccccf55ff55fcccc",
    "cccccf5555fccccc",
    "ccccccff55fccccc",
    "cccccccff5fccccc",
    "cccccccff55ffccc",
    "cccccccff555fccc",
    "cccccccff55ffccc",
    "cccccccff5fccccc",
    "ccccccccfffccccc",
    "cccccccccccccccc",
    "cccccccccccccccc"
  ], "tile");

  addImg("doorLock", "上鎖鐵門", [
    "ffffffffffffffff",
    "fbbbbbbbbbbbbbbf",
    "fbccccbbbbccccbf",
    "fbccccbbbbccccbf",
    "fbccccbbbbccccbf",
    "fbbbbb5555bbbbbf",
    "fbcccc5ff5ccccbf",
    "fbcccc5ff5ccccbf",
    "fbcccc5555ccccbf",
    "fbbbbb5ff5bbbbbf",
    "fbcccc5555ccccbf",
    "fbccccbbbbccccbf",
    "fbccccbbbbccccbf",
    "fbccccbbbbccccbf",
    "fbbbbbbbbbbbbbbf",
    "ffffffffffffffff"
  ], "tile");

  addImg("doorOpen", "開啟的門", [
    "ffffffffffffffff",
    "fccbbbbbbbbbbccf",
    "fcddddddddddddcf",
    "fcddddddddddddcf",
    "fcddddddddddddcf",
    "fcddddddddddddcf",
    "fcddddddddddddcf",
    "fcddddddddddddcf",
    "fcddddddddddddcf",
    "fcddddddddddddcf",
    "fcddddddddddddcf",
    "fcddddddddddddcf",
    "fcddddddddddddcf",
    "fcddddddddddddcf",
    "fccbbbbbbbbbbccf",
    "ffffffffffffffff"
  ], "tile");

  addImg("spring", "治療泉水", [
    "7779999999999777",
    "7799669999669977",
    "7996999119996997",
    "9969911991199699",
    "9999199999919999",
    "9699999119999969",
    "9691991991991969",
    "9999999999999999",
    "9999999999999999",
    "9691991991991969",
    "9699999119999969",
    "9999199999919999",
    "9969911991199699",
    "7996999119996997",
    "7799669999669977",
    "7779999999999777"
  ], "tile");

  addImg("spawnTile", "勇者起點", [
    "dddddddddddddddd",
    "dddd99999999dddd",
    "ddd99dddddd99ddd",
    "dd99dddddddd99dd",
    "dd9dddd11dddd9dd",
    "d99ddd1991ddd99d",
    "d9ddd199991ddd9d",
    "d9ddd195591ddd9d",
    "d9ddd195591ddd9d",
    "d9ddd199991ddd9d",
    "d99ddd1991ddd99d",
    "dd9dddd11dddd9dd",
    "dd99dddddddd99dd",
    "ddd99dddddd99ddd",
    "dddd99999999dddd",
    "dddddddddddddddd"
  ], "tile");

  addImg("npcTile", "村長站點", [
    "7777777777777777",
    "7777777777777777",
    "77777dddddd77777",
    "7777d555555d7777",
    "777d55dddd55d777",
    "77d55dddddd55d77",
    "77d5dddddddd5d77",
    "77d5dddddddd5d77",
    "77d5dddddddd5d77",
    "77d5dddddddd5d77",
    "77d55dddddd55d77",
    "777d55dddd55d777",
    "7777d555555d7777",
    "77777dddddd77777",
    "7777777777777777",
    "7777777777777777"
  ], "tile");

  addImg("mobSlime", "史萊姆印記", [
    "cccccccccccccccc",
    "cbbbbbbccbbbbbbc",
    "cbddddbcbddddbbc",
    "cbbdd777777ddbbc",
    "cbbb77777777bbbc",
    "ccbb77177177bbcc",
    "bbbc77777777cbbb",
    "dddb77777777bddd",
    "dddb77666677bddd",
    "bbbbcc7777ccbbbb",
    "cccccccccccccccc",
    "cbbbbbbccbbbbbbc",
    "cbddddbcbddddbbc",
    "cbddddbcbddddbbc",
    "cbbbbbbccbbbbbbc",
    "cccccccccccccccc"
  ], "tile");

  addImg("mobBat", "蝙蝠巢穴", [
    "cccccccccccccccc",
    "cbbbbbbccbbbbbbc",
    "cbddddbcbddddbbc",
    "cbbaaaabbaaaabbc",
    "cbbccaaaaaaccbbc",
    "ccccca5aa5accccc",
    "bbbbcaaaaaacbbbb",
    "dddcccaaaacccddd",
    "dddccbbbbbbccddd",
    "bbbbccbbbbbbccbb",
    "cccccccccccccccc",
    "cbbbbbbccbbbbbbc",
    "cbddddbcbddddbbc",
    "cbddddbcbddddbbc",
    "cbbbbbbccbbbbbbc",
    "cccccccccccccccc"
  ], "tile");

  addImg("bossMark", "魔王王座", [
    "cccccccccccccccc",
    "c555cccccccc555c",
    "c5a5caaaaaac5a5c",
    "c555ca5555ac555c",
    "ccaaac5225acaaac",
    "cca55a5225a55aac",
    "cca55a5555a55aac",
    "ccaaacaaaaacaaac",
    "ccaaacaaaaacaaac",
    "cca55aaaaaa55aac",
    "cca55aaaaaa55aac",
    "ccaaacaaaaacaaac",
    "c555caaaaaac555c",
    "c5a5caaaaaac5a5c",
    "c555cccccccc555c",
    "cccccccccccccccc"
  ], "tile");

  addImg("crownTile", "皇冠祭壇", [
    "cccccccccccccccc",
    "c55555555555555c",
    "c5cccc5555cccc5c",
    "c5cc5cc55cc5cc5c",
    "c5cc55c99c55cc5c",
    "c5cc55555555cc5c",
    "c5c5555115555c5c",
    "c5c5995995995c5c",
    "c5c5555555555c5c",
    "c5c4444444444c5c",
    "c5cccccccccccc5c",
    "c5cc99999999cc5c",
    "c5cccccccccccc5c",
    "c55555555555555c",
    "cccccccccccccccc",
    "cccccccccccccccc"
  ], "tile");

  /* ==================== 三張 RPG 冒險地圖 ==================== */
  function buildMap(name, rows, legend, wallChars) {
    const h = rows.length, w = rows[0].length;
    const tiles = [""];
    const tileIdx = {};
    const cells = [];
    const walls = [];
    for (let r = 0; r < h; r++) {
      if (rows[r].length !== w) throw new Error(`地圖 ${name} 第 ${r} 列寬度不符`);
      for (let c = 0; c < w; c++) {
        const ch = rows[r][c];
        const key = legend[ch] || "";
        if (!(key in tileIdx)) {
          tileIdx[key] = tiles.length;
          tiles.push(key);
        }
        cells.push(tileIdx[key]);
        walls.push(wallChars.includes(ch) ? "1" : "0");
      }
    }
    return { n: name, w, h, tiles, cells, walls: walls.join("") };
  }

  // 地圖 1：陽光村莊（16x12）
  AS.maps.village = buildMap("陽光村莊", [
    "################",
    "#RRRR..........#",
    "#HHHH..ppppppP.#",
    "#HHHH.Npppppp..#",
    "#......pp......#",
    "#..pppppppppp..#",
    "#..pp..pp..pp..#",
    "#.Cpp..Sp..K.K.#",
    "#..pp..pp......#",
    "#......pp..QQ..#",
    "#..WW..pp..QQ..#",
    "################",
  ], {
    "#": "wall",
    "R": "houseRoof",
    "H": "houseWall",
    ".": "grass",
    "p": "path",
    "S": "spawnTile",
    "N": "npcTile",
    "P": "portal",
    "C": "chest",
    "Q": "spring",
    "K": "stone",
    "W": "water",
  }, "#RHW");

  // 地圖 2：翡翠遺跡迷宮（20x16）
  AS.maps.dungeon = buildMap("翡翠遺跡迷宮", [
    "####################",
    "#..K..#......#..G..#",
    "#.G.G.#.M..G.......#",
    "#.....#.........M..#",
    "#..######..###.....#",
    "#............#######",
    "#..........A.#.....#",
    "#B.S....^^...D...E.#",
    "#.......^^...D.....#",
    "#............#######",
    "#.....M......#.....#",
    "#..######..###..A..#",
    "#..G....#..........#",
    "#.......#..M....G..#",
    "#..G....#..........#",
    "####################",
  ], {
    "#": "dWall",
    ".": "dFloor",
    "B": "portalBack",
    "S": "spawnTile",
    "G": "gemT",
    "M": "mobSlime",
    "A": "mobBat",
    "^": "spike",
    "K": "keyTile",
    "D": "doorLock",
    "E": "portalBoss",
  }, "#D");

  // 地圖 3：熔岩王座廳（16x12）
  AS.maps.bossRoom = buildMap("熔岩王座廳", [
    "##T####T####T###",
    "#L............L#",
    "#....T....T....#",
    "#..............#",
    "#..............#",
    "#.S..........X.#",
    "#..............#",
    "#..............#",
    "#..............#",
    "#....T....T....#",
    "#L............L#",
    "##T####T####T###",
  ], {
    "#": "bWall",
    "T": "torch",
    ".": "bFloor",
    "L": "lava",
    "S": "spawnTile",
    "X": "bossMark",
  }, "#T");
})();
