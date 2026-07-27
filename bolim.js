/* bolim.js — Student independent study schedule */

const DAYS_MAP = {
  'Dushanba':1,'Seshanba':2,'Chorshanba':3,'Payshanba':4,
  'Juma':5,'Shanba':6,'Yakshanba':0
};
const DAYS_UZ    = ['Yakshanba','Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba'];
const MONTHS_SHORT = ['Yan','Fev','Mar','Apr','May','Iyn','Iyl','Avg','Sen','Okt','Noy','Dek'];
const MONTH_META = {
  8:{season:'sa',ico:'🍂',name:'Sentabr'},9:{season:'sa',ico:'🍄',name:'Oktyabr'},
  10:{season:'sa',ico:'☔️',name:'Noyabr'},11:{season:'sw',ico:'❄️',name:'Dekabr'},
  0:{season:'sw',ico:'⛄',name:'Yanvar'},1:{season:'sw',ico:'🌨️',name:'Fevral'},
  2:{season:'sp',ico:'🌸',name:'Mart'},3:{season:'sp',ico:'🌷',name:'Aprel'},
  4:{season:'sp',ico:'🍀',name:'May'},5:{season:'su',ico:'☀️',name:'Iyun'}
};

const ROW1 = [
  {num:'01',name:'Dushanba',desc:'Haftani kuchli boshlang.',bg:'#fdf0e8',nc:'#c4602a',tc:'#5a2e10',pin:'#e06030'},
  {num:'02',name:'Seshanba',desc:'Hafta o\'rtasi — faol davr.',bg:'#ede9fc',nc:'#6040c4',tc:'#2a1a5a',pin:'#7b62e8'},
  {num:'03',name:'Chorshanba',desc:'Diqqatni jamlang.',bg:'#e6f4f0',nc:'#1a7a5a',tc:'#0e2e20',pin:'#2aaa80'},
];
const ROW2 = [
  {num:'04',name:'Payshanba',desc:'Energiya bilan davom eting.',bg:'#fdecea',nc:'#b83030',tc:'#4a1010',pin:'#e04848'},
  {num:'05',name:'Juma',desc:'Haftani samarali yakunlang.',bg:'#fbeaf0',nc:'#9a3060',tc:'#4a1030',pin:'#c84878'},
  {num:'06',name:'Shanba',desc:'Tinch muhitda mutolaa.',bg:'#e8eefb',nc:'#2a50c4',tc:'#101e5a',pin:'#4a70e0'},
];
const ROTS1 = [-2.5,1.5,-1];
const ROTS2 = [2,-1.5,1];

let selectedDayName = null;
let currentUser = null;

document.addEventListener('DOMContentLoaded', () => {
  currentUser = AppData.getCurrentUser();
  if (!currentUser || currentUser.role !== 'student') {
    if (!AppData.isDevMode()) { window.location.href = 'mustaqil.html'; return; }
    currentUser = { firstName: 'Dev', lastName: 'Student', role: 'student', group: 'CS-301' };
  }

  const savedDay = localStorage.getItem('mustaqil_day_' + getCurrentUserKey());
  if (savedDay) {
    selectedDayName = savedDay;
    buildTable(true);
    return;
  }

  const row1El = document.getElementById('row1');
  const row2El = document.getElementById('row2');
  if (row1El && row2El) {
    ROW1.forEach((d,i) => row1El.appendChild(buildNote(d, ROTS1[i])));
    ROW2.forEach((d,i) => row2El.appendChild(buildNote(d, ROTS2[i])));
  }
  setTimeout(drawThreads, 100);
});

function getCurrentUserKey() {
  return localStorage.getItem('currentUser') || 'guest';
}

function buildNote(d, rot) {
  const note = document.createElement('div');
  note.className = 'note';
  note.style.cssText = `background:${d.bg};transform:rotate(${rot}deg)`;
  note.innerHTML = `
    <div class="pin" style="background:${d.pin}"></div>
    <div class="note-num" style="color:${d.nc}">${d.num}</div>
    <div class="note-day" style="color:${d.tc}">${d.name}</div>
    <div class="note-desc" style="color:${d.tc}">${d.desc}</div>
    <div class="note-check">
      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
        <path d="M2 5l2.2 2.2L8 2.5" stroke="${d.tc}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </div>`;
  note.addEventListener('click', () => {
    document.querySelectorAll('.note').forEach(n => n.classList.remove('selected'));
    note.classList.add('selected');
    selectedDayName = d.name;
    const sv = document.getElementById('sel-val');
    const cb = document.getElementById('confirm-btn');
    if (sv) { sv.textContent = d.name; sv.style.color = d.nc; }
    if (cb) { cb.disabled = false; cb.classList.add('active'); }
  });
  return note;
}

function drawThreads() {
  const svg = document.getElementById('thread-svg');
  if (!svg) return;
  const notes = document.querySelectorAll('.note');
  svg.innerHTML = '';
  notes.forEach(n => {
    const pin = n.querySelector('.pin');
    if (!pin) return;
    const pr = pin.getBoundingClientRect();
    const br = svg.getBoundingClientRect();
    const x = pr.left - br.left + pr.width/2;
    const y = pr.top - br.top;
    const line = document.createElementNS('http://www.w3.org/2000/svg','line');
    line.setAttribute('x1', x); line.setAttribute('y1', Math.max(0,y-10));
    line.setAttribute('x2', x); line.setAttribute('y2', 0);
    line.setAttribute('stroke','#c9a84c'); line.setAttribute('stroke-width','1.5');
    line.setAttribute('stroke-dasharray','3,3'); line.setAttribute('opacity','0.5');
    svg.appendChild(line);
  });
}

function buildTable(skipSave) {
  if (!selectedDayName) return;
  if (!skipSave) {
    localStorage.setItem('mustaqil_day_' + getCurrentUserKey(), selectedDayName);
  }

  const dayIndex = DAYS_MAP[selectedDayName];
  const sessions = [];
  let d = getFirstDate(dayIndex);
  for (let i = 1; i <= 42; i++) {
    sessions.push({ num: i, date: new Date(d), month: d.getMonth() });
    d.setDate(d.getDate() + 7);
  }

  const monthOrder = [8,9,10,11,0,1,2,3,4,5];
  const byMonth = {};
  sessions.forEach(s => {
    if (!byMonth[s.month]) byMonth[s.month] = [];
    byMonth[s.month].push(s);
  });

  const noteColors = [
    {bg:'#fdf0e8',nc:'#c4602a',tc:'#5a2e10',pin:'#e06030'},
    {bg:'#ede9fc',nc:'#6040c4',tc:'#2a1a5a',pin:'#7b62e8'},
    {bg:'#e6f4f0',nc:'#1a7a5a',tc:'#0e2e20',pin:'#2aaa80'},
    {bg:'#fdecea',nc:'#b83030',tc:'#4a1010',pin:'#e04848'},
    {bg:'#fbeaf0',nc:'#9a3060',tc:'#4a1030',pin:'#c84878'},
    {bg:'#e8eefb',nc:'#2a50c4',tc:'#101e5a',pin:'#4a70e0'}
  ];

  let html = `
    <div class="page-label">Tasdiqlangan Jadval</div>
    <div class="page-title">Mustaqil ish jadvali</div>
    <div class="page-sub" style="margin-bottom:20px">
      Har ${DAYS_UZ[dayIndex]} kuni · 2025/26-o'quv yili
      <button onclick="changeDay()" style="margin-left:16px;padding:4px 14px;border-radius:20px;border:1.5px solid #abababff;background:rgba(255,255,255,0.8);font-family:inherit;font-size:13px;cursor:pointer;color:#888">🔄 Kunni o'zgartirish</button>
    </div>
    <div class="schedule-board">
  `;

  monthOrder.forEach(mIdx => {
    const list = byMonth[mIdx];
    if (!list) return;
    const meta = MONTH_META[mIdx];
    html += `
    <div class="month-group ${meta.season}">
      <div class="month-label"><span class="mico">${meta.ico}</span>${meta.name}</div>
      <div class="mini-notes-grid">`;

    list.forEach(s => {
      const dateStr = s.date.getDate() + ' ' + MONTHS_SHORT[s.date.getMonth()];
      const savedMaterials = AppData.getMaterials();
      const moduleMaterials = savedMaterials.filter(m => parseInt(m.module) === s.num);
      const tasks = getTasksForSession(s.num);
      const rot = (Math.random()*4-2).toFixed(1);
      const color = noteColors[(s.num-1) % noteColors.length];
      const overdueTask = tasks.find(t => AppData.getTaskStatus(t, getCurrentUserKey()) === 'overdue');
      const borderStyle = overdueTask ? 'border: 2.5px solid #e74c3c !important;' : '';

      html += `
        <div class="mini-note" style="background:${color.bg};transform:rotate(${rot}deg);${borderStyle}" onclick="openSession(${s.num}, '${dateStr}')">
          <div class="pin" style="background:${color.pin}"></div>
          <div class="mn-num" style="color:${color.nc}">${s.num}</div>
          <div class="mn-date" style="color:${color.tc}">${dateStr}</div>
          ${overdueTask ? '<div style="font-size:10px;color:#e74c3c;font-weight:700;margin-top:2px">⏰ Kechikdi</div>' : ''}
          ${tasks.length > 0 && !overdueTask ? `<div style="font-size:10px;color:#2a50c4;font-weight:700;margin-top:2px">📝 ${tasks.length} topshiriq</div>` : ''}
          ${moduleMaterials.length > 0 ? `<div style="font-size:10px;color:#1a7a5a;font-weight:700;margin-top:1px">📚 ${moduleMaterials.length} material</div>` : ''}
        </div>`;
    });
    html += `</div></div>`;
  });

  html += `</div>`;
  html += `<div style="text-align:center;margin:20px 0">
    <a href="material.html" style="display:inline-block;padding:12px 28px;background:linear-gradient(135deg,#0f1f3d,#2a4a8a);color:#fff;border-radius:10px;text-decoration:none;font-family:'Playfair Display',serif;font-weight:700;font-size:14px">
      📚 Barcha materiallar &rarr;
    </a>
  </div>`;

  document.getElementById('notebook').innerHTML = html;
  if (document.querySelector('.board')) document.querySelector('.board').style.display = 'none';
  if (document.querySelector('.bottom')) document.querySelector('.bottom').style.display = 'none';
  document.querySelectorAll('.page > .page-label, .page > .page-title, .page > .page-sub').forEach(el => el.style.display = 'none');
  document.getElementById('step-table').style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function getTasksForSession(moduleNum) {
  if (!currentUser) return [];
  return AppData.getTasks().filter(t =>
    t.group === currentUser.group && parseInt(t.module) === moduleNum
  );
}

function changeDay() {
  if (!confirm("Kunni o'zgartirishni xohlaysizmi?")) return;
  localStorage.removeItem('mustaqil_day_' + getCurrentUserKey());
  window.location.reload();
}

/* ── Open session modal ── */
function openSession(moduleNum, dateStr) {
  const materials = AppData.getMaterials().filter(m => parseInt(m.module) === moduleNum);
  const tasks = getTasksForSession(moduleNum);
  const studentKey = getCurrentUserKey();

  let matHtml = materials.length > 0
    ? materials.map(m => `<a href="${m.link}" target="_blank" class="sess-mat-link">📚 ${m.title}</a>`).join('')
    : '<p style="color:#aaa;font-size:13px">Hali material yuklanmagan.</p>';

  let taskHtml = '';
  if (tasks.length === 0) {
    taskHtml = '<p style="color:#aaa;font-size:13px">Bu bo\'lim uchun topshiriq yo\'q.</p>';
  } else {
    tasks.forEach(t => {
      const status = AppData.getTaskStatus(t, studentKey);
      const sub = AppData.getSubmission(t.id, studentKey);
      const statusBadge = {
        submitted: '<span style="color:#27ae60;font-weight:700">✅ Topshirildi</span>',
        overdue:   '<span style="color:#e74c3c;font-weight:700">🔴 Kechikdi (bajarilmadi)</span>',
        pending:   '<span style="color:#e67e22;font-weight:700">⏳ Topshirish kerak</span>'
      }[status];
      const daysLeft = Math.ceil((new Date(t.dueDate) - new Date()) / 86400000);

      // Detect if task has test questions
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = t.content || '';
      const hasTest = tempDiv.querySelectorAll('.test-question').length > 0;

      // Build submit area: test = radio select only; text = textarea
      let submitArea = '';
      if (status !== 'submitted' && status !== 'overdue') {
        if (hasTest) {
          submitArea = `
          <div class="stc-submit">
            <div class="sub-label">Har bir savol uchun javob variantini tanlang:</div>
            <div style="font-size:12px;color:#888;margin-bottom:10px">Barcha savollarni bajarib, "Topshirish" tugmasini bosing.</div>
            <button class="sub-btn" onclick="submitTestAnswer('${t.id}', this)">📤 Javoblarni Topshirish</button>
          </div>`;
        } else {
          submitArea = `
          <div class="stc-submit">
            <div class="sub-label">Javobingizni yozing:</div>
            <textarea class="sub-textarea" id="sub-${t.id}" placeholder="Bu yerda javob yoki izoh yozing..."></textarea>
            <button class="sub-btn" onclick="submitTextAnswer('${t.id}')">📤 Topshirish</button>
          </div>`;
        }
      }

      // Render task content — make test radios clickable for students (hide correct-label)
      const studentContent = renderTaskForStudent(t.content, t.id);

      taskHtml += `
      <div class="sess-task-card ${status}" data-task-id="${t.id}">
        <div class="stc-header">
          <div>
            <div class="stc-title">${t.title}</div>
            <div class="stc-meta">${statusBadge} · ${status === 'pending' ? daysLeft + ' kun qoldi' : 'Muddat: ' + new Date(t.dueDate).toLocaleDateString()}</div>
          </div>
          <button class="stc-toggle" onclick="toggleTask(this)">Ko'rish ▼</button>
        </div>
        <div class="stc-body hidden">
          <div class="stc-content task-readonly">${studentContent}</div>
          ${submitArea}
          ${status === 'submitted' ? `<div class="stc-submitted-answer"><strong>Sizning javobingiz:</strong><div style="margin-top:8px;white-space:pre-wrap;font-size:13px">${sub.content}</div></div>` : ''}
        </div>
      </div>`;
    });
  }

  let modal = document.getElementById('session-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'session-modal';
    modal.className = 'sess-modal-overlay';
    modal.onclick = e => { if (e.target === modal) modal.classList.add('hidden'); };
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div class="sess-modal-box">
      <button class="sess-close" onclick="document.getElementById('session-modal').classList.add('hidden')">✕</button>
      <div class="sess-header">
        <div class="sess-num">${moduleNum}</div>
        <div><div class="sess-title">${moduleNum}-bo'lim</div><div class="sess-date">${dateStr}</div></div>
      </div>
      <div class="sess-section">
        <div class="sess-section-title">📚 Materiallar</div>
        <div class="sess-mats">${matHtml}</div>
      </div>
      <div class="sess-section">
        <div class="sess-section-title">📝 Topshiriqlar</div>
        ${taskHtml}
      </div>
    </div>`;
  modal.classList.remove('hidden');
}

/* ── Render task for student: hide correct labels, make radios student-selectable ── */
function renderTaskForStudent(content, taskId) {
  if (!content) return '';
  const div = document.createElement('div');
  div.innerHTML = content;

  // Add task-readonly class to hide correct-label via CSS
  div.classList.add('task-readonly');

  let qIndex = 0;
  div.querySelectorAll('.test-question').forEach((q, qi) => {
    qIndex = qi + 1;
    const correct = q.getAttribute('data-correct') || '';
    q.setAttribute('data-correct', correct); // preserve for submission

    // Make labels for student: just option selection, no "correct" indicator
    q.querySelectorAll('.tq-option').forEach((opt, oi) => {
      const letter = ['A','B','C','D'][oi];
      // Replace teacher correct-label with student radio
      const oldLabel = opt.querySelector('.correct-label');
      if (oldLabel) oldLabel.remove();
      const optText = opt.querySelector('.opt-text');
      if (optText) optText.removeAttribute('contenteditable');

      // Add student radio
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = `student_q_${taskId}_${qi}`;
      radio.value = letter;
      radio.style.cssText = 'width:16px;height:16px;accent-color:#2a4a8a;cursor:pointer;margin-left:8px;';
      opt.appendChild(radio);
    });

    // Remove hint
    const hint = q.querySelector('.tq-hint');
    if (hint) hint.remove();
  });

  return div.innerHTML;
}

/* ── Submit test (radio-based) ── */
function submitTestAnswer(taskId, btn) {
  const modalBox = btn.closest('.sess-modal-box');
  const questions = modalBox.querySelectorAll(`.test-question`);
  if (questions.length === 0) { alert("Topshiriq topilmadi!"); return; }

  let results = [];
  let allAnswered = true;
  questions.forEach((q, qi) => {
    const selected = q.querySelector(`input[type="radio"][name*="${taskId}_${qi}"]:checked`);
    if (!selected) { allAnswered = false; return; }
    const correct = q.getAttribute('data-correct');
    results.push({ q: qi+1, selected: selected.value, correct, isCorrect: selected.value === correct });
  });

  if (!allAnswered) { alert("Iltimos, barcha savollarga javob bering!"); return; }

  const total = results.length;
  const correctCount = results.filter(r => r.isCorrect).length;
  const pct = Math.round((correctCount/total)*100);

  const summary = `📊 Test natijasi:\nUmumiy: ${total} ta\n✅ To'g'ri: ${correctCount} ta\n❌ Noto'g'ri: ${total-correctCount} ta\n📈 Natija: ${pct}%`;
  const content = `Avtomatlashtirilgan Test Natijasi:\nUmumiy savollar: ${total}\nTo'g'ri javoblar: ${correctCount}\nNoto'g'ri javoblar: ${total-correctCount}\nO'zlashtirish foizi: ${pct}%\n\nBatafsil:\n${results.map(r=>`Savol ${r.q}: ${r.selected} (${r.isCorrect?'✅':'❌'})`).join('\n')}`;

  AppData.submitTask(taskId, getCurrentUserKey(), content);
  alert(summary);
  document.getElementById('session-modal').classList.add('hidden');
  buildTable(true);
}

/* ── Submit text answer ── */
function submitTextAnswer(taskId) {
  const textarea = document.getElementById('sub-' + taskId);
  const content = textarea ? textarea.value.trim() : '';
  if (!content) { alert("Javob bo'sh bo'lmasin!"); return; }
  AppData.submitTask(taskId, getCurrentUserKey(), content);
  alert("Javob muvaffaqiyatli topshirildi!");
  document.getElementById('session-modal').classList.add('hidden');
  buildTable(true);
}

/* Legacy alias */
function submitAnswer(taskId) { submitTextAnswer(taskId); }

function toggleTask(btn) {
  const body = btn.closest('.sess-task-card').querySelector('.stc-body');
  body.classList.toggle('hidden');
  btn.textContent = body.classList.contains('hidden') ? 'Ko\'rish ▼' : 'Yopish ▲';
}

function getFirstDate(dayIndex) {
  const d = new Date('2025-09-01');
  while (d.getDay() !== dayIndex) d.setDate(d.getDate() + 1);
  return d;
}

function goBack() { changeDay(); }


document.addEventListener('DOMContentLoaded', () => {
    const themeOpts = document.querySelectorAll('.theme-opt');
    const body = document.body;

    // 1. Avval saqlangan fonni tekshirish
    const savedBg = localStorage.getItem('user_bg_theme') || 'default';
    applyTheme(savedBg);

    // 2. Klik hodisasini tutish
    themeOpts.forEach(opt => {
        opt.addEventListener('click', () => {
            const theme = opt.getAttribute('data-bg');
            
            // Aktiv klassni yangilash
            themeOpts.forEach(o => o.classList.remove('active'));
            opt.classList.add('active');

            // Fonni qo'llash va saqlash
            applyTheme(theme);
            localStorage.setItem('user_bg_theme', theme);
        });
    });

    function applyTheme(themeName) {
        // Eski fon klaslarini o'chirish
        body.className = body.className.replace(/\bbg-\S+/g, '');
        // Yangisini qo'shish
        body.classList.add('bg-' + themeName);
        
        // Agar tanlangan fon bo'lsa, tugmani aktiv qilish
        const targetOpt = document.querySelector(`.theme-opt[data-bg="${themeName}"]`);
        if (targetOpt) {
            themeOpts.forEach(o => o.classList.remove('active'));
            targetOpt.classList.add('active');
        }
    }
});



async function getAIResponse(userInput) {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer SIZNING_API_KALITINGIZ'
        },
        body: JSON.stringify({
            model: "gpt-3.5-turbo",
            messages: [{role: "user", content: userInput}]
        })
    });
    const data = await response.json();
    return data.choices[0].message.content;
}


/* ── AI Chat Logic ── */
async function sendChatMessage() {
    const input = document.getElementById('chat-input');
    const lang = document.getElementById('chat-lang').value;
    const messagesDiv = document.getElementById('chat-messages');
    const msg = input.value.trim();

    if (!msg) return;

    // 1. Foydalanuvchi xabarini chiqarish
    messagesDiv.innerHTML += `<div class="user-msg" style="background:#0f4165; color:white; padding:8px 12px; border-radius:10px; margin-bottom:10px; align-self:flex-end; text-align:right;">${msg}</div>`;
    input.value = '';
    messagesDiv.scrollTop = messagesDiv.scrollHeight;

    // 2. Yuklanmoqda stili
    const typingId = 'typing-' + Date.now();
    messagesDiv.innerHTML += `<div id="${typingId}" class="bot-msg" style="background:#e1f5fe; padding:8px 12px; border-radius:10px; margin-bottom:10px; font-style:italic;">O'ylayapman...</div>`;

    try {
        // Node.js backend serveringizga so'rov (Hozircha localhost:5000)
        const response = await fetch('http://localhost:3000/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                message: msg, 
                language: lang,
                userName: currentUser ? currentUser.firstName : 'Talaba' // Foydalanuvchi ismini ham yuboramiz
            })
        });

        const data = await response.json();
        
        // 3. Javobni chiqarish
        document.getElementById(typingId).remove();
        messagesDiv.innerHTML += `<div class="bot-msg" style="background:#e1f5fe; padding:8px 12px; border-radius:10px; margin-bottom:10px;">${data.reply}</div>`;
        messagesDiv.scrollTop = messagesDiv.scrollHeight;

    } catch (error) {
        document.getElementById(typingId).innerHTML = "Xatolik: Serverga ulanib bo'lmadi.";
    }
}

// Chatni ochish/yopish funksiyalari
function openChatFromNav() {
    const panel = document.getElementById('chat-panel');
    if (panel) panel.classList.remove('c-hidden');
}

function closeChat() {
    const panel = document.getElementById('chat-panel');
    if (panel) panel.classList.add('c-hidden');
}