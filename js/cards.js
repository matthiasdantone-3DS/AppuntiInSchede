(function () {
  function newId() {
    return 'c_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function splitConcepts(text) {
    text = (text || '').trim();
    if (!text) return [];
    text = text.replace(/\r\n/g, '\n');
    let blocks = text.split(/\n\s*\n/).map(function (b) { return b.trim(); }).filter(Boolean);
    if (blocks.length <= 1) {
      blocks = text.split(/\n/).map(function (b) { return b.trim(); }).filter(Boolean);
    }
    if (blocks.length === 1 && blocks[0].length > 200) {
      blocks = blocks[0].match(/[^.!?]+[.!?]+/g) || [blocks[0]];
      blocks = blocks.map(function (b) { return b.trim(); }).filter(Boolean);
    }
    return blocks.map(function (b) {
      return b.replace(/^[\-\*\u2022\d\.\)]+\s*/, '').trim();
    }).filter(Boolean);
  }

  function conceptTitle(concept, fallback) {
    const firstLine = concept.split('\n')[0].trim();
    const firstSentence = firstLine.split(/[.!?]/)[0].trim();
    let t = firstSentence || firstLine;
    if (t.length > 60) t = t.slice(0, 57) + '...';
    return t || fallback || 'Concetto';
  }

  window.Cards = {
    splitConcepts: splitConcepts,

    createCards: function (text, subject, title, owner) {
      const concepts = splitConcepts(text);
      const o = owner || 'guest';
      const subj = (subject || '').trim() || 'Generale';
      const baseTitle = (title || '').trim();
      return concepts.map(function (concept, i) {
        return {
          id: newId(),
          owner: o,
          subject: subj,
          title: baseTitle ? baseTitle + ' — ' + conceptTitle(concept, 'Concetto ' + (i + 1)) : conceptTitle(concept, 'Concetto ' + (i + 1)),
          text: concept,
          createdAt: Date.now() + i
        };
      });
    },

    renderList: function (containerId, opts) {
      opts = opts || {};
      const owner = opts.owner || Storage.getCurrentUser() || 'guest';
      const search = (opts.search || '').toLowerCase().trim();
      const subject = opts.subject || '';
      let cards = Storage.getCards(owner);
      if (subject) cards = cards.filter(function (c) { return c.subject === subject; });
      if (search) {
        cards = cards.filter(function (c) {
          return (c.title + ' ' + c.text + ' ' + c.subject).toLowerCase().indexOf(search) !== -1;
        });
      }
      const container = document.getElementById(containerId);
      if (!container) return;
      if (cards.length === 0) {
        container.innerHTML = '<p class="status">Nessuna scheda. Carica degli appunti per crearne.</p>';
        return;
      }
      container.innerHTML = cards.map(function (c) {
        return '<div class="study-card" data-id="' + c.id + '">' +
          '<div class="sc-subject">' + escapeHtml(c.subject) + '</div>' +
          '<div class="sc-title">' + escapeHtml(c.title) + '</div>' +
          '<div class="sc-text">' + escapeHtml(c.text) + '</div>' +
          '<div class="sc-actions">' +
            '<button class="btn secondary" data-action="edit" data-id="' + c.id + '">Modifica</button>' +
            '<button class="btn danger" data-action="delete" data-id="' + c.id + '">Elimina</button>' +
          '</div>' +
        '</div>';
      }).join('');
    },

    deleteCard: function (id) {
      Storage.deleteCard(id);
    },

    updateCard: function (id, patch) {
      return Storage.updateCard(id, patch);
    }
  };

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  window.escapeHtml = escapeHtml;
})();
