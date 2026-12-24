// 클린한사람들 — 공통 스크립트

// 모바일 메뉴
function toggleNav() {
  document.getElementById('hamburger').classList.toggle('open');
  document.getElementById('mobileNav').classList.toggle('open');
}
document.querySelectorAll('#mobileNav a[href*="#"]').forEach((a) => a.addEventListener('click', () => {
  document.getElementById('hamburger').classList.remove('open');
  document.getElementById('mobileNav').classList.remove('open');
}));


// 상담 모달
function openConsultModal(service) {
  const modal = document.getElementById('consultModal');
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
  const sel = document.getElementById('cService');
  const preset = service || document.body.dataset.service || '';
  if (sel && preset) sel.value = preset;
  setTimeout(() => document.getElementById('cName').focus(), 50);
}
function closeConsultModal() {
  document.getElementById('consultModal').classList.remove('open');
  document.body.style.overflow = '';
}
document.getElementById('consultModal').addEventListener('click', (e) => { if (e.target.id === 'consultModal') closeConsultModal(); });

// 증빙 자료 크게 보기
function openDoc(el) {
  const img = el.closest('.ph').querySelector('img');
  if (!img) return;
  const lb = document.getElementById('lightbox');
  lb.querySelector('img').src = img.src;
  lb.querySelector('img').alt = img.alt;
  lb.classList.add('open');
}
function closeDoc() { const lb = document.getElementById('lightbox'); if (lb) lb.classList.remove('open'); }

document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeConsultModal(); closeDoc(); } });

// 상담 폼 전송 (Web3Forms)
document.querySelectorAll('form[data-consult]').forEach((form) => {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('[type="submit"]');
    const msg = form.querySelector('.form-msg');
    const label = btn.textContent;
    const v = (n) => (form.elements[n] ? form.elements[n].value : '');
    btn.disabled = true;
    btn.textContent = '전송 중...';
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: '75d8a793-6e67-458a-9f27-370b0510a17c',
          subject: '[클린한사람들] 새 상담 요청' + (v('service') ? ' - ' + v('service') : ''),
          from_name: '클린한사람들 홈페이지',
          name: v('name'), company: v('company'), phone: v('phone'),
          service: v('service'), message: v('message'), page: location.pathname,
        }),
      });
      const result = await res.json();
      if (!result.success) throw new Error(result.message || 'fail');
      msg.textContent = '상담 요청이 접수되었습니다. 빠르게 연락드리겠습니다.';
      msg.className = 'form-msg ok';
      form.reset();
      // TODO: 광고 전환 추적 코드를 여기에 넣으세요
      if (form.closest('#consultModal')) setTimeout(closeConsultModal, 1800);
    } catch (err) {
      msg.textContent = '전송에 실패했습니다. 전화로 문의해 주세요. (1554-6225)';
      msg.className = 'form-msg err';
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  });
});

// 메인 히어로 영상 순환
let heroGo = () => {};
(function () {
  const vids = [...document.querySelectorAll('.hero-videos video')];
  if (!vids.length) return;
  const dots = [...document.querySelectorAll('.hero-dots i')];
  const label = document.getElementById('heroLabel');
  const idx = document.getElementById('heroIdx');
  let cur = 0, timer = null;
  const FALLBACK = 8000; // 영상 길이를 모를 때 다음으로 넘어가는 시간
  const next = () => heroGo((cur + 1) % vids.length);
  heroGo = (n) => {
    clearTimeout(timer);
    vids.forEach((v, k) => { v.classList.toggle('on', k === n); if (k !== n) v.pause(); });
    dots.forEach((d, k) => d.style.setProperty('--p', k < n ? '100%' : '0%'));
    cur = n;
    const v = vids[n];
    if (v.preload === 'none') v.preload = 'auto';
    try { v.currentTime = 0; } catch (e) {}
    v.play().catch(() => {});
    if (label) label.textContent = v.dataset.label;
    if (idx) idx.textContent = String(n + 1).padStart(2, '0');
    if (!(v.duration > 0)) timer = setTimeout(next, FALLBACK);
  };
  vids.forEach((v, k) => {
    v.addEventListener('timeupdate', () => { if (k === cur && v.duration) dots[k] && dots[k].style.setProperty('--p', (v.currentTime / v.duration * 100) + '%'); });
    v.addEventListener('loadedmetadata', () => { if (k === cur) clearTimeout(timer); });
    v.addEventListener('ended', () => { if (k === cur) next(); });
  });
  heroGo(0);
})();

// 작업 전·후 비교 슬라이더
document.querySelectorAll('.cmp input').forEach((r) => {
  r.addEventListener('input', () => r.parentNode.style.setProperty('--pos', r.value + '%'));
});

// 스크롤 등장
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// 현재 탭을 보이게 스크롤
const onTab = document.querySelector('.tabbar a.on');
if (onTab) { const bar = onTab.parentNode; bar.scrollLeft = onTab.offsetLeft - (bar.clientWidth - onTab.offsetWidth) / 2; }
