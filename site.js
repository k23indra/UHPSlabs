// 모바일 메뉴
const menuBtn = document.querySelector('.menu-btn');
menuBtn.addEventListener('click', () => {
  const open = document.querySelector('.site-nav').classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
});

// 메인 사진 슬라이드 (6000 = 6초)
document.querySelectorAll('.slides').forEach(box => {
  const slides = [...box.querySelectorAll('.slide')];
  const play = box.querySelector('.slide-play'), bar = box.querySelector('.slide-bar');
  // 하단 슬라이드 바: 사진 장수만큼 자동 생성, 누르면 해당 사진으로 이동
  const marks = slides.map((s, n) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', (n + 1) + '번 사진 보기');
    b.onclick = () => step(n - cur);
    bar.append(b);
    return b;
  });
  let cur = 0, timer = null, x0 = 0;
  const go = n => {
    slides[cur].classList.remove('active');
    cur = (n + slides.length) % slides.length;
    slides[cur].classList.add('active');
    marks.forEach((b, i) => b.setAttribute('aria-current', i === cur));
  };
  const stop = () => { clearInterval(timer); timer = null; play.textContent = '▶'; play.setAttribute('aria-label', '자동 넘김 시작'); };
  const start = () => { clearInterval(timer); timer = setInterval(() => go(cur + 1), 6000); play.textContent = '❚❚'; play.setAttribute('aria-label', '자동 넘김 정지'); };
  const step = d => { go(cur + d); if (timer) start(); };
  go(0);
  box.querySelector('.slide-prev').onclick = () => step(-1);
  box.querySelector('.slide-next').onclick = () => step(1);
  play.onclick = () => timer ? stop() : start();
  box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 40) step(d < 0 ? 1 : -1); });
  matchMedia('(prefers-reduced-motion: reduce)').matches ? stop() : start();
});

// 사진 크게 보기: <button class="item" data-src="경로" data-count="장수" data-ext="png">
// 사진마다 이름이 다르면 data-names="1번 사진 이름|2번 사진 이름" 추가
const lb = document.querySelector('.lb');
if (lb) {
  const img = lb.querySelector('.lb-stage img'), thumbs = lb.querySelector('.lb-thumbs');
  let item = null, count = 1, i = 1, x0 = 0;
  const path = n => item.dataset.src + '_' + n + '.' + item.dataset.ext;
  const show = n => {
    i = (n - 1 + count) % count + 1;
    const names = (item.dataset.names || '').split('|'), sub = item.querySelector('.ts');
    const title = item.querySelector('.tt').textContent, model = names[i - 1] || (sub ? sub.textContent : '');
    lb.querySelector('.lb-title').textContent = title;
    lb.querySelector('.lb-sub').textContent = model;
    img.src = path(i);
    img.alt = title + (model ? ' ' + model : '') + ' 사진 ' + i;
    [...thumbs.children].forEach((b, k) => b.setAttribute('aria-current', k === i - 1));
    if (thumbs.children[i - 1]) thumbs.children[i - 1].scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  // 작은 사진이 지나치게 확대되어 흐려지지 않도록 원본의 2배까지만 키움
  img.addEventListener('load', () => { img.style.maxWidth = img.naturalWidth * 2 + 'px'; img.style.maxHeight = img.naturalHeight * 2 + 'px'; });
  const open = b => {
    item = b;
    count = +b.dataset.count;
    lb.classList.toggle('single', count < 2);
    thumbs.replaceChildren(...Array.from({ length: count }, (_, k) => {
      const t = document.createElement('button'), m = new Image();
      t.type = 'button';
      t.setAttribute('aria-label', (k + 1) + '번 사진 보기');
      m.src = path(k + 1);
      m.alt = '';
      t.append(m);
      t.onclick = () => show(k + 1);
      return t;
    }));
    lb.showModal();
    show(1);
  };
  document.querySelectorAll('.item').forEach(b => b.addEventListener('click', () => open(b)));
  lb.querySelector('.lb-prev').onclick = () => show(i - 1);
  lb.querySelector('.lb-next').onclick = () => show(i + 1);
  lb.querySelector('.lb-close').onclick = () => lb.close();
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
  const stage = lb.querySelector('.lb-stage');
  stage.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 40) show(i + (d < 0 ? 1 : -1)); });
}

// 장비 검색
const find = document.querySelector('#equipment .find');
if (find) {
  const run = () => {
    const q = find.value.trim().toLowerCase();
    let hit = 0;
    document.querySelectorAll('#equipment .grp').forEach(g => {
      const cat = g.querySelector('.grp-t').textContent;
      let n = 0;
      g.querySelectorAll('li').forEach(li => {
        const ok = (li.textContent + ' ' + cat).toLowerCase().includes(q);
        li.hidden = !ok;
        n += ok;
      });
      g.hidden = !n;
      hit += n;
    });
    document.querySelector('.none').hidden = hit > 0;
  };
  find.value = new URLSearchParams(location.search).get('q') || '';
  find.addEventListener('input', run);
  if (find.value) { run(); document.getElementById('equipment').scrollIntoView(); }
}

// notice.html?id=3 처럼 열면 해당 글 펼치기
const post = document.getElementById('post-' + new URLSearchParams(location.search).get('id'));
if (post) { post.open = true; post.scrollIntoView(); }

// facilities.html#equipment 처럼 다른 페이지에서 들어올 때 해당 위치로 바로 이동
window.addEventListener('load', () => {
  const target = location.hash && document.getElementById(location.hash.slice(1));
  if (target) target.scrollIntoView({ behavior: 'instant' });
});
