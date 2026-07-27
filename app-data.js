/* ============================================================
   app-data.js — Shared data layer (localStorage)
   Keys:
     renessans_materials  — teacher uploads
     renessans_tasks      — teacher assignments
     renessans_submissions— student submissions
     renessans_users      — registered users
     currentUser          — logged-in user key
     ren_dev_mode         — '1' = bypass auth redirects (for editing)
   ============================================================ */

const AppData = {
  /* ── Dev Mode (set ren_dev_mode='1' in localStorage to edit freely) ── */
  isDevMode() { return localStorage.getItem('ren_dev_mode') === '1'; },

  /* ── Users ── */
  getUsers()  { return JSON.parse(localStorage.getItem('renessans_users') || '{}'); },
  saveUsers(u){ localStorage.setItem('renessans_users', JSON.stringify(u)); },

  getUser(key){ return this.getUsers()[key] || null; },
  setUser(key, data){
    const u = this.getUsers();
    u[key] = data;
    this.saveUsers(u);
  },

  getCurrentUser(){
    const key = localStorage.getItem('currentUser');
    return key ? this.getUser(key) : null;
  },
  setCurrentUser(key){ localStorage.setItem('currentUser', key); },
  logout(){ localStorage.removeItem('currentUser'); },

  /* ── Materials ── */
  getMaterials()   { return JSON.parse(localStorage.getItem('renessans_materials') || '[]'); },
  saveMaterials(m) { localStorage.setItem('renessans_materials', JSON.stringify(m)); },

  /* ── Tasks ── */
  getTasks()   { return JSON.parse(localStorage.getItem('renessans_tasks') || '[]'); },
  saveTasks(t) { localStorage.setItem('renessans_tasks', JSON.stringify(t)); },

  addTask(task){
    const tasks = this.getTasks();
    task.id = 'task_' + Date.now();
    task.createdAt = new Date().toISOString();
    const days = parseInt(task.deadlineDays) || 3;
    const due = new Date();
    due.setDate(due.getDate() + days);
    task.dueDate = due.toISOString();
    tasks.push(task);
    this.saveTasks(tasks);
    return task;
  },

  deleteTask(id){
    const tasks = this.getTasks().filter(t => t.id !== id);
    this.saveTasks(tasks);
  },

  /* ── Submissions ── */
  getSubmissions()   { return JSON.parse(localStorage.getItem('renessans_submissions') || '[]'); },
  saveSubmissions(s) { localStorage.setItem('renessans_submissions', JSON.stringify(s)); },

  getSubmission(taskId, studentKey){
    return this.getSubmissions().find(s => s.taskId === taskId && s.studentKey === studentKey) || null;
  },

  submitTask(taskId, studentKey, content){
    const subs = this.getSubmissions();
    const existing = subs.findIndex(s => s.taskId === taskId && s.studentKey === studentKey);
    const sub = { taskId, studentKey, content, submittedAt: new Date().toISOString() };
    if (existing >= 0) subs[existing] = sub; else subs.push(sub);
    this.saveSubmissions(subs);
  },

  isOverdue(task){
    return new Date() > new Date(task.dueDate);
  },

  getTaskStatus(task, studentKey){
    const sub = this.getSubmission(task.id, studentKey);
    if (sub) return 'submitted';
    if (this.isOverdue(task)) return 'overdue';
    return 'pending';
  }
};

localStorage.removeItem('ren_dev_mode');