/* material.js — Student materials page */

let currentUser = null;

const EXTRA_COURSES = [
  { category: '💻 Dasturlash', courses: [
    { title: 'Python — Boshlang\'ich', link: 'https://www.coursera.org/learn/python', src: 'Coursera', free: true },
    { title: 'JavaScript Asoslari', link: 'https://javascript.info/', src: 'javascript.info', free: true },
    { title: 'Web Dasturlash (HTML/CSS)', link: 'https://www.freecodecamp.org/', src: 'freeCodeCamp', free: true },
  ]},
  { category: '🧮 Matematika', courses: [
    { title: 'Chiziqli Algebra', link: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/', src: 'MIT OpenCourseWare', free: true },
    { title: 'Calculus 1', link: 'https://www.khanacademy.org/math/calculus-1', src: 'Khan Academy', free: true },
  ]},
  { category: '🔬 Fanlar', courses: [
    { title: 'Fizika — Mexanika', link: 'https://www.khanacademy.org/science/physics', src: 'Khan Academy', free: true },
    { title: 'Kimyo Asoslari', link: 'https://www.khanacademy.org/science/chemistry', src: 'Khan Academy', free: true },
  ]},
  { category: '🌍 Tillar', courses: [
    { title: 'Ingliz tili (Beginner)', link: 'https://www.duolingo.com/', src: 'Duolingo', free: true },
    { title: 'IELTS Tayyorgarlik', link: 'https://www.britishcouncil.org/exam/ielts/preparation', src: 'British Council', free: false },
  ]},
  { category: '🎨 Dizayn', courses: [
    { title: 'UI/UX Dizayn', link: 'https://www.figma.com/resources/learn-design/', src: 'Figma', free: true },
    { title: 'Grafik Dizayn', link: 'https://www.canva.com/learn/', src: 'Canva', free: true },
  ]},
  { category: '📊 Data Science', courses: [
    { title: 'Machine Learning', link: 'https://www.coursera.org/learn/machine-learning', src: 'Coursera', free: false },
    { title: 'Data Analysis bilan Python', link: 'https://www.kaggle.com/learn', src: 'Kaggle', free: true },
  ]},
];

function switchMatTab(tab, btn) {
  document.querySelectorAll('.mat-tab').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');
  ['materials', 'courses', 'tasks'].forEach(t => {
    const el = document.getElementById('tab-' + t);
    if (el) el.classList.toggle('hidden', t !== tab);
  });
  const stats = document.getElementById('stats-bar');
  if (stats) stats.style.display = tab === 'materials' ? 'flex' : 'none';
}

function renderMaterials() {
  const container = document.getElementById('materials-container');
  const emptyMsg  = document.getElementById('empty-msg');
  if (!container) return;
  const materials = AppData.getMaterials();
  const countEl = document.getElementById('total-count');
  if (countEl) countEl.textContent = materials.length;

  if (materials.length === 0) {
    container.innerHTML = '';
    if (emptyMsg) emptyMsg.style.display = 'block';
    return;
  }
  if (emptyMsg) emptyMsg.style.display = 'none';
  const byModule = groupByModule(materials);
  const modules  = Object.keys(byModule).map(Number).sort((a,b) => a-b);
  container.innerHTML = '';
  modules.forEach(mod => {
    const items = byModule[mod];
    const section = document.createElement('div');
    section.className = 'module-section';
    section.innerHTML = `
      <div class="module-header">
        <span class="module-badge">${mod}</span>
        <span class="module-title">${mod} - Bo'lim (Modul)</span>
        <span class="module-count">${items.length} ta material</span>
      </div>
      <div class="module-cards">
        ${items.map(m => `
          <div class="mat-card">
            <div class="mat-icon">📚</div>
            <div class="mat-info">
              <div class="mat-title">${m.title}</div>
              ${m.link && m.link !== '#'
                ? `<a href="${m.link}" target="_blank" class="mat-link-btn">Ko'rish →</a>`
                : `<span class="mat-no-link">Havola yo'q</span>`}
            </div>
          </div>`).join('')}
      </div>`;
    container.appendChild(section);
  });
}

function groupByModule(materials) {
  const map = {};
  materials.forEach(m => {
    const mod = parseInt(m.module);
    if (!map[mod]) map[mod] = [];
    map[mod].push(m);
  });
  return map;
}

function renderCourses() {
  const grid = document.getElementById('courses-grid');
  if (!grid) return;
  grid.innerHTML = EXTRA_COURSES.map(cat => `
    <div class="course-category">
      <div class="course-cat-title">${cat.category}</div>
      <div class="course-list">
        ${cat.courses.map(c => `
          <a href="${c.link}" target="_blank" class="course-card">
            <div class="course-card-top">
              <div class="course-title">${c.title}</div>
              <span class="course-badge ${c.free ? 'free' : 'paid'}">${c.free ? 'Bepul' : 'Pullik'}</span>
            </div>
            <div class="course-src">📌 ${c.src}</div>
          </a>`).join('')}
      </div>
    </div>`).join('');
}

/* ── Tasks with fixed test/text detection ── */
function renderMyTasks() {
  const cont = document.getElementById('tasks-container');
  if (!cont || !currentUser) return;
  const studentKey = localStorage.getItem('currentUser') || '';
  const tasks = AppData.getTasks().filter(t => t.group === currentUser.group);

  if (tasks.length === 0) {
    cont.innerHTML = '<div class="empty-state"><div class="empty-icon">📭</div><div class="empty-title">Hali topshiriq yo\'q</div><div class="empty-sub">O\'qituvchi topshiriq yuborishi kutilmoqda.</div></div>';
    return;
  }

  let overdueCount = 0;
  let html = '';
  tasks.forEach(t => {
    const status = AppData.getTaskStatus(t, studentKey);
    if (status === 'overdue') overdueCount++;
    const sub = AppData.getSubmission(t.id, studentKey);
    const daysLeft = Math.ceil((new Date(t.dueDate) - new Date()) / 86400000);

    // Detect test
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = t.content || '';
    const hasTest = tempDiv.querySelectorAll('.test-question').length > 0;

    const statusInfo = {
      submitted: { color:'#27ae60', bg:'#f0faf5', border:'#a8e6c1', label:'✅ Topshirildi' },
      overdue:   { color:'#e74c3c', bg:'#fff5f5', border:'#fcc2c2', label:'🔴 Kechikdi' },
      pending:   { color:'#e67e22', bg:'#fffbf0', border:'#ffe0a0', label:'⏳ Bajarilishi kerak' }
    }[status];

    let submitArea = '';
    if (status === 'pending') {
      if (hasTest) {
        submitArea = `
        <div style="margin-top:12px">
          <button onclick="openTaskTest('${t.id}')" style="padding:8px 20px;background:#0f1f3d;color:#fff;border:none;border-radius:8px;cursor:pointer;font-family:'Playfair Display',serif;font-weight:700">📝 Testni Boshlash</button>
        </div>`;
      } else {
        submitArea = `
        <div style="margin-top:12px">
          <textarea id="qt-${t.id}" placeholder="Javob yozing..." style="width:100%;padding:10px;border:1.5px solid #dce3ef;border-radius:8px;font-family:inherit;font-size:13px;min-height:80px;outline:none;resize:vertical"></textarea>
          <button onclick="quickSubmitText('${t.id}')" style="margin-top:8px;padding:8px 20px;background:#0f1f3d;color:#fff;border:none;border-radius:8px;cursor:pointer;font-family:'Playfair Display',serif;font-weight:700">📤 Topshirish</button>
        </div>`;
      }
    }

    html += `
    <div style="background:${statusInfo.bg};border:1.5px solid ${statusInfo.border};border-radius:12px;padding:18px;margin-bottom:14px">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px">
        <div>
          <div style="font-weight:700;color:#0f1f3d;margin-bottom:4px">${t.title}</div>
          <div style="font-size:12px;color:#888">Bo'lim ${t.module || '—'} · Muddat: ${new Date(t.dueDate).toLocaleDateString()}${status==='pending'?' ('+daysLeft+' kun qoldi)':''} ${hasTest?'· 📝 Test':''}</div>
        </div>
        <span style="color:${statusInfo.color};font-weight:700;font-size:13px;white-space:nowrap">${statusInfo.label}</span>
      </div>
      ${sub ? `<div style="margin-top:10px;padding:10px;background:rgba(255,255,255,.7);border-radius:8px;font-size:13px;white-space:pre-wrap"><strong>Javobingiz:</strong><br>${sub.content}</div>` : ''}
      ${submitArea}
    </div>`;
  });

  cont.innerHTML = html;
  const oc = document.getElementById('overdue-count');
  if (oc) oc.textContent = overdueCount;
  const tc = document.getElementById('task-count');
  if (tc) tc.textContent = tasks.length;
}

function quickSubmitText(taskId) {
  const ta = document.getElementById('qt-' + taskId);
  if (!ta || !ta.value.trim()) { alert("Javob bo'sh bo'lmasin!"); return; }
  const studentKey = localStorage.getItem('currentUser') || '';
  AppData.submitTask(taskId, studentKey, ta.value.trim());
  alert("Topshirildi!");
  renderMyTasks();
}

/* ── Open test in modal ── */
function openTaskTest(taskId) {
  const task = AppData.getTasks().find(t => t.id === taskId);
  if (!task) return;

  const div = document.createElement('div');
  div.innerHTML = task.content || '';

  let qIndex = 0;
  div.querySelectorAll('.test-question').forEach((q, qi) => {
    qIndex = qi + 1;
    const correct = q.getAttribute('data-correct') || '';
    q.querySelectorAll('.tq-option').forEach((opt, oi) => {
      const letter = ['A','B','C','D'][oi];
      const oldLabel = opt.querySelector('.correct-label');
      if (oldLabel) oldLabel.remove();
      const optText = opt.querySelector('.opt-text');
      if (optText) optText.removeAttribute('contenteditable');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = `mat_q_${taskId}_${qi}`;
      radio.value = letter;
      radio.style.cssText = 'width:16px;height:16px;accent-color:#2a4a8a;cursor:pointer;margin-left:8px;';
      opt.appendChild(radio);
    });
    const hint = q.querySelector('.tq-hint');
    if (hint) hint.remove();
  });

  const totalQ = qIndex;
  const modal = document.getElementById('task-test-modal');
  const content = document.getElementById('task-test-modal-content');
  content.innerHTML = `
    <h3 style="font-family:'Playfair Display',serif;color:#0f1f3d;margin-bottom:6px">${task.title}</h3>
    <p style="font-size:13px;color:#888;margin-bottom:16px">Har bir savol uchun javob variantini tanlang</p>
    <div class="task-readonly" style="background:#f8fafc;border-radius:8px;padding:14px;margin-bottom:16px;max-height:400px;overflow-y:auto;font-size:13px;line-height:1.7">
      ${div.innerHTML}
    </div>
    <button onclick="submitMatTest('${taskId}', ${totalQ})" style="padding:12px 28px;background:#0f1f3d;color:#fff;border:none;border-radius:10px;font-family:'Playfair Display',serif;font-weight:700;font-size:15px;cursor:pointer;width:100%">📤 Javoblarni Topshirish</button>
  `;
  modal.style.display = 'flex';
}

function submitMatTest(taskId, totalQ) {
  const modal = document.getElementById('task-test-modal');
  const task = AppData.getTasks().find(t => t.id === taskId);
  if (!task) return;

  const div = document.createElement('div');
  div.innerHTML = task.content || '';
  const questions = div.querySelectorAll('.test-question');

  let results = [];
  let allAnswered = true;

  questions.forEach((q, qi) => {
    const correct = q.getAttribute('data-correct');
    const selected = modal.querySelector(`input[name="mat_q_${taskId}_${qi}"]:checked`);
    if (!selected) { allAnswered = false; return; }
    results.push({ q: qi+1, selected: selected.value, correct, isCorrect: selected.value === correct });
  });

  if (!allAnswered) { alert("Iltimos, barcha savollarga javob bering!"); return; }

  const correctCount = results.filter(r => r.isCorrect).length;
  const pct = Math.round((correctCount/results.length)*100);

  const summary = `📊 Test natijasi:\nUmumiy: ${results.length} ta\n✅ To'g'ri: ${correctCount} ta\n❌ Noto'g'ri: ${results.length-correctCount} ta\n📈 Natija: ${pct}%`;
  const content = `Avtomatlashtirilgan Test Natijasi:\nUmumiy savollar: ${results.length}\nTo'g'ri javoblar: ${correctCount}\nNoto'g'ri javoblar: ${results.length-correctCount}\nO'zlashtirish foizi: ${pct}%\n\nBatafsil:\n${results.map(r=>`Savol ${r.q}: ${r.selected} (${r.isCorrect?'✅':'❌'})`).join('\n')}`;

  const studentKey = localStorage.getItem('currentUser') || '';
  AppData.submitTask(taskId, studentKey, content);
  modal.style.display = 'none';
  alert(summary);
  renderMyTasks();
}

function searchMaterials() {
  const query = (document.getElementById('search-input').value || '').toLowerCase().trim();
  const all = AppData.getMaterials();
  const filtered = query ? all.filter(m => m.title.toLowerCase().includes(query) || String(m.module).includes(query)) : all;
  const container = document.getElementById('materials-container');
  const emptyMsg = document.getElementById('empty-msg');
  if (!container) return;
  if (filtered.length === 0) {
    container.innerHTML = '<p style="text-align:center;color:#888;padding:40px">Hech narsa topilmadi.</p>';
    if (emptyMsg) emptyMsg.style.display = 'none';
    return;
  }
  if (emptyMsg) emptyMsg.style.display = 'none';
  const byModule = groupByModule(filtered);
  const modules = Object.keys(byModule).map(Number).sort((a,b) => a-b);
  container.innerHTML = '';
  modules.forEach(mod => {
    const items = byModule[mod];
    const section = document.createElement('div');
    section.className = 'module-section';
    section.innerHTML = `
      <div class="module-header">
        <span class="module-badge">${mod}</span>
        <span class="module-title">${mod} - Bo'lim</span>
        <span class="module-count">${items.length} ta</span>
      </div>
      <div class="module-cards">
        ${items.map(m => `
          <div class="mat-card"><div class="mat-icon">📚</div>
          <div class="mat-info"><div class="mat-title">${m.title}</div>
          ${m.link&&m.link!=='#'?`<a href="${m.link}" target="_blank" class="mat-link-btn">Ko'rish →</a>`:`<span class="mat-no-link">Havola yo'q</span>`}
          </div></div>`).join('')}
      </div>`;
    container.appendChild(section);
  });
}

function goBack() { window.location.href = 'bolim.html'; }

window.addEventListener('storage', e => {
  if (e.key === 'renessans_materials') renderMaterials();
});

window.onload = () => {
  currentUser = AppData.getCurrentUser();
  if (!currentUser || currentUser.role !== 'student') {
    if (!AppData.isDevMode()) { window.location.href = 'mustaqil.html'; return; }
    currentUser = { firstName: 'Dev', lastName: 'Student', role: 'student', group: 'CS-301' };
  }
  renderMaterials();
  renderCourses();
  renderMyTasks();
  const si = document.getElementById('search-input');
  if (si) si.addEventListener('input', searchMaterials);
};