(function () {
  'use strict';

  function owner() { return Storage.getCurrentUser() || 'guest'; }

  function setupTabs() {
    document.querySelectorAll('.tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const tab = btn.getAttribute('data-tab');
        document.querySelectorAll('.tab').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        document.querySelectorAll('.tab-panel').forEach(function (p) { p.classList.remove('active'); });
        const panel = document.getElementById('tab-' + tab);
        if (panel) panel.classList.add('active');
        if (tab === 'schede') refreshCards();
        if (tab === 'quiz') refreshQuizSubjects();
        if (tab === 'account') refreshAccount();
      });
    });
  }

  let selectedFile = null;
  function setupUpload() {
    const fileInput = document.getElementById('fileInput');
    const ocrBtn = document.getElementById('ocrBtn');
    const previewBox = document.getElementById('previewBox');
    const previewImg = document.getElementById('previewImg');

    fileInput.addEventListener('change', function (e) {
      const f = e.target.files && e.target.files[0];
      selectedFile = f || null;
      if (f) {
        const url = URL.createObjectURL(f);
        previewImg.src = url;
        previewBox.classList.remove('hidden');
        ocrBtn.disabled = false;
      } else {
        previewBox.classList.add('hidden');
        ocrBtn.disabled = true;
      }
    });

    ocrBtn.addEventListener('click', async function () {
      if (!selectedFile) return;
      const status = document.getElementById('ocrStatus');
      const progress = document.getElementById('ocrProgress');
      const bar = progress.querySelector('.progress-bar');
      const extracted = document.getElementById('extractedText');
      status.className = 'status';
      status.textContent = 'Estrazione testo in corso...';
      progress.classList.remove('hidden');
      bar.style.width = '0%';
      ocrBtn.disabled = true;
      try {
        const text = await OCR.recognize(selectedFile, function (p) {
          bar.style.width = p + '%';
        });
        extracted.value = text;
        status.className = 'status ok';
        status.textContent = 'Testo estratto. Controlla e modifica se necessario.';
      } catch (err) {
        status.className = 'status error';
        status.textContent = 'Errore OCR: ' + (err && err.message ? err.message : err);
      } finally {
        progress.classList.add('hidden');
        ocrBtn.disabled = false;
      }
    });

    document.getElementById('buildBtn').addEventListener('click', function () {
      const text = document.getElementById('extractedText').value;
      const subject = document.getElementById('subjectInput').value;
      const title = document.getElementById('titleInput').value;
      const status = document.getElementById('buildStatus');
      if (!text.trim()) {
        status.className = 'status error';
        status.textContent = 'Inserisci o estrai del testo prima.';
        return;
      }
      const cards = Cards.createCards(text, subject, title, owner());
      Storage.addCards(cards);
      status.className = 'status ok';
      status.textContent = 'Create ' + cards.length + ' schede.';
      document.getElementById('extractedText').value = '';
      document.getElementById('subjectInput').value = '';
      document.getElementById('titleInput').value = '';
    });
  }

  function refreshCards() {
    const ownerName = owner();
    const subjects = Storage.getSubjects(ownerName);
    ['filterSubject', 'quizSubject'].forEach(function (id) {
      const sel = document.getElementById(id);
      if (!sel) return;
      const current = sel.value;
      sel.innerHTML = '<option value="">Tutte le materie</option>' +
        subjects.map(function (s) { return '<option value="' + escapeHtml(s) + '">' + escapeHtml(s) + '</option>'; }).join('');
      if (subjects.indexOf(current) !== -1) sel.value = current;
    });
    const search = document.getElementById('searchInput').value;
    const subject = document.getElementById('filterSubject').value;
    Cards.renderList('cardsList', { owner: ownerName, search: search, subject: subject });

    const count = document.getElementById('cardsCount');
    const all = Storage.getCards(ownerName);
    const shown = document.getElementById('cardsList').querySelectorAll('.study-card').length;
    if (count) count.textContent = 'Schede totali: ' + all.length + ' (visualizzate: ' + shown + ')';

    document.querySelectorAll('#cardsList [data-action="delete"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-id');
        if (confirm('Eliminare questa scheda?')) {
          Cards.deleteCard(id);
          refreshCards();
        }
      });
    });
    document.querySelectorAll('#cardsList [data-action="edit"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-id');
        const c = Storage.getCard(id);
        if (!c) return;
        const newTitle = prompt('Titolo:', c.title);
        if (newTitle === null) return;
        const newText = prompt('Testo:', c.text);
        if (newText === null) return;
        const newSubject = prompt('Materia:', c.subject);
        if (newSubject === null) return;
        Cards.updateCard(id, { title: newTitle, text: newText, subject: newSubject });
        refreshCards();
      });
    });
  }

  function setupCardsView() {
    document.getElementById('searchInput').addEventListener('input', refreshCards);
    document.getElementById('filterSubject').addEventListener('change', refreshCards);
  }

  function refreshQuizSubjects() {
    const ownerName = owner();
    const subjects = Storage.getSubjects(ownerName);
    const sel = document.getElementById('quizSubject');
    if (!sel) return;
    const current = sel.value;
    sel.innerHTML = '<option value="">Tutte le materie</option>' +
      subjects.map(function (s) { return '<option value="' + escapeHtml(s) + '">' + escapeHtml(s) + '</option>'; }).join('');
    if (subjects.indexOf(current) !== -1) sel.value = current;
  }
  function setupQuiz() {
    document.getElementById('startQuizBtn').addEventListener('click', function () {
      const subject = document.getElementById('quizSubject').value;
      Quiz.start(subject);
    });
  }

  function refreshAccount() {
    const u = Storage.getCurrentUser();
    const status = document.getElementById('authStatus');
    const userBox = document.getElementById('userBox');
    const forms = document.getElementById('authForms');
    const currentUser = document.getElementById('currentUser');
    const logoutBtn = document.getElementById('logoutBtn');
    if (u) {
      status.className = 'status ok';
      status.textContent = 'Accesso attivo.';
      userBox.classList.remove('hidden');
      forms.classList.add('hidden');
      currentUser.textContent = u;
      logoutBtn.classList.remove('hidden');
    } else {
      status.className = 'status';
      status.textContent = 'Non connesso (modalità ospite).';
      userBox.classList.add('hidden');
      forms.classList.remove('hidden');
      logoutBtn.classList.add('hidden');
    }
  }
  function setupAccount() {
    document.getElementById('registerBtn').addEventListener('click', async function () {
      const username = document.getElementById('usernameInput').value;
      const password = document.getElementById('passwordInput').value;
      const status = document.getElementById('authStatus');
      const res = await Auth.register(username, password);
      status.className = res.ok ? 'status ok' : 'status error';
      status.textContent = res.msg;
      if (res.ok) {
        document.getElementById('passwordInput').value = '';
        refreshAccount();
      }
    });
    document.getElementById('loginBtn').addEventListener('click', async function () {
      const username = document.getElementById('usernameInput').value;
      const password = document.getElementById('passwordInput').value;
      const status = document.getElementById('authStatus');
      const res = await Auth.login(username, password);
      status.className = res.ok ? 'status ok' : 'status error';
      status.textContent = res.msg;
      if (res.ok) {
        document.getElementById('passwordInput').value = '';
        refreshAccount();
      }
    });
    document.getElementById('logoutBtn').addEventListener('click', function () {
      Auth.logout();
      refreshAccount();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    setupTabs();
    setupUpload();
    setupCardsView();
    setupQuiz();
    setupAccount();
    refreshCards();
  });
})();
