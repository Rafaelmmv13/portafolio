const menuButton = document.querySelector('.menu-trigger');
const nav = document.querySelector('#navegacion');
const menuIcon = menuButton.querySelector('use');
const mobile = window.matchMedia('(max-width:900px)');
const navLinks = [...nav.querySelectorAll('a')];
const sections = navLinks.map(link => document.querySelector(link.hash));

function setMenu(open) {
  nav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  menuIcon.setAttribute('href', open ? '#i-close' : '#i-menu');
}

document.documentElement.classList.add('enhanced');
menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  setMenu(false);
  if (mobile.matches) {
    const section = document.querySelector(link.hash);
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
  }
});
document.addEventListener('click', event => {
  if (!event.target.closest('.top-inner')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});
mobile.addEventListener('change', () => setMenu(false));

let updatePending = false;
function highlightSection() {
  const top = document.querySelector('.top').offsetHeight + 28;
  let active = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= top) active = section;
  }
  if (Math.ceil(window.scrollY + innerHeight) >= document.documentElement.scrollHeight - 2) {
    active = sections[sections.length - 1];
  }
  for (const link of navLinks) {
    if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  updatePending = false;
}
function requestHighlight() {
  if (updatePending) return;
  updatePending = true;
  requestAnimationFrame(highlightSection);
}
window.addEventListener('scroll', requestHighlight, { passive: true });
window.addEventListener('resize', requestHighlight);
window.addEventListener('load', requestHighlight);
highlightSection();

const dialog = document.querySelector('#case-dialog');
const caseLink = document.querySelector('[data-open]');
const caseArticle = document.getElementById(caseLink.dataset.open);
if (typeof dialog.showModal === 'function') {
  dialog.append(caseArticle.querySelector('.case-content'));
  caseArticle.hidden = true;
  caseLink.setAttribute('aria-haspopup', 'dialog');
  caseLink.setAttribute('aria-controls', dialog.id);
  function openCase() {
    if (!dialog.open) {
      dialog.showModal();
      dialog.scrollTop = 0;
      dialog.querySelector('.close').focus({ preventScroll: true });
    }
  }
  caseLink.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openCase();
  });
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (location.hash === caseLink.hash) history.replaceState(null, '', '#proyectos');
    caseLink.focus({ preventScroll: true });
  });
  function openLinkedCase() {
    if (location.hash === caseLink.hash) {
      document.querySelector('#proyectos').scrollIntoView();
      openCase();
    }
  }
  window.addEventListener('hashchange', openLinkedCase);
  openLinkedCase();
}

const imageDialog = document.querySelector('#image-dialog');
if (typeof imageDialog.showModal === 'function') {
  const fullImage = imageDialog.querySelector('#image-full');
  const caption = imageDialog.querySelector('#image-caption');
  let imageTrigger;
  for (const link of document.querySelectorAll('[data-preview]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', imageDialog.id);
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      imageTrigger = link;
      fullImage.src = link.href;
      fullImage.alt = link.querySelector('img')?.alt || link.dataset.caption;
      caption.textContent = link.dataset.caption;
      imageDialog.showModal();
      imageDialog.scrollTop = 0;
      imageDialog.querySelector('.close').focus({ preventScroll: true });
    });
  }
  imageDialog.querySelector('.close').addEventListener('click', () => imageDialog.close());
  imageDialog.addEventListener('click', event => {
    if (event.target !== imageDialog) return;
    const bounds = imageDialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) imageDialog.close();
  });
  imageDialog.addEventListener('close', () => imageTrigger?.focus({ preventScroll: true }));
}
