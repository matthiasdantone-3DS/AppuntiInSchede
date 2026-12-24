(function () {
  let questions = [];
  let answers = {};
  let submitted = false;

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function makeQuestions(cards) {
    const qs = [];
    if (cards.length < 2) return qs;
    cards.forEach(function (c) {
      const distractors = shuffle(cards.filter(function (x) { return x.id !== c.id; })).slice(0, 3);
      const opts = shuffle([c].concat(distractors)).map(function (x) { return { id: x.id, text: x.text }; });
      qs.push({
        id: 'q_' + c.id + '_def',
        cardId: c.id,
        prompt: 'Quale definizione corrisponde a: "' + c.title + '"?',
        options: opts,
        correct: c.id
      });
    });
    const subset = shuffle(cards).slice(0, Math.min(cards.length, 8));
    subset.forEach(function (c) {
      const distractors = shuffle(cards.filter(function (x) { return x.id !== c.id; })).slice(0, 3);
      const opts = shuffle([c].concat(distractors)).map(function (x) { return { id: x.id, text: x.title }; });
      const snippet = c.text.length > 90 ? c.text.slice(0, 90) + '...' : c.text;
      qs.push({
        id: 'q_' + c.id + '_term',
        cardId: c.id,
        prompt: 'Quale concetto corrisponde a: "' + snippet + '"?',
        options: opts,
        correct: c.id
      });
    });
    return shuffle(qs).slice(0, 12);
  }

  window.Quiz = {
    start: function (subject) {
      const owner = Storage.getCurrentUser() || 'guest';
      let cards = Storage.getCards(owner);
      if (subject) cards = cards.filter(function (c) { return c.subject === subject; });
      questions = makeQuestions(cards);
      answers = {};
      submitted = false;
      const area = document.getElementById('quizArea');
      const result = document.getElementById('quizResult');
      if (result) result.textContent = '';
      if (!area) return;
      if (questions.length === 0) {
        area.innerHTML = '<p class="status">Servono almeno 2 schede per fare un quiz.</p>';
        return;
      }
      area.innerHTML = questions.map(function (q, qi) {
        return '<div class="quiz-q" data-qid="' + q.id + '">' +
          '<div class="q-text">' + (qi + 1) + '. ' + escapeHtml(q.prompt) + '</div>' +
          q.options.map(function (o) {
            return '<label><input type="radio" name="' + q.id + '" value="' + o.id + '" /> ' + escapeHtml(o.text) + '</label>';
          }).join('') +
        '</div>';
      }).join('') +
      '<button id="submitQuizBtn" class="btn primary">Verifica risposte</button>';
      const btn = document.getElementById('submitQuizBtn');
      if (btn) btn.addEventListener('click', function () { Quiz.submit(); });
    },

    submit: function () {
      if (submitted) return;
      submitted = true;
      let score = 0;
      questions.forEach(function (q) {
        const sel = document.querySelector('input[name="' + q.id + '"]:checked');
        const val = sel ? sel.value : null;
        answers[q.id] = val;
        if (val === q.correct) score++;
        document.querySelectorAll('input[name="' + q.id + '"]').forEach(function (inp) {
          const lbl = inp.parentElement;
          if (inp.value === q.correct) lbl.style.background = '#dcfce7';
          else if (inp.checked) lbl.style.background = '#fee2e2';
          inp.disabled = true;
        });
      });
      const result = document.getElementById('quizResult');
      if (result) {
        result.className = 'status ok';
        result.textContent = 'Punteggio: ' + score + ' / ' + questions.length + ' (' + Math.round(score / questions.length * 100) + '%)';
      }
      const btn = document.getElementById('submitQuizBtn');
      if (btn) btn.disabled = true;
    }
  };
})();
