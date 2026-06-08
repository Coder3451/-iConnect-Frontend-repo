window.editorPage = (function () {
  let editor = null;
  let writingId = null;
  let saveTimer = null;
  let dirty = false;

  const els = {
    title: () => document.getElementById('editor-title'),
    status: () => document.getElementById('save-status'),
    holder: () => document.getElementById('editorjs'),
  };

  function setStatus(text, className = '') {
    const el = els.status();
    if (!el) return;
    el.textContent = text;
    el.className = 'save-status' + (className ? ` ${className}` : '');
  }

  function markDirty() {
    dirty = true;
    setStatus('Unsaved changes', 'unsaved');
  }

  function destroyEditor() {
    if (editor && typeof editor.destroy === 'function') {
      editor.destroy();
    }
    editor = null;
    const holder = els.holder();
    if (holder) holder.innerHTML = '';
  }

  async function initEditor(data) {
    destroyEditor();

    const ListTool = window.List || window.EditorjsList;

    editor = new EditorJS({
      holder: 'editorjs',
      autofocus: false,
      placeholder: 'Start writing — keep it short and clear…',
      data: data || undefined,
      tools: {
        header: {
          class: Header,
          config: { levels: [2, 3, 4], defaultLevel: 2 },
        },
        paragraph: { class: Paragraph, inlineToolbar: true },
        list: { class: ListTool, inlineToolbar: true },
        quote: { class: Quote, inlineToolbar: true },
        delimiter: Delimiter,
        toggle: ToggleTool,
      },
      onChange: () => {
        markDirty();
        scheduleAutosave();
      },
    });

    await editor.isReady;
  }

  async function getEditorData() {
    if (!editor) return { blocks: [] };
    try {
      return await editor.save();
    } catch {
      return { blocks: [] };
    }
  }

  async function save() {
    if (!writingId) return;
    setStatus('Saving…', 'saving');

    const title = els.title()?.value?.trim() || 'Untitled';
    const content = await getEditorData();

    try {
      await api.updateWriting(writingId, { title, content });
      dirty = false;
      setStatus('Saved');
    } catch (err) {
      setStatus(err.message || 'Save failed', 'unsaved');
      throw err;
    }
  }

  function scheduleAutosave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (dirty && writingId) save().catch(() => {});
    }, 2000);
  }

  async function open(id) {
    writingId = id;
    dirty = false;
    setStatus('Loading…');

    const { writing } = await api.getWriting(id);
    els.title().value = writing.title;

    const content = writing.content?.blocks?.length ? writing.content : undefined;
    await initEditor(content);
    dirty = false;
    setStatus('Saved');
  }

  function bindMetaListeners() {
    els.title()?.addEventListener('input', () => {
      markDirty();
      scheduleAutosave();
    });
  }

  function cleanup() {
    clearTimeout(saveTimer);
    destroyEditor();
    writingId = null;
    dirty = false;
  }

  return {
    open,
    save,
    cleanup,
    bindMetaListeners,
    getWritingId: () => writingId,
  };
})();
