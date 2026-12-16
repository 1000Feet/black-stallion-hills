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
