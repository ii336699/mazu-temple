# 煙火聲音的錄音來源（public/fwsnd.mp3）
從 ESC-50 資料集（https://github.com/karolpiczak/ESC-50 ，fireworks 類）取出，每一段照原作者自己的授權使用。資料集裡標 CC BY-NC（不可商用）的沒有用。
- CC0：soundmary（freesound 117615）、daveincamas（160563、160614）
- CC BY（要標作者）：matucha（115545、115546、172922）、ramagochi（119120、119647、119648）、klankbeeld（172881）、bmlake（251617）
遊戲裡「設定」最下面有寫作者。重做：`python3 tools/fwsnd/build.py <ESC-50 wav 資料夾> <輸出資料夾>`，剪輯表貼到 index.html 的 FWS.T。
