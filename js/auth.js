(function () {
  function getBcrypt() {
    if (typeof bcrypt !== 'undefined') return bcrypt;
    if (typeof dcodeIO !== 'undefined' && dcodeIO.bcrypt) return dcodeIO.bcrypt;
    if (typeof window !== 'undefined' && window.dcodeIO && window.dcodeIO.bcrypt) return window.dcodeIO.bcrypt;
    return null;
  }

  function ready() { return !!getBcrypt(); }

  window.Auth = {
    register: async function (username, password) {
      username = (username || '').trim();
      password = password || '';
      if (!username || !password) return { ok: false, msg: 'Inserisci nome utente e password.' };
      if (username.length < 3) return { ok: false, msg: 'Nome utente troppo corto (min 3 caratteri).' };
      if (password.length < 6) return { ok: false, msg: 'Password troppo corta (min 6 caratteri).' };
      if (!ready()) return { ok: false, msg: 'Libreria di sicurezza non caricata.' };
      if (Storage.findUser(username)) return { ok: false, msg: 'Nome utente già in uso.' };
      const bc = getBcrypt();
      const hash = await new Promise(function (resolve, reject) {
        bc.hash(password, 10, function (err, h) {
          if (err) reject(err); else resolve(h);
        });
      });
      Storage.addUser(username, hash);
      Storage.setCurrentUser(username);
      return { ok: true, msg: 'Registrazione completata.' };
    },

    login: async function (username, password) {
      username = (username || '').trim();
      password = password || '';
      if (!username || !password) return { ok: false, msg: 'Inserisci nome utente e password.' };
      if (!ready()) return { ok: false, msg: 'Libreria di sicurezza non caricata.' };
      const user = Storage.findUser(username);
      if (!user) return { ok: false, msg: 'Utente non trovato.' };
      const bc = getBcrypt();
      const match = await new Promise(function (resolve, reject) {
        bc.compare(password, user.passwordHash, function (err, res) {
          if (err) reject(err); else resolve(res);
        });
      });
      if (!match) return { ok: false, msg: 'Password errata.' };
      Storage.setCurrentUser(username);
      return { ok: true, msg: 'Accesso effettuato.' };
    },

    logout: function () {
      Storage.setCurrentUser(null);
    },

    currentUser: function () {
      return Storage.getCurrentUser();
    }
  };
})();
