'use strict';

const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 980px)');
const header = $('#header');
const menu = $('.menuToggle');
const socials = $('#socials');
const mark = $('.mark');
const quick = $('.dock');
const hero = $('.hero');
const contacts = $('#contacts');

function toggleMenu(show) {
  header.classList.toggle('expanded', show);
  menu.setAttribute('aria-expanded', String(show));
}
function toggleSocials(show) {
  socials.hidden = !show;
  mark.setAttribute('aria-expanded', String(show));
}
let hideTimer;
let pinned = false;
function closeSocials() {
  clearTimeout(hideTimer);
  pinned = false;
  toggleSocials(false);
}
menu.addEventListener('click', () => {
  closeSocials();
  toggleMenu(!header.classList.contains('expanded'));
  if (header.classList.contains('expanded') && menu.matches(':focus-visible')) {
    $('#mainMenu a').focus({ preventScroll: true });
  }
});
mark.addEventListener('click', () => {
  toggleMenu(false);
  pinned = !pinned;
  toggleSocials(pinned);
});
mark.addEventListener('pointerenter', event => {
  if (event.pointerType === 'mouse') toggleSocials(true);
});
$('.identity').addEventListener('pointerleave', () => {
  if (!pinned && !socials.contains(document.activeElement)) {
    hideTimer = setTimeout(closeSocials, 200);
  }
});
$('.identity').addEventListener('pointerenter', () => clearTimeout(hideTimer));
document.addEventListener('click', event => {
  if (!event.target.closest('.identity') || event.target.closest('a')) closeSocials();
  if (!header.contains(event.target) || event.target.closest('a')) toggleMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.identity')) closeSocials();
  if (!header.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (!socials.hidden) {
    closeSocials();
    mark.focus();
  }
  if (header.classList.contains('expanded')) {
    toggleMenu(false);
    menu.focus();
  }
});
mobile.addEventListener('change', () => toggleMenu(false));

function updateHeader() {
  const belowIntro = hero.getBoundingClientRect().bottom < innerHeight - 80;
  const beforeContacts = contacts.getBoundingClientRect().top > innerHeight - 20;
  header.classList.toggle('scrolled', scrollY > 38);
  quick.classList.toggle('visible', belowIntro && beforeContacts);
}
window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('resize', updateHeader);
updateHeader();

const cards = all('.project-card');
const filters = all('.filter');
const more = $('#moreProjects');
const limit = 9;
let selection = cards;
let shown = limit;

function renderCards(animateFrom = Infinity) {
  const visible = selection.slice(0, shown);
  cards.forEach(card => {
    const index = visible.indexOf(card);
    card.hidden = index < 0;
    if (index >= animateFrom && !reducedMotion.matches && card.animate) {
      card.getAnimations().forEach(animation => animation.cancel());
      card.animate([
        { opacity: 0.1, transform: 'translateY(12px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 370, delay: (index - animateFrom) * 40, fill: 'backwards', easing: 'ease-out' });
    }
  });
const left = selection.length - visible.length;
  more.hidden = selection.length <= limit;
  more.setAttribute('aria-expanded', String(!left));
  more.firstChild.textContent = left ? 'Показать ещё ' + Math.min(limit,left) + ' ' : 'Свернуть ';
  more.querySelector('use').setAttribute('href', left ? '#i-plus' : '#i-up');
  $('#resultCount').textContent = visible.length + ' из ' + selection.length;
}
filters.forEach(button => button.addEventListener('click', () => {
  if (button.getAttribute('aria-pressed') === 'true') return;
  filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  const filter = button.dataset.filter;
  selection = cards.filter(card => filter === 'all' || card.dataset.category.split(' ').includes(filter));
  shown = limit;
  renderCards(0);
}));
more.addEventListener('click', () => {
if (shown < selection.length) {
    const first = shown;
    shown += limit;
    renderCards(first);
    selection[first].focus({preventScroll:true});
    selection[first].scrollIntoView({block:'start'});
  } else {
    shown = limit;
    renderCards();
    $('#works').scrollIntoView();
    filters[0].focus({preventScroll:true});
  }
});
renderCards();

function enableSwipe(area, step) {
  let start;
  area.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  area.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
    start = null;
  }, { passive: true });
}
function bindSlider(area, swipeArea, step) {
  area.querySelector('.prev').addEventListener('click', () => step(-1));
  area.querySelector('.next').addEventListener('click', () => step(1));
  enableSwipe(swipeArea, step);
}

const slides = all('.slide');
const featured = slides.map(slide => cards.find(card => card.dataset.image === slide.getAttribute('src')));
const picks = all('.picks button');
const pins = all('.pin');
const features = [
  [
    [73,31,'Фасады','Матовые оливковые фасады сочетаются с верхними шкафами под дуб.'],
    [31,68,'Полуостров','Со стороны кухни есть место для готовки, со стороны комнаты — для двух стульев.']
  ],
  [
    [74,37,'Шкаф','Фасады до потолка скрывают верхнюю одежду и сезонные вещи.'],
    [40,68,'Скамья','В нише удобно переобуваться. Под сиденьем есть выдвижные ящики.']
  ],
  [
    [77,35,'Стеллаж','Открытые полки по бокам окна оставляют место для книг и светильника.'],
    [38,66,'Ящики','Встроенные ящики под скамьёй открываются со стороны комнаты.']
  ]
];
let slideIndex = 0;
function closePins() {
  for (const pin of pins) {
    pin.querySelector('p').hidden = true;
    pin.querySelector('button').setAttribute('aria-expanded', 'false');
  }
}
function selectSlide(index) {
  closePins();
  slideIndex = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.classList.toggle('active', i === slideIndex);
    slide.setAttribute('aria-hidden', String(i !== slideIndex));
    picks[i].setAttribute('aria-pressed', String(i === slideIndex));
  });
  pins.forEach((pin, i) => {
    const [x, y, label, description] = features[slideIndex][i];
    pin.style.setProperty('--x', x + '%');
    pin.style.setProperty('--y', y + '%');
    pin.querySelector('span').textContent = label;
    pin.querySelector('p').textContent = description;
  });
  $('.hero-project span').textContent = picks[slideIndex].getAttribute('aria-label');
}
pins.forEach(pin => {
  const button = pin.querySelector('button');
  const message = pin.querySelector('p');
  button.addEventListener('click', () => {
    const show = message.hidden;
    closePins();
    message.hidden = !show;
    button.setAttribute('aria-expanded', String(show));
  });
});
document.addEventListener('click', event => {
  if (!event.target.closest('.pin')) closePins();
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.pin:has(p:not([hidden]))')) closePins();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closePins();
});
picks.forEach((pick, index) => pick.addEventListener('click', () => selectSlide(index)));
bindSlider(hero, $('.showroom'), offset => selectSlide(slideIndex + offset));
selectSlide(0);

all('.categories a, .browse').forEach(link => {
  link.addEventListener('click', () => {
    const group = link.dataset.group || 'all';
    filters.find(button => button.dataset.filter === group).click();
  });
});

const modal = $('#projectModal');
const viewer = $('.viewer');
let collection;
let projectIndex;
function renderProject() {
  const card = collection[projectIndex];
  const title = card.querySelector('.project-name').textContent;
  $('#modalTitle').textContent = title;
  $('#projectChat').href = 'https://t.me/medoyv?text=' + encodeURIComponent('Здравствуйте! Меня заинтересовал проект «' + title + '» на medoyvmb.site. Хочу обсудить размеры и стоимость.');
  $('#modalType').textContent = card.dataset.type;
  $('#modalDesc').textContent = card.dataset.desc;
  $('.position').textContent = (projectIndex + 1) + ' / ' + collection.length;
  if (card.dataset.image === 'blueprint') {
    viewer.replaceChildren(card.querySelector('.blueprint').cloneNode(true));
  } else {
    const image = new Image();
    image.alt = card.querySelector('img').alt || title;
    image.src = card.dataset.image;
    image.onerror = () => {
      image.onerror = null;
      image.src = card.querySelector('img').src;
    };
    viewer.replaceChildren(image);
  }
}
function openProject(group, index) {
  collection = group;
  projectIndex = index;
  renderProject();
  modal.showModal();
  modal.scrollTop = 0;
}
function stepProject(offset) {
  projectIndex = (projectIndex + offset + collection.length) % collection.length;
  renderProject();
}
cards.forEach(card => card.addEventListener('click', () => openProject(selection, selection.indexOf(card))));
$('.hero-project').addEventListener('click', () => openProject(featured, slideIndex));
bindSlider(modal, viewer, stepProject);
modal.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') stepProject(-1);
  if (event.key === 'ArrowRight') stepProject(1);
});
modal.addEventListener('click', event => {
  if (event.target !== modal) return;
  const rect = modal.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
});
$('.close').addEventListener('click', () => modal.close());
$('#modalContact').addEventListener('click', () => modal.close());

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      reveal.unobserve(target);
      if (target.animate && !reducedMotion.matches && target.getBoundingClientRect().top > 0) {
        target.animate([
          { opacity: .46, transform: 'translateY(14px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 540, easing: 'cubic-bezier(.22,.72,.24,1)' });
      }
    }
  });
  all('.lead, .editorial, .about-grid h2, #process li, .review h2, #faq h2, #contacts h2').forEach(element => reveal.observe(element));
}

if (/(?:^#|[?&])tgWebAppData=/.test(location.hash) || window.TelegramWebviewProxy) {
  const sdk = document.createElement('script');
  sdk.src = 'https://telegram.org/js/telegram-web-app.js';
  sdk.onload = () => {
    const app = window.Telegram?.WebApp;
    if (app) {
      app.ready();
      app.expand();
    }
  };
  document.head.append(sdk);
}
