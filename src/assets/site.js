// Mobile menu
const btn = document.querySelector('.menu-btn');
const nav = document.getElementById('nav');
if (btn && nav) {
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  });
}
// "Book this" buttons preselect the tour in the form
const select = document.getElementById('f-tour');
document.querySelectorAll('[data-tour]').forEach((a) => {
  a.addEventListener('click', () => {
    if (!select) return;
    const opt = [...select.options].find((o) => o.value === a.dataset.tour);
    if (opt) select.value = opt.value;
  });
});
// Video: load the YouTube player only when asked
document.querySelectorAll('[data-video]').forEach((a) => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    if (a.classList.contains('playing')) return;
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.video + '?autoplay=1&rel=0';
    f.title = a.getAttribute('aria-label');
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.allowFullscreen = true;
    a.classList.add('playing');
    a.appendChild(f);
  });
});
// Hero video: keep it still for people who ask for less motion
const heroVideo = document.querySelector('.hero-art video');
if (heroVideo && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  heroVideo.removeAttribute('autoplay');
  heroVideo.pause();
}
