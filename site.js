'use strict';

const header = document.querySelector('.mast');
const menu = document.querySelector('.nav');
const toggle = document.querySelector('.burger');
const services = document.querySelector('.services');
const small = matchMedia('(max-width: 1080px)');

function setMenu(open) {
  header.classList.toggle('expanded', open);
  document.body.classList.toggle('menu-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  services.open = open;
  if (open) menu.scrollTop = 0;
}

toggle.addEventListener('click', () => {
  const opening = !header.classList.contains('expanded');
  setMenu(opening);
  if (opening) menu.querySelector('a').focus({ preventScroll: true });
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    if (header.classList.contains('expanded')) {
      setMenu(false);
      toggle.focus();
    } else if (services.open) {
      services.open = false;
      services.querySelector('summary').focus();
    }
  }
  if (event.key === 'Tab' && header.classList.contains('expanded')) {
    const first = header.querySelector('.logo');
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      toggle.focus();
    } else if (!event.shiftKey && document.activeElement === toggle) {
      event.preventDefault();
      first.focus();
    }
  }
});
document.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
  else if (!small.matches && !services.contains(event.target)) services.open = false;
});
header.addEventListener('focusout', event => {
  if (!small.matches && !services.contains(event.relatedTarget)) services.open = false;
});
small.addEventListener('change', () => setMenu(false));

const links = [...menu.querySelectorAll('a[href^="#"]:not(.button)')];
const targets = links.map(link => document.querySelector(link.hash));
let current;
function markSection() {
  header.classList.toggle('scrolled', scrollY > 0);
  const position = header.offsetHeight + Math.min(innerHeight * 0.26, 220);
  let index = targets.findLastIndex(section => section.getBoundingClientRect().top <= position);
  if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 4) index = links.length - 1;
  if (index === current) return;
  if (links[current]) links[current].removeAttribute('aria-current');
  current = index;
  if (links[index]) links[index].setAttribute('aria-current', 'location');
  services.classList.toggle('current', services.contains(links[index] || null));
}
window.addEventListener('scroll', markSection, { passive:true });
window.addEventListener('resize', markSection);
window.addEventListener('load', markSection);

const gallery = document.querySelector('.slideshow');
const slides = [...gallery.querySelectorAll('img')];
const counter = gallery.querySelector('.count');
let slide = 0;
function showSlide(offset) {
  slide = (slide + offset + slides.length) % slides.length;
  slides.forEach((image, index) => {
    image.classList.toggle('active', index === slide);
    image.setAttribute('aria-hidden', String(index !== slide));
  });
  counter.querySelector('span').textContent = String(slide + 1).padStart(2, '0');
  counter.style.setProperty('--progress', (slide + 1) / slides.length);
  document.querySelector('#slide-status').textContent =
    `Фотография ${slide + 1} из ${slides.length}. ${slides[slide].alt}`;
}
gallery.querySelector('.prev').addEventListener('click', () => showSlide(-1));
gallery.querySelector('.next').addEventListener('click', () => showSlide(1));
gallery.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showSlide(-1);
  if (event.key === 'ArrowRight') showSlide(1);
});
const hero = gallery.closest('.hero');
let touchStart;
hero.addEventListener('touchstart', event => {
  touchStart = event.touches.length === 1 ? event.touches[0] : null;
}, { passive:true });
hero.addEventListener('touchend', event => {
  if (!touchStart) return;
  const dx = event.changedTouches[0].clientX - touchStart.clientX;
  const dy = event.changedTouches[0].clientY - touchStart.clientY;
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) showSlide(dx < 0 ? 1 : -1);
  touchStart = null;
}, { passive:true });

// Услуги. На широком экране одна панель всегда раскрыта.
const catalog = document.querySelector('.catalog');
const panels = [...catalog.querySelectorAll('.offering')];
const stacked = matchMedia('(max-width: 960px)');
const triggers = panels.map(panel => panel.querySelector('.panel-toggle'));
const details = panels.map(panel => document.getElementById(panel.querySelector('.read-more').hash.slice(1)));
let selectedPanel = 0;

function selectPanel(index) {
  selectedPanel = index;
  panels.forEach((panel, i) => {
    const open = i === index;
    panel.classList.toggle('is-open', open);
    triggers[i].setAttribute('aria-expanded', String(open));
    triggers[i].setAttribute('aria-disabled', String(open && !stacked.matches));
    panel.querySelector('.brief').inert = !open;
  });
}

panels.forEach((panel, index) => {
  panel.addEventListener('pointermove', event => {
    if (stacked.matches || event.pointerType !== 'mouse' || selectedPanel === index) return;
    selectPanel(index);
  });
  triggers[index].addEventListener('click', () => {
    selectPanel(stacked.matches && selectedPanel === index ? -1 : index);
  });
  triggers[index].addEventListener('keydown', event => {
    const next = {
      ArrowLeft: index - 1, ArrowRight: index + 1,
      ArrowUp: index - 1, ArrowDown: index + 1,
      Home: 0, End: panels.length - 1
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const target = (next + panels.length) % panels.length;
    selectPanel(target);
    triggers[target].focus();
  });
});
stacked.addEventListener('change', () => selectPanel(Math.max(0, selectedPanel)));
selectPanel(0);

// Одинаковые ссылки из аккордеона и текста открывают одни и те же подробности.
function openService(detail) {
  detail.showModal();
  detail.scrollTop = 0;
}

document.querySelectorAll('a[aria-haspopup="dialog"]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openService(document.getElementById(link.hash.slice(1)));
  });
});
details.forEach(detail => {
  detail.querySelector('.close-detail').addEventListener('click', () => detail.close());
  detail.querySelector('a[href="#discuss"]').addEventListener('click', () => detail.close());
  detail.addEventListener('click', event => {
    if (event.target === detail) detail.close();
  });
  detail.addEventListener('close', () => {
    if (location.hash === '#' + detail.id) history.replaceState(null, '', '#engineering');
  });
});

function showLinkedService() {
  const detail = details.find(item => '#' + item.id === location.hash);
  if (!detail) return;
  selectPanel(details.indexOf(detail));
  document.getElementById('engineering').scrollIntoView({ behavior:'instant' });
  openService(detail);
}
window.addEventListener('hashchange', showLinkedService);
showLinkedService();

const notice = document.querySelector('.notice');
let timeout;
async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const field = document.createElement('textarea');
    field.className = 'sr';
    field.value = value;
    const origin = document.activeElement;
    document.body.append(field);
    field.focus({ preventScroll:true });
    field.select();
    try {
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      field.remove();
      origin.focus({ preventScroll:true });
    }
  }
}
document.querySelectorAll('[data-copy]').forEach(button => {
  button.addEventListener('click', async () => {
    const details = button.dataset.copy === '#legal-data';
    const value = details
      ? [...document.querySelectorAll('#legal-data > div')].map(item => item.innerText.trim().replace(/\n+/g, '\n')).join('\n\n')
      : button.dataset.copy;
    const success = await copyText(value.replaceAll('\u00a0', ' '));
    clearTimeout(timeout);
    notice.textContent = success
      ? (details ? 'Реквизиты скопированы' : 'Адрес почты скопирован')
      : 'Не удалось скопировать. Выделите текст вручную.';
    notice.classList.add('visible');
    timeout = setTimeout(() => notice.classList.remove('visible'), 2800);
  });
});
