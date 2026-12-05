function createCourseMenu({ trigger, panel, closeButton, backdrop, search, background, media }) {
  const document = panel.ownerDocument;
  let opened = false;

  function open(focus = closeButton) {
    if (!media.matches) return;
    if (!opened) {
      opened = true;
      document.body.classList.toggle('menu-open', true);
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-modal', 'true');
      trigger.setAttribute('aria-expanded', 'true');
      backdrop.hidden = false;
      for (const element of background) element.inert = true;
    }
    focus.focus({ preventScroll: true });
  }

  function close({ restoreFocus = true } = {}) {
    if (!opened) return false;
    opened = false;
    document.body.classList.toggle('menu-open', false);
    panel.removeAttribute('aria-modal');
    panel.removeAttribute('role');
    trigger.setAttribute('aria-expanded', 'false');
    backdrop.hidden = true;
    for (const element of background) element.inert = false;
    if (restoreFocus) (media.matches ? trigger : search).focus({ preventScroll: true });
    return true;
  }

  function focusSearch() {
    if (media.matches) open(search);
    else search.focus({ preventScroll: true });
  }

  trigger.addEventListener('click', () => open());
  closeButton.addEventListener('click', () => close());
  backdrop.addEventListener('click', () => close());
  media.addEventListener('change', () => { if (!media.matches) close(); });
  panel.addEventListener('keydown', event => {
    if (!opened) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== 'Tab') return;

    const controls = [...panel.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
    )].filter(control => control.getClientRects().length);
    const first = controls[0];
    const last = controls.at(-1);
    const current = document.activeElement;
    if (event.shiftKey && current === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && current === last) {
      event.preventDefault();
      first.focus();
    }
  });

  return { close, focusSearch, isOpen: () => opened };
}

if (typeof module !== 'undefined') module.exports = { createCourseMenu };
