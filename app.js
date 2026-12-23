'use strict';

const config = window.SITE_DATA;
const salon = config.kind === 'salon';
const select = id => document.getElementById(id);
const form = select('booking-form');
const date = select('date');
const time = select('time');
const availability = select('availability');
const pages = Array.from(form.querySelectorAll('[data-page]'));
const steps = Array.from(document.querySelectorAll('.steps li'));
const service = select('service');
const money = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const displayDate = new Intl.DateTimeFormat('it-IT', { dateStyle: 'full' });
let current = 0;

document.documentElement.classList.add('has-js');

const navButton = document.querySelector('.nav-toggle');
const nav = select('primary-nav');
function toggleMenu(open) {
 nav.classList.toggle('open', open);
 navButton.setAttribute('aria-expanded', String(open));
}
navButton.addEventListener('click', () => toggleMenu(navButton.getAttribute('aria-expanded') === 'false'));
nav.addEventListener('click', event => {
 if (event.target.closest('a')) toggleMenu(false);
});
document.addEventListener('keydown', event => {
 if (event.key === 'Escape' && navButton.getAttribute('aria-expanded') === 'true') {
 toggleMenu(false);
 navButton.focus();
 }
});

const pad = number => String(number).padStart(2, '0');
const dateKey = value => [value.getFullYear(), pad(value.getMonth() + 1), pad(value.getDate())].join('-');
const toMinutes = value => {
 const [hours, minutes] = value.split(':').map(Number);
 return hours * 60 + minutes;
};
const timeLabel = minutes => `${pad(Math.floor(minutes / 60) % 24)}:${pad(minutes % 60)}${minutes >= 1440 ? ' (giorno seguente)' : ''}`;
function parseDate(value) {
 const [year, month, day] = value.split('-').map(Number);
 return new Date(year, month - 1, day, 0, 0, 0, 0);
}
function setDateBounds() {
 const today = new Date();
 const limit = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 60);
 date.min = dateKey(today);
 date.max = dateKey(limit);
}
function chosenService() {
 return salon && service.value !== '' ? config.services[Number(service.value)] : null;
}
function updateSlots() {
 const previous = time.value;
 const treatment = chosenService();
 if (salon) {
 select('service-info').textContent = treatment ? `${treatment.minutes} min · ${money.format(treatment.price)}` : '';
 }
 date.setCustomValidity('');
 time.replaceChildren(new Option('Seleziona un orario', ''));
 availability.textContent = '';
 if (!date.value || !date.validity.valid) {
 time.options[0].text = 'Prima seleziona una data';
 return;
 }
 if (salon && !treatment) {
 time.options[0].text = 'Prima seleziona un servizio';
 return;
 }
 const selected = parseDate(date.value);
 const windows = config.hours.filter(window => window.slice(0, -2).includes(selected.getDay()));
 if (!windows.length) {
 const message = 'Chiuso in questa data. Scegli un altro giorno.';
 date.setCustomValidity(message);
 availability.textContent = message;
 return;
 }
 const duration = salon ? treatment.minutes : config.meal;
 const guests = salon ? 1 : Number(select('guests').value);
 const operator = salon ? select('operator').selectedIndex : 0;
 for (const window of windows) {
 const start = toMinutes(window.at(-2));
 const end = toMinutes(window.at(-1));
 for (let slot = start, counts = 0; slot + duration <= end; slot += 30, counts++) {
 const stamp = new Date(selected);
 stamp.setMinutes(slot);
 if (stamp <= new Date()) continue;
 if ((counts + selected.getDate() + operator + Number(guests > 4)) % 5 === 4) continue;
 time.add(new Option(timeLabel(slot), String(slot)));
 }
 }
 if (Array.from(time.options).some(option => option.value === previous)) time.value = previous;
 if (time.options.length === 1) {
 availability.textContent = 'Nessun orario disponibile in questa data. un altro giorno.';
 }
}
function show(page, focus = true) {
 current = page;
 pages.forEach((element, index) => { element.hidden = index !== page; });
 steps.forEach((step, index) => {
 if (page === index) step.setAttribute('aria-current', 'step');
 else step.removeAttribute('aria-current');
 });
 if (focus) pages[page].querySelector('h3').focus();
}
function validPage(page) {
 if (page === 0) updateSlots();
 for (const field of pages[page].querySelectorAll('input, select, textarea')) {
 if (!field.reportValidity()) return false;
 }
 return true;
}
function renderSummary() {
 const selected = chosenService();
 const information = [
 ['Data', displayDate.format(parseDate(date.value))],
 ['Orario', time.options[time.selectedIndex].text],
 ['Nome ', select('guest-name').value.trim()],
 ['Email ', select('guest-email').value.trim()]
 ];
 if (salon) {
 information.unshift(['Servizio', selected.name], ['Operatore', select('operator').value], ['Durata e prezzo', `${selected.minutes} min · ${money.format(selected.price)}`]);
 } else {
 information.unshift(['Persone', select('guests').value]);
 if (select('notes').value.trim()) information.push(['Note', select('notes').value.trim()]);
 }
 const summary = select('booking-summary');
 summary.replaceChildren();
 for (const [label, value] of information) {
 const name = document.createElement('dt');
 const description = document.createElement('dd');
 name.textContent = label;
 description.textContent = value;
 summary.append(name, description);
 }
}
setDateBounds();
updateSlots();
for (const field of [date, service, select('operator'), select('guests')].filter(Boolean)) {
 field.addEventListener('input', updateSlots);
}
for (const link of document.querySelectorAll('[data-service]')) {
 link.addEventListener('click', () => {
 service.value = link.dataset.service;
 show(0, false);
 updateSlots();
 });
}
for (const next of form.querySelectorAll('[data-next]')) {
 next.addEventListener('click', () => {
 if (!validPage(current)) return;
 if (current === 1) renderSummary();
 show(current + 1);
 });
}
for (const back of form.querySelectorAll('[data-back]')) {
 back.addEventListener('click', () => show(current - 1));
}
select('fill-auto').addEventListener('click', () => {
 select('guest-name').value = 'Ospite ';
 select('guest-email').value = 'ospite@example.com';
 select('guest-name').focus();
});
form.addEventListener('keydown', event => {
 if (event.key === 'Enter' && event.target instanceof HTMLInputElement && current < 2) {
 event.preventDefault();
 pages[current].querySelector('[data-next]').click();
 }
});
form.addEventListener('submit', event => {
 event.preventDefault();
 if (current !== 2) return;
 // Future integration: ask a server to validate and reserve the selected slot.
 form.reset();
 select('booking-summary').replaceChildren();
 updateSlots();
 show(3);
});
select('restart').addEventListener('click', () => {
 setDateBounds();
 updateSlots();
 show(0);
});

const contact = select('contact-form');
contact.addEventListener('submit', event => {
 event.preventDefault();
 // Future integration: submit to a configured contact endpoint after validation.
 contact.reset();
 const status = select('contact-status');
 status.hidden = false;
 status.textContent = 'Messaggio inviato correttamente.';
});
contact.addEventListener('input', () => { select('contact-status').hidden = true; });

const dialog = select('channel-dialog');
for (const link of document.querySelectorAll('[data-channel]')) {
 link.addEventListener('click', event => {
 if (typeof dialog.showModal !== 'function') return;
 event.preventDefault();
 const phone = link.dataset.channel === 'Telefono';
 select('channel-title').textContent = phone ? 'Telefono ' : 'WhatsApp ';
 select('channel-description').textContent = phone
 ? 'In un sito pubblicato questo pulsante apre il numero dell’attività. La simula l’azione qui.'
 : 'In un sito pubblicato questo pulsante apre la chat dell’attività. La simula l’azione qui.';
 dialog.showModal();
 });
}

const filters = document.querySelector('.filters');
if (filters) {
 filters.hidden = false;
 filters.addEventListener('click', event => {
 const button = event.target.closest('[data-filter]');
 if (!button) return;
 const value = button.dataset.filter;
 document.querySelector('.catalogue-grid').classList.toggle('single-group', value !== 'all');
 for (const item of filters.querySelectorAll('button')) item.setAttribute('aria-pressed', String(item === button));
 for (const group of document.querySelectorAll('[data-group]')) group.hidden = value !== 'all' && group.dataset.group !== value;
 });
}

const shotControls = document.querySelector('.shot-controls');
if (shotControls) {
 shotControls.hidden = false;
 const campaignImage = document.querySelector('.hero-photo img');
 let latestShot = 0;
 shotControls.addEventListener('click', async event => {
 const button = event.target.closest('[data-shot]');
 if (!button) return;
 const version = ++latestShot;
 if (button.getAttribute('aria-pressed') === 'true') return;
 const preload = new Image();
 preload.src = './' + button.dataset.shot + '.webp';
 try { await preload.decode(); } catch { return; }
 if (version !== latestShot) return;
 campaignImage.classList.remove('changing');
 campaignImage.src = preload.src;
 campaignImage.alt = button.dataset.alt;
 requestAnimationFrame(() => campaignImage.classList.add('changing'));
 for (const control of shotControls.querySelectorAll('button')) control.setAttribute('aria-pressed', String(control === button));
 });
}

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
 const observer = new IntersectionObserver(entries => {
 for (const entry of entries) {
 if (!entry.isIntersecting) continue;
 entry.target.classList.add('seen');
 observer.unobserve(entry.target);
 }
 }, { threshold: 0.18 });
 for (const element of document.querySelectorAll('.reveal')) observer.observe(element);
}
