/* mustaqil.js — Student login/register */

function switchTab(tab) {
  const tabs = document.querySelectorAll('.tab');
  const lp = document.getElementById('panel-login');
  const rp = document.getElementById('panel-register');
  if (tab === 'login') {
    tabs[0].classList.add('active'); tabs[1].classList.remove('active');
    lp.classList.remove('hidden'); rp.classList.add('hidden');
  } else {
    tabs[1].classList.add('active'); tabs[0].classList.remove('active');
    rp.classList.remove('hidden'); lp.classList.add('hidden');
  }
}

function checkStrength(v) {
  const fill = document.getElementById('strength-fill');
  if (!fill) return;
  let s = 0;
  if (v.length >= 8)  s++;
  if (/[A-Z]/.test(v)) s++;
  if (/[0-9]/.test(v)) s++;
  if (/[^A-Za-z0-9]/.test(v)) s++;
  const pct = [0,25,50,75,100][s];
  const col = ['#e0e5ef','#e74c3c','#e67e22','#3498db','#1a9e5e'][s];
  fill.style.width = pct + '%';
  fill.style.background = col;
}

function clearErrors() {
  document.querySelectorAll('.field-error').forEach(e => e.classList.remove('show'));
  document.querySelectorAll('input').forEach(e => e.classList.remove('error'));
}

function showError(id, msg) {
  const el = document.getElementById(id);
  if (el) { el.textContent = msg || el.textContent; el.classList.add('show'); }
  const inp = document.getElementById(id.replace('-err',''));
  if (inp) inp.classList.add('error');
}

function showToast(msg, type='success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast ' + type + ' show';
  setTimeout(() => t.classList.remove('show'), 3200);
}

function handleLogin() {
  clearErrors();
  const fname = document.getElementById('l-fname').value.trim();
  const lname = document.getElementById('l-lname').value.trim();
  const pass  = document.getElementById('l-pass').value;
  let ok = true;
  if (!fname) { showError('l-fname-err'); ok = false; }
  if (!lname) { showError('l-lname-err'); ok = false; }
  if (!pass)  { showError('l-pass-err');  ok = false; }
  if (!ok) return;

  const key = (fname + '_' + lname).toLowerCase().replace(/\s+/g,'_');
  const user = AppData.getUser(key);
  if (!user) { showToast("Foydalanuvchi topilmadi. Ro'yxatdan o'ting!", 'error'); return; }
  if (user.password !== pass) { showToast("Parol noto'g'ri!", 'error'); return; }
  if (user.role !== 'student') { showToast("Bu sahifa faqat talabalar uchun!", 'error'); return; }

  AppData.setCurrentUser(key);
  showToast("Xush kelibsiz, " + user.firstName + "!");
  setTimeout(() => window.location.href = 'bolim.html', 900);
}

function handleRegister() {
  clearErrors();
  const fname   = document.getElementById('r-fname').value.trim();
  const lname   = document.getElementById('r-lname').value.trim();
  const email   = document.getElementById('r-email').value.trim();
  const faculty = document.getElementById('r-faculty').value.trim();
  const group   = document.getElementById('r-group').value.trim();
  const pass    = document.getElementById('r-pass').value;
  const pass2   = document.getElementById('r-pass2').value;
  let ok = true;

  if (!fname)   { showError('r-fname-err'); ok = false; }
  if (!lname)   { showError('r-lname-err'); ok = false; }
  if (!email || !email.includes('@')) { showError('r-email-err'); ok = false; }
  if (!faculty) { showError('r-faculty-err'); ok = false; }
  if (!group)   { showError('r-group-err'); ok = false; }
  if (pass.length < 8) { showError('r-pass-err'); ok = false; }
  if (pass !== pass2)  { showError('r-pass2-err', 'Parollar mos kelmadi'); ok = false; }
  if (!ok) return;

  const key = (fname + '_' + lname).toLowerCase().replace(/\s+/g,'_');
  if (AppData.getUser(key)) { showToast("Bu ism bilan foydalanuvchi mavjud!", 'error'); return; }

  AppData.setUser(key, {
    firstName: fname, lastName: lname, email, faculty,
    group, password: pass, role: 'student',
    registeredAt: new Date().toISOString()
  });
  AppData.setCurrentUser(key);
  showToast("Akkaunt yaratildi! Xush kelibsiz, " + fname + "!");
  setTimeout(() => window.location.href = 'bolim.html', 900);
}

function handleGoogleLogin() {
  showToast("Google kirish: Firebase sozlamangizni kiriting", 'error');
}
function handleGoogleRegister() {
  showToast("Google ro'yxat: Firebase sozlamangizni kiriting", 'error');
}

/* Auto-redirect if already logged in */
window.addEventListener('DOMContentLoaded', () => {
  const u = AppData.getCurrentUser();
  if (u && u.role === 'student') window.location.href = 'bolim.html';
});

/* ── Password Reset Modal ── */
function openResetModal() {
  document.getElementById('reset-modal').classList.remove('hidden');
}

function closeResetModal() {
  document.getElementById('reset-modal').classList.add('hidden');
}

function processReset() {
  const fname = (document.getElementById('reset-fname').value || '').trim().toLowerCase();
  const lname = (document.getElementById('reset-lname').value || '').trim().toLowerCase();
  const resultDiv = document.getElementById('reset-result');

  if (!fname || !lname) {
    resultDiv.style.color = '#e74c3c';
    resultDiv.textContent = "Iltimos, ism va familiyani to'ldiring.";
    return;
  }

  const key = fname + '_' + lname;
  const user = AppData.getUser(key);

  if (user && user.role === 'student') {
    resultDiv.style.color = '#27ae60';
    resultDiv.innerHTML = `Topildi! Sizning parolingiz: <strong>${user.password}</strong>`;
  } else {
    resultDiv.style.color = '#e74c3c';
    resultDiv.textContent = "Ma'lumotlar mos kelmadi yoki bunday foydalanuvchi yo'q.";
  }
}
