import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (!specifier.startsWith("@/")) return nextResolve(specifier, context);
    const base = path.join(rootDir, specifier.slice(2));
    const candidates = [
      base,
      `${base}.ts`,
      `${base}.tsx`,
      path.join(base, "index.ts"),
      path.join(base, "index.tsx"),
    ];
    const hit = candidates.find((file) => existsSync(file));
    if (!hit) return nextResolve(specifier, context);
    return nextResolve(pathToFileURL(hit).href, context);
  },
});

type Listener = (event: FakeEvent) => void;

class FakeEvent {
  target: FakeNode | null;
  defaultPrevented = false;
  stopped = false;
  type: string;
  constructor(type: string, target: FakeNode | null) {
    this.type = type;
    this.target = target;
  }
  preventDefault() {
    this.defaultPrevented = true;
  }
  stopPropagation() {
    this.stopped = true;
  }
}

class FakeNode {
  tagName: string;
  textContent: string;
  parent: FakeNode | null = null;
  children: FakeNode[] = [];
  attrs = new Map<string, string>();
  listeners = new Map<string, Listener[]>();
  open = false;
  hidden = false;
  disabled = false;
  value = "";
  id = "";
  classList = {
    add: () => {},
    remove: () => {},
  };

  constructor(tagName: string, text = "") {
    this.tagName = tagName.toUpperCase();
    this.textContent = text;
  }

  setAttribute(name: string, value: string) {
    this.attrs.set(name, value);
    if (name === "id") this.id = value;
  }
  getAttribute(name: string) {
    return this.attrs.get(name) ?? null;
  }
  removeAttribute(name: string) {
    this.attrs.delete(name);
  }
  append(child: FakeNode) {
    child.parent = this;
    this.children.push(child);
    return child;
  }
  contains(node: FakeNode) {
    if (node === this) return true;
    return this.children.some((child) => child.contains(node));
  }
  closest(selector: string) {
    const tags = selector.split(",").map((part) => part.trim().toUpperCase());
    const walk = (node: FakeNode | null): FakeNode | null => {
      if (!node) return null;
      if (tags.includes(node.tagName)) return node;
      return walk(node.parent);
    };
    return walk(this);
  }
  querySelector<T>(selector: string): T | null {
    const id = selector.startsWith("#") ? selector.slice(1) : "";
    const walk = (node: FakeNode): FakeNode | null => {
      if (id && node.id === id) return node;
      if (selector === 'button[type="submit"]' && node.tagName === "BUTTON" && node.getAttribute("type") === "submit") {
        return node;
      }
      for (const child of node.children) {
        const hit = walk(child);
        if (hit) return hit;
      }
      return null;
    };
    return walk(this) as T | null;
  }
  addEventListener(type: string, listener: Listener) {
    const list = this.listeners.get(type) ?? [];
    list.push(listener);
    this.listeners.set(type, list);
  }
  removeEventListener(type: string, listener: Listener) {
    const list = this.listeners.get(type) ?? [];
    this.listeners.set(
      type,
      list.filter((item) => item !== listener),
    );
  }
  dispatch(type: string) {
    const event = new FakeEvent(type, this);
    for (const listener of this.listeners.get(type) ?? []) listener(event);
    return event;
  }
  showModal() {
    this.open = true;
  }
  close() {
    this.open = false;
  }
  focus() {}
  click() {
    this.dispatch("click");
  }
}

function memoryStore() {
  const data = new Map<string, string>();
  return {
    getItem(key: string) {
      return data.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      data.set(key, value);
    },
  };
}

function installDom(options?: { blockOpen?: boolean; throwStorage?: boolean }) {
  const documentListeners = new Map<string, { listener: Listener; capture: boolean }[]>();
  const document = {
    addEventListener(type: string, listener: Listener, capture = false) {
      const list = documentListeners.get(type) ?? [];
      list.push({ listener, capture: Boolean(capture) });
      documentListeners.set(type, list);
    },
    removeEventListener(type: string, listener: Listener, capture = false) {
      const list = documentListeners.get(type) ?? [];
      documentListeners.set(
        type,
        list.filter((item) => item.listener !== listener || item.capture !== Boolean(capture)),
      );
    },
    click(target: FakeNode) {
      const event = new FakeEvent("click", target);
      for (const item of documentListeners.get("click") ?? []) item.listener(event);
      return event;
    },
    listenerCount() {
      return (documentListeners.get("click") ?? []).length;
    },
  };

  const opened: { href: string; target: string; features?: string; tab: { closed: boolean; opener: unknown } }[] = [];
  const assigned: string[] = [];
  const local = memoryStore();
  const session = memoryStore();
  Object.assign(globalThis, {
    document,
    window: {
      get localStorage() {
        if (options?.throwStorage) throw new Error("blocked");
        return local;
      },
      get sessionStorage() {
        if (options?.throwStorage) throw new Error("blocked");
        return session;
      },
      open(href: string, target: string, features?: string) {
        if (options?.blockOpen || features?.includes("noopener")) return null;
        const tab = { closed: false, opener: {} as unknown };
        opened.push({ href, target, features, tab });
        return tab;
      },
      location: {
        assign(href: string) {
          assigned.push(href);
        },
      },
    },
    fetch: async () => ({ status: 200 }),
  });
  return { document, opened, assigned };
}

function lemonadeTree() {
  const root = new FakeNode("div");
  const dialog = root.append(new FakeNode("dialog"));
  dialog.setAttribute("id", "sheet-for-email");
  const form = dialog.append(new FakeNode("form"));
  form.setAttribute("id", "sheet-for-email-form");
  const input = form.append(new FakeNode("input"));
  input.setAttribute("id", "sheet-for-email-input");
  const error = form.append(new FakeNode("p"));
  error.setAttribute("id", "sheet-for-email-error");
  const submit = form.append(new FakeNode("button", "Open the sheet"));
  submit.setAttribute("type", "submit");
  const skip = form.append(new FakeNode("button", "Skip and open the sheet"));
  skip.setAttribute("id", "sheet-for-email-skip");
  const cancel = form.append(new FakeNode("button", "Not now"));
  cancel.setAttribute("id", "sheet-for-email-cancel");
  const saving = form.append(new FakeNode("p"));
  saving.setAttribute("id", "sheet-for-email-saving");
  const print = new FakeNode("a", "Print the arrow signs");
  print.setAttribute("href", "/print/arrow-signs-letter.pdf");
  return { root, dialog, print };
}

test("direct load, navigation in, and leaving lemonade bind and clean up the gate", async () => {
  const { bindSheetForEmail } = await import("./sheet-for-email-bind.ts");
  const { document } = installDom();

  const first = lemonadeTree();
  const stopFirst = bindSheetForEmail(first.root as unknown as ParentNode);
  assert.equal(document.listenerCount(), 1);
  const firstClick = document.click(first.print);
  assert.equal(firstClick.defaultPrevented, true);
  assert.equal(first.dialog.open, true);

  stopFirst();
  assert.equal(document.listenerCount(), 0);
  first.dialog.open = false;
  const afterLeave = document.click(first.print);
  assert.equal(afterLeave.defaultPrevented, false);
  assert.equal(first.dialog.open, false);

  const second = lemonadeTree();
  const stopSecond = bindSheetForEmail(second.root as unknown as ParentNode);
  assert.equal(document.listenerCount(), 1);
  const backClick = document.click(second.print);
  assert.equal(backClick.defaultPrevented, true);
  assert.equal(second.dialog.open, true);
  stopSecond();
  assert.equal(document.listenerCount(), 0);
});

// A successful window.open must not also assign the current page.
test("a successful PDF open stays on lemonade, and a blocked open falls back", async () => {
  const { bindSheetForEmail } = await import("./sheet-for-email-bind.ts");

  const openDom = installDom();
  const openTree = lemonadeTree();
  const stopOpen = bindSheetForEmail(openTree.root as unknown as ParentNode);
  openDom.document.click(openTree.print);
  openTree.dialog.open = true;
  const skip = openTree.root.querySelector<FakeNode>("#sheet-for-email-skip");
  skip?.click();
  assert.equal(openDom.opened.length, 1);
  assert.equal(openDom.opened[0]?.href, "/print/arrow-signs-letter.pdf");
  assert.equal(openDom.opened[0]?.target, "_blank");
  assert.equal(openDom.opened[0]?.features, undefined);
  assert.equal(openDom.opened[0]?.tab.opener, null);
  assert.deepEqual(openDom.assigned, []);
  stopOpen();

  const blockedDom = installDom({ blockOpen: true });
  const blockedTree = lemonadeTree();
  const stopBlocked = bindSheetForEmail(blockedTree.root as unknown as ParentNode);
  blockedDom.document.click(blockedTree.print);
  blockedTree.dialog.open = true;
  blockedTree.root.querySelector<FakeNode>("#sheet-for-email-skip")?.click();
  assert.equal(blockedDom.opened.length, 0);
  assert.deepEqual(blockedDom.assigned, ["/print/arrow-signs-letter.pdf"]);
  stopBlocked();
});

test("throwing storage still opens the sheet after skip or a save", async () => {
  const { bindSheetForEmail } = await import("./sheet-for-email-bind.ts");

  const skipDom = installDom({ throwStorage: true });
  const skipTree = lemonadeTree();
  const stopSkip = bindSheetForEmail(skipTree.root as unknown as ParentNode);
  skipDom.document.click(skipTree.print);
  assert.equal(skipTree.dialog.open, true);
  skipTree.root.querySelector<FakeNode>("#sheet-for-email-skip")?.click();
  assert.equal(skipDom.opened.length, 1);
  assert.equal(skipDom.opened[0]?.href, "/print/arrow-signs-letter.pdf");
  stopSkip();

  const saveDom = installDom({ throwStorage: true });
  const saveTree = lemonadeTree();
  const stopSave = bindSheetForEmail(saveTree.root as unknown as ParentNode);
  saveDom.document.click(saveTree.print);
  const input = saveTree.root.querySelector<FakeNode>("#sheet-for-email-input");
  if (input) input.value = "parent@example.com";
  saveTree.root.querySelector<FakeNode>("#sheet-for-email-form")?.dispatch("submit");
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(saveDom.opened.length, 1);
  assert.equal(saveDom.opened[0]?.href, "/print/arrow-signs-letter.pdf");
  stopSave();
});

test("flag-off lemonade has no email dialog to bind", async () => {
  const { bindSheetForEmail } = await import("./sheet-for-email-bind.ts");
  const { document } = installDom();
  const empty = new FakeNode("div");
  const stop = bindSheetForEmail(empty as unknown as ParentNode);
  assert.equal(document.listenerCount(), 0);
  stop();
});
