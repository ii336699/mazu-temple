/* 雲湖・如影隨行 | optional in-game player. Importing the module does not fetch the film. */
const reel = new URL('./', import.meta.url);
let current = null;
/* 先把畫下載好，等一下不用等。art 的清單在 painting.js */
let warmed = null;
export function prepare() {
  return warmed ||= (async () => {
    const get = u => fetch(new URL(u,reel)).then(r => r.blob()).catch(() => {});
    const code = await fetch(new URL('painting.js?v=9',reel)).then(r => r.text()).catch(() => '');
    get('direct.js?v=11'); get('effects.js?v=9'); get('calligraphy.js?v=7'); get('screen.css?v=9'); get('yun.woff?v=9');
    const names = ART.filter(n => code.includes(n));
    for (const n of names) await get(n === 'vvhero' ? 'art/vvhero.webp' : 'art/'+n+'.webp?v='+(n === 'friends' || n === 'bough5' ? 7 : 6));
  })();
}
const ART = 'vvhero arena bed bough5 door dream foods5 freeze5 friends girls5 god hand5 heroes inkwave lane5 lightbox moon moves pair punch ride rivals shadow5 sisters5 summit townphoto wave waveb world'.split(' ');
export function play(options = {}) {
  if (current) return current.promise;
  const story = window.LakeStory;
  const {H = story?.H, sound = window.LakeSound, muted = sound?.on === false,
    signal, isCurrent = () => true, autoStart = false, /* 小鎮的電視也播這一部，離開的字不一樣 */ back = '返回雲湖'} = options;
  // 遊戲已經開好聲音的播放器；沒有的話，用片子自己的
  const music = sound?.film; music?.prep();
  const share = window.YunhuFilm = music?.el ? {song:music.el, ctx:sound.ctx, backup:music.backup} : null;
  const zone = story?.zone, focused = document.activeElement;
  const valid = () => {
    try { return (!story || (story === window.LakeStory && story.zone === zone)) && Boolean(isCurrent()); }
    catch { return false; }
  };
  if (signal?.aborted || !valid()) return Promise.resolve('aborted');
  const previous = H?.lock, host = document.createElement('dialog');
  const frame = document.createElement('iframe'), status = document.createElement('div');
  const cancel = document.createElement('button');
  host.setAttribute('aria-label', '雲湖片尾動畫《如影隨行》');
  host.style.cssText = 'position:fixed;inset:0;margin:0;padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;background:#171613;color:#fff3d5;overflow:hidden;z-index:2147483647;box-sizing:border-box;touch-action:manipulation';
  status.textContent = '正在鋪紙研墨…';
  status.style.cssText = 'position:absolute;inset:0;display:grid;place-items:center;color:#fff3d5;background:#171613;font:18px serif;letter-spacing:.18em';
  cancel.type = 'button';
  cancel.textContent = back;
  cancel.style.cssText = 'position:absolute;right:max(16px,env(safe-area-inset-right));top:max(16px,env(safe-area-inset-top));border-radius:30px;border:1px solid #e0bc7d88;padding:9px 16px;background:#1e2627;color:#ffeac1;cursor:pointer;font:16px serif';
  frame.title = '如影隨行・小盞大俠回來了！';
  frame.allow = 'autoplay';
  frame.style.cssText = 'display:block;position:absolute;inset:0;border:0;width:100%;height:100%;background:#171613';
  let late, finish, child, poll, timer, observer, started = false, closed = false;
  const promise = new Promise(resolve => { finish = resolve; });
  const guarded = fn => { try { fn(); } catch {} };
  async function close(reason) {
    if (closed) return;
    closed = true;
    clearInterval(poll);
    clearTimeout(timer);
    observer?.disconnect();
    signal?.removeEventListener('abort',abort);
    window.removeEventListener('pagehide',abort);
    clearTimeout(late);
    guarded(() => share?.song.pause());
    window.YunhuFilm = null;
    guarded(() => child?.getElementById('song')?.pause());
    // 月洞門首播要先還原角色和鏡頭。保留不透明的片尾，等遊戲畫好才揭開。
    // 任務簿重播、小鎮電視不傳 beforeReturn，照常關閉。
    if (reason !== 'aborted' && valid() && options.beforeReturn) {
      host.style.transition = 'none';
      host.style.opacity = '1';
      frame.inert = true;
      try {
        await options.beforeReturn(reason);
        if (valid() && host.open && !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          host.style.transition = 'opacity .32s ease-out';
          host.style.opacity = '0';
          await new Promise(done => setTimeout(done, 330));
        }
      } catch (e) {
        console.warn('雲湖片尾還原失敗',e);
        reason = 'error';
      }
    }
    guarded(() => host.close());
    host.remove(); // releases this playback's canvases, image atlases and audio
    const same = valid();
    if (same && H && H.lock === true) H.lock = previous;
    if (!story || (window.LakeStory === story && story.zone === zone)) {
      guarded(() => sound?.duck?.(1,1.2));
    }
    if (same && focused?.isConnected) guarded(() => focused.focus({preventScroll:true}));
    current = null;
    finish(same ? reason : 'aborted');
  }
  const abort = () => close('aborted'), leave = () => close(started?'skipped':'deferred');
  const fail = () => close('error');
  current = {promise, close:abort};
  cancel.onclick = leave;
  host.addEventListener('cancel', e => { e.preventDefault(); leave(); });
  host.onclose = abort;
  frame.onerror = fail;
  frame.onload = async () => {
    if (closed) return;
    try {
      child = frame.contentDocument;
      const film = frame.contentWindow.ending;
      const root = child.getElementById('theatre');
      if (!film?.loaded || !root || !child.getElementById('play')?.onclick) return fail();
      const quit = child.createElement('button');
      quit.type = 'button'; quit.textContent = back;
      quit.style.cssText = 'width:auto;white-space:nowrap;font-size:14px;letter-spacing:.03em;padding:0 12px';
      quit.onclick = leave;
      child.getElementById('full').style.display='none';
      child.querySelector('.top').append(quit);
      // Let the child handle Escape for its own chapter and painting dialogs first.
      child.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !child.querySelector('dialog[open]')) {e.preventDefault();leave();}
      });
      observer = new MutationObserver(() => {
        if (!started && !root.classList.contains('intro')) {
          started = true;quit.textContent = '跳過';
        }
      });
      observer.observe(root,{attributes:true,attributeFilter:['class']});
      child.addEventListener('yunhu:complete', () => close('ended'), {once:true});
      const song = child.getElementById('song');
      if (muted) child.getElementById('volume').click();
      if (!muted && !share) {
        song.addEventListener('error',fail,{once:true});
        if (song.error) return fail();
      }
      if (!autoStart) {status.remove();cancel.remove();child.getElementById('play').focus({preventScroll:true});}
      await film.loaded;
      // 歌也要準備好才開始；等太久就先開始，direct.js 會換另一種放法
      if (autoStart && share && !muted) await new Promise(ok => { const t0=Date.now(), k=setInterval(() => { if (closed || share.song.error || music.ready || Date.now()-t0 > 9000) {clearInterval(k);ok();} },60); });
      clearTimeout(timer);
      if (closed) return;
      if (autoStart) {
        const go = () => { if (closed || started) return; if (document.hidden) return void document.addEventListener('visibilitychange',go,{once:true}); clearTimeout(late);status.remove();cancel.remove();child.getElementById('play').click();host.style.opacity='1'; };
        go();
      }
    } catch { fail(); }
  };
  try {
    if (H) H.lock = true;
    guarded(() => sound?.duck?.(0,.4));
    signal?.addEventListener('abort',abort,{once:true});
    window.addEventListener('pagehide',abort,{once:true});
    timer = setTimeout(fail,90000);
    poll = setInterval(() => { if (!host.isConnected || !valid()) abort(); },150);
    // 自己開始：畫面先留著雲湖，準備好了才淡進來。要等比較久才出現「正在鋪紙研墨」
    if (autoStart) {host.style.opacity='0';host.style.transition='opacity .7s';late=setTimeout(() => {host.style.opacity='1';},3000);}
    frame.src = new URL('?v=4',reel).href;
    host.append(frame,status,cancel);
    (document.fullscreenElement || document.body).append(host);
    if (host.showModal) host.showModal();
    else {host.setAttribute('open','');host.style.display='block';}
    frame.focus();
  } catch { fail(); }
  return promise;
}
export function stop() { current?.close(); }
export default play;
