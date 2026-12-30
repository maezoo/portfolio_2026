/* 케이스 이미지 크게 보기: .fig 안의 이미지를 누르면 원본 크기로 띄우고, 나란히 놓인 이미지는 좌우로 넘겨 비교한다. */
(() => {
  const figs = [...document.querySelectorAll('.fig')].filter(f => f.querySelector('.fr img'));
  if (!figs.length || !window.HTMLDialogElement) return;

  const css = document.createElement('style');
  css.textContent = `
.fig .fr{position:relative}
.zb{position:absolute;inset:0;z-index:2;width:100%;height:100%;padding:0;border:0;background:none;cursor:zoom-in;font:600 14px/1 Pretendard,"Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif}
.zb:focus-visible{outline:3px solid var(--acc);outline-offset:-3px}
.zb span{position:absolute;right:16px;bottom:16px;display:flex;align-items:center;gap:8px;padding:12px 16px;border-radius:99px;background:rgba(15,16,20,.86);color:#fff;opacity:0;transform:translateY(4px);transition:opacity .2s,transform .2s}
.zb svg{width:16px;height:16px;display:block}
.zb:hover span,.zb:focus-visible span{opacity:1;transform:none}
.zd{--u:1;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:rgba(12,13,16,.94);color:#fff;overflow:hidden}
.zd::backdrop{background:rgba(12,13,16,.6)}
.zd[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto}
.zd .zh{display:flex;justify-content:space-between;align-items:center;padding:calc(16px*var(--u)) calc(24px*var(--u));font-size:calc(15px*var(--u));color:rgba(255,255,255,.7)}
.zd button{display:flex;align-items:center;justify-content:center;width:calc(48px*var(--u));height:calc(48px*var(--u));padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;cursor:pointer}
.zd button:hover{background:rgba(255,255,255,.28)}.zd button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.zd button svg{width:calc(20px*var(--u));height:calc(20px*var(--u))}
.zd .zs{position:relative;display:flex;align-items:center;justify-content:center;min-height:0;padding:0 calc(88px*var(--w,1))}
.zd .zs img{display:block;max-width:100%;max-height:100%;width:auto;height:auto;border-radius:4px}
.zd .zi{display:contents}
.zd.long .zi{display:block;width:100%;max-width:1080px;height:100%;overflow-y:auto;overscroll-behavior:contain;border-radius:4px}
.zd.long .zs img{width:100%;height:auto;max-height:none}
.zd .zp,.zd .zn{position:absolute;top:50%;transform:translateY(-50%)}.zd .zp{left:calc(20px*var(--w,1))}.zd .zn{right:calc(20px*var(--w,1))}
.zd .zc{margin:0;padding:calc(18px*var(--u)) calc(24px*var(--u)) calc(24px*var(--u));text-align:center;font-size:calc(16px*var(--u));line-height:1.6;word-break:keep-all}
.zd [hidden]{display:none}
.zd.touch{--w:0}
.zd.touch:not(.long) .zs img{width:100%;height:100%;object-fit:contain}
.zd.touch .zp,.zd.touch .zn{top:auto;bottom:calc(8px*var(--u));transform:none;background:rgba(15,16,20,.72)}
.zd.touch .zp{left:calc(16px*var(--u))}.zd.touch .zn{right:calc(16px*var(--u))}
@media (hover:none){.zb span{opacity:1;transform:none;padding:22px;border-radius:50%}.zb em{display:none}.zb svg{width:38px;height:38px}}
.zb em{font-style:normal}`;
  document.head.append(css);

  const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const dlg = document.createElement('dialog');
  dlg.className = 'zd';
  dlg.setAttribute('aria-label', '이미지 크게 보기');
  dlg.innerHTML = `<div class="zh"><span aria-live="polite"></span><button type="button" class="zx" aria-label="닫기">${icon('M5 5l14 14M19 5L5 19')}</button></div>
<div class="zs"><div class="zi"><img alt=""></div><button type="button" class="zp" aria-label="이전 이미지">${icon('M15 5l-7 7 7 7')}</button><button type="button" class="zn" aria-label="다음 이미지">${icon('M9 5l7 7-7 7')}</button></div>
<p class="zc"></p>`;
  document.body.append(dlg);
  const $ = s => dlg.querySelector(s);
  const root = document.documentElement;
  let group = [], at = 0, base = 1, sx = null, sy = 0;

  const draw = () => {
    const f = group[at], src = f.querySelector('.fr img'), many = group.length > 1;
    /* data-full 이 있으면 세로로 긴 전체 이미지를 스크롤해서 본다 */
    const full = src.dataset.full;
    dlg.classList.toggle('long', !!full);
    $('.zi').scrollTop = 0;
    $('.zs img').src = full || src.currentSrc || src.src;
    $('.zs img').alt = src.alt;
    $('.zc').textContent = f.querySelector('figcaption')?.textContent || '';
    $('.zh span').textContent = [many && `${at + 1} / ${group.length}`, full && '아래로 스크롤해 전체 보기'].filter(Boolean).join('  ·  ');
    $('.zp').hidden = $('.zn').hidden = !many;
  };
  const move = n => { if (group.length > 1) { at = (at + n + group.length) % group.length; draw(); } };
  const open = f => {
    group = [...f.parentElement.children].filter(e => figs.includes(e));
    /* 본문에 하나씩 놓인 이미지는 넘기지 않는다 */
    if (!f.parentElement.matches('.duo,.mix,.two,.ba')) group = [f];
    at = group.indexOf(f);
    /* 휴대폰은 1280px 화면을 줄여 보여주므로 버튼과 글자를 그만큼 키운다 */
    const touch = matchMedia('(hover:none)').matches;
    dlg.classList.toggle('touch', touch);
    dlg.style.setProperty('--u', touch ? Math.min(3.4, Math.max(1, innerWidth / screen.width)) : 1);
    base = window.visualViewport ? visualViewport.scale : 1;
    root.style.paddingRight = innerWidth - root.clientWidth + 'px';
    root.style.overflow = 'hidden';
    draw();
    dlg.showModal();
  };

  figs.forEach(f => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'zb';
    b.setAttribute('aria-label', (f.querySelector('img').alt || '이미지') + ' 크게 보기');
    b.innerHTML = `<span>${icon('M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7')}<em>크게 보기</em></span>`;
    b.addEventListener('click', () => open(f));
    f.querySelector('.fr').append(b);
  });

  dlg.addEventListener('close', () => { root.style.overflow = root.style.paddingRight = ''; });
  dlg.addEventListener('click', e => { if (!e.target.closest('button,img,.zc')) dlg.close(); });
  dlg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') move(-1); if (e.key === 'ArrowRight') move(1);
    const v = { ArrowDown: 80, ArrowUp: -80, PageDown: 600, PageUp: -600 }[e.key];
    if (v && dlg.classList.contains('long')) { e.preventDefault(); $('.zi').scrollBy(0, v); } });
  $('.zx').addEventListener('click', () => dlg.close());
  $('.zp').addEventListener('click', () => move(-1));
  $('.zn').addEventListener('click', () => move(1));
  $('.zs').addEventListener('touchstart', e => {
    const zoomed = window.visualViewport && visualViewport.scale > base * 1.05;
    sx = e.touches.length === 1 && !zoomed ? e.touches[0].clientX : null;
    sy = e.touches[0].clientY;
  }, { passive: true });
  $('.zs').addEventListener('touchend', e => {
    if (sx === null) return;
    const d = e.changedTouches[0].clientX - sx;
    sx = null;
    if (Math.abs(d) > innerWidth * 0.12 && Math.abs(d) > Math.abs(e.changedTouches[0].clientY - sy)) move(d < 0 ? 1 : -1);
  }, { passive: true });
})();
