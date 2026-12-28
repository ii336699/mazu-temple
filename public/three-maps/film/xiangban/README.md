# 雲湖片尾《相伴》　小盞大俠回來了！

這是第 6 版，長 2 分 27 秒。畫卷、皮影戲、角色對白、音效、配樂、揮手合照與最後的「相伴／雲湖」都在這裡。遊戲可在同一個畫面播放，不需要開外部網頁或登入預覽站。

第六段「望月丘陵」發生在取得鹿角頭飾之後。小盞只看見小白鹿，聽見鹿鳴後，白狐狸出現帶他去玩。第九段「爺爺？」中，小盞替睡著的爺爺蓋被子，答應明天再演一次。第十段「相伴」從小鎮聖誕合照的水墨回憶，接到雲湖眾人揮手、倒數和快門。收藏畫作仍是題字落款後的雲湖合照。

在動畫目錄網址後加上 `?chapter=6`、`?chapter=9` 或 `?chapter=10` 可直接從指定段落播放。未加參數時從片頭開始。

## 交接給 Claude

從 `ii336699/mazu-temple` 的 `audio-fix` 分支抓整個 `public/three-maps/film/xiangban/`，保留目錄結構。請勿單獨複製 HTML。也請保留字型授權 `NOTICE.txt`。

```sh
git fetch origin audio-fix
git archive --format=zip -o yunhu-xiangban.zip origin/audio-fix public/three-maps/film/xiangban/
```

| 用途 | 檔案 |
| --- | --- |
| 遊戲內全畫面播放、返回、跳過、取消 | `player.js` |
| 獨立測試同一套播放器 | `play.html` |
| 原版動畫與重播、收藏畫作 | `index.html` |
| 10 段時間軸、字幕、選段、音訊控制 | `direct.js` |
| 分鏡、水墨、皮影戲和題字 | `painting.js`、`calligraphy.js`、`art/` |
| 音樂和現場音效 | `song.mp3`、`effects.js` |
| 版面與字型 | `screen.css`、`yun.woff`、`NOTICE.txt` |

## 在遊戲內播放

在雲湖的按鈕或任務程式呼叫下面的程式即可。播放器在目前頁面的對話框中掛載同來源的動畫，保留原本的遊戲場景。預設先出現「展開畫卷」，讓手機使用者點一下，啟用音樂和音效。播完或按「跳過」會關閉動畫並回到遊戲。

```js
const { play } = await import('/three-maps/film/xiangban/player.js');
const result = await play();
```

這個資料夾沒有改動主線、獎勵、存檔或現有的《還沒畫完的畫》。若要設成獨立重播選項，建議在 `lake.js` 任務簿加入「相伴」，沿用 `filmAgain()` 的忙碌檢查與回到雲湖的處理。在獨立的 `runStep` 裡使用以下函式。不要同時啟動兩個片尾。

```js
// 放在 lake.js 的閉包內，id 由 runStep 提供。
async function showXiangban(id) {
  try {
    const { play } = await import('/three-maps/film/xiangban/player.js');
    alive(id);
    const result = await play({ H, isCurrent: () => id === run });
    alive(id);
    if (result === 'error') say('畫卷暫時打不開，請稍後再試。');
    return result === 'ended' || result === 'skipped';
  } catch (error) {
    alive(id);
    console.warn('相伴載入失敗', error);
    say('畫卷暫時打不開，請稍後再試。');
    return false;
  }
}
```

如果主線改由《相伴》承接，請在該步驟內使用 `if (!await showXiangban(id)) throw ABORT;`，避免延後觀看或載入失敗被當作通關。原本的茶亭台詞與任務名稱是為舊片尾寫的，若換片需一併檢查。此包沒有變更現有觸發點。

## 播放行為

- `play()` 會讀取 `LakeStory.H` 與 `LakeSound`。開啟時鎖定操作、淡出背景音樂，結束時還原。重複呼叫共用同一個 Promise。切換地圖時會清理播放層，不回寫新任務的鎖定狀態。
- `play({ autoStart: true })` 可略過封面。行動瀏覽器可能限制自動播音，建議保留預設點擊。可傳入 `muted`、`signal` 或 `isCurrent`，也可呼叫匯出的 `stop()`。
- `ended` 表示自然播完，`skipped` 表示播放中跳過，`deferred` 表示從封面返回，`aborted` 表示中斷，`error` 表示載入失敗。片內「跳至落款」會前進到合照，與結束播放的「跳過」用途不同。
- 總檔案約 20 MB，只有呼叫播放才會載入動畫。請使用同來源 HTTP 或 HTTPS，允許同來源 iframe。無需第三方服務。原版圖集在開啟時會預載，建議在手機上確認與雲湖場景並存時的記憶體用量。
- 本機從專案根目錄執行 `python3 -m http.server 8000 --directory public` 後，打開 `http://localhost:8000/three-maps/film/xiangban/play.html`。可驗證封面返回、跳過、選段和自然播完。需要匯出合照時，打開同目錄的 `index.html`，播完後選「收藏畫作」。
