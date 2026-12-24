# 沙漠地下城 進度（中斷後從這裡接）

**狀態：12/25 01:58 主委要改成「發射子彈法術」、變簡單、怪物聖物變多、有東西帶回小鎮。照 docs/dungeon/PLAN2.md 做，做到哪裡看那份的勾。**

工作目錄 /home/claude/dungeon，分支 dungeon-test（從 main-test 開）。只放測試站，正式站要等主委說「部署」。
企劃：docs/dungeon/PLAN.md。程式：public/dungeon/。開發用頁面和機器人：tools/dungeon/。

檔案：data（數字）core（存檔、聲音、操作）icons art props beasts（模型）fx（特效）fight（戰鬥）mobs（怪和王）run（流程）rooms（房間、尋寶）hero（主角動作）camp（營地）ui＋dungeon.css（介面）main（鏡頭、迴圈）。
主遊戲只要呼叫 DG.boot({T,renderer,el,phone,hero(),npc(),load(),save(),vol(),audio(),exit(),result()})，每格 DG.frame(dt)＋DG.render()，離開 DG.exit()。

看畫面：public/_dev.html（連到 tools/dungeon/dev.html，需要 public/three.min.js，這幾個不進版本）＋ python3 -m http.server；window.__room('fight',樓層,{w,lv,fg,boons,relics,hp,room:{ev,tk}})、__bot(秒)、__go(秒)。
跑平衡：node tools/dungeon/sim.cjs 趟數 技術 武器|all 難度 有沒有養成(0/1)

- [x] 引擎、角色、戰鬥
- [x] 路線、加護、鍛造、商店、尋寶、奇遇、王
- [x] 營地、存檔、圖鑑、介面（直拿看過）
- [x] 尋寶四種和橫拿看過
- [x] 接到主遊戲（index.html：用玩家自己的樣子、存進 bag.dgn、測試站才開）
- [x] 平衡（機器人）、手感
- [x] QA 試玩（40 項）、修正、今日之門
- [x] 測試站打開確認、回報、刪掉剩下的自動繼續排程
