/**
 * Editor.js custom Toggle block — calm collapsible sections.
 */
class ToggleTool {
  static get toolbox() {
    return {
      title: 'Toggle',
      icon: '<svg width="17" height="17" viewBox="0 0 17 17" xmlns="http://www.w3.org/2000/svg"><path d="M6 4l5 4.5L6 13V4z" fill="currentColor"/></svg>',
    };
  }

  constructor({ data }) {
    this.data = {
      title: data?.title || '',
      body: data?.body || '',
    };
    this.wrapper = null;
  }

  render() {
    this.wrapper = document.createElement('div');
    this.wrapper.classList.add('toggle-block');

    const details = document.createElement('details');
    details.open = true;

    const summary = document.createElement('summary');
    const titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.className = 'toggle-block__title';
    titleInput.placeholder = 'Toggle title';
    titleInput.value = this.data.title;
    titleInput.addEventListener('input', () => {
      this.data.title = titleInput.value;
    });
    summary.appendChild(titleInput);

    const body = document.createElement('textarea');
    body.className = 'toggle-block__body';
    body.placeholder = 'Short, clear text inside…';
    body.value = this.data.body;
    body.addEventListener('input', () => {
      this.data.body = body.value;
    });

    details.appendChild(summary);
    details.appendChild(body);
    this.wrapper.appendChild(details);

    return this.wrapper;
  }

  save() {
    const title = this.wrapper?.querySelector('.toggle-block__title');
    const body = this.wrapper?.querySelector('.toggle-block__body');
    return {
      title: title?.value?.trim() || '',
      body: body?.value?.trim() || '',
    };
  }
}

window.ToggleTool = ToggleTool;
