# 宣傳影片拍攝工具（12/11）
沒有顯示卡的機器上用軟體算圖拍遊戲畫面：一格約 3.5 秒（1080p）。
- vclock.js：注入頁面的「假時間」，每拍一格才前進 1/30 秒，畫面不會掉格。
- film.py：攝影機（自己的 __CAM，不動遊戲的鏡頭）、藏名字標籤和任務驚嘆號、畫到 1920×1080 的畫布再加 FXAA 反鋸齒，直接串進 ffmpeg 編碼。
- prod.py：每個鏡頭的位置、時間（MZ_TOD：.2 白天 .37 黃昏 .72 夜）、動作。MODE=preview 只畫每段的頭中尾三張；MODE=render 正式畫，已畫好的會跳過。ONLY=鏡頭名 可以只畫幾段（小鎮的鏡頭要連 s05_arch 一起，因為它負責進小鎮）。
- runv.py：1920×1080 的無頭瀏覽器（第 4 個參數可以指定頁面，例如用正式版 main.html）。
- caps.py、assemble.py：字幕圖和最後組合（有字幕版、無字幕版）。
用正式上線的版本拍：git show origin/main:public/index.html > /tmp/main_index.html; python3 tools/test/sim/mkrun.py main.html /tmp/main_index.html
