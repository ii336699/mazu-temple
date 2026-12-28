/* 雲湖・相伴 | optional in-game player. Importing the module does not fetch the film. */
const reel = new URL('./', import.meta.url);
let current = null;
export function play(options = {}) {
  if (current) return current.promise;
  const story = window.LakeStory;
  const {H = story?.H, sound = window.LakeSound, muted = sound?.on === false,
    signal, isCurrent = () => true, autoStart = false} = options;
  const zone = story?.zone, focused = document.activeElement;
  const valid = () => {
    try { return (!story || (story === window.LakeStory && story.zone === zone)) && Boolean(isCurrent()); }
    catch { return false; }
  };
  if (signal?.aborted || !valid()) return Promise.resolve('aborted');
  const previous = H?.lock, host = document.createElement('dialog');
  const frame = document.createElement('iframe'), status = document.createElement('div');
  const cancel = document.createElement('button');
  host.setAttribute('aria-label', '雲湖片尾動畫《相伴》');
  host.style.cssText = 'position:fixed;inset:0;margin:0;padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;background:#171613;color:#fff3d5;overflow:hidden;z-index:2147483647;box-sizing:border-box;touch-action:manipulation';
  status.textContent = '正在鋪紙研墨…';
  status.style.cssText = 'position:absolute;inset:0;display:grid;place-items:center;color:#fff3d5;background:#171613;font:18px serif;letter-spacing:.18em';
  cancel.type = 'button';
  cancel.textContent = '返回雲湖';
  cancel.style.cssText = 'position:absolute;right:max(16px,env(safe-area-inset-right));top:max(16px,env(safe-area-inset-top));border-radius:30px;border:1px solid #e0bc7d88;padding:9px 16px;background:#1e2627;color:#ffeac1;cursor:pointer;font:16px serif';
  frame.title = '相伴・小盞大俠回來了！';
  frame.allow = 'autoplay';
  frame.style.cssText = 'display:block;position:absolute;inset:0;border:0;width:100%;height:100%;background:#171613';
  let finish, child, poll, timer, observer, started = false, closed = false;
  const promise = new Promise(resolve => { finish = resolve; });
  const guarded = fn => { try { fn(); } catch {} };
  function close(reason) {
    if (closed) return;
    closed = true;
    clearInterval(poll);
    clearTimeout(timer);
    observer?.disconnect();
    signal?.removeEventListener('abort',abort);
    window.removeEventListener('pagehide',abort);
    guarded(() => child?.getElementById('song')?.pause());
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
      quit.type = 'button'; quit.textContent = '返回雲湖';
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
      if (muted && !song.muted) child.getElementById('volume').click();
      if (!muted) {
        song.addEventListener('error',fail,{once:true});
        if (song.error) return fail();
      }
      status.remove();cancel.remove();
      child.getElementById('play').focus({preventScroll:true});
      await film.loaded;
      clearTimeout(timer);
      if (closed) return;
      if (autoStart && !started && !document.hidden && !child.querySelector('dialog[open]')) {
        child.getElementById('play').click();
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
    frame.src = reel.href;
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
