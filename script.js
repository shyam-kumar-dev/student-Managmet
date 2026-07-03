const COURSES = ['Computer Science', 'Business', 'Engineering', 'Design', 'Mathematics', 'Physics'];
let students = [
  { id: 1,  name: 'Ananya',           age: 20, gender: 'Female', course: 'Computer Science', marks: 92, email: 'aisha.khan@example.com' },
  { id: 2,  name: 'Rahul Sharma',     age: 22, gender: 'Male',   course: 'Engineering',      marks: 78, email: 'rahul.s@example.com' },
  { id: 3,  name: 'Kiara ',           age: 19, gender: 'Female', course: 'Design',           marks: 85, email: 'emily.j@example.com' },
  { id: 4,  name: 'Mohammed Ali',     age: 21, gender: 'Male',   course: 'Business',         marks: 66, email: 'mo.ali@example.com' },
  { id: 5,  name: 'Aadhya',           age: 20, gender: 'Female', course: 'Mathematics',      marks: 88, email: 'sofia.r@example.com' },
  { id: 6,  name: 'Vivaan ',          age: 23, gender: 'Male',   course: 'Physics',          marks: 71, email: 'liam.c@example.com' },
  { id: 7,  name: 'Atharv ',          age: 18, gender: 'Male',   course: 'Computer Science', marks: 55, email: 'noah.w@example.com' },
  { id: 8,  name: 'Diya ',            age: 22, gender: 'Female', course: 'Business',         marks: 94, email: 'olivia.m@example.com' },
  { id: 9,  name: 'Ishaan ',          age: 21, gender: 'Male',   course: 'Engineering',      marks: 42, email: 'ethan.b@example.com' },
  { id: 10, name: 'Navya ',           age: 20, gender: 'Female', course: 'Design',           marks: 80, email: 'ava.p@example.com' },
  { id: 11, name: 'Arjun',            age: 19, gender: 'Male',   course: 'Mathematics',      marks: 74, email: 'lucas.g@example.com' },
  { id: 12, name: 'Kushi',     age: 22, gender: 'Female', course: 'Physics',          marks: 89, email: 'mia.n@example.com' },
];
let nextId = 13;
/* ---------- State ---------- */
const state = {
  page: 'dashboard',
  editingId: null,
  filters: { search: '', course: '', gender: '', sort: '' },
  currentPage: 1,
  perPage: 6,
  pendingDeleteId: null,
};
/* ---------- Helpers ---------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const avg = arr => arr.length ? Math.round(arr.reduce((a,b)=>a+b,0)/arr.length) : 0;
const initials = n => n.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();
/* ---------- Loader ---------- */
window.addEventListener('load', () => {
  setTimeout(() => $('#loader').classList.add('hide'), 500);
  renderAll();
});
/* ---------- Navigation ---------- */
const PAGE_TITLES = {
  dashboard: 'Dashboard', students: 'Students', add: 'Add Student',
  details: 'Student Details', stats: 'Statistics', settings: 'Settings',
};
function goTo(page) {
  if (page === 'logout') {
    if (confirm('Are you sure you want to logout?')) toast('Logged out successfully', 'info');
    return;
  }
  state.page = page;
  $$('.page').forEach(p => p.classList.add('hidden'));
  const target = $('#page-' + page);
  if (target) target.classList.remove('hidden');
  $('#pageTitle').textContent = PAGE_TITLES[page] || 'Dashboard';
  $$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.page === page));
  // reset editing state when leaving add form via nav
  if (page === 'add' && !state.editingId) resetForm();
  if (page === 'dashboard' || page === 'stats') renderStats();
  // Close mobile sidebar
  $('#sidebar').classList.remove('open');
  $('#overlay').classList.remove('show');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
$$('.nav-item').forEach(el => el.addEventListener('click', e => { e.preventDefault(); goTo(el.dataset.page); }));
document.addEventListener('click', e => {
  const g = e.target.closest('[data-goto]');
  if (g) goTo(g.dataset.goto);
});
/* ---------- Sidebar / Mobile ---------- */
$('#menuBtn').addEventListener('click', () => {
  $('#sidebar').classList.toggle('open');
  $('#overlay').classList.toggle('show');
});
$('#overlay').addEventListener('click', () => {
  $('#sidebar').classList.remove('open');
  $('#overlay').classList.remove('show');
});
/* ---------- Theme ---------- */
$('#themeBtn').addEventListener('click', () => toggleDark());
function toggleDark() {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  $('#themeBtn').innerHTML = isDark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
  const d = $('#darkToggle'); if (d) d.checked = isDark;
  const l = $('#lightToggle'); if (l) l.checked = !isDark;
}
document.addEventListener('change', e => {
  if (e.target.id === 'darkToggle') {
    document.body.classList.toggle('dark', e.target.checked);
    if ($('#lightToggle')) $('#lightToggle').checked = !e.target.checked;
    $('#themeBtn').innerHTML = e.target.checked ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
  }
  if (e.target.id === 'lightToggle') {
    document.body.classList.toggle('dark', !e.target.checked);
    if ($('#darkToggle')) $('#darkToggle').checked = !e.target.checked;
    $('#themeBtn').innerHTML = !e.target.checked ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
  }
});
/* ---------- Ripple ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('.ripple');
  if (!b) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty('--rx', ((e.clientX - r.left) / r.width) * 100 + '%');
  b.style.setProperty('--ry', ((e.clientY - r.top) / r.height) * 100 + '%');
  b.classList.add('active');
  setTimeout(() => b.classList.remove('active'), 500);
});
/* ---------- Render All ---------- */
function renderAll() {
  populateCourseFilter();
  renderStats();
  renderStudents();
}
/* ---------- Stats ---------- */
function renderStats() {
  const marks = students.map(s => s.marks);
  const total = students.length;
  const a = avg(marks);
  const hi = marks.length ? Math.max(...marks) : 0;
  const lo = marks.length ? Math.min(...marks) : 0;
  ['stTotal','s2Total'].forEach(id => { const el = $('#'+id); if (el) el.textContent = total; });
  ['stAvg','s2Avg'].forEach(id => { const el = $('#'+id); if (el) el.textContent = a; });
  ['stHigh','s2High'].forEach(id => { const el = $('#'+id); if (el) el.textContent = hi; });
  ['stLow','s2Low'].forEach(id => { const el = $('#'+id); if (el) el.textContent = lo; });
  // Performance bars
  const buckets = { ex: 0, gd: 0, av: 0, lo: 0 };
  students.forEach(s => {
    if (s.marks >= 85) buckets.ex++;
    else if (s.marks >= 70) buckets.gd++;
    else if (s.marks >= 50) buckets.av++;
    else buckets.lo++;
  });
  const setBar = (id, val) => { const el = $('#'+id); if (el) el.style.width = (total ? (val/total*100) : 0) + '%'; };
  setBar('perfEx', buckets.ex);
  setBar('perfGd', buckets.gd);
  setBar('perfAv', buckets.av);
  setBar('perfLo', buckets.lo);
  // Dashboard recent students (last 5)
  const dashTable = $('#dashTable');
  if (dashTable) {
    const recent = [...students].slice(-5).reverse();
    dashTable.innerHTML = recent.map(s => `
      <tr>
        <td>#${String(s.id).padStart(4,'0')}</td>
        <td>${s.name}</td>
        <td>${s.course}</td>
        <td><strong>${s.marks}</strong></td>
        <td>${badgeFor(s.marks)}</td>
      </tr>`).join('') || `<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:24px;">No students yet</td></tr>`;
  }
  // Course stats
  const cs = $('#courseStats');
  if (cs) {
    cs.innerHTML = COURSES.map(c => {
      const list = students.filter(s => s.course === c);
      const pct = total ? Math.round(list.length / total * 100) : 0;
      return `<div class="perf-item">
        <span><strong>${c}</strong> — ${list.length} students (${pct}%)</span>
        <div class="bar"><div class="fill" style="width:${pct}%"></div></div>
      </div>`;
    }).join('');
  }
  // Gender stats
  const gs = $('#genderStats');
  if (gs) {
    const genders = ['Male', 'Female', 'Other'];
    gs.innerHTML = genders.map(g => {
      const n = students.filter(s => s.gender === g).length;
      const pct = total ? Math.round(n / total * 100) : 0;
      return `<div class="pct-card"><h4>${pct}%</h4><p>${g} · ${n}</p></div>`;
    }).join('');
  }
}
function badgeFor(marks) {
  if (marks >= 85) return `<span class="badge green">Excellent</span>`;
  if (marks >= 70) return `<span class="badge">Good</span>`;
  if (marks >= 50) return `<span class="badge amber">Average</span>`;
  return `<span class="badge red">Below</span>`;
}
/* ---------- Filter Population ---------- */
function populateCourseFilter() {
  const sel = $('#filterCourse');
  sel.innerHTML = '<option value="">All Courses</option>' + COURSES.map(c => `<option>${c}</option>`).join('');
}
/* ---------- Students Table ---------- */
function getFilteredStudents() {
  let list = [...students];
  const { search, course, gender, sort } = state.filters;
  if (search) {
    const q = search.toLowerCase();
    list = list.filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      String(s.id).includes(q)
    );
  }
  if (course) list = list.filter(s => s.course === course);
  if (gender) list = list.filter(s => s.gender === gender);
  if (sort === 'name')  list.sort((a,b) => a.name.localeCompare(b.name));
  if (sort === 'marks') list.sort((a,b) => b.marks - a.marks);
  return list;
}
function renderStudents() {
  const list = getFilteredStudents();
  const tbody = $('#studentsTable');
  const empty = $('#emptyState');
  if (!list.length) {
    tbody.innerHTML = '';
    empty.classList.remove('hidden');
    $('#pagination').innerHTML = '';
    return;
  }
  empty.classList.add('hidden');
  const totalPages = Math.max(1, Math.ceil(list.length / state.perPage));
  if (state.currentPage > totalPages) state.currentPage = totalPages;
  const start = (state.currentPage - 1) * state.perPage;
  const rows = list.slice(start, start + state.perPage);
  tbody.innerHTML = rows.map(s => `
    <tr>
      <td>#${String(s.id).padStart(4,'0')}</td>
      <td><strong>${s.name}</strong></td>
      <td>${s.age}</td>
      <td>${s.gender}</td>
      <td>${s.course}</td>
      <td><strong>${s.marks}</strong> ${badgeFor(s.marks)}</td>
      <td>${s.email}</td>
      <td>
        <div class="row-actions">
          <button class="act-btn view" title="View"  data-view="${s.id}"><i class="fa-solid fa-eye"></i></button>
          <button class="act-btn edit" title="Edit"  data-edit="${s.id}"><i class="fa-solid fa-pen"></i></button>
          <button class="act-btn del"  title="Delete" data-del="${s.id}"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    </tr>`).join('');
  renderPagination(totalPages);
}
function renderPagination(totalPages) {
  const p = $('#pagination');
  if (totalPages <= 1) { p.innerHTML = ''; return; }
  let html = `<button ${state.currentPage===1?'disabled':''} data-pg="prev"><i class="fa-solid fa-chevron-left"></i></button>`;
  for (let i = 1; i <= totalPages; i++) {
    html += `<button class="${state.currentPage===i?'active':''}" data-pg="${i}">${i}</button>`;
  }
  html += `<button ${state.currentPage===totalPages?'disabled':''} data-pg="next"><i class="fa-solid fa-chevron-right"></i></button>`;
  p.innerHTML = html;
}
$('#pagination').addEventListener('click', e => {
  const b = e.target.closest('button[data-pg]');
  if (!b) return;
  const v = b.dataset.pg;
  const totalPages = Math.max(1, Math.ceil(getFilteredStudents().length / state.perPage));
  if (v === 'prev') state.currentPage = Math.max(1, state.currentPage - 1);
  else if (v === 'next') state.currentPage = Math.min(totalPages, state.currentPage + 1);
  else state.currentPage = Number(v);
  renderStudents();
});
/* Filters events */
$('#studentsSearch').addEventListener('input', e => { state.filters.search = e.target.value; state.currentPage = 1; renderStudents(); });
$('#filterCourse').addEventListener('change', e => { state.filters.course = e.target.value; state.currentPage = 1; renderStudents(); });
$('#filterGender').addEventListener('change', e => { state.filters.gender = e.target.value; state.currentPage = 1; renderStudents(); });
$('#sortBy').addEventListener('change', e => { state.filters.sort = e.target.value; renderStudents(); });
$('#globalSearch').addEventListener('input', e => {
  state.filters.search = e.target.value;
  state.currentPage = 1;
  goTo('students');
  $('#studentsSearch').value = e.target.value;
  renderStudents();
});
$('#dashSearch').addEventListener('input', e => {
  state.filters.search = e.target.value;
  goTo('students');
  $('#studentsSearch').value = e.target.value;
  renderStudents();
});
/* Row actions */
$('#studentsTable').addEventListener('click', e => {
  const v = e.target.closest('[data-view]');
  const ed = e.target.closest('[data-edit]');
  const d = e.target.closest('[data-del]');
  if (v)  showDetails(Number(v.dataset.view));
  if (ed) editStudent(Number(ed.dataset.edit));
  if (d)  askDelete(Number(d.dataset.del));
});
/* ---------- Student Details ---------- */
function showDetails(id) {
  const s = students.find(x => x.id === id);
  if (!s) return;
  $('#profileCard').innerHTML = `
    <div class="avatar big">${initials(s.name)}</div>
    <div>
      <h2>${s.name}</h2>
      <p class="email">${s.email}</p>
      ${badgeFor(s.marks)}
    </div>
    <div class="details-grid">
      <div class="detail-item"><span>Student ID</span><strong>#${String(s.id).padStart(4,'0')}</strong></div>
      <div class="detail-item"><span>Age</span><strong>${s.age}</strong></div>
      <div class="detail-item"><span>Gender</span><strong>${s.gender}</strong></div>
      <div class="detail-item"><span>Course</span><strong>${s.course}</strong></div>
      <div class="detail-item"><span>Marks</span><strong>${s.marks} / 100</strong></div>
      <div class="detail-item"><span>Email</span><strong>${s.email}</strong></div>
    </div>
    <div class="profile-actions">
      <button class="btn primary ripple" onclick="editStudent(${s.id})"><i class="fa-solid fa-pen"></i> Edit</button>
      <button class="btn danger ripple" onclick="askDelete(${s.id})"><i class="fa-solid fa-trash"></i> Delete</button>
      <button class="btn ghost ripple" onclick="goTo('students')"><i class="fa-solid fa-arrow-left"></i> Back</button>
    </div>`;
  goTo('details');
}
window.showDetails = showDetails;
window.editStudent = editStudent;
window.askDelete = askDelete;
window.goTo = goTo;
/* ---------- Form (Add / Edit) ---------- */
function resetForm() {
  state.editingId = null;
  $('#studentForm').reset();
  $('#fId').value = '';
  $('#formTitle').innerHTML = '<i class="fa-solid fa-user-plus"></i> Add Student';
  $('#saveBtn').innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Save Student';
  $('#cancelEditBtn').classList.add('hidden');
  $$('.err').forEach(e => e.textContent = '');
}
$('#resetBtn').addEventListener('click', resetForm);
$('#cancelEditBtn').addEventListener('click', () => { resetForm(); goTo('students'); });
function editStudent(id) {
  const s = students.find(x => x.id === id);
  if (!s) return;
  state.editingId = id;
  $('#fId').value    = s.id;
  $('#fName').value  = s.name;
  $('#fAge').value   = s.age;
  $('#fGender').value= s.gender;
  $('#fCourse').value= s.course;
  $('#fMarks').value = s.marks;
  $('#fEmail').value = s.email;
  $('#formTitle').innerHTML = '<i class="fa-solid fa-pen"></i> Edit Student';
  $('#saveBtn').innerHTML = '<i class="fa-solid fa-check"></i> Update Student';
  $('#cancelEditBtn').classList.remove('hidden');
  goTo('add');
}
function validate(data) {
  const errs = {};
  if (!data.name || data.name.length < 2) errs.fName = 'Please enter a valid full name.';
  if (!data.age || data.age < 5 || data.age > 100) errs.fAge = 'Age must be between 5 and 100.';
  if (!data.gender) errs.fGender = 'Please select a gender.';
  if (!data.course) errs.fCourse = 'Please select a course.';
  if (data.marks === '' || isNaN(data.marks) || data.marks < 0 || data.marks > 100) errs.fMarks = 'Marks must be 0-100.';
  const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!data.email || !emailRx.test(data.email)) errs.fEmail = 'Please enter a valid email.';
  return errs;
}
$('#studentForm').addEventListener('submit', e => {
  e.preventDefault();
  const data = {
    name:   $('#fName').value.trim(),
    age:    Number($('#fAge').value),
    gender: $('#fGender').value,
    course: $('#fCourse').value,
    marks:  Number($('#fMarks').value),
    email:  $('#fEmail').value.trim(),
  };
  $$('.err').forEach(e => e.textContent = '');
  const errs = validate(data);
  if (Object.keys(errs).length) {
    Object.entries(errs).forEach(([k, v]) => {
      const el = document.querySelector(`.err[data-err="${k}"]`);
      if (el) el.textContent = v;
    });
    toast('Please fix the errors in the form', 'error');
    return;
  }
  if (state.editingId) {
    const idx = students.findIndex(s => s.id === state.editingId);
    students[idx] = { ...students[idx], ...data };
    toast('Student updated successfully', 'success');
  } else {
    students.push({ id: nextId++, ...data });
    toast('Student added successfully', 'success');
  }
  resetForm();
  renderAll();
  goTo('students');
});
/* ---------- Delete Confirm ---------- */
function askDelete(id) {
  state.pendingDeleteId = id;
  const s = students.find(x => x.id === id);
  $('#confirmText').textContent = `Delete "${s?.name}"? This action cannot be undone.`;
  $('#confirmModal').classList.remove('hidden');
}
$('#confirmNo').addEventListener('click', () => { $('#confirmModal').classList.add('hidden'); state.pendingDeleteId = null; });
$('#confirmYes').addEventListener('click', () => {
  if (state.pendingDeleteId != null) {
    students = students.filter(s => s.id !== state.pendingDeleteId);
    toast('Student deleted', 'success');
    state.pendingDeleteId = null;
    renderAll();
    if (state.page === 'details') goTo('students');
  }
  $('#confirmModal').classList.add('hidden');
});
/* Logout button in settings */
document.addEventListener('click', e => {
  if (e.target.closest('#logoutBtn2')) {
    if (confirm('Are you sure you want to logout?')) toast('Logged out successfully', 'info');
  }
});
/* ---------- Toast ---------- */
function toast(msg, type = 'success') {
  const icon = { success: 'fa-circle-check', error: 'fa-circle-xmark', info: 'fa-circle-info' }[type] || 'fa-circle-check';
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.innerHTML = `<i class="fa-solid ${icon}"></i><span>${msg}</span>`;
  $('#toastWrap').appendChild(el);
  setTimeout(() => { el.style.opacity = 0; el.style.transform = 'translateX(20px)'; el.style.transition = 'all .3s'; }, 2600);
  setTimeout(() => el.remove(), 3000);
}
