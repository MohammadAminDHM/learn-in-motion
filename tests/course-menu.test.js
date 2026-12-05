const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createCourseMenu } = require('../src/ui/course-menu.js');

function fixture() {
  const body = { classList: { toggle() {} } };
  const document = { body, activeElement: null };
  class Element extends EventTarget {
    constructor() {
      super();
      this.ownerDocument = document;
      this.attributes = new Map();
    }
    getAttribute(name) { return this.attributes.get(name); }
    setAttribute(name, value) { this.attributes.set(name, value); }
    removeAttribute(name) { this.attributes.delete(name); }
    getClientRects() { return [{}]; }
    focus() { document.activeElement = this; }
  }
  const trigger = new Element(), panel = new Element(), backdrop = new Element();
  const closeButton = new Element(), search = new Element(), last = new Element();
  const background = [new Element(), new Element()];
  const media = Object.assign(new EventTarget(), { matches: true });
  panel.querySelectorAll = () => [closeButton, search, last];
  panel.contains = element => [closeButton, search, last].includes(element);
  const key = (name, shiftKey = false) => {
    const event = Object.assign(new Event('keydown', { cancelable: true }), { key: name, shiftKey });
    panel.dispatchEvent(event);
    return event.defaultPrevented;
  };
  const menu = createCourseMenu({ trigger, panel, closeButton, backdrop, search, background, media });
  return { menu, document, trigger, panel, backdrop, closeButton, search, last, background, media, key };
}

test('opens as a modal and restores trigger focus when dismissed with Escape', () => {
  const { menu, document, trigger, panel, backdrop, closeButton, background, key } = fixture();
  trigger.dispatchEvent(new Event('click'));
  assert.ok(menu.isOpen());
  assert.equal(panel.getAttribute('role'), 'dialog');
  assert.equal(panel.getAttribute('aria-modal'), 'true');
  assert.equal(trigger.getAttribute('aria-expanded'), 'true');
  assert.equal(backdrop.hidden, false);
  assert.ok(background.every(element => element.inert));
  assert.equal(document.activeElement, closeButton);
  assert.ok(key('Escape'));
  assert.equal(menu.isOpen(), false);
  assert.equal(panel.getAttribute('aria-modal'), undefined);
  assert.equal(backdrop.hidden, true);
  assert.ok(background.every(element => !element.inert));
  assert.equal(document.activeElement, trigger);
});

test('wraps Tab within the mobile menu and moves focus to desktop search after resize', () => {
  const { menu, document, panel, closeButton, search, last, media, key } = fixture();
  menu.focusSearch();
  assert.equal(document.activeElement, search);
  last.focus();
  assert.ok(key('Tab'));
  assert.equal(document.activeElement, closeButton);
  assert.ok(key('Tab', true));
  assert.equal(document.activeElement, last);
  media.matches = false;
  media.dispatchEvent(new Event('change'));
  assert.equal(menu.isOpen(), false);
  assert.equal(panel.getAttribute('role'), undefined);
  assert.equal(document.activeElement, search);
});

