(function () {
  const USERS_KEY = 'appunti_users';
  const SESSION_KEY = 'appunti_session';
  const CARDS_KEY = 'appunti_cards';

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }
  function writeJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  window.Storage = {
    getUsers: function () { return readJSON(USERS_KEY, []); },
    saveUsers: function (users) { writeJSON(USERS_KEY, users); },
    findUser: function (username) {
      return this.getUsers().find(function (u) { return u.username === username; }) || null;
    },
    addUser: function (username, passwordHash) {
      const users = this.getUsers();
      if (users.some(function (u) { return u.username === username; })) return false;
      users.push({ username: username, passwordHash: passwordHash, createdAt: Date.now() });
      this.saveUsers(users);
      return true;
    },

    getCurrentUser: function () { return localStorage.getItem(SESSION_KEY); },
    setCurrentUser: function (username) {
      if (username === null) localStorage.removeItem(SESSION_KEY);
      else localStorage.setItem(SESSION_KEY, username);
    },

    getAllCards: function () { return readJSON(CARDS_KEY, []); },
    saveAllCards: function (cards) { writeJSON(CARDS_KEY, cards); },
    getCards: function (owner) {
      const o = owner || 'guest';
      return this.getAllCards().filter(function (c) { return c.owner === o; });
    },
    addCards: function (cards) {
      const all = this.getAllCards();
      all.push.apply(all, cards);
      this.saveAllCards(all);
    },
    deleteCard: function (id) {
      const all = this.getAllCards().filter(function (c) { return c.id !== id; });
      this.saveAllCards(all);
    },
    updateCard: function (id, patch) {
      const all = this.getAllCards();
      const idx = all.findIndex(function (c) { return c.id === id; });
      if (idx === -1) return false;
      Object.assign(all[idx], patch);
      this.saveAllCards(all);
      return true;
    },
    getCard: function (id) {
      return this.getAllCards().find(function (c) { return c.id === id; }) || null;
    },

    getSubjects: function (owner) {
      const o = owner || 'guest';
      const set = new Set();
      this.getCards(o).forEach(function (c) { if (c.subject) set.add(c.subject); });
      return Array.from(set).sort();
    }
  };
})();
