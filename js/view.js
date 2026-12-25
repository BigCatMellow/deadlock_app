// Turns the <template id="app"> markup in index.html into Preact nodes.
//   {{ a.b }}                     value from the object renderVals() returns
//   <x-if value="{{ v }}">        children only when v is truthy
//   <x-for list="{{ l }}" as="i"> children once per entry
//   key="{{ v }}"                 a new value makes a fresh element (restarts its animation)
(() => {
  const { h, render, Component } = preact;
  const EVENTS = { onclick: 'onClick', oncontextmenu: 'onContextMenu', oninput: 'onInput' };
  const look = (path, scope) => path.trim().split('.').reduce((o, k) => (o == null ? undefined : o[k]), scope);

  // '{{ x }}' alone keeps the raw value (functions, objects); mixed text becomes a string.
  function hole(text) {
    const parts = text.split(/\{\{(.*?)\}\}/);
    if (parts.length === 1) return () => text;
    if (parts.length === 3 && !parts[0].trim() && !parts[2].trim()) return (s) => look(parts[1], s);
    return (s) => parts.map((p, i) => (i % 2 ? look(p, s) ?? '' : p)).join('');
  }

  function compile(node) {
    if (node.nodeType === 3) return node.nodeValue.trim() ? hole(node.nodeValue) : null;
    if (node.nodeType !== 1) return null;
    const kids = [...node.childNodes].map(compile).filter(Boolean);
    const inside = (s) => kids.map((k) => k(s));
    if (node.localName === 'x-if') {
      const value = hole(node.getAttribute('value'));
      return (s) => (value(s) ? inside(s) : null);
    }
    if (node.localName === 'x-for') {
      const list = hole(node.getAttribute('list')), as = node.getAttribute('as');
      return (s) => (list(s) || []).map((item) => inside({ ...s, [as]: item }));
    }
    const attrs = [...node.attributes].map((a) => [EVENTS[a.name] || a.name, hole(a.value)]);
    return (s) => h(node.localName, Object.fromEntries(attrs.map(([n, v]) => [n, v(s)])), inside(s));
  }

  window.View = {
    Component,
    mount(App, template, target) {
      // <x-use part="tile"> pulls in <template id="part-tile">
      template.content.querySelectorAll('x-use').forEach((u) =>
        u.replaceWith(document.getElementById('part-' + u.getAttribute('part')).content.cloneNode(true)));
      const draw = compile(template.content.firstElementChild);
      class Root extends App { render() { return draw(this.renderVals()); } }
      render(h(Root), target);
    },
  };
})();
