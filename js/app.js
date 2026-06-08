(function () {
  const views = {
    auth: document.getElementById('view-auth'),
    dashboard: document.getElementById('view-dashboard'),
    editor: document.getElementById('view-editor'),
  };

  let currentUser = null;

  function showView(name) {
    Object.entries(views).forEach(([key, el]) => {
      el.classList.toggle('hidden', key !== name);
    });
  }

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  // Auth tabs
  document.querySelectorAll('.auth-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      document.querySelectorAll('.auth-tab').forEach((t) => t.classList.toggle('active', t === tab));
      document.getElementById('form-login').classList.toggle('hidden', target !== 'login');
      document.getElementById('form-register').classList.toggle('hidden', target !== 'register');
      document.getElementById('login-error').classList.add('hidden');
      document.getElementById('register-error').classList.add('hidden');
    });
  });

  function showAuthError(id, message) {
    const el = document.getElementById(id);
    el.textContent = message;
    el.classList.remove('hidden');
  }

  function setDashboardError(message = '') {
    const el = document.getElementById('dashboard-error');
    if (!el) return;
    if (!message) {
      el.classList.add('hidden');
      el.textContent = '';
      return;
    }
    el.textContent = message;
    el.classList.remove('hidden');
  }

  document.getElementById('form-login').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    document.getElementById('login-error').classList.add('hidden');

    try {
      const { user } = await api.login({
        email: fd.get('email'),
        password: fd.get('password'),
      });
      currentUser = user;
      await enterApp();
    } catch (err) {
      showAuthError('login-error', err.message);
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById('form-register').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    document.getElementById('register-error').classList.add('hidden');

    try {
      const { user } = await api.register({
        email: fd.get('email'),
        password: fd.get('password'),
        name: fd.get('name'),
      });
      currentUser = user;
      await enterApp();
    } catch (err) {
      showAuthError('register-error', err.message);
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById('btn-logout').addEventListener('click', async () => {
    await api.logout();
    currentUser = null;
    editorPage.cleanup();
    showView('auth');
  });

  async function loadDashboard() {
    const list = document.getElementById('writings-list');
    const empty = document.getElementById('writings-empty');

    try {
      setDashboardError('');
      const { writings } = await api.listWritings();
      list.innerHTML = '';

      if (!writings.length) {
        empty.classList.remove('hidden');
        return;
      }

      empty.classList.add('hidden');

      writings.forEach((w) => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'writing-card';
        btn.innerHTML = `
          <h3>${escapeHtml(w.title)}</h3>
          <div class="writing-card-meta">
            <span>Updated ${formatDate(w.updatedAt)}</span>
          </div>
        `;
        btn.addEventListener('click', () => openEditor(w._id));
        li.appendChild(btn);
        list.appendChild(li);
      });
    } catch (err) {
      empty.classList.add('hidden');
      setDashboardError(err.message || 'Failed to load writings. Please refresh and try again.');
    }
  }

  function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  async function createAndOpen() {
    const { writing } = await api.createWriting({ title: 'Untitled' });
    await openEditor(writing._id);
  }

  async function openEditor(id) {
    showView('editor');
    await editorPage.open(id);
  }

  document.getElementById('btn-new-writing').addEventListener('click', createAndOpen);
  document.getElementById('btn-empty-new').addEventListener('click', createAndOpen);

  document.getElementById('btn-back').addEventListener('click', async () => {
    editorPage.cleanup();
    showView('dashboard');
    await loadDashboard();
  });

  document.getElementById('btn-save').addEventListener('click', async () => {
    const btn = document.getElementById('btn-save');
    btn.disabled = true;
    try {
      await editorPage.save();
    } catch {
      /* status shown in editor */
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById('btn-delete').addEventListener('click', async () => {
    const id = editorPage.getWritingId();
    if (!id) return;
    if (!confirm('Delete this writing? This cannot be undone.')) return;

    await api.deleteWriting(id);
    editorPage.cleanup();
    showView('dashboard');
    await loadDashboard();
  });

  async function enterApp() {
    document.getElementById('user-email').textContent = currentUser.email;
    showView('dashboard');
    await loadDashboard();
  }

  editorPage.bindMetaListeners();

  async function init() {
    // Expose bind for editor-page
    try {
      const { user } = await api.me();
      currentUser = user;
      await enterApp();
    } catch {
      showView('auth');
    }
  }

  // Fix: editor-page needs bindMetaListeners exported
  init();
})();
