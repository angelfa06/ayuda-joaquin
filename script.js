let currentDate = new Date();
let agendaCache = loadAgenda();


const fechaEl = document.getElementById('fecha');
const notaEl = document.getElementById('nota');
const pageEl = document.getElementById('page');
const weekEl = document.getElementById('week');
const monthEl = document.getElementById('month');
const yearEl = document.getElementById('year');
const bookmark = document.getElementById('bookmark');

const STORAGE_KEY = 'agenda_anual';

/* =====================
   STORAGE
===================== */
function loadAgenda() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
}

function saveAgenda(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function getDateParts(date) {
  return {
    year: date.getFullYear(),
    month: String(date.getMonth() + 1).padStart(2, '0'),
    day: String(date.getDate()).padStart(2, '0')
  };
}

function saveDayNote(date, text) {
  const agenda = loadAgenda();
  const { year, month, day } = getDateParts(date);

  agenda[year] ??= {};
  agenda[year][month] ??= {};
  agenda[year][month][day] = text;

  saveAgenda(agenda);
}

function loadDayNote(date) {
  const agenda = loadAgenda();
  const { year, month, day } = getDateParts(date);

  return agenda?.[year]?.[month]?.[day] || '';
}



function saveDayNote(date, text) {
  const { year, month, day } = getDateParts(date);

  agendaCache[year] ??= {};
  agendaCache[year][month] ??= {};
  agendaCache[year][month][day] = text;

  saveAgenda(agendaCache);
}

function loadDayNote(date) {
  const { year, month, day } = getDateParts(date);
  return agendaCache?.[year]?.[month]?.[day] || '';
}

/* =====================
   FECHA
===================== */
function formatDate(date) {
  return date.toLocaleDateString('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

/* =====================
   DÍA
===================== */
function loadDay() {
  fechaEl.textContent = formatDate(currentDate);
  notaEl.value = loadDayNote(currentDate);
}

notaEl.addEventListener('input', () => {
  saveDayNote(currentDate, notaEl.value);
});

/* =====================
   NAVEGACIÓN
===================== */
document.getElementById('prevDay').onclick = () => {
  currentDate.setDate(currentDate.getDate() - 1);
  showDay();
};

document.getElementById('nextDay').onclick = () => {
  currentDate.setDate(currentDate.getDate() + 1);
  showDay();
};

document.getElementById('weekView').onclick = () => toggleView('week');
document.getElementById('monthView').onclick = () => toggleView('month');
document.getElementById('yearView').onclick = () => {
  localStorage.setItem('selectedYear', currentYear);
  toggleView('year');
};


function showDay() {
  toggleView('day');
  loadDay();
}

function toggleView(view) {
  pageEl.classList.add('hidden');
  weekEl.classList.add('hidden');
  monthEl.classList.add('hidden');
  yearEl.classList.add('hidden');

  if (view === 'day') pageEl.classList.remove('hidden');
  if (view === 'week') renderWeek();
  if (view === 'month') renderMonth();
  if (view === 'year') renderYear();
}

/* =====================
   SEMANA
===================== */
function renderWeek() {
  weekEl.innerHTML = '';
  weekEl.classList.remove('hidden');

  const start = new Date(currentDate);
  start.setDate(currentDate.getDate() - currentDate.getDay());

  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);

    const div = document.createElement('div');
    div.className = 'day';
    div.innerHTML = `
      <strong>${formatDate(d)}</strong>
      <p>${loadDayNote(d).slice(0, 50)}</p>
    `;

    div.onclick = () => {
      currentDate = d;
      showDay();
    };

    weekEl.appendChild(div);
  }
}

/* =====================
   MES
===================== */
function renderMonth() {
  monthEl.innerHTML = '';
  monthEl.classList.remove('hidden');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const days = new Date(year, month + 1, 0).getDate();

  for (let i = 1; i <= days; i++) {
    const d = new Date(year, month, i);

    const box = document.createElement('div');
    box.className = 'day-box';
    box.innerHTML = `<strong>${i}</strong>`;

    if (dayHasNote(d)) {
      box.style.background = 'rgba(231,76,60,0.15)';
    }

    box.onclick = () => {
      currentDate = d;
      showDay();
    };

    monthEl.appendChild(box);
  }
}

/* =====================
   AÑO
===================== */
function renderYear() {
  yearEl.classList.remove('hidden');

  const grid = yearEl.querySelector('.year-grid');
  grid.innerHTML = '';

  const months = [
    'Enero','Febrero','Marzo','Abril','Mayo','Junio',
    'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'
  ];

  months.forEach((name, index) => {
    const box = document.createElement('div');
    box.className = 'month-box';
    box.innerHTML = `<strong>${name}</strong>`;

    box.onclick = () => {
      currentDate = new Date(currentDate.getFullYear(), index, 1);
      toggleView('month');
    };

    grid.appendChild(box);
  });
}

/* =====================
   MARCAPÁGINAS
===================== */
bookmark.addEventListener('click', () => {
  currentDate = new Date();
  showDay();

  bookmark.animate(
    [
      { transform: 'translateX(0)' },
      { transform: 'translateX(10px)' },
      { transform: 'translateX(0)' }
    ],
    { duration: 300 }
  );
});

/* =====================
   INIT
===================== */
loadDay();
