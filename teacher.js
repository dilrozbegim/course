let currentTeacher = null;

const EXTRA_COURSES = [
  { category: '💻 Dasturlash', courses: [
    { title: 'Python', link: 'pyth.html', src: 'Platforma', free: true },
    { title: 'HTML', link: 'coding.html', src: 'Platforma', free: true },
    { title: 'CSS', link: 'css.html', src: 'Platforma', free: true },
    { title: 'C#', link: 'csharp.html', src: 'Platforma', free: true },
    { title: 'C++', link: 'cplus.html', src: 'Platforma', free: true },
  ]},
  { category: '🧮 Matematika va Iqtisod', courses: [
    { title: 'Matematika', link: 'matematika.html', src: 'Platforma', free: true },
    { title: 'Iqtisod', link: 'iqtisod.html', src: 'Platforma', free: true },
  ]},
  { category: '🌍 Tillar', courses: [
    { title: 'Ingliz tili', link: 'ingliz.html', src: 'Platforma', free: true },
    { title: 'Rus tili', link: 'rus.html', src: 'Platforma', free: true },
    { title: 'Turk tili', link: 'turk.html', src: 'Platforma', free: true },
  ]},
  { category: '🧠 Boshqa yo\'nalishlar', courses: [
    { title: 'Psixologiya', link: 'text.html', src: 'Platforma', free: true },
  ]},
];

/* ── Auth check ── */
window.addEventListener('DOMContentLoaded', () => {
  currentTeacher = AppData.getCurrentUser();
  if (!currentTeacher || currentTeacher.role !== 'teacher') {
    if (!AppData.isDevMode()) { window.location.href = 'teacher-login.html'; return; }
    // Dev mode: create a dummy teacher
    currentTeacher = { firstName: 'Dev', lastName: 'Teacher', role: 'teacher', groups: ['CS-301'] };
  }

  document.getElementById('teacher-info').innerHTML =
    `👤 <strong style="color:#e2e8f0">${currentTeacher.firstName} ${currentTeacher.lastName}</strong><br>
     <span style="font-size:11px">${(currentTeacher.groups||[]).join(', ')}</span>`;

  initModuleSelect('mat-module');
  initModuleSelect('task-module');
  initGroupSelects();
  renderMaterials();
  renderTasks();
  renderStudents();
  renderSubmissions();
  renderTeacherCourses();
});

function doLogout() {
  AppData.logout();
  window.location.href = 'teacher-login.html';
}

/* ── Section switching ── */
function switchSection(id, btn) {
  document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('sec-' + id).classList.remove('hidden');
  if (btn) btn.classList.add('active');
  if (id === 'submissions') renderSubmissions();
  if (id === 'courses') renderTeacherCourses();
}

/* ── Module selects ── */
function initModuleSelect(id) {
  const sel = document.getElementById(id);
  if (!sel) return;
  sel.innerHTML = '';
  for (let i = 1; i <= 42; i++) {
    const opt = document.createElement('option');
    opt.value = i; opt.textContent = i + " - Bo'lim";
    sel.appendChild(opt);
  }
}

/* ── Group selects ── */
function initGroupSelects() {
  const teacherGroups = currentTeacher.groups || [];
  const tg = document.getElementById('task-group');
  if (tg) {
    tg.innerHTML = '';
    teacherGroups.forEach(g => {
      const o = document.createElement('option'); o.value = g; o.textContent = g;
      tg.appendChild(o);
    });
  }
  const sg = document.getElementById('group-select');
  if (sg) {
    teacherGroups.forEach(g => {
      const o = document.createElement('option'); o.value = g; o.textContent = g;
      sg.appendChild(o);
    });
  }
}

/* ── Rich Text Editor ── */
function execCmd(cmd, val) {
  document.getElementById('task-editor').focus();
  document.execCommand(cmd, false, val || null);
}
function insertDivider() {
  document.getElementById('task-editor').focus();
  document.execCommand('insertHTML', false, '<hr style="border:none;border-top:2px solid #dce3f0;margin:12px 0">');
}

let questionCount = 0;

function addTestQuestion() {
  questionCount++;
  const qId = 'q_' + Date.now() + '_' + questionCount;
  const html = `
  <div class="test-question" data-q="${questionCount}" data-correct="">
    <div class="tq-label">❓ Savol ${questionCount}</div>
    <div class="tq-text" contenteditable="true" placeholder="Savol matnini yozing..."></div>
    <div class="tq-options">
      <div class="tq-option">
        <span class="opt-letter">A</span>
        <span contenteditable="true" class="opt-text" data-opt="A" placeholder="Javob varianti A"></span>
        <label class="correct-label"><input type="radio" name="correct_${questionCount}" value="A" onchange="setCorrect(this,'${qId}')"> ✓ To'g'ri</label>
      </div>
      <div class="tq-option">
        <span class="opt-letter">B</span>
        <span contenteditable="true" class="opt-text" data-opt="B" placeholder="Javob varianti B"></span>
        <label class="correct-label"><input type="radio" name="correct_${questionCount}" value="B" onchange="setCorrect(this,'${qId}')"> ✓ To'g'ri</label>
      </div>
      <div class="tq-option">
        <span class="opt-letter">C</span>
        <span contenteditable="true" class="opt-text" data-opt="C" placeholder="Javob varianti C"></span>
        <label class="correct-label"><input type="radio" name="correct_${questionCount}" value="C" onchange="setCorrect(this,'${qId}')"> ✓ To'g'ri</label>
      </div>
      <div class="tq-option">
        <span class="opt-letter">D</span>
        <span contenteditable="true" class="opt-text" data-opt="D" placeholder="Javob varianti D"></span>
        <label class="correct-label"><input type="radio" name="correct_${questionCount}" value="D" onchange="setCorrect(this,'${qId}')"> ✓ To'g'ri</label>
      </div>
    </div>
    <div class="tq-hint" style="font-size:11px;color:#888;margin-top:6px">👆 Radiobutton orqali to'g'ri javobni belgilang (faqat siz ko'rasiz)</div>
  </div>`;
  const editor = document.getElementById('task-editor');
  editor.focus();
  document.execCommand('insertHTML', false, html);
}

function setCorrect(radio, qId) {
  const block = radio.closest('.test-question');
  if (block) block.setAttribute('data-correct', radio.value);
}

/* ── Serialize task content for storage ── */
function serializeTaskContent() {
  const editor = document.getElementById('task-editor');
  const questions = editor.querySelectorAll('.test-question');
  questions.forEach(q => {
    const selected = q.querySelector('input[type="radio"]:checked');
    if (selected) q.setAttribute('data-correct', selected.value);
    q.querySelectorAll('.tq-hint').forEach(h => h.remove());
    q.querySelectorAll('.correct-label').forEach(label => {
      label.style.display = 'none';
    });
  });
  return editor.innerHTML;
}

/* ── MATERIALS ── */
let materials = [];

function renderMaterials() {
  materials = AppData.getMaterials();
  const grid = document.getElementById('materials-grid');
  if (!grid) return;
  if (materials.length === 0) {
    grid.innerHTML = '<p style="color:#888;grid-column:1/-1;text-align:center;padding:30px">Hali material qo\'shilmagan.</p>';
    return;
  }
  grid.innerHTML = '';
  materials.forEach((m, i) => {
    grid.innerHTML += `
    <div class="card">
      <span class="badge">Bo'lim: ${m.module}</span>
      <h4 style="margin-top:10px">${m.title}</h4>
      <a href="${m.link}" target="_blank" style="font-size:13px;color:var(--navy-light);font-weight:600;text-decoration:none">📄 Ko'rish</a>
      <button onclick="deleteMaterial(${i})" style="display:block;margin-top:15px;background:#c0392b;color:white;border:none;padding:6px 12px;border-radius:6px;cursor:pointer;font-size:12px">O'chirish</button>
    </div>`;
  });
}

function addMaterial() {
  const title  = document.getElementById('mat-title').value.trim();
  const module = document.getElementById('mat-module').value;
  const link   = document.getElementById('mat-link').value.trim() || '#';
  if (!title) { alert("Mavzu nomini kiriting!"); return; }
  materials = AppData.getMaterials();
  materials.push({ title, module, link });
  AppData.saveMaterials(materials);
  document.getElementById('mat-title').value = '';
  document.getElementById('mat-link').value  = '';
  renderMaterials();
  alert("Material yuklandi!");
}

function deleteMaterial(i) {
  if (!confirm("O'chirilsinmi?")) return;
  materials = AppData.getMaterials();
  materials.splice(i, 1);
  AppData.saveMaterials(materials);
  renderMaterials();
}

/* ── TASKS ── */
function renderTasks() {
  const grid = document.getElementById('tasks-grid');
  if (!grid) return;
  const tasks = AppData.getTasks().filter(t => {
    const tg = currentTeacher.groups || [];
    return tg.includes(t.group);
  });
  if (tasks.length === 0) {
    grid.innerHTML = '<p style="color:#888;grid-column:1/-1;text-align:center;padding:30px">Hali topshiriq yuborilmagan.</p>';
    return;
  }
  grid.innerHTML = '';
  tasks.forEach(t => {
    const overdue = AppData.isOverdue(t);
    const subs = AppData.getSubmissions().filter(s => s.taskId === t.id);
    const students = getStudentsByGroup(t.group);
    const overdueCount = students.filter(s => {
      const key = (s.firstName + '_' + s.lastName).toLowerCase().replace(/\s+/g,'_');
      return !AppData.getSubmission(t.id, key) && overdue;
    }).length;
    const dueStr = new Date(t.dueDate).toLocaleDateString('uz-UZ');
    grid.innerHTML += `
    <div class="card" style="${overdue ? 'border-left-color:#e74c3c' : ''}">
      <div style="display:flex;justify-content:space-between;align-items:flex-start">
        <span class="badge">Guruh: ${t.group} · Bo'lim ${t.module || '—'}</span>
        ${overdue ? '<span style="font-size:11px;color:#e74c3c;font-weight:700">⏰ Muddat o\'tdi</span>' : '<span style="font-size:11px;color:#27ae60">✅ Faol</span>'}
      </div>
      <h4 style="margin-top:10px">${t.title}</h4>
      <p style="font-size:12px;color:#888;margin:6px 0">📅 Muddat: ${dueStr} · ${subs.length} ta javob · ${overdueCount} ta kechikkan</p>
      <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
        <button onclick="viewTask('${t.id}')" style="background:#2a4a8a;color:white;border:none;padding:6px 12px;border-radius:6px;cursor:pointer;font-size:12px">Ko'rish</button>
        <button onclick="deleteTeacherTask('${t.id}')" style="background:#c0392b;color:white;border:none;padding:6px 12px;border-radius:6px;cursor:pointer;font-size:12px">O'chirish</button>
      </div>
    </div>`;
  });
}

function addTask() {
  const group   = (document.getElementById('task-group')  || {}).value;
  const module  = (document.getElementById('task-module') || {}).value;
  const title   = (document.getElementById('task-title')  || {}).value.trim();
  const deadlineDays = (document.getElementById('task-deadline') || {}).value || '3';

  if (!group || !title) { alert("Guruh va topshiriq nomini kiriting!"); return; }

  const content = serializeTaskContent();

  AppData.addTask({ group, module, title, content, deadlineDays });
  document.getElementById('task-title').value = '';
  document.getElementById('task-editor').innerHTML = '';
  questionCount = 0;
  renderTasks();
  alert(`Topshiriq "${group}" guruhiga yuborildi!`);
}

function deleteTeacherTask(id) {
  if (!confirm("O'chirilsinmi?")) return;
  AppData.deleteTask(id);
  renderTasks();
}

function viewTask(id) {
  const task = AppData.getTasks().find(t => t.id === id);
  if (!task) return;
  const students = getStudentsByGroup(task.group);
  const overdue = AppData.isOverdue(task);
  let subRows = students.map(s => {
    const key = (s.firstName + '_' + s.lastName).toLowerCase().replace(/\s+/g,'_');
    const sub = AppData.getSubmission(id, key);
    const status = sub ? '✅ Topshirildi' : (overdue ? '🔴 Kechikdi' : '⏳ Kutilmoqda');
    const color  = sub ? '#27ae60' : (overdue ? '#e74c3c' : '#e67e22');
    return `<tr>
      <td>${s.firstName} ${s.lastName}</td>
      <td>${s.group}</td>
      <td style="color:${color};font-weight:600">${status}</td>
      <td>${sub ? `<button onclick="viewSubmission('${id}','${key}')" style="background:#2a4a8a;color:#fff;border:none;padding:4px 8px;border-radius:4px;cursor:pointer;font-size:11px">Ko'rish</button>` : '—'}</td>
    </tr>`;
  }).join('');
  if (!subRows) subRows = '<tr><td colspan="4" style="text-align:center;color:#888;padding:16px">Bu guruhda hali o\'quvchi yo\'q.</td></tr>';
  document.getElementById('modal-content').innerHTML = `
    <h3 style="font-family:'Playfair Display',serif;color:#0f1f3d;margin-bottom:6px">${task.title}</h3>
    <p style="font-size:13px;color:#888;margin-bottom:16px">Guruh: ${task.group} · Muddat: ${new Date(task.dueDate).toLocaleDateString()}</p>
    <div style="background:#f8fafc;border-radius:8px;padding:16px;margin-bottom:20px;max-height:300px;overflow-y:auto">${task.content}</div>
    <h4 style="color:#0f1f3d;margin-bottom:10px">O'quvchilar holati</h4>
    <table style="width:100%;border-collapse:collapse;font-size:13px">
      <thead><tr style="background:#f8fafc">
        <th style="padding:8px;text-align:left;border-bottom:1px solid #e2e8f0">Ism</th>
        <th style="padding:8px;text-align:left;border-bottom:1px solid #e2e8f0">Guruh</th>
        <th style="padding:8px;text-align:left;border-bottom:1px solid #e2e8f0">Holat</th>
        <th style="padding:8px;text-align:left;border-bottom:1px solid #e2e8f0">Javob</th>
      </tr></thead>
      <tbody>${subRows}</tbody>
    </table>
  `;
  document.getElementById('task-modal').classList.remove('hidden');
}

function viewSubmission(taskId, studentKey) {
  const sub = AppData.getSubmission(taskId, studentKey);
  const user = AppData.getUser(studentKey);
  if (!sub) return;
  document.getElementById('modal-content').innerHTML = `
    <h3 style="font-family:'Playfair Display',serif;color:#0f1f3d;margin-bottom:6px">
      ${user ? user.firstName + ' ' + user.lastName : studentKey} — Javob
    </h3>
    <p style="font-size:12px;color:#888;margin-bottom:16px">Topshirildi: ${new Date(sub.submittedAt).toLocaleString()}</p>
    <div style="background:#f8fafc;border-radius:8px;padding:16px;max-height:400px;overflow-y:auto;white-space:pre-wrap;font-size:14px">${sub.content}</div>
    <button onclick="document.getElementById('task-modal').classList.add('hidden')" style="margin-top:16px;padding:8px 20px;background:#0f1f3d;color:#fff;border:none;border-radius:8px;cursor:pointer">Yopish</button>
  `;
}

function closeTaskModal(e) {
  if (e.target.id === 'task-modal') document.getElementById('task-modal').classList.add('hidden');
}

/* ── STUDENTS ── */
function getStudentsByGroup(group) {
  const users = AppData.getUsers();
  return Object.values(users).filter(u => u.role === 'student' && (group === 'all' || u.group === group));
}

function renderStudents(filter) {
  const sel = document.getElementById('group-select');
  filter = filter || (sel ? sel.value : 'all');
  const teacherGroups = currentTeacher.groups || [];
  const tbody = document.getElementById('student-list');
  if (!tbody) return;
  const allStudents = Object.values(AppData.getUsers()).filter(u => {
    if (u.role !== 'student') return false;
    if (!teacherGroups.includes(u.group)) return false;
    if (filter !== 'all' && u.group !== filter) return false;
    return true;
  });
  if (allStudents.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:#888;padding:25px">Bu guruhda o'quvchi yo'q.</td></tr>`;
    return;
  }
  tbody.innerHTML = '';
  allStudents.forEach((s, i) => {
    tbody.innerHTML += `
    <tr>
      <td>${i+1}</td>
      <td>${s.firstName} ${s.lastName}</td>
      <td><span class="badge">${s.group || '—'}</span></td>
      <td style="font-size:12px;color:#888">${s.email || '—'}</td>
      <td><span style="font-size:11px;color:#27ae60;font-weight:600">✅ Ro'yxatdan o'tgan</span></td>
    </tr>`;
  });
}

function filterStudents() {
  const sel = document.getElementById('group-select');
  renderStudents(sel ? sel.value : 'all');
}

/* ── SUBMISSIONS ── */
function renderSubmissions() {
  const cont = document.getElementById('submissions-container');
  if (!cont) return;
  const teacherGroups = currentTeacher.groups || [];
  const tasks = AppData.getTasks().filter(t => teacherGroups.includes(t.group));
  if (tasks.length === 0) {
    cont.innerHTML = '<p style="color:#888;text-align:center;padding:40px">Hali topshiriq yuborilmagan.</p>';
    return;
  }
  let html = '';
  tasks.forEach(t => {
    const overdue = AppData.isOverdue(t);
    const students = getStudentsByGroup(t.group);
    html += `<div style="background:#fff;border-radius:12px;box-shadow:0 4px 20px rgba(15,31,61,.08);margin-bottom:20px;overflow:hidden">
      <div style="background:${overdue?'#e74c3c':'#0f1f3d'};padding:14px 20px;display:flex;justify-content:space-between;align-items:center">
        <div style="color:#fff">
          <div style="font-family:'Playfair Display',serif;font-weight:700">${t.title}</div>
          <div style="font-size:12px;opacity:.8">Guruh: ${t.group} · Muddat: ${new Date(t.dueDate).toLocaleDateString()}</div>
        </div>
        <span style="background:rgba(255,255,255,.15);color:#fff;padding:4px 10px;border-radius:20px;font-size:12px">${overdue?'⏰ Tugadi':'✅ Faol'}</span>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:13px">
        <thead><tr style="background:#f8fafc">
          <th style="padding:10px 20px;text-align:left;border-bottom:1px solid #e2e8f0">O'quvchi</th>
          <th style="padding:10px 20px;text-align:left;border-bottom:1px solid #e2e8f0">Guruh</th>
          <th style="padding:10px 20px;text-align:left;border-bottom:1px solid #e2e8f0">Holat</th>
          <th style="padding:10px 20px;text-align:left;border-bottom:1px solid #e2e8f0">Amal</th>
        </tr></thead>
        <tbody>`;
    if (students.length === 0) {
      html += `<tr><td colspan="4" style="padding:16px 20px;text-align:center;color:#888">Bu guruhda o'quvchi yo'q</td></tr>`;
    }
    students.forEach(s => {
      const key = (s.firstName+'_'+s.lastName).toLowerCase().replace(/\s+/g,'_');
      const sub = AppData.getSubmission(t.id, key);
      const status = sub ? '✅ Topshirildi' : (overdue ? '🔴 Kechikdi' : '⏳ Kutilmoqda');
      const color  = sub ? '#27ae60' : (overdue ? '#e74c3c' : '#e67e22');
      html += `<tr style="${!sub&&overdue?'background:#fff5f5':''}">
        <td style="padding:10px 20px">${s.firstName} ${s.lastName}</td>
        <td style="padding:10px 20px"><span class="badge">${s.group}</span></td>
        <td style="padding:10px 20px;color:${color};font-weight:600">${status}</td>
        <td style="padding:10px 20px">${sub?`<button onclick="viewSubmission('${t.id}','${key}')" style="background:#2a4a8a;color:#fff;border:none;padding:5px 10px;border-radius:6px;cursor:pointer;font-size:11px">Ko'rish</button>`:'—'}</td>
      </tr>`;
    });
    html += `</tbody></table></div>`;
  });
  cont.innerHTML = html;
}

/* ── ADDITIONAL COURSES ── */
function renderTeacherCourses() {
  const grid = document.getElementById('courses-grid-teacher');
  if (!grid) return;
  grid.innerHTML = EXTRA_COURSES.map(cat => `
    <div style="margin-bottom:28px">
      <div style="font-family:'Playfair Display',serif;font-size:18px;font-weight:700;color:#0f1f3d;margin-bottom:12px;padding-bottom:8px;border-bottom:2px solid #c9a84c;display:inline-block">${cat.category}</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px">
        ${cat.courses.map(c => `
          <a href="${c.link}" target="_blank" style="display:block;text-decoration:none;background:#fff;border:1.5px solid #e8edf7;border-radius:10px;padding:12px 14px;transition:all .2s;box-shadow:0 2px 8px rgba(26,45,90,.05);"
            onmouseover="this.style.borderColor='#4e7fff';this.style.transform='translateY(-2px)'" onmouseout="this.style.borderColor='#e8edf7';this.style.transform='none'">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:4px">
              <div style="font-size:14px;font-weight:600;color:#1a2340">${c.title}</div>
              <span style="font-size:10px;font-weight:700;padding:3px 8px;border-radius:20px;white-space:nowrap;flex-shrink:0;background:${c.free?'#d5f5e3':'#fef3c7'};color:${c.free?'#1a6b3c':'#92400e'}">${c.free?'Bepul':'Pullik'}</span>
            </div>
            <div style="font-size:12px;color:#8a97b5">📌 ${c.src}</div>
          </a>`).join('')}
      </div>
    </div>`).join('');
}

/* ── Clock ── */
function updateClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const hElem = document.getElementById('hours');
  const mElem = document.getElementById('minutes');
  if (hElem && hElem.innerText !== h) hElem.innerText = h;
  if (mElem && mElem.innerText !== m) mElem.innerText = m;
}
setInterval(updateClock, 1000);
updateClock();

/* ── Theme Switcher ── */
document.addEventListener('DOMContentLoaded', () => {
    const themeOpts = document.querySelectorAll('.theme-opt');
    const body = document.body;

    const savedBg = localStorage.getItem('user_bg_theme') || 'default';
    applyTheme(savedBg);

    themeOpts.forEach(opt => {
        opt.addEventListener('click', () => {
            const theme = opt.getAttribute('data-bg');
            themeOpts.forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
            applyTheme(theme);
            localStorage.setItem('user_bg_theme', theme);
        });
    });

    function applyTheme(themeName) {
        body.className = body.className.replace(/\bbg-\S+/g, '');
        body.classList.add('bg-' + themeName);
        const targetOpt = document.querySelector(`.theme-opt[data-bg="${themeName}"]`);
        if (targetOpt) {
            themeOpts.forEach(o => o.classList.remove('active'));
            targetOpt.classList.add('active');
        }
    }
});