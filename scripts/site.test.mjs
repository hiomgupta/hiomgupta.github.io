import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const source = await readFile(new URL("../assets/js/site.js", import.meta.url), "utf8");

function composer(values, valid = true) {
  let submit;
  let validationMessage;
  const form = {
    action: "mailto:om.gupta@iitgn.ac.in",
    addEventListener(event, handler) {
      if (event === "submit") submit = handler;
    },
    reportValidity: () => valid,
    elements: {
      namedItem: () => ({
        setCustomValidity: value => { validationMessage = value; },
        reportValidity() {},
        addEventListener() {},
      }),
    },
  };
  const location = { href: "" };
  vm.runInNewContext(source, {
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    document: {
      querySelector: () => null,
      querySelectorAll: selector => selector === ".contact-form" ? [form] : [],
    },
    FormData: class {
      get(key) { return values[key]; }
    },
    location,
  });
  submit({ preventDefault() {} });
  return { href: location.href, validationMessage };
}

test("email draft preserves special characters and reply address without sending", () => {
  const values = {
    name: "  Alex & Sam  ",
    email: "hello+portfolio@example.com",
    message: "Hello & thanks!\nProject: 50% research + design? #one",
  };
  const result = composer(values);
  const url = new URL(result.href);
  assert.equal(url.protocol, "mailto:");
  assert.equal(url.pathname, "om.gupta@iitgn.ac.in");
  assert.equal(url.searchParams.get("subject"), "Portfolio enquiry from Alex & Sam");
  assert.equal(
    url.searchParams.get("body"),
    `${values.message}\n\nFrom: Alex & Sam\nEmail: ${values.email}`,
  );
});

test("whitespace-only names and messages do not open an email draft", () => {
  for (const values of [
    { name: "   ", email: "hello@example.com", message: "Hello" },
    { name: "Alex", email: "hello@example.com", message: "\n  " },
  ]) {
    const result = composer(values);
    assert.equal(result.href, "");
    assert.equal(result.validationMessage, "Please enter more than spaces.");
  }
});

test("native invalid form input cannot trigger email composition", () => {
  assert.equal(composer({ name: "Alex", email: "not-an-email", message: "Hello" }, false).href, "");
});

function workList(hasMore = true) {
  let click;
  let focusOptions;
  const firstProject = { focus(options) { focusOptions = options; } };
  const moreWork = {
    hidden: false,
    querySelector: () => hasMore ? firstProject : null,
  };
  const attributes = new Map();
  const loadMore = {
    hidden: true,
    setAttribute: (name, value) => attributes.set(name, value),
    addEventListener(event, handler) {
      if (event === "click") click = handler;
    },
  };
  vm.runInNewContext(source, {
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    document: {
      querySelector: selector => ({
        "#more-work": moreWork,
        "#work-load-more": loadMore,
      })[selector] || null,
      querySelectorAll: () => [],
    },
  });
  return {
    moreWork, loadMore, attributes,
    expand: () => click(),
    get focusOptions() { return focusOptions; },
  };
}

test("Load More reveals the remaining projects and transfers keyboard focus", () => {
  const list = workList();
  assert.equal(list.moreWork.hidden, true);
  assert.equal(list.loadMore.hidden, false);
  assert.equal(list.focusOptions, undefined);
  list.expand();
  assert.equal(list.moreWork.hidden, false);
  assert.equal(list.loadMore.hidden, true);
  assert.equal(list.attributes.get("aria-expanded"), "true");
  assert.equal(list.focusOptions.preventScroll, true);
});

test("Load More stays unavailable when there are no additional projects", () => {
  const list = workList(false);
  assert.equal(list.moreWork.hidden, false);
  assert.equal(list.loadMore.hidden, true);
});
