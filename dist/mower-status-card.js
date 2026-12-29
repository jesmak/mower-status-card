/*! mower-status-card 2.0.1 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i5 = decorators.length - 1, decorator; i5 >= 0; i5--)
    if (decorator = decorators[i5])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t4, e5, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t4, this.t = e5;
  }
  get styleSheet() {
    let t4 = this.o;
    const s4 = this.t;
    if (e && void 0 === t4) {
      const e5 = void 0 !== s4 && 1 === s4.length;
      e5 && (t4 = o.get(s4)), void 0 === t4 && ((this.o = t4 = new CSSStyleSheet()).replaceSync(this.cssText), e5 && o.set(s4, t4));
    }
    return t4;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t4) => new n("string" == typeof t4 ? t4 : t4 + "", void 0, s);
var i = (t4, ...e5) => {
  const o6 = 1 === t4.length ? t4[0] : e5.reduce((e6, s4, o7) => e6 + ((t5) => {
    if (true === t5._$cssResult$) return t5.cssText;
    if ("number" == typeof t5) return t5;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t5 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s4) + t4[o7 + 1], t4[0]);
  return new n(o6, t4, s);
};
var S = (s4, o6) => {
  if (e) s4.adoptedStyleSheets = o6.map((t4) => t4 instanceof CSSStyleSheet ? t4 : t4.styleSheet);
  else for (const e5 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e5.cssText, s4.appendChild(o7);
  }
};
var c = e ? (t4) => t4 : (t4) => t4 instanceof CSSStyleSheet ? ((t5) => {
  let e5 = "";
  for (const s4 of t5.cssRules) e5 += s4.cssText;
  return r(e5);
})(t4) : t4;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t4, s4) => t4;
var u = { toAttribute(t4, s4) {
  switch (s4) {
    case Boolean:
      t4 = t4 ? l : null;
      break;
    case Object:
    case Array:
      t4 = null == t4 ? t4 : JSON.stringify(t4);
  }
  return t4;
}, fromAttribute(t4, s4) {
  let i5 = t4;
  switch (s4) {
    case Boolean:
      i5 = null !== t4;
      break;
    case Number:
      i5 = null === t4 ? null : Number(t4);
      break;
    case Object:
    case Array:
      try {
        i5 = JSON.parse(t4);
      } catch (t5) {
        i5 = null;
      }
  }
  return i5;
} };
var f = (t4, s4) => !i2(t4, s4);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t4) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t4);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t4, s4 = b) {
    if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t4) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t4, s4), !s4.noAccessor) {
      const i5 = /* @__PURE__ */ Symbol(), h3 = this.getPropertyDescriptor(t4, i5, s4);
      void 0 !== h3 && e2(this.prototype, t4, h3);
    }
  }
  static getPropertyDescriptor(t4, s4, i5) {
    const { get: e5, set: r6 } = h(this.prototype, t4) ?? { get() {
      return this[s4];
    }, set(t5) {
      this[s4] = t5;
    } };
    return { get: e5, set(s5) {
      const h3 = e5?.call(this);
      r6?.call(this, s5), this.requestUpdate(t4, h3, i5);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t4) {
    return this.elementProperties.get(t4) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t4 = n2(this);
    t4.finalize(), void 0 !== t4.l && (this.l = [...t4.l]), this.elementProperties = new Map(t4.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t5 = this.properties, s4 = [...r2(t5), ...o2(t5)];
      for (const i5 of s4) this.createProperty(i5, t5[i5]);
    }
    const t4 = this[Symbol.metadata];
    if (null !== t4) {
      const s4 = litPropertyMetadata.get(t4);
      if (void 0 !== s4) for (const [t5, i5] of s4) this.elementProperties.set(t5, i5);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t5, s4] of this.elementProperties) {
      const i5 = this._$Eu(t5, s4);
      void 0 !== i5 && this._$Eh.set(i5, t5);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s4) {
    const i5 = [];
    if (Array.isArray(s4)) {
      const e5 = new Set(s4.flat(1 / 0).reverse());
      for (const s5 of e5) i5.unshift(c(s5));
    } else void 0 !== s4 && i5.push(c(s4));
    return i5;
  }
  static _$Eu(t4, s4) {
    const i5 = s4.attribute;
    return false === i5 ? void 0 : "string" == typeof i5 ? i5 : "string" == typeof t4 ? t4.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t4) => this.enableUpdating = t4), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t4) => t4(this));
  }
  addController(t4) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t4), void 0 !== this.renderRoot && this.isConnected && t4.hostConnected?.();
  }
  removeController(t4) {
    this._$EO?.delete(t4);
  }
  _$E_() {
    const t4 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
    for (const i5 of s4.keys()) this.hasOwnProperty(i5) && (t4.set(i5, this[i5]), delete this[i5]);
    t4.size > 0 && (this._$Ep = t4);
  }
  createRenderRoot() {
    const t4 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t4, this.constructor.elementStyles), t4;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t4) => t4.hostConnected?.());
  }
  enableUpdating(t4) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t4) => t4.hostDisconnected?.());
  }
  attributeChangedCallback(t4, s4, i5) {
    this._$AK(t4, i5);
  }
  _$ET(t4, s4) {
    const i5 = this.constructor.elementProperties.get(t4), e5 = this.constructor._$Eu(t4, i5);
    if (void 0 !== e5 && true === i5.reflect) {
      const h3 = (void 0 !== i5.converter?.toAttribute ? i5.converter : u).toAttribute(s4, i5.type);
      this._$Em = t4, null == h3 ? this.removeAttribute(e5) : this.setAttribute(e5, h3), this._$Em = null;
    }
  }
  _$AK(t4, s4) {
    const i5 = this.constructor, e5 = i5._$Eh.get(t4);
    if (void 0 !== e5 && this._$Em !== e5) {
      const t5 = i5.getPropertyOptions(e5), h3 = "function" == typeof t5.converter ? { fromAttribute: t5.converter } : void 0 !== t5.converter?.fromAttribute ? t5.converter : u;
      this._$Em = e5;
      const r6 = h3.fromAttribute(s4, t5.type);
      this[e5] = r6 ?? this._$Ej?.get(e5) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t4, s4, i5, e5 = false, h3) {
    if (void 0 !== t4) {
      const r6 = this.constructor;
      if (false === e5 && (h3 = this[t4]), i5 ?? (i5 = r6.getPropertyOptions(t4)), !((i5.hasChanged ?? f)(h3, s4) || i5.useDefault && i5.reflect && h3 === this._$Ej?.get(t4) && !this.hasAttribute(r6._$Eu(t4, i5)))) return;
      this.C(t4, s4, i5);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t4, s4, { useDefault: i5, reflect: e5, wrapped: h3 }, r6) {
    i5 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t4) && (this._$Ej.set(t4, r6 ?? s4 ?? this[t4]), true !== h3 || void 0 !== r6) || (this._$AL.has(t4) || (this.hasUpdated || i5 || (s4 = void 0), this._$AL.set(t4, s4)), true === e5 && this._$Em !== t4 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t4));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t5) {
      Promise.reject(t5);
    }
    const t4 = this.scheduleUpdate();
    return null != t4 && await t4, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t6, s5] of this._$Ep) this[t6] = s5;
        this._$Ep = void 0;
      }
      const t5 = this.constructor.elementProperties;
      if (t5.size > 0) for (const [s5, i5] of t5) {
        const { wrapped: t6 } = i5, e5 = this[s5];
        true !== t6 || this._$AL.has(s5) || void 0 === e5 || this.C(s5, void 0, i5, e5);
      }
    }
    let t4 = false;
    const s4 = this._$AL;
    try {
      t4 = this.shouldUpdate(s4), t4 ? (this.willUpdate(s4), this._$EO?.forEach((t5) => t5.hostUpdate?.()), this.update(s4)) : this._$EM();
    } catch (s5) {
      throw t4 = false, this._$EM(), s5;
    }
    t4 && this._$AE(s4);
  }
  willUpdate(t4) {
  }
  _$AE(t4) {
    this._$EO?.forEach((t5) => t5.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t4)), this.updated(t4);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t4) {
    return true;
  }
  update(t4) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t5) => this._$ET(t5, this[t5]))), this._$EM();
  }
  updated(t4) {
  }
  firstUpdated(t4) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t4) => t4;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t4) => t4 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t4) => null === t4 || "object" != typeof t4 && "function" != typeof t4;
var u2 = Array.isArray;
var d2 = (t4) => u2(t4) || "function" == typeof t4?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t4) => (i5, ...s4) => ({ _$litType$: t4, strings: i5, values: s4 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t4, i5) {
  if (!u2(t4) || !t4.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i5) : i5;
}
var N = (t4, i5) => {
  const s4 = t4.length - 1, e5 = [];
  let n5, l3 = 2 === i5 ? "<svg>" : 3 === i5 ? "<math>" : "", c4 = v;
  for (let i6 = 0; i6 < s4; i6++) {
    const s5 = t4[i6];
    let a3, u3, d3 = -1, f3 = 0;
    for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n5 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n5 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n5 = void 0);
    const x2 = c4 === p2 && t4[i6 + 1].startsWith("/>") ? " " : "";
    l3 += c4 === v ? s5 + r3 : d3 >= 0 ? (e5.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i6 : x2);
  }
  return [V(t4, l3 + (t4[s4] || "<?>") + (2 === i5 ? "</svg>" : 3 === i5 ? "</math>" : "")), e5];
};
var S2 = class _S {
  constructor({ strings: t4, _$litType$: i5 }, e5) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u3 = t4.length - 1, d3 = this.parts, [f3, v2] = N(t4, i5);
    if (this.el = _S.createElement(f3, e5), P.currentNode = this.el.content, 2 === i5 || 3 === i5) {
      const t5 = this.el.content.firstChild;
      t5.replaceWith(...t5.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u3; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t5 of r6.getAttributeNames()) if (t5.endsWith(h2)) {
          const i6 = v2[a3++], s4 = r6.getAttribute(t5).split(o3), e6 = /([.?@])?(.*)/.exec(i6);
          d3.push({ type: 1, index: l3, name: e6[2], strings: s4, ctor: "." === e6[1] ? I : "?" === e6[1] ? L : "@" === e6[1] ? z : H }), r6.removeAttribute(t5);
        } else t5.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t5));
        if (y2.test(r6.tagName)) {
          const t5 = r6.textContent.split(o3), i6 = t5.length - 1;
          if (i6 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s4 = 0; s4 < i6; s4++) r6.append(t5[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t5[i6], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t5 = -1;
        for (; -1 !== (t5 = r6.data.indexOf(o3, t5 + 1)); ) d3.push({ type: 7, index: l3 }), t5 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t4, i5) {
    const s4 = l2.createElement("template");
    return s4.innerHTML = t4, s4;
  }
};
function M(t4, i5, s4 = t4, e5) {
  if (i5 === E) return i5;
  let h3 = void 0 !== e5 ? s4._$Co?.[e5] : s4._$Cl;
  const o6 = a2(i5) ? void 0 : i5._$litDirective$;
  return h3?.constructor !== o6 && (h3?._$AO?.(false), void 0 === o6 ? h3 = void 0 : (h3 = new o6(t4), h3._$AT(t4, s4, e5)), void 0 !== e5 ? (s4._$Co ?? (s4._$Co = []))[e5] = h3 : s4._$Cl = h3), void 0 !== h3 && (i5 = M(t4, h3._$AS(t4, i5.values), h3, e5)), i5;
}
var R = class {
  constructor(t4, i5) {
    this._$AV = [], this._$AN = void 0, this._$AD = t4, this._$AM = i5;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t4) {
    const { el: { content: i5 }, parts: s4 } = this._$AD, e5 = (t4?.creationScope ?? l2).importNode(i5, true);
    P.currentNode = e5;
    let h3 = P.nextNode(), o6 = 0, n5 = 0, r6 = s4[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i6;
        2 === r6.type ? i6 = new k(h3, h3.nextSibling, this, t4) : 1 === r6.type ? i6 = new r6.ctor(h3, r6.name, r6.strings, this, t4) : 6 === r6.type && (i6 = new Z(h3, this, t4)), this._$AV.push(i6), r6 = s4[++n5];
      }
      o6 !== r6?.index && (h3 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e5;
  }
  p(t4) {
    let i5 = 0;
    for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t4, s4, i5), i5 += s4.strings.length - 2) : s4._$AI(t4[i5])), i5++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t4, i5, s4, e5) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t4, this._$AB = i5, this._$AM = s4, this.options = e5, this._$Cv = e5?.isConnected ?? true;
  }
  get parentNode() {
    let t4 = this._$AA.parentNode;
    const i5 = this._$AM;
    return void 0 !== i5 && 11 === t4?.nodeType && (t4 = i5.parentNode), t4;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t4, i5 = this) {
    t4 = M(this, t4, i5), a2(t4) ? t4 === A || null == t4 || "" === t4 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t4 !== this._$AH && t4 !== E && this._(t4) : void 0 !== t4._$litType$ ? this.$(t4) : void 0 !== t4.nodeType ? this.T(t4) : d2(t4) ? this.k(t4) : this._(t4);
  }
  O(t4) {
    return this._$AA.parentNode.insertBefore(t4, this._$AB);
  }
  T(t4) {
    this._$AH !== t4 && (this._$AR(), this._$AH = this.O(t4));
  }
  _(t4) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t4 : this.T(l2.createTextNode(t4)), this._$AH = t4;
  }
  $(t4) {
    const { values: i5, _$litType$: s4 } = t4, e5 = "number" == typeof s4 ? this._$AC(t4) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
    if (this._$AH?._$AD === e5) this._$AH.p(i5);
    else {
      const t5 = new R(e5, this), s5 = t5.u(this.options);
      t5.p(i5), this.T(s5), this._$AH = t5;
    }
  }
  _$AC(t4) {
    let i5 = C.get(t4.strings);
    return void 0 === i5 && C.set(t4.strings, i5 = new S2(t4)), i5;
  }
  k(t4) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i5 = this._$AH;
    let s4, e5 = 0;
    for (const h3 of t4) e5 === i5.length ? i5.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i5[e5], s4._$AI(h3), e5++;
    e5 < i5.length && (this._$AR(s4 && s4._$AB.nextSibling, e5), i5.length = e5);
  }
  _$AR(t4 = this._$AA.nextSibling, s4) {
    for (this._$AP?.(false, true, s4); t4 !== this._$AB; ) {
      const s5 = i3(t4).nextSibling;
      i3(t4).remove(), t4 = s5;
    }
  }
  setConnected(t4) {
    void 0 === this._$AM && (this._$Cv = t4, this._$AP?.(t4));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t4, i5, s4, e5, h3) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t4, this.name = i5, this._$AM = e5, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
  }
  _$AI(t4, i5 = this, s4, e5) {
    const h3 = this.strings;
    let o6 = false;
    if (void 0 === h3) t4 = M(this, t4, i5, 0), o6 = !a2(t4) || t4 !== this._$AH && t4 !== E, o6 && (this._$AH = t4);
    else {
      const e6 = t4;
      let n5, r6;
      for (t4 = h3[0], n5 = 0; n5 < h3.length - 1; n5++) r6 = M(this, e6[s4 + n5], i5, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t4 = A : t4 !== A && (t4 += (r6 ?? "") + h3[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e5 && this.j(t4);
  }
  j(t4) {
    t4 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t4 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t4) {
    this.element[this.name] = t4 === A ? void 0 : t4;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t4) {
    this.element.toggleAttribute(this.name, !!t4 && t4 !== A);
  }
};
var z = class extends H {
  constructor(t4, i5, s4, e5, h3) {
    super(t4, i5, s4, e5, h3), this.type = 5;
  }
  _$AI(t4, i5 = this) {
    if ((t4 = M(this, t4, i5, 0) ?? A) === E) return;
    const s4 = this._$AH, e5 = t4 === A && s4 !== A || t4.capture !== s4.capture || t4.once !== s4.once || t4.passive !== s4.passive, h3 = t4 !== A && (s4 === A || e5);
    e5 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t4), this._$AH = t4;
  }
  handleEvent(t4) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t4) : this._$AH.handleEvent(t4);
  }
};
var Z = class {
  constructor(t4, i5, s4) {
    this.element = t4, this.type = 6, this._$AN = void 0, this._$AM = i5, this.options = s4;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t4) {
    M(this, t4);
  }
};
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t4, i5, s4) => {
  const e5 = s4?.renderBefore ?? i5;
  let h3 = e5._$litPart$;
  if (void 0 === h3) {
    const t5 = s4?.renderBefore ?? null;
    e5._$litPart$ = h3 = new k(i5.insertBefore(c3(), t5), t5, void 0, s4 ?? {});
  }
  return h3._$AI(t4), h3;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t4 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t4.firstChild), t4;
  }
  update(t4) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t4), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/custom-element.js
var t3 = (t4) => (e5, o6) => {
  void 0 !== o6 ? o6.addInitializer(() => {
    customElements.define(t4, e5);
  }) : customElements.define(t4, e5);
};

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t4 = o5, e5, r6) => {
  const { kind: n5, metadata: i5 } = r6;
  let s4 = globalThis.litPropertyMetadata.get(i5);
  if (void 0 === s4 && globalThis.litPropertyMetadata.set(i5, s4 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t4 = Object.create(t4)).wrapped = true), s4.set(r6.name, t4), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e5.get.call(this);
      e5.set.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    }, init(e6) {
      return void 0 !== e6 && this.C(o6, void 0, t4, e6), e6;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e5.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t4) {
  return (e5, o6) => "object" == typeof o6 ? r4(t4, e5, o6) : ((t5, e6, o7) => {
    const r6 = e6.hasOwnProperty(o7);
    return e6.constructor.createProperty(o7, t5), r6 ? Object.getOwnPropertyDescriptor(e6, o7) : void 0;
  })(t4, e5, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// src/actions.ts
var HOLD_MS = 500;
var DOUBLE_TAP_MS = 250;
function hasAction(action) {
  return action !== void 0 && action.action !== "none";
}
function hasGestures(config) {
  return config.tap_action === void 0 || [config.tap_action, config.hold_action, config.double_tap_action].some(hasAction);
}
var GestureDetector = class {
  constructor(config, fire) {
    this.config = config;
    this.fire = fire;
    this.held = false;
  }
  pointerDown(event) {
    this.held = false;
    clearTimeout(this.holdTimer);
    if (event.button === 0 && hasAction(this.config()?.hold_action)) {
      this.holdTimer = setTimeout(() => {
        this.held = true;
        this.fire("hold");
      }, HOLD_MS);
    }
  }
  pointerUp() {
    clearTimeout(this.holdTimer);
  }
  click() {
    if (this.held) {
      this.held = false;
      return;
    }
    if (!hasAction(this.config()?.double_tap_action)) {
      this.fire("tap");
      return;
    }
    if (this.tapTimer !== void 0) {
      clearTimeout(this.tapTimer);
      this.tapTimer = void 0;
      this.fire("double_tap");
      return;
    }
    this.tapTimer = setTimeout(() => {
      this.tapTimer = void 0;
      this.fire("tap");
    }, DOUBLE_TAP_MS);
  }
  dispose() {
    clearTimeout(this.holdTimer);
    clearTimeout(this.tapTimer);
    this.tapTimer = void 0;
  }
};

// src/const.ts
var CARD_VERSION = "2.0.1";
var ERROR_FRESH_MS = 24 * 36e5;
var HISTORY_DAYS = 10;
var TICK_MS = 6e4;
var FEATURE_START_MOWING = 1;
var FEATURE_PAUSE = 2;
var FEATURE_DOCK = 4;
var FEATURE_STOP = 8;
var DEFAULT_ICON = "mdi:robot-mower";
var MAMMOTION_ASSETS = "/hacsfiles/ha-mammotion-assets/dist/assets";

// src/editor-parts.ts
function helperOf(text, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function dropdown(name, values, text) {
  return {
    name,
    required: true,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } }
  };
}
function layoutField(layouts, text) {
  return dropdown("layout", layouts, text);
}
function interactionsSection() {
  return {
    type: "expandable",
    name: "interactions",
    flatten: true,
    schema: [
      { name: "tap_action", selector: { ui_action: { default_action: "more-info" } } },
      { name: "hold_action", selector: { ui_action: { default_action: "none" } } },
      { name: "double_tap_action", selector: { ui_action: { default_action: "none" } } }
    ]
  };
}
var editorHelperStyle = /* @__PURE__ */ (() => i`
    .editor-helper {
        margin: 8px 0 24px;
        padding: 0 16px;
        font-size: 12px;
        line-height: 1.4;
        color: var(--secondary-text-color);
    }
`)();

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "Mower status",
    description: "A robotic lawn mower's state, battery, the task under way, its problems and its buttons",
    invalid_configuration: "Invalid configuration. Choose a lawn mower.",
    removed_options: "These options are no longer used, {options}. Remove them.",
    invalid_layout: "Invalid layout. It must be full, compact or line.",
    invalid_icon_mode: "Invalid icon_mode. It must be auto or custom.",
    invalid_icon_color: "Invalid icon_color. It must be true or false.",
    no_entity: "Lawn mower not found",
    no_mower: "Select a lawn mower in the card's settings",
    unavailable: "Unavailable",
    charging: "charging",
    battery: "battery",
    done: "done",
    time_left: "About {time} left",
    battery_value: "Battery {battery}",
    battery_elapsed: "Battery {battery}, {elapsed} elapsed",
    elapsed: "{elapsed} elapsed",
    progress_elapsed: "{progress} done, {elapsed} elapsed",
    progress_done: "{progress} done",
    last_mowed: "Last mowed {when}",
    last_mowed_long_ago: "Last mowed over {days} days ago",
    mileage: "{value} in total"
  },
  when: {
    today: "today",
    yesterday: "yesterday",
    time: "at {clock}",
    format: "{day} {time}"
  },
  duration: {
    minutes: "{minutes} min",
    hours: "{hours} h {minutes} min"
  },
  action: {
    pause: "Pause",
    continue: "Continue task",
    continue_mowing: "Continue mowing",
    start: "Start a new task",
    start_mowing: "Start mowing",
    cancel: "Cancel task",
    cancel_confirm: "Cancel the unfinished task?",
    stop: "Stop",
    stop_confirm: "Stop the mower?",
    dock: "Dock"
  },
  notice: {
    error: "Error",
    error_text: "{when}. {text}",
    error_generic: "The mower reports an error.",
    dismiss: "Dismiss",
    none: "No problems",
    positioning: "Weak positioning",
    positioning_generic: "Positioning is weak.",
    positioning_rtk: "RTK positioning is in {state} mode, not Fix.",
    positioning_vision: "The visual positioning signal is weak.",
    positioning_satellites: "{count} satellites in view.",
    blade: "Blades {used} / {limit} h",
    blade_text: "The blades have been in use for {used} hours, and the limit for changing them is {limit} hours.",
    missing_one: "Entity not found",
    missing_other: "{count} entities not found",
    rain: "Rain",
    rain_text: "The rain sensor detects rain.",
    update: "Update",
    update_text: "Firmware {latest} is available. {installed} is installed now."
  },
  editor: {
    layout: "Layout",
    layout_helper: "Full shows a picture of your choice, or a round gauge, beside the mower's status. Compact leaves them out. Line is a single row with the state, the problems and the buttons.",
    layout_full: "Full",
    layout_compact: "Compact",
    layout_line: "Line",
    entity: "Lawn mower",
    name: "Name",
    name_helper: "Left empty, the name shown is the device's name. If a space is set as its content, the name is hidden. In place of a hidden name, the mower's state is shown.",
    icon_mode: "Icon",
    icon_mode_auto: "Automatic",
    icon_mode_custom: "Custom",
    icon: "Custom icon",
    icon_helper: "Left empty, no icon is shown",
    icon_color: "Colour the icon by state",
    picture: "Picture",
    show_image: "Show a picture",
    show_image_helper: "A picture of the mower, when one is given or found. Without one the card shows a gauge.",
    image: "Picture of your own",
    image_helper: "An address, such as /local/mower.png. Replaces the picture found.",
    image_variant: "Mammotion picture",
    image_variant_helper: "From ha-mammotion-assets, when it is installed",
    image_variant_default: "Standard",
    image_variant_white: "White model",
    show_cancel: "Show the cancel or stop button",
    show_cancel_helper: "The mower's own cancel button, or Home Assistant's stop when it has none",
    blade_warning_hours: "Blade limit",
    blade_warning_hours_helper: "In hours, when the mower reports none of its own",
    entities: "Entities",
    entities_helper: "The card tries to find these on the mower's device automatically. Pick another entity or empty the field if the choice is wrong.",
    interactions: "Interactions",
    tap_action: "Tap",
    hold_action: "Hold",
    double_tap_action: "Double tap"
  },
  slot: {
    battery: "Battery",
    charging: "Charging",
    progress: "Task progress",
    time_left: "Time left",
    elapsed: "Time elapsed",
    error: "Last error",
    error_time: "Error time",
    rain: "Rain",
    positioning: "RTK positioning",
    vision: "Visual positioning",
    satellites: "Satellites",
    blade_time: "Blade time",
    blade_limit: "Blade limit",
    update: "Firmware",
    mileage: "Total distance",
    continue: "Continue task button",
    cancel: "Cancel task button",
    picture: "Picture"
  },
  state: {
    idle: "Idle",
    returning: "Returning",
    error: "Error"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "Ruohonleikkurin tila",
    description: "Robottiruohonleikkurin tila, akku, k\xE4ynniss\xE4 oleva teht\xE4v\xE4, ongelmat ja painikkeet",
    invalid_configuration: "Virheellinen konfiguraatio. Valitse ruohonleikkuri.",
    removed_options: "N\xE4m\xE4 asetukset eiv\xE4t ole en\xE4\xE4 k\xE4yt\xF6ss\xE4, {options}. Poista ne.",
    invalid_layout: "Virheellinen layout. Sen on oltava full, compact tai line.",
    invalid_icon_mode: "Virheellinen icon_mode. Sen on oltava auto tai custom.",
    invalid_icon_color: "Virheellinen icon_color. Sen on oltava true tai false.",
    no_entity: "Ruohonleikkuria ei l\xF6ydy",
    no_mower: "Valitse ruohonleikkuri kortin asetuksista",
    unavailable: "Ei saatavilla",
    charging: "lataa",
    battery: "akku",
    done: "tehty",
    time_left: "Noin {time} j\xE4ljell\xE4",
    battery_value: "Akku {battery}",
    battery_elapsed: "Akku {battery}, {elapsed} kulunut",
    elapsed: "{elapsed} kulunut",
    progress_elapsed: "{progress} tehty, {elapsed} kulunut",
    progress_done: "{progress} tehty",
    last_mowed: "Leikkasi viimeksi {when}",
    last_mowed_long_ago: "Leikkasi viimeksi yli {days} p\xE4iv\xE4\xE4 sitten",
    mileage: "{value} yhteens\xE4"
  },
  when: {
    today: "t\xE4n\xE4\xE4n",
    yesterday: "eilen",
    time: "klo {clock}",
    format: "{day} {time}"
  },
  duration: {
    minutes: "{minutes} min",
    hours: "{hours} h {minutes} min"
  },
  action: {
    pause: "Tauko",
    continue: "Jatka teht\xE4v\xE4\xE4",
    continue_mowing: "Jatka leikkuuta",
    start: "Aloita uusi teht\xE4v\xE4",
    start_mowing: "Aloita leikkuu",
    cancel: "Peru teht\xE4v\xE4",
    cancel_confirm: "Perutaanko keskener\xE4inen teht\xE4v\xE4?",
    stop: "Pys\xE4yt\xE4",
    stop_confirm: "Pys\xE4ytet\xE4\xE4nk\xF6 ruohonleikkuri?",
    dock: "Telakkaan"
  },
  notice: {
    error: "Virhe",
    error_text: "{when}. {text}",
    error_generic: "Ruohonleikkuri ilmoittaa virheest\xE4.",
    dismiss: "Kuittaa",
    none: "Ei ongelmia",
    positioning: "Paikannus heikko",
    positioning_generic: "Paikannus on heikko.",
    positioning_rtk: "RTK-paikannus on {state}-tilassa eik\xE4 Fix-tilassa.",
    positioning_vision: "Kamerapaikannuksen signaali on heikko.",
    positioning_satellites: "Satelliitteja n\xE4kyy {count}.",
    blade: "Ter\xE4t {used} / {limit} h",
    blade_text: "Ter\xE4t ovat olleet k\xE4yt\xF6ss\xE4 {used} tuntia, ja vaihtoraja on {limit} tuntia.",
    missing_one: "Entiteetti\xE4 ei l\xF6ydy",
    missing_other: "{count} entiteetti\xE4 ei l\xF6ydy",
    rain: "Sataa",
    rain_text: "Sadeanturi havaitsee sadetta.",
    update: "P\xE4ivitys",
    update_text: "Laiteohjelmisto {latest} on saatavilla. Nyt k\xE4yt\xF6ss\xE4 on {installed}."
  },
  editor: {
    layout: "Asettelu",
    layout_helper: "T\xE4ysi n\xE4ytt\xE4\xE4 omavalintaisen kuvan, tai py\xF6re\xE4n mittarin leikkurin tilan vieress\xE4. Tiivis j\xE4tt\xE4\xE4 ne pois. Rivi on yksi ainoa rivi, jossa on tila, ongelmat ja painikkeet.",
    layout_full: "T\xE4ysi",
    layout_compact: "Tiivis",
    layout_line: "Rivi",
    entity: "Ruohonleikkuri",
    name: "Nimi",
    name_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 nimen\xE4 n\xE4ytet\xE4\xE4n laitteen nimi. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, nimi piilotetaan. Piilotetun nimen paikalla n\xE4ytet\xE4\xE4n ruohonleikkurin tila.",
    icon_mode: "Kuvake",
    icon_mode_auto: "Automaattinen",
    icon_mode_custom: "Oma",
    icon: "Oma kuvake",
    icon_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 kuvaketta ei n\xE4ytet\xE4",
    icon_color: "V\xE4rit\xE4 kuvake tilan mukaan",
    picture: "Kuva",
    show_image: "N\xE4yt\xE4 kuva",
    show_image_helper: "Kuva ruohonleikkurista, kun sellainen on annettu tai l\xF6ytyy. Ilman kuvaa kortti n\xE4ytt\xE4\xE4 mittarin.",
    image: "Oma kuva",
    image_helper: "Osoite, kuten /local/ruohonleikkuri.png. Korvaa l\xF6ydetyn kuvan.",
    image_variant: "Mammotionin kuva",
    image_variant_helper: "ha-mammotion-assets-paketista, kun se on asennettu",
    image_variant_default: "Tavallinen",
    image_variant_white: "Valkoinen malli",
    show_cancel: "N\xE4yt\xE4 peru- tai pys\xE4yt\xE4-painike",
    show_cancel_helper: "Ruohonleikkurin oma peru-painike, tai Home Assistantin pys\xE4ytys, jos sellaista ei ole",
    blade_warning_hours: "Terien vaihtoraja",
    blade_warning_hours_helper: "Tunteina, jos ruohonleikkuri ei kerro omaansa",
    entities: "Entiteetit",
    entities_helper: "Kortti yritt\xE4\xE4 l\xF6yt\xE4\xE4 n\xE4m\xE4 ruohonleikkurin laitteelta automaattisesti. Vaihda entiteetti toiseen tai tyhjenn\xE4 kentt\xE4, mik\xE4li valinta on v\xE4\xE4r\xE4.",
    interactions: "Toiminnot",
    tap_action: "Napautus",
    hold_action: "Pitk\xE4 painallus",
    double_tap_action: "Kaksoisnapautus"
  },
  slot: {
    battery: "Akku",
    charging: "Lataus",
    progress: "Teht\xE4v\xE4n edistyminen",
    time_left: "Aikaa j\xE4ljell\xE4",
    elapsed: "Kulunut aika",
    error: "Viimeisin virhe",
    error_time: "Virheen aika",
    rain: "Sade",
    positioning: "RTK-paikannus",
    vision: "Kamerapaikannus",
    satellites: "Satelliitit",
    blade_time: "Terien k\xE4ytt\xF6aika",
    blade_limit: "Terien vaihtoraja",
    update: "Laiteohjelmisto",
    mileage: "Kokonaismatka",
    continue: "Jatka teht\xE4v\xE4\xE4 -painike",
    cancel: "Peru teht\xE4v\xE4 -painike",
    picture: "Kuva"
  },
  state: {
    idle: "Valmiustilassa",
    returning: "Palaa telakkaan",
    error: "Virhe"
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key) {
  return translateOwn(language, key) ?? read(LANGUAGES.en, key) ?? key;
}
function translateOwn(language, key) {
  for (const code of languageCodes(language)) {
    const text = read(LANGUAGES[code], key);
    if (text !== void 0) {
      return text;
    }
  }
  return void 0;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/types.ts
var SLOTS = [
  "battery",
  "charging",
  "progress",
  "time_left",
  "elapsed",
  "error",
  "error_time",
  "rain",
  "positioning",
  "vision",
  "satellites",
  "blade_time",
  "blade_limit",
  "update",
  "mileage",
  "continue",
  "cancel",
  "picture"
];
var NONE = "none";
var LAYOUTS = ["full", "compact", "line"];
var REMOVED_OPTIONS = ["height_mode", "height", "max_height", "row_step", "scroll_indicator"];
function removedOptions(config) {
  return REMOVED_OPTIONS.filter((name) => name in config);
}
var ICON_MODES = ["auto", "custom"];
function iconModeOf(config) {
  return config.icon_mode ?? (config.icon ? "custom" : "auto");
}

// src/slots.ts
var SLOT_DOMAINS = {
  battery: ["sensor"],
  charging: ["binary_sensor"],
  progress: ["sensor"],
  time_left: ["sensor"],
  elapsed: ["sensor"],
  error: ["sensor"],
  error_time: ["sensor"],
  rain: ["binary_sensor", "sensor"],
  positioning: ["sensor", "binary_sensor"],
  vision: ["sensor", "binary_sensor"],
  satellites: ["sensor"],
  blade_time: ["sensor"],
  blade_limit: ["sensor"],
  update: ["update"],
  mileage: ["sensor"],
  continue: ["button"],
  cancel: ["button"],
  picture: ["image"]
};
var GENERIC = {
  battery: (entity) => domain(entity.entity_id) === "sensor" && entity.attributes.device_class === "battery",
  charging: (entity) => domain(entity.entity_id) === "binary_sensor" && entity.attributes.device_class === "battery_charging",
  rain: (entity) => domain(entity.entity_id) === "binary_sensor" && entity.attributes.device_class === "moisture",
  update: (entity) => domain(entity.entity_id) === "update"
};
var STANDARD_STATES = /* @__PURE__ */ new Set(["mowing", "docked", "paused", "returning", "idle", "error", "unavailable", "unknown"]);
var PRESETS = {
  mammotion: {
    slots: {
      battery: "battery_percent",
      progress: "progress",
      time_left: "left_time",
      elapsed: "elapsed_time",
      error: "error_1_message",
      error_time: "error_1_time",
      rain: "rain_detected",
      positioning: "positioning_mode",
      vision: "visual_positioning_status",
      satellites: "gps_stars",
      blade_time: "blade_used_time",
      blade_limit: "blade_used_warn_time",
      update: "update",
      mileage: "maintenance_distance",
      continue: "continue_last_job",
      cancel: "cancel_task"
    }
  },
  sunseeker: {
    slots: {
      error: "sunseeker_error_text",
      rain: "sunseeker_rain_status",
      picture: "mower_robot_image"
    },
    states: {
      working: "mowing",
      mowing_border: "mowing",
      continue_mowing: "mowing",
      locating: "mowing",
      edge_confirming: "mowing",
      auto_mapping: "mowing",
      return: "returning",
      on_the_way_home: "returning",
      pause: "paused",
      return_pause: "paused",
      build_map_paused: "paused",
      charging: "docked",
      charging_full: "docked",
      standby: "idle",
      stop: "idle",
      sleep: "idle",
      remote_control: "idle",
      updating_firmware: "idle",
      enter_pin: "idle",
      unknown4: "idle",
      stuck: "error",
      offline: "unavailable"
    },
    // An older Sunseeker puts its error's text in place of its state.
    otherStates: "error",
    chargingStates: ["charging"],
    plainStates: ["standby"]
  }
};
function presetOf(hass, mower) {
  return PRESETS[platformOf(hass, mower) ?? ""];
}
function activityOf(preset, state) {
  return preset?.states?.[state] ?? (STANDARD_STATES.has(state) ? state : preset?.otherStates ?? state);
}
function domain(entityId) {
  return entityId.split(".")[0];
}
function platformOf(hass, mower) {
  return hass.entities?.[mower]?.platform;
}
var onDevice = /* @__PURE__ */ new WeakMap();
function deviceEntities(hass, mower) {
  const registry2 = hass.entities;
  const deviceId = registry2?.[mower]?.device_id;
  if (!deviceId || !registry2) {
    return [];
  }
  let mowers = onDevice.get(registry2);
  if (!mowers) {
    mowers = /* @__PURE__ */ new Map();
    onDevice.set(registry2, mowers);
  }
  let found = mowers.get(mower);
  if (!found) {
    found = Object.values(registry2).filter((entry) => !!entry && entry.device_id === deviceId && entry.entity_id !== mower).sort((a3, b3) => Number(!!a3?.hidden) - Number(!!b3?.hidden) || a3.entity_id.localeCompare(b3.entity_id)).map((entry) => entry.entity_id);
    mowers.set(mower, found);
  }
  return found;
}
function detectSlots(hass, mower) {
  const entities = deviceEntities(hass, mower);
  const preset = presetOf(hass, mower)?.slots ?? {};
  const found = {};
  for (const slot of SLOTS) {
    const key = preset[slot];
    const byKey = key ? entities.find((id) => SLOT_DOMAINS[slot].includes(domain(id)) && hass.entities?.[id]?.translation_key === key) : void 0;
    const generic = GENERIC[slot];
    const entity = byKey ?? (generic ? entities.find((id) => !!hass.states[id] && generic(hass.states[id])) : void 0);
    if (entity) {
      found[slot] = entity;
    }
  }
  return found;
}
function resolveSlots(hass, config) {
  const slots = { ...detectSlots(hass, config.entity) };
  for (const [slot, entity] of Object.entries(config.entities ?? {})) {
    if (!SLOTS.includes(slot)) {
      continue;
    }
    if (entity === NONE || !entity) {
      delete slots[slot];
    } else {
      slots[slot] = entity;
    }
  }
  return slots;
}
function missingEntities(hass, config) {
  const named = SLOTS.map((slot) => config.entities?.[slot]).filter((id) => !!id && id !== NONE);
  return [...new Set(named)].filter((id) => !hass.states[id]);
}
function slotChanges(found, chosen, previous = {}) {
  const changes = {};
  for (const slot of SLOTS) {
    const value = chosen[slot] || void 0;
    if (value === (found[slot] || void 0)) {
      if (!value && previous[slot] === NONE) {
        changes[slot] = NONE;
      }
      continue;
    }
    changes[slot] = value ?? NONE;
  }
  return changes;
}

// src/editor.ts
var DEFAULTS = {
  layout: "full",
  icon_color: true,
  show_image: true,
  show_cancel: true,
  image_variant: "default"
};
function sourceSchema(config, text) {
  const custom = iconModeOf(config) === "custom";
  return [
    layoutField(LAYOUTS, text),
    ...config.layout === "line" ? [] : [{ name: "name", selector: { text: {} } }],
    dropdown("icon_mode", ICON_MODES, text),
    ...custom ? [{ name: "icon", selector: { icon: {} } }] : [],
    ...custom && !config.icon ? [] : [{ name: "icon_color", selector: { boolean: {} } }],
    { name: "entity", required: true, selector: { entity: { domain: "lawn_mower" } } }
  ];
}
function restSchema(config, mammotion, text) {
  const full = (config.layout ?? "full") === "full";
  return [
    ...full ? [pictureSchema(mammotion, text)] : [],
    { name: "blade_warning_hours", selector: { number: { min: 0, max: 5e3, step: 1, mode: "box", unit_of_measurement: "h" } } },
    { name: "show_cancel", selector: { boolean: {} } },
    interactionsSection()
  ];
}
function pictureSchema(mammotion, text) {
  return {
    type: "expandable",
    name: "",
    flatten: true,
    title: text("editor.picture"),
    icon: "mdi:image-outline",
    schema: [
      { name: "show_image", selector: { boolean: {} } },
      { name: "image", selector: { text: {} } },
      ...mammotion ? [dropdown("image_variant", ["default", "white"], text)] : []
    ]
  };
}
var SLOTS_SCHEMA = SLOTS.map((slot) => ({ name: slot, selector: { entity: { domain: SLOT_DOMAINS[slot] } } }));
var MowerStatusCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:mower-status-card", entity: "" };
  }
  setConfig(config) {
    this.config = { ...config };
  }
  render() {
    if (!this.hass) {
      return A;
    }
    const data = { ...DEFAULTS, ...this.config, icon_mode: iconModeOf(this.config) };
    const mammotion = !!this.config.entity && platformOf(this.hass, this.config.entity) === "mammotion";
    const form = (schema) => b2`<ha-form
                .hass=${this.hass}
                .data=${data}
                .schema=${schema}
                .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry) => this.helper(entry.name)}
                @value-changed=${this.mainChanged}
            ></ha-form>`;
    return b2`${form(sourceSchema(this.config, (key) => this.text(key)))} ${this.config.entity ? this.slotsPanel() : A}
        ${form(restSchema(this.config, mammotion, (key) => this.text(key)))}`;
  }
  /** Each slot shows what is used: the found entity, the one chosen instead, or nothing when it was turned off. */
  slotsPanel() {
    const found = detectSlots(this.hass, this.config.entity);
    const chosen = { ...found };
    for (const [slot, entity] of Object.entries(this.config.entities ?? {})) {
      chosen[slot] = entity === NONE ? "" : entity;
    }
    return b2`
            <ha-expansion-panel outlined .header=${this.text("editor.entities")} .leftChevron=${true}>
                <ha-icon slot="leading-icon" icon="mdi:format-list-bulleted"></ha-icon>
                <p class="editor-helper">${this.text("editor.entities_helper")}</p>
                <ha-form
                    .hass=${this.hass}
                    .data=${chosen}
                    .schema=${SLOTS_SCHEMA}
                    .computeLabel=${(entry) => this.text(`slot.${entry.name}`)}
                    @value-changed=${(event) => this.slotsChanged(found, event.detail.value)}
                ></ha-form>
            </ha-expansion-panel>
        `;
  }
  static get styles() {
    return [
      editorHelperStyle,
      i`
                ha-expansion-panel {
                    display: block;
                    margin: 24px 0;
                }
            `
    ];
  }
  mainChanged(event) {
    const config = { ...event.detail.value };
    if (config.entity !== this.config.entity) {
      delete config.entities;
      delete config.image_variant;
      delete config.image;
      delete config.name;
      delete config.blade_warning_hours;
    }
    if (config.icon_mode === ICON_MODES[0]) {
      delete config.icon_mode;
      delete config.icon;
    }
    for (const key of ["name", "icon", "image", "blade_warning_hours"]) {
      if (config[key] === "" || config[key] === void 0 || config[key] === null || config[key] === 0) {
        delete config[key];
      }
    }
    for (const [key, value] of Object.entries(DEFAULTS)) {
      if (config[key] === value || config[key] === void 0 || config[key] === null) {
        delete config[key];
      }
    }
    this.fire(config);
  }
  slotsChanged(found, chosen) {
    const config = { ...this.config };
    const changes = slotChanges(found, chosen, this.config.entities);
    if (Object.keys(changes).length) {
      config.entities = changes;
    } else {
      delete config.entities;
    }
    this.fire(config);
  }
  fire(config) {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  }
  text(key) {
    return translate(this.language(), key);
  }
  helper(name) {
    return helperOf((key) => this.text(key), name);
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
};
__decorateClass([
  n4({ attribute: false })
], MowerStatusCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], MowerStatusCardEditor.prototype, "config", 2);
MowerStatusCardEditor = __decorateClass([
  t3("mower-status-card-editor")
], MowerStatusCardEditor);

// src/fit.ts
var SLACK_PX = 0.01;
function pillsAndMarks(widths, room, gap, mark, markGap) {
  let used = 0;
  const ends = widths.map((width, index) => used += width + (index ? gap : 0));
  if (!widths.length || ends.at(-1) <= room + SLACK_PX) return { words: widths.length, marks: 0 };
  for (let words = widths.length - 1; words > 0; words--) {
    const left = room - ends[words - 1] - gap;
    if (left + SLACK_PX >= mark) return { words, marks: marksThatFit(widths.length - words, left, mark, markGap) };
  }
  return { words: 0, marks: marksThatFit(widths.length, room, mark, markGap) };
}
function marksThatFit(count, room, mark, gap) {
  if (!count) return 0;
  return Math.min(count, Math.max(1, Math.floor((room + gap + SLACK_PX) / (mark + gap))));
}

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var lookLine = /* @__PURE__ */ (() => i`
    .look-line {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 10px;
        box-sizing: border-box;
        height: 56px;
        padding: 12px;
    }

    /* A line inside a card of 56 px, rather than the card itself, has what the card's border leaves, or it runs past the
       card's inside and its content sits below the middle. A panel view and some themes set the border's width to a 0
       without a unit, which makes the sum invalid, so the least height fills the card where a line has no disc. */
    .look-line.look-line-inset {
        height: calc(56px - 2 * var(--ha-card-border-width, 1px));
        min-height: min(56px, 100%);
    }

    .look-line-main {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 16px;
        line-height: 24px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* Its basis is 0, so the main text has the first claim on the room. The words and the icons lie in one cell, the
       hidden one keeping its width, so each can be measured whichever is shown. */
    .look-line-rest {
        flex: 1 1 0;
        min-width: 0;
        display: grid;
        justify-items: end;
        font-size: 13px;
        line-height: 20px;
        color: var(--secondary-text-color);
    }

    .look-rest-long,
    .look-rest-short {
        grid-area: 1 / 1;
        max-width: 100%;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .look-rest-short {
        display: flex;
        align-items: center;
        gap: 10px;
        visibility: hidden;
    }

    .look-fit-icons .look-rest-long,
    .look-fit-none .look-rest-long {
        visibility: hidden;
    }

    .look-fit-icons .look-rest-short {
        visibility: visible;
    }

    .look-rest-item {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        --mdc-icon-size: 16px;
    }

    .look-rest-item ha-icon {
        display: flex;
    }

    /* A part that is only an icon, in the words before the rest. */
    .look-rest-icon {
        display: inline-flex;
        vertical-align: -3px;
        margin-inline-end: 6px;
        --mdc-icon-size: 16px;
    }

    .look-rest-short .look-rest-icon {
        margin-inline-end: 0;
    }

    /* Hidden but still laid out, out of the flow at the row's end, so measureLine() can read the room it needs. */
    .look-line-iconic .look-line-label {
        position: absolute;
        inset-inline-end: 0;
        visibility: hidden;
        white-space: nowrap;
        pointer-events: none;
    }
`)();
function lineRest(parts, fit) {
  const icon = (part) => {
    const title = part.title ?? part.long ?? "";
    return b2`<ha-icon
            class="look-rest-icon ${part.tone ?? ""}"
            icon=${part.icon ?? ""}
            title=${title}
            aria-label=${title}
        ></ha-icon>`;
  };
  const worded = parts.filter((part) => part.long);
  return b2`<span class="look-line-rest">
        <span class="look-rest-long" aria-hidden=${fit.rest === "words" ? "false" : "true"}
            >${parts.filter((part) => !part.long && part.icon).map(icon)}${worded.map(
    (part, index) => b2`${index ? " \xB7 " : ""}<span class=${part.tone ?? ""} title=${part.title ?? A}>${part.long}</span>`
  )}</span
        >
        <span class="look-rest-short" aria-hidden=${fit.rest === "icons" ? "false" : "true"}>
            ${parts.filter((part) => part.icon && !part.minor).map(
    (part) => part.long || part.short !== void 0 ? b2`<span
                              class="look-rest-item ${part.tone ?? ""}"
                              title=${part.title ?? part.long ?? ""}
                              aria-label=${part.title ?? part.long ?? ""}
                              ><ha-icon icon=${part.icon}></ha-icon>${part.short ?? A}</span
                          >` : icon(part)
  )}
        </span>
    </span>`;
}
var SLACK_PX2 = 0.01;
var LABEL_ROOM_PX = 24;
function measureLine(root, drawn) {
  const cut = (part) => !!part && part.scrollWidth > part.clientWidth + SLACK_PX2;
  const empty = (part) => !part || !part.textContent?.trim() && !part.childElementCount;
  const main = root.querySelector(".look-line-main");
  const text = root.querySelector(".look-line-label");
  let label = true;
  if (text && main) {
    if (drawn.label) {
      label = !cut(main);
    } else {
      const free = root.querySelector(".look-line-rest")?.clientWidth ?? 0;
      label = !cut(main) && free >= text.offsetWidth + LABEL_ROOM_PX;
    }
  }
  const long = root.querySelector(".look-rest-long");
  const short = root.querySelector(".look-rest-short");
  const rest = empty(long) || !cut(long) ? "words" : !empty(short) && !cut(short) ? "icons" : "none";
  return { rest, label };
}
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text : A}>${text}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text, ids);
}

// src/mower.ts
var TASK_STATES = /* @__PURE__ */ new Set(["mowing", "paused", "returning", "error"]);
var EMPTY = /* @__PURE__ */ new Set(["", "unknown", "unavailable", "none", "null"]);
var NO_ERROR = /* @__PURE__ */ new Set([...EMPTY, "no_error", "ok", "normal"]);
function hasTask(state) {
  return TASK_STATES.has(state ?? "");
}
function mainAction(state, features) {
  if (state === "mowing") {
    return features & FEATURE_PAUSE || !(features & FEATURE_DOCK) ? "pause" : "dock";
  }
  return hasTask(state) ? "continue" : "start";
}
function numberOf(entity) {
  if (!entity || EMPTY.has(entity.state.toLowerCase())) {
    return null;
  }
  const value = Number(entity.state);
  return Number.isFinite(value) ? value : null;
}
function minutesOf(entity) {
  const value = numberOf(entity);
  if (value === null) {
    return null;
  }
  const unit = String(entity?.attributes.unit_of_measurement ?? "min");
  const factor = { s: 1 / 60, min: 1, h: 60, d: 1440 };
  return value * (factor[unit] ?? 1);
}
function errorText(raw, language) {
  const text = (raw ?? "").trim().replace(/^[a-z][\w-]{0,15}:\s+/, "");
  if (EMPTY.has(text.toLowerCase())) {
    return null;
  }
  return text.charAt(0).toLocaleUpperCase(language) + text.slice(1);
}
function errorTime(time) {
  const reported = time && !EMPTY.has(time.state.toLowerCase()) ? Date.parse(time.state) : NaN;
  return Number.isFinite(reported) ? reported : null;
}
function lastMowingEnd(rows) {
  let end = null;
  for (let index = 1; index < rows.length; index++) {
    if (rows[index - 1].s === "mowing" && rows[index].s !== "mowing") {
      end = (rows[index].lc ?? rows[index].lu) * 1e3;
    }
  }
  return end;
}
function lastMowingStart(rows) {
  let start = null;
  for (let index = 1; index < rows.length; index++) {
    if (rows[index - 1].s !== "mowing" && rows[index].s === "mowing") {
      start = (rows[index].lc ?? rows[index].lu) * 1e3;
    }
  }
  return start;
}
var MAMMOTION_MODELS = [
  ["Yuka-MN", "yuka_mn"],
  ["Yuka-MV", "yuka_mn_231"],
  ["Yuka-ML", "yuka_ml"],
  ["Yuka-VP", "yuka_vp"],
  ["Yuka-", "yuka"],
  ["Luba-VP", "luba_vp"],
  ["Luba-MN", "luba_mn"],
  ["Luba-LD", "luba_ld"],
  ["Luba-VA", "luba_442"],
  ["Luba-LA", "new_luba_la_432"],
  ["Luba-MB", "luba_mb"],
  ["Luba-HM", "new_pro"],
  // The Luba 2 has no picture there, and must not fall through to the Luba 1's.
  ["Luba-VS", null],
  ["Luba", "luba"]
];
function mammotionPictures(deviceName, variant) {
  const model = MAMMOTION_MODELS.find(([prefix]) => (deviceName ?? "").startsWith(prefix));
  if (!model?.[1]) {
    return [];
  }
  const stems = variant === "white" ? [`${model[1]}_white`, model[1]] : [model[1]];
  return stems.flatMap((stem) => [".webp", ".png"].map((extension) => `${MAMMOTION_ASSETS}/dc_bg_main_car_${stem}${extension}`));
}
function weakPositioning(entity, bad) {
  if (!entity) {
    return false;
  }
  return entity.entity_id.startsWith("binary_sensor.") ? entity.state === "on" : bad.includes(entity.state);
}
function notices({
  states,
  mowerState,
  now,
  language,
  bladeWarningHours,
  format,
  stateError,
  lastStart,
  missing = [],
  dismissed
}) {
  const found = [];
  const reported = states.error;
  const error = reported && !NO_ERROR.has(reported.state.toLowerCase()) ? errorText(format(reported), language) : null;
  const errorAt = error ? errorTime(states.error_time) : null;
  const over = errorAt !== null && ((lastStart ?? -Infinity) > errorAt || (dismissed ?? -Infinity) >= errorAt);
  if (error && (mowerState === "error" || errorAt !== null && now - errorAt < ERROR_FRESH_MS && !over)) {
    found.push({ id: "error", level: "red", values: { text: error, time: errorAt === null ? "" : String(errorAt) } });
  } else if (mowerState === "error") {
    found.push({ id: "error", level: "red", values: { text: errorText(stateError, language) ?? "", time: "" } });
  }
  const outside = mowerState === "mowing" || mowerState === "returning" || !!states.charging && hasTask(mowerState) && states.charging.state !== "on";
  if (outside) {
    const rtkBad = weakPositioning(states.positioning, ["None", "Single", "Float"]);
    const visionBad = weakPositioning(states.vision, ["SIGNAL_NONE", "SIGNAL_BAD"]);
    if (rtkBad || visionBad) {
      const rtkMode = rtkBad && states.positioning?.entity_id.startsWith("sensor.") ? states.positioning.state : "";
      found.push({
        id: "positioning",
        level: "amber",
        values: {
          rtk: rtkMode,
          vision: visionBad ? "1" : "",
          generic: rtkBad && !rtkMode ? "1" : "",
          satellites: numberOf(states.satellites)?.toString() ?? ""
        }
      });
    }
  }
  const used = minutesOf(states.blade_time);
  const ownLimit = minutesOf(states.blade_limit);
  const limit = ownLimit && ownLimit > 0 ? ownLimit : bladeWarningHours && bladeWarningHours > 0 ? bladeWarningHours * 60 : null;
  if (used !== null && limit !== null && used >= limit) {
    found.push({ id: "blade", level: "amber", values: { used: String(Math.floor(used / 60)), limit: String(Math.round(limit / 60)) } });
  }
  if (missing.length) {
    found.push({ id: "missing", level: "amber", values: { count: String(missing.length), ids: missing.join("\n") } });
  }
  if (states.rain?.state === "on" || states.rain?.state === "wet") {
    found.push({ id: "rain", level: "blue", values: {} });
  }
  if (states.update?.state === "on") {
    found.push({
      id: "update",
      level: "blue",
      values: {
        latest: String(states.update.attributes.latest_version ?? ""),
        installed: String(states.update.attributes.installed_version ?? "")
      }
    });
  }
  return found;
}

// src/mower-status-card.ts
console.info(
  `%c  MOWER-STATUS-CARD 
%c  ${CARD_VERSION}    `,
  "color: orange; font-weight: bold; background: black",
  "color: white; font-weight: bold; background: dimgray"
);
var registry = window;
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
  type: "mower-status-card",
  name: translate(browserLanguage(), "common.name"),
  description: translate(browserLanguage(), "common.description"),
  documentationURL: "https://github.com/jesmak/mower-status-card",
  preview: true
});
var pictureChecks = /* @__PURE__ */ new Map();
function pictureExists(url) {
  if (!pictureChecks.has(url)) {
    const check = fetch(url, { method: "HEAD" }).then(
      (response) => response.ok,
      () => false
    );
    pictureChecks.set(url, check);
    void check.then((found) => {
      if (!found) {
        pictureChecks.delete(url);
      }
    });
  }
  return pictureChecks.get(url);
}
function storedDismissal(entityId) {
  try {
    const stored = Number(localStorage.getItem(`mower-status-card.dismissed.${entityId}`));
    return stored > 0 ? stored : null;
  } catch {
    return null;
  }
}
function withUnit(text) {
  return text.replace(/(\d) (?=\S)/g, "$1\xA0");
}
var dateFormats = /* @__PURE__ */ new Map();
function dateFormat(language, options) {
  const key = `${language} ${JSON.stringify(options)}`;
  let format = dateFormats.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(language, options);
    dateFormats.set(key, format);
  }
  return format;
}
var percentFormats = /* @__PURE__ */ new Map();
function percentFormat(language) {
  let format = percentFormats.get(language);
  if (!format) {
    format = new Intl.NumberFormat(language, { style: "percent", maximumFractionDigits: 0 });
    percentFormats.set(language, format);
  }
  return format;
}
var ROWS = { full: 4, compact: 3, line: 1 };
var MIN_COLUMNS = 9;
var ROW_PX = 56;
var ROW_GAP_PX = 8;
function heightOf(rows) {
  return rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX;
}
var NARROW_PX = 400;
var PILL_GAP_PX = 6;
var MARK_PX = 24;
var MARK_GAP_PX = 4;
var LINE_MARKS = 3;
var LINE_STEPS = 3;
var DOCK_STEP = 2;
var STOP_STEP = 3;
var LINE_ROOM_PX = 24;
var TIP_GAP_PX = 6;
var SLACK_PX3 = 0.01;
var MowerStatusCard = class extends i4 {
  constructor() {
    super(...arguments);
    this.picture = null;
    this.framedPictures = /* @__PURE__ */ new Set();
    /** The addresses of pictures that didn't load, without their tokens. */
    this.failedPictures = /* @__PURE__ */ new Set();
    this.lastStart = null;
    this.dismissals = /* @__PURE__ */ new Map();
    this.narrow = false;
    this.pillFit = { words: Infinity, marks: 0 };
    this.marksKept = Infinity;
    /** The card's width and the compact status text that `marksKept` was measured for. */
    this.marksFor = "";
    this.lineFit = { rest: "words", label: true };
    this.lineSteps = 0;
    this.lineFreed = [];
    this.slots = {};
    /** What the mower is doing, in Home Assistant's lawn_mower states, whatever words its integration uses. */
    this.activity = "";
    this.notices = [];
    this.tipPinned = false;
    /** A tap, a hold or a double tap on the mower's name or picture. */
    this.gestures = new GestureDetector(
      () => this.config,
      (gesture) => this.act(gesture)
    );
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measureSoon());
    this.released = () => this.gestures.pointerUp();
    this.onTipOver = (event) => {
      if (event.pointerType === "touch" || this.tipPinned) return;
      const target = event.target.closest("[data-tip]");
      if (target && target !== this.tipFor) this.showTip(target, false);
    };
    this.onTipOut = (event) => {
      if (this.tipPinned || !this.tipFor) return;
      if (!this.tipFor.contains(event.relatedTarget)) this.hideTip();
    };
    /** Focus leaving the part closes a popup it opened, unless the popup is pinned. */
    this.onTipBlur = (event) => {
      if (this.tipPinned || !this.tipFor) return;
      if (!this.tipFor.contains(event.relatedTarget)) this.hideTip();
    };
    /** A pill or a mark reached by the keyboard shows its popup, which Enter then pins. */
    this.onTipFocus = (event) => {
      const target = event.target;
      if (!target.matches(":focus-visible") || this.tipPinned) return;
      const tipped = target.closest("[data-tip]");
      if (tipped) this.showTip(tipped, false);
    };
    /**
     * A click or a tap on a pill or a mark pins its popup, or closes it again, and opens nothing else. A click in a pinned
     * popup is its own, for its buttons. Any other click closes it and goes on to whatever it opens.
     */
    this.tipClick = {
      handleEvent: (event) => {
        const element = event.target;
        if (element.closest(".tip")) return;
        const target = element.closest("[data-tip]");
        if (!target) {
          this.hideTip();
          return;
        }
        event.stopPropagation();
        if (this.tipFor === target && this.tipPinned) {
          this.hideTip();
          return;
        }
        this.showTip(target, true);
      },
      capture: true
    };
    this.hideTip = () => {
      const tip = this.renderRoot.querySelector("ha-card > .tip");
      if (tip) {
        tip.hidden = true;
        tip.classList.remove("pinned");
      }
      this.tipFor?.classList.remove("open");
      this.tipFor = void 0;
      this.tipPinned = false;
      document.removeEventListener("click", this.outsideClick, true);
    };
    /** A click anywhere else on the page closes a pinned popup. One in the card is the card's own to handle. */
    this.outsideClick = (event) => {
      if (!event.composedPath().includes(this)) this.hideTip();
    };
    /** A picture of the mower's own that is transparent at its corners, a cut-out, gets the same frame as a model picture. */
    this.pictureLoaded = (event) => {
      const img = event.target;
      if (isModelPicture(this.picture)) {
        return;
      }
      const address = pictureAddress(img.src);
      const framed = hasTransparentCorners(img);
      if (framed !== this.framedPictures.has(address)) {
        const pictures = new Set(this.framedPictures);
        if (framed) {
          pictures.add(address);
        } else {
          pictures.delete(address);
        }
        this.framedPictures = pictures;
      }
    };
    /** A picture that doesn't load, such as a mistyped address, gives the card its gauge back rather than a broken image. */
    this.pictureFailed = () => {
      if (this.picture) {
        this.failedPictures.add(pictureAddress(this.picture));
      }
      this.picture = null;
      this.pictureKey = void 0;
    };
  }
  static getConfigElement() {
    return document.createElement("mower-status-card-editor");
  }
  /** Offers the first lawn mower there is when the card is added from the picker. */
  static getStubConfig(hass) {
    return { entity: Object.keys(hass?.states ?? {}).find((id) => domain(id) === "lawn_mower") ?? "" };
  }
  setConfig(config) {
    const language = browserLanguage();
    if (!config || typeof config.entity !== "string" || config.entity !== "" && domain(config.entity) !== "lawn_mower") {
      throw new Error(translate(language, "common.invalid_configuration"));
    }
    const removed = removedOptions(config);
    if (removed.length) {
      throw new Error(translate(language, "common.removed_options").replace("{options}", removed.join(", ")));
    }
    if (config.layout != null && !LAYOUTS.includes(config.layout)) {
      throw new Error(translate(language, "common.invalid_layout"));
    }
    if (config.icon_mode != null && !ICON_MODES.includes(config.icon_mode)) {
      throw new Error(translate(language, "common.invalid_icon_mode"));
    }
    if (config.icon_color != null && typeof config.icon_color !== "boolean") {
      throw new Error(translate(language, "common.invalid_icon_color"));
    }
    this.config = { ...config, name: config.name == null ? void 0 : String(config.name) };
  }
  getCardSize() {
    return ROWS[this.kind()];
  }
  /** The rows are the card's only height, so the layout tab can't change them, and each layout has its least width. */
  getGridOptions() {
    const kind = this.kind();
    const rows = ROWS[kind];
    return { columns: 12, min_columns: MIN_COLUMNS, max_columns: 12, rows, min_rows: rows, max_rows: rows };
  }
  /** "Yesterday" and a day-old error age on their own, so the card redraws itself while it is on the page. */
  connectedCallback() {
    super.connectedCallback();
    this.requestUpdate();
    this.ticker = setInterval(() => this.requestUpdate(), TICK_MS);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this.ticker);
    this.resizes?.disconnect();
    this.observed = void 0;
    this.gestures.dispose();
    this.hideTip();
    cancelAnimationFrame(this.frame ?? 0);
  }
  shouldUpdate(changed) {
    const previous = changed.get("hass");
    if (!this.config || !this.observed || !changed.has("hass") || !previous || changed.size > 1) {
      return true;
    }
    if (previous.entities !== this.hass?.entities || previous.devices !== this.hass?.devices || previous.locale !== this.hass?.locale || previous.config !== this.hass?.config || previous.language !== this.hass?.language || previous.localize !== this.hass?.localize || previous.formatEntityState !== this.hass?.formatEntityState) {
      return true;
    }
    return [this.config.entity, ...Object.values(this.slots)].some((id) => previous.states[id] !== this.hass?.states[id]);
  }
  willUpdate(changed) {
    if (changed.has("config")) {
      this.pillFit = { words: Infinity, marks: 0 };
      this.marksKept = Infinity;
      this.lineSteps = 0;
      this.lineFreed = [];
    }
    if (!this.hass || !this.config) {
      return;
    }
    this.slots = resolveSlots(this.hass, this.config);
    const mower = this.hass.states[this.config.entity];
    this.preset = presetOf(this.hass, this.config.entity);
    this.activity = activityOf(this.preset, mower?.state ?? "");
    const found = notices({
      states: this.slotStates(),
      mowerState: this.activity,
      // An integration's own word for an error, or an older Sunseeker's error text in place of its state.
      stateError: mower && this.activity === "error" && mower.state !== "error" ? this.hass.formatEntityState(mower) : void 0,
      now: Date.now(),
      language: this.language(),
      bladeWarningHours: this.config.blade_warning_hours,
      format: (entity) => this.hass.formatEntityState(entity),
      lastStart: this.lastStart,
      missing: missingEntities(this.hass, this.config),
      // Another card of the same mower on the page may have dismissed a newer error since.
      dismissed: Math.max(storedDismissal(this.config.entity) ?? 0, this.dismissals.get(this.config.entity) ?? 0) || null
    });
    if (found.map((notice) => notice.id).join() !== this.notices.map((notice) => notice.id).join()) {
      this.pillFit = { words: Infinity, marks: 0 };
      this.marksKept = Infinity;
      this.lineSteps = 0;
      this.lineFreed = [];
    }
    this.notices = found;
    this.findPicture(mower);
    this.readHistory(mower);
  }
  updated() {
    if (!this.isConnected) return;
    const card = this.renderRoot.querySelector("ha-card") ?? void 0;
    if (card !== this.observed) {
      if (this.observed) this.resizes?.unobserve(this.observed);
      if (card) this.resizes?.observe(card);
      this.observed = card;
    }
    if (this.tipFor) {
      if (this.tipFor.isConnected && this.tipFor.mowerTip?.length) {
        this.showTip(this.tipFor, this.tipPinned);
      } else {
        this.hideTip();
      }
    }
    this.measureSoon();
  }
  kind() {
    return this.config?.layout ?? "full";
  }
  measureSoon() {
    cancelAnimationFrame(this.frame ?? 0);
    this.frame = requestAnimationFrame(() => this.measure());
  }
  /**
   * Measures what depends on the card's width, a step at a time: a change is drawn and measured again on the next
   * render, so each measure sees the layout the one before it gave.
   */
  measure() {
    const card = this.renderRoot.querySelector("ha-card");
    if (!card?.offsetWidth) return;
    const narrow = card.offsetWidth < NARROW_PX;
    if (narrow !== this.narrow) {
      this.narrow = narrow;
      return;
    }
    const kind = this.kind();
    if (kind === "full") {
      const fit = this.measurePills(card);
      if (fit.words !== this.pillFit.words || fit.marks !== this.pillFit.marks) this.pillFit = fit;
    } else if (kind === "compact") {
      const status = `${card.offsetWidth} ${card.querySelector(".status-text")?.textContent ?? ""}`;
      if (status !== this.marksFor && this.marksKept !== Infinity) {
        this.marksFor = "";
        this.marksKept = Infinity;
        return;
      }
      this.marksFor = status;
      this.marksKept = this.measureMarks(card);
    } else {
      this.measureLineSteps(card);
    }
  }
  /**
   * How many pills keep their words on the line, and how many marks stand for the rest, from every pill's width as it is
   * laid out, out of sight past the ones in words.
   */
  measurePills(card) {
    const box = card.querySelector(".pills");
    const pills = [...box?.querySelectorAll(".pill") ?? []];
    if (!box || !pills.length) return { words: Infinity, marks: 0 };
    const fit = pillsAndMarks(
      pills.map((pill) => pill.offsetWidth),
      box.clientWidth,
      PILL_GAP_PX,
      MARK_PX,
      MARK_GAP_PX
    );
    return fit.words >= pills.length ? { words: Infinity, marks: 0 } : fit;
  }
  /** How many marks the compact line has room for once its text is whole, at least the one that stands for them all. */
  measureMarks(card) {
    const line = card.querySelector(".status");
    const text = line?.querySelector(".status-text");
    if (!line || !text || !this.notices.length) return Infinity;
    const gap = parseFloat(getComputedStyle(line).columnGap) || 0;
    return marksThatFit(this.notices.length, line.clientWidth - text.scrollWidth - gap, MARK_PX, MARK_GAP_PX);
  }
  /**
   * The line's rest goes to icons and then out as `measureLine()` decides. While the main text is still cut, the line
   * gives up a step, remembering the width it freed, and takes the step back once the room beside the main text is that
   * wide and `LINE_ROOM_PX` more. The rest takes whatever the main text leaves, so its width is that room.
   */
  measureLineSteps(card) {
    const fit = measureLine(card, this.lineFit);
    if (fit.rest !== this.lineFit.rest || fit.label !== this.lineFit.label) {
      this.lineFit = fit;
      return;
    }
    const main = card.querySelector(".look-line-main");
    const rest = card.querySelector(".look-line-rest");
    if (!main || !rest) return;
    if (main.scrollWidth > main.clientWidth + SLACK_PX3) {
      if (this.lineSteps < LINE_STEPS) {
        this.lineFreed = [...this.lineFreed.slice(0, this.lineSteps), this.nextStepWidth(card)];
        this.lineSteps += 1;
      }
    } else if (this.lineSteps > 0 && rest.clientWidth >= this.lineFreed[this.lineSteps - 1] + LINE_ROOM_PX) {
      this.lineSteps -= 1;
    }
  }
  /** What the line's next step frees: the marks but one, the dock button or the stop button, each with its gap. */
  nextStepWidth(card) {
    const marks = card.querySelectorAll(".marks .mark");
    const gap = (selector) => {
      const part = card.querySelector(selector);
      return part ? part.offsetWidth + parseFloat(getComputedStyle(part.parentElement).columnGap || "0") : 0;
    };
    if (this.lineSteps === 0) return Math.max(0, marks.length - 1) * (MARK_PX + MARK_GAP_PX);
    return gap(this.lineSteps === 1 ? ".line-buttons .dock" : ".line-buttons .stop");
  }
  render() {
    if (!this.hass || !this.config) {
      return A;
    }
    const kind = this.kind();
    const mower = this.hass.states[this.config.entity];
    const handlers = {
      pointerover: this.onTipOver,
      pointerout: this.onTipOut,
      focusin: this.onTipFocus,
      focusout: this.onTipBlur
    };
    if (!mower) return this.noMower(kind);
    const classes = [
      kind,
      this.narrow ? "narrow" : "",
      this.activity === "unavailable" ? "unavailable" : "",
      kind === "line" ? `look-line look-fit-${this.lineFit.rest}` : ""
    ].join(" ");
    return b2`
            <ha-card
                class=${classes}
                style="height: ${heightOf(ROWS[kind])}px"
                lang=${this.language()}
                @pointerover=${handlers.pointerover}
                @pointerout=${handlers.pointerout}
                @focusin=${handlers.focusin}
                @focusout=${handlers.focusout}
                @click=${this.tipClick}
            >
                ${kind === "line" ? this.lineLayout(mower) : kind === "compact" ? this.compactLayout(mower) : this.fullLayout(mower)}
                <div class="tip" role="tooltip" hidden></div>
            </ha-card>
        `;
  }
  /** The card without a mower to show: none chosen yet, or the one chosen is missing. It keeps the layout's rows. */
  noMower(kind) {
    const { entity, name } = this.config;
    const beside = kind === "line";
    const trouble = entity ? problem("missing", this.text("common.no_entity"), { ids: [entity], beside }) : problem("setup", this.text("common.no_mower"), { beside });
    const style = `height: ${heightOf(ROWS[kind])}px`;
    if (beside) return b2`<ha-card class="line look-line" style=${style}>${trouble}</ha-card>`;
    const title = name?.trim() ?? "";
    const disc = this.disc();
    return b2`<ha-card class=${this.narrow ? "narrow" : ""} style=${style}>
            ${title || disc !== A ? b2`<div class="look-header">
                          ${disc}
                          <div class="look-title" title=${title || A}>${title}</div>
                      </div>` : A}
            ${trouble}
        </ha-card>`;
  }
  /** The mower's icon, or the user's own, in the state's colour unless the user has turned it off. */
  disc(mower) {
    const { icon, icon_color: color } = this.config;
    const custom = iconModeOf(this.config) === "custom";
    if (custom && !icon) return A;
    const picture = custom || !mower ? b2`<ha-icon icon=${custom ? icon : DEFAULT_ICON}></ha-icon>` : b2`<ha-state-icon .hass=${this.hass} .stateObj=${mower}></ha-state-icon>`;
    return b2`<span class="look-disc ${color === false ? "" : this.stateTone()}">${picture}</span>`;
  }
  /** The disc, the mower's name, and its state as a pill. With the name hidden, the state is in its place. */
  header(mower) {
    const state = this.stateText(mower);
    const nameless = !!this.config.name && !this.config.name.trim();
    const title = nameless ? state : this.name();
    return b2`<div class="look-header">
            ${this.disc(mower)}
            <div class="look-title name" title=${title || A}>${title}</div>
            ${nameless ? A : b2`<span class="state-pill ${this.stateTone()}">${state}</span>`}
        </div>`;
  }
  /** A part that stands for the mower and takes the card's actions, or only shows itself when none of them does anything. */
  opener(classes, label, content) {
    if (!hasGestures(this.config)) return b2`<div class=${classes} title=${label || A}>${content}</div>`;
    return b2`<button
            class="${classes} acts"
            title=${label || A}
            @pointerdown=${(event) => this.gestures.pointerDown(event)}
            @pointerup=${this.released}
            @pointercancel=${this.released}
            @pointerleave=${this.released}
            @click=${() => this.gestures.click()}
        >
            ${content}
        </button>`;
  }
  act(action) {
    const { entity, tap_action, hold_action, double_tap_action } = this.config;
    const config = { entity, tap_action, hold_action, double_tap_action };
    this.dispatchEvent(new CustomEvent("hass-action", { detail: { config, action }, bubbles: true, composed: true }));
  }
  /** Mowing in the success colour and an error in the error colour, anything else neutral. */
  stateTone() {
    return this.activity === "mowing" ? "success" : this.activity === "error" ? "error" : "";
  }
  /** The header, the ring or the picture with the lines beside it, a line of pills, and the buttons. */
  fullLayout(mower) {
    return b2`
            <i class="edge"></i>
            ${this.header(mower)}
            <i class="gap"></i>
            ${this.picture ? this.pictureTop() : this.gaugeTop()}
            <i class="gap"></i>
            ${this.pills()}
            <i class="gap"></i>
            ${this.buttons(mower, false)}
            <i class="edge"></i>
        `;
  }
  /** The header, the status on one line with the problems as marks, the progress bar's room, and the buttons. */
  compactLayout(mower) {
    const progress = hasTask(this.activity) ? numberOf(this.slotState("progress")) : null;
    return b2`
            <i class="edge"></i>
            ${this.header(mower)}
            <i class="gap"></i>
            <div class="status">${this.compactStatus(progress)} ${this.marks(this.marksKept)}</div>
            <i class="gap small"></i>
            <div class="bar-room">${progress !== null ? this.bar(progress) : A}</div>
            <i class="gap"></i>
            ${this.buttons(mower, false)}
            <i class="edge"></i>
        `;
  }
  /** The compact status: the task's progress, or the battery between tasks, first, then the rest in a quieter colour. */
  compactStatus(progress) {
    const battery = this.hasValue("battery") ? this.text("common.battery_value", { battery: this.format("battery") }) : null;
    let lead;
    let rest;
    if (progress !== null) {
      const left = this.activity === "mowing" ? this.duration(minutesOf(this.slotState("time_left"))) : null;
      lead = this.text("common.progress_done", { progress: this.percent(progress) });
      rest = [left ? this.text("common.time_left", { time: left }) : null, battery];
    } else {
      lead = battery;
      rest = [hasTask(this.activity) ? null : this.lastMowedText()];
    }
    const parts = rest.filter((part) => !!part);
    const title = [lead, ...parts].filter(Boolean).join(" \xB7 ");
    return b2`<span class="status-text" title=${title}
            >${lead ? b2`<b>${lead}</b>` : A}${parts.map(
      (part, index) => b2`<span class="quiet">${lead || index ? " \xB7 " : ""}${part}</span>`
    )}</span
        >`;
  }
  /** One row: the disc, the state and the progress, the battery, the problems as marks, and the buttons as icons. */
  lineLayout(mower) {
    const progress = hasTask(this.activity) ? numberOf(this.slotState("progress")) : null;
    const main = progress !== null ? `${this.stateText(mower)} \xB7 ${this.percent(progress)}` : this.stateText(mower);
    const parts = this.hasValue("battery") ? [
      {
        long: this.text("common.battery_value", { battery: this.format("battery") }),
        short: this.format("battery"),
        icon: this.batteryIcon()
      }
    ] : [];
    return b2`
            ${this.disc(mower)} ${this.opener("look-line-main name", `${this.name()}: ${main}`, b2`${main}`)}
            ${lineRest(parts, this.lineFit)} ${this.marks(this.lineSteps ? 1 : LINE_MARKS)} ${this.buttons(mower, true)}
        `;
  }
  /** Without a picture: a ring with the one number that matters now, and the lines beside it. */
  gaugeTop() {
    const task = hasTask(this.activity);
    const progress = task ? numberOf(this.slotState("progress")) : null;
    const battery = numberOf(this.slotState("battery"));
    const ring = progress !== null ? {
      value: progress,
      label: this.text("common.done"),
      color: this.activity === "mowing" ? "var(--success-color, #43a047)" : "var(--primary-color)"
    } : battery !== null ? { value: battery, label: this.text("common.battery"), color: this.batteryColor(battery) } : null;
    return b2`
            <div class="top">
                <div class="ring" style="--value: ${ring?.value ?? 0}; --ring-color: ${ring?.color ?? "var(--primary-color)"}">
                    <div>
                        ${ring ? b2`<b>${this.percent(ring.value)}</b><span>${ring.label}</span>` : b2`<ha-icon icon=${DEFAULT_ICON}></ha-icon>`}
                    </div>
                </div>
                <div class="texts">${this.lines(progress !== null)}</div>
            </div>
        `;
  }
  /** The lines beside the ring. */
  lines(ringShowsProgress) {
    const lines = [];
    const battery = this.hasValue("battery") ? this.format("battery") : null;
    const elapsed = this.duration(minutesOf(this.slotState("elapsed")));
    if (this.activity === "mowing") {
      const left = this.duration(minutesOf(this.slotState("time_left")));
      if (left) {
        lines.push(this.line("mdi:timer-sand", this.text("common.time_left", { time: left })));
      }
      if (battery && ringShowsProgress) {
        lines.push(
          this.line(
            "mdi:battery-outline",
            elapsed ? this.text("common.battery_elapsed", { battery, elapsed }) : this.text("common.battery_value", { battery }),
            true
          )
        );
      } else if (elapsed) {
        lines.push(this.line("mdi:timer-outline", this.text("common.elapsed", { elapsed }), true));
      }
    } else if (hasTask(this.activity)) {
      if (battery && ringShowsProgress) {
        lines.push(this.line(this.batteryIcon(), this.text("common.battery_value", { battery })));
      }
    } else {
      const mowed = this.lastMowedText();
      if (mowed) {
        lines.push(this.line("mdi:history", mowed));
      }
    }
    if (this.hasValue("mileage") && this.activity !== "mowing") {
      lines.push(this.line("mdi:map-marker-distance", this.text("common.mileage", { value: this.format("mileage") }), true));
    }
    return lines;
  }
  /** A line with its icon, cut short where it doesn't fit, with its whole text as its tooltip. */
  line(icon, content, quiet = false) {
    return b2`<div class="fact ${quiet ? "quiet" : ""}">
            <ha-icon icon=${icon}></ha-icon><span title=${content}>${content}</span>
        </div>`;
  }
  /** With a picture: the picture, and beside it the battery and the time left, the task's bar, and its progress or the last mowing. */
  pictureTop() {
    const task = hasTask(this.activity);
    const progress = task ? numberOf(this.slotState("progress")) : null;
    const left = this.activity === "mowing" ? this.duration(minutesOf(this.slotState("time_left"))) : null;
    const elapsed = this.duration(minutesOf(this.slotState("elapsed")));
    const battery = this.hasValue("battery") ? `${this.format("battery")}${this.chargingNote()}` : null;
    const first = [battery, left ? this.text("common.time_left", { time: left }) : null].filter(Boolean).join(" \xB7 ");
    const below = progress !== null ? elapsed && this.activity === "mowing" ? this.text("common.progress_elapsed", { progress: this.percent(progress), elapsed }) : this.text("common.progress_done", { progress: this.percent(progress) }) : null;
    const mileage = this.hasValue("mileage") && this.activity !== "mowing" ? this.text("common.mileage", { value: this.format("mileage") }) : null;
    return b2`
            <div class="top">
                ${this.opener(
      `picture ${this.pictureClass()}`,
      "",
      b2`<img src=${this.picture} alt=${this.name()} @load=${this.pictureLoaded} @error=${this.pictureFailed} />`
    )}
                <div class="texts">
                    ${first ? this.line(battery ? this.batteryIcon() : "mdi:timer-sand", first) : A}
                    ${progress !== null ? this.bar(progress) : A} ${below ? this.line("mdi:progress-check", below, true) : A}
                    ${!task && this.lastMowedText() ? this.line("mdi:history", this.lastMowedText()) : A}
                    ${mileage ? this.line("mdi:map-marker-distance", mileage, true) : A}
                </div>
            </div>
        `;
  }
  /** The task's progress as a line, in the success colour while mowing. */
  bar(progress) {
    return b2`<div class="bar ${this.activity}"><i style="width: ${Math.min(100, Math.max(0, progress))}%"></i></div>`;
  }
  /**
   * The full layout's problems as pills on their line, each opening a popup with its text. Those that don't fit in words
   * are marks after them, and their pills are laid out out of sight, so they can still be measured. With no problems the
   * line says so.
   */
  pills() {
    if (!this.notices.length) {
      return b2`<div class="pills">
                <span class="all-well"><ha-icon icon="mdi:check-circle-outline"></ha-icon>${this.text("notice.none")}</span>
            </div>`;
    }
    const words = Math.min(this.pillFit.words, this.notices.length);
    return b2`<div class="pills">
            ${this.notices.map(
      (notice, index) => b2`<button
                        class="pill ${LEVEL_TONES[notice.level]} ${index >= words ? "aside" : ""}"
                        data-tip
                        tabindex=${index >= words ? -1 : 0}
                        aria-hidden=${index >= words ? "true" : "false"}
                        .mowerTip=${[notice]}
                    >
                        <ha-icon icon=${NOTICE_ICONS[notice.id]}></ha-icon>${this.noticeLabel(notice)}
                    </button>`
    )}
            ${this.marks(this.pillFit.marks, this.notices.slice(words))}
        </div>`;
  }
  /** Problems as marks, at most `max`, the last one standing for itself and the rest with a badge of their count. */
  marks(max, shown = this.notices) {
    if (!shown.length) return A;
    const drawn = Math.max(1, Math.min(max, shown.length));
    const groups = shown.slice(0, drawn - 1).map((notice) => [notice]);
    groups.push(shown.slice(drawn - 1));
    return b2`<span class="marks">
            ${groups.map(
      (group) => b2`<button
                        class="mark ${LEVEL_TONES[group[0].level]}"
                        data-tip
                        aria-label=${group.map((notice) => this.noticeLabel(notice)).join(", ")}
                        .mowerTip=${group}
                    >
                        <ha-icon icon=${NOTICE_ICONS[group[0].id]}></ha-icon>
                        ${group.length > 1 ? b2`<span class="badge">${group.length}</span>` : A}
                    </button>`
    )}
        </span>`;
  }
  /**
   * Shows the popup under its part, or over it where the card has no room below, and inside the card's sides. Each
   * problem is a block: its icon and name as its header, its text under that, and a button to dismiss an error the
   * mower is past.
   */
  showTip(target, pinned) {
    const card = this.renderRoot.querySelector("ha-card");
    const tip = card?.querySelector(":scope > .tip");
    const shown = target.mowerTip;
    if (!card || !tip || !shown?.length) return;
    D(
      shown.map(
        (notice) => b2`<div class="tip-block ${LEVEL_TONES[notice.level]}">
                        <div class="tip-title"><ha-icon icon=${NOTICE_ICONS[notice.id]}></ha-icon>${this.noticeLabel(notice)}</div>
                        <div class="tip-text">${this.noticeText(notice)}</div>
                        ${this.dismissible(notice) ? b2`<div class="tip-buttons">
                                      <button class="dismiss" @click=${() => this.dismiss(notice)}>${this.text("notice.dismiss")}</button>
                                  </div>` : A}
                    </div>`
      ),
      tip
    );
    tip.hidden = false;
    tip.classList.toggle("pinned", pinned);
    this.tipFor?.classList.remove("open");
    target.classList.toggle("open", pinned);
    this.tipFor = target;
    this.tipPinned = pinned;
    if (pinned) document.addEventListener("click", this.outsideClick, true);
    const box = card.getBoundingClientRect();
    const scale = card.offsetWidth ? box.width / card.offsetWidth : 1;
    const part = target.getBoundingClientRect();
    const width = tip.offsetWidth;
    const height = tip.offsetHeight;
    const centre = (part.left + part.width / 2 - box.left) / scale;
    const below = (part.bottom - box.top) / scale + TIP_GAP_PX;
    const above = (part.top - box.top) / scale - TIP_GAP_PX - height;
    tip.style.left = `${Math.max(TIP_GAP_PX, Math.min(card.clientWidth - width - TIP_GAP_PX, centre - width / 2))}px`;
    tip.style.top = `${below + height <= card.clientHeight || above < 0 ? below : above}px`;
  }
  /**
   * An error the mower is past but its sensor still reports, as Mammotion's low battery while it charges. One the
   * mower is still in stays. The dismissal is kept by the error's time.
   */
  dismissible(notice) {
    return notice.id === "error" && !!notice.values.time && this.activity !== "error";
  }
  dismiss(notice) {
    const entityId = this.config.entity;
    this.dismissals = new Map(this.dismissals).set(entityId, Number(notice.values.time));
    try {
      localStorage.setItem(`mower-status-card.dismissed.${entityId}`, notice.values.time);
    } catch {
    }
    this.hideTip();
  }
  noticeLabel(notice) {
    const form = notice.id === "missing" ? notice.values.count === "1" ? "_one" : "_other" : "";
    return this.text(`notice.${notice.id}${form}`, notice.values);
  }
  noticeText(notice) {
    const values = notice.values;
    switch (notice.id) {
      case "error": {
        if (!values.text) {
          return this.text("notice.error_generic");
        }
        if (!values.time) {
          return values.text;
        }
        const when = this.whenText(Number(values.time));
        return this.text("notice.error_text", {
          when: when.charAt(0).toLocaleUpperCase(this.language()) + when.slice(1),
          text: values.text
        });
      }
      case "positioning":
        return [
          values.generic ? this.text("notice.positioning_generic") : "",
          values.rtk ? this.text("notice.positioning_rtk", { state: values.rtk }) : "",
          values.vision ? this.text("notice.positioning_vision") : "",
          values.satellites ? this.text("notice.positioning_satellites", { count: values.satellites }) : ""
        ].filter(Boolean).join(" ");
      case "missing":
        return values.ids;
      default:
        return this.text(`notice.${notice.id}_text`, values);
    }
  }
  /**
   * The main button, then cancel and dock as round icon buttons: on a line all three as icons, the dock and then the
   * cancel button left out as the line gives them up. A button the mower can't use is left out, one it can't use now is
   * greyed.
   */
  buttons(mower, line) {
    const unavailable = this.activity === "unavailable";
    const features = Number(mower.attributes.supported_features ?? 0);
    const main = mainAction(this.activity, features);
    const mainParts = {
      pause: { icon: "mdi:pause", enabled: !!(features & FEATURE_PAUSE) },
      dock: { icon: "mdi:home-import-outline", enabled: true },
      continue: { icon: "mdi:play-pause", enabled: !!this.slots.continue || !!(features & FEATURE_START_MOWING) },
      start: { icon: "mdi:play", enabled: !!(features & FEATURE_START_MOWING) }
    }[main];
    const label = this.text(this.mainLabel(main));
    const stop = this.config.show_cancel === false || line && this.lineSteps >= STOP_STEP ? A : this.slots.cancel ? this.stopButton(
      "cancel",
      unavailable,
      () => this.perform("button.press", this.slots.cancel, { text: this.text("action.cancel_confirm") })
    ) : features & FEATURE_STOP ? this.stopButton(
      "stop",
      unavailable,
      () => this.perform("lawn_mower.stop", this.config.entity, { text: this.text("action.stop_confirm") })
    ) : A;
    const dock = features & FEATURE_DOCK && main !== "dock" && !(line && this.lineSteps >= DOCK_STEP) ? b2`<button
                      class="round dock"
                      title=${this.text("action.dock")}
                      aria-label=${this.text("action.dock")}
                      ?disabled=${unavailable || this.activity === "docked" || this.charging()}
                      @click=${() => this.perform("lawn_mower.dock", this.config.entity)}
                  >
                      <ha-icon icon="mdi:home-import-outline"></ha-icon>
                  </button>` : A;
    return b2`
            <div class=${line ? "line-buttons" : "buttons"}>
                <button
                    class=${line ? "round main" : "main"}
                    title=${label}
                    aria-label=${label}
                    ?disabled=${unavailable || !mainParts.enabled}
                    @click=${() => this.main(main)}
                >
                    <ha-icon icon=${mainParts.icon}></ha-icon>${line ? A : b2`<span>${label}</span>`}
                </button>
                ${stop} ${dock}
            </div>
        `;
  }
  /**
   * Cancel, through the integration's own cancel button, or Home Assistant's stop for a mower that has no such button.
   * Either asks first, and only while a task is under way.
   */
  stopButton(kind, unavailable, press) {
    return b2`<button
            class="round stop"
            title=${this.text(`action.${kind}`)}
            aria-label=${this.text(`action.${kind}`)}
            ?disabled=${unavailable || !hasTask(this.activity)}
            @click=${press}
        >
            <ha-icon icon="mdi:stop"></ha-icon>
        </button>`;
  }
  /** A mower with a continue button of its own works in tasks, as Mammotion's do. Any other just mows. */
  mainLabel(action) {
    return action === "pause" || action === "dock" || this.slots.continue ? `action.${action}` : `action.${action}_mowing`;
  }
  main(action) {
    const mower = this.config.entity;
    if (action === "pause") {
      this.perform("lawn_mower.pause", mower);
    } else if (action === "dock") {
      this.perform("lawn_mower.dock", mower);
    } else if (action === "continue" && this.slots.continue) {
      this.perform("button.press", this.slots.continue);
    } else {
      this.perform("lawn_mower.start_mowing", mower);
    }
  }
  /** Through Home Assistant's own action handling, so a confirmation is its own dialog. */
  perform(service, entityId, confirmation) {
    const tapAction = { action: "perform-action", perform_action: service, target: { entity_id: entityId } };
    if (confirmation) {
      tapAction.confirmation = confirmation;
    }
    this.dispatchEvent(
      new CustomEvent("hass-action", {
        detail: { config: { entity: entityId, tap_action: tapAction }, action: "tap" },
        bubbles: true,
        composed: true
      })
    );
  }
  /**
   * The picture, the first of these that hasn't failed: the card's own, the integration's picture entity, the mower
   * entity's own, and Mammotion's model pictures when ha-mammotion-assets is there. An image entity's state says
   * nothing of its picture (Sunseeker's stays unknown whether there is one or not), so a picture is known to work only
   * once it loads.
   */
  findPicture(mower) {
    const config = this.config;
    const device = this.device();
    const platform = platformOf(this.hass, config.entity);
    const own = [
      config.image,
      this.slotState("picture")?.attributes.entity_picture,
      mower?.attributes.entity_picture
    ].filter((url) => !!url);
    const key = [config.show_image, ...own, config.image_variant, platform, device?.name].join("|");
    if (key === this.pictureKey) {
      return;
    }
    this.pictureKey = key;
    if (config.show_image === false) {
      this.picture = null;
      return;
    }
    const usable = (url) => !this.failedPictures.has(pictureAddress(url));
    const first = own.findIndex(usable);
    own.slice(0, first === -1 ? own.length : first).forEach((url) => this.retryPicture(url, key));
    if (first !== -1) {
      this.picture = own[first];
      return;
    }
    const models = (platform === "mammotion" ? mammotionPictures(device?.name, config.image_variant) : []).filter(usable);
    if (!isModelPicture(this.picture)) {
      this.picture = null;
    }
    void (async () => {
      for (const url of models) {
        if (await pictureExists(url)) {
          if (this.pictureKey === key && (this.picture === null || isModelPicture(this.picture))) {
            this.picture = url;
          }
          return;
        }
      }
      if (this.pictureKey === key && isModelPicture(this.picture)) {
        this.picture = null;
      }
    })();
  }
  /** Loads a failed picture again in the background, and searches again once it loads, as it goes ahead of what is shown. */
  retryPicture(url, key) {
    const probe = new Image();
    probe.onload = () => {
      if (this.pictureKey === key) {
        this.failedPictures.delete(pictureAddress(url));
        this.pictureKey = void 0;
        this.requestUpdate();
      }
    };
    probe.src = url;
  }
  pictureClass() {
    if (isModelPicture(this.picture)) {
      return "model";
    }
    return this.framedPictures.has(pictureAddress(this.picture)) ? "own framed" : "own";
  }
  /** Reads when the mower last started and stopped mowing, whenever its state changes. */
  readHistory(mower) {
    if (!mower || !this.hass) {
      return;
    }
    const entityId = this.config.entity;
    const key = `${entityId}|${mower.state}|${mower.last_changed}|${platformOf(this.hass, entityId) ?? ""}`;
    if (key === this.historyKey) {
      return;
    }
    if (!this.historyKey?.startsWith(`${entityId}|`)) {
      this.lastMowed = void 0;
      this.lastStart = null;
    }
    this.historyKey = key;
    const preset = this.preset;
    const activity = this.activity;
    this.hass.callWS({
      type: "history/history_during_period",
      start_time: new Date(Date.now() - HISTORY_DAYS * 864e5).toISOString(),
      entity_ids: [entityId],
      minimal_response: true,
      no_attributes: true,
      significant_changes_only: false
    }).then(
      (history) => {
        if (this.historyKey !== key) {
          return;
        }
        const rows = (history[entityId] ?? []).map((row) => ({ ...row, s: activityOf(preset, row.s) }));
        if (!rows.length) {
          this.lastMowed = void 0;
          this.lastStart = null;
          return;
        }
        if (rows[rows.length - 1].s !== activity) {
          rows.push({ s: activity, lu: Date.parse(mower.last_changed) / 1e3 });
        }
        const end = lastMowingEnd(rows);
        this.lastMowed = end === null ? { since: rows[0].lu * 1e3 } : { end };
        this.lastStart = lastMowingStart(rows);
      },
      () => {
        if (this.historyKey === key) {
          this.lastMowed = void 0;
          this.lastStart = null;
        }
      }
    );
  }
  /** When it last mowed, or how long the history goes back without a mowing in it, so a shorter history isn't overstated. */
  lastMowedText() {
    if (!this.lastMowed) {
      return null;
    }
    if ("end" in this.lastMowed) {
      return this.text("common.last_mowed", { when: this.whenText(this.lastMowed.end) });
    }
    const days = Math.floor((Date.now() - this.lastMowed.since) / 864e5);
    return days >= 2 ? this.text("common.last_mowed_long_ago", { days: String(days) }) : null;
  }
  /** A moment as its day ("tänään", "ke 14.10.") and its time ("klo 15.18"), in the viewer's language. */
  whenParts(time) {
    const timeZone = this.timeZone();
    const dayNumber = (value) => {
      const parts = dateFormat("en", { timeZone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(value);
      const part = (type) => Number(parts.find((entry) => entry.type === type)?.value);
      return Date.UTC(part("year"), part("month") - 1, part("day")) / 864e5;
    };
    const format = this.hass?.locale?.time_format;
    const hour12 = format === "12" ? true : format === "24" ? false : format === "system" ? dateFormat(void 0, { hour: "numeric" }).resolvedOptions().hour12 : void 0;
    const clock = dateFormat(this.language(), { timeZone, hour: "numeric", minute: "2-digit", hour12 }).format(time);
    const daysAgo = dayNumber(Date.now()) - dayNumber(time);
    const day = daysAgo === 0 ? this.text("when.today") : daysAgo === 1 ? this.text("when.yesterday") : dateFormat(this.language(), { timeZone, weekday: "short", day: "numeric", month: "numeric" }).format(time);
    return { day, time: this.text("when.time", { clock }) };
  }
  whenText(time) {
    return this.text("when.format", this.whenParts(time));
  }
  /** "46 %" in Finnish, "46%" in English: each language's own way, as Home Assistant writes the battery. */
  percent(value) {
    return percentFormat(this.language()).format(value / 100);
  }
  duration(minutes) {
    if (minutes === null || minutes <= 0) {
      return null;
    }
    const total = Math.round(minutes);
    return withUnit(
      total < 60 ? this.text("duration.minutes", { minutes: String(total) }) : this.text("duration.hours", { hours: String(Math.floor(total / 60)), minutes: String(total % 60) })
    );
  }
  /** The mower's state in words, with a note on charging unless left out. */
  stateText(mower, withCharging = true) {
    const text = mower.state === "unavailable" ? this.text("common.unavailable") : this.stateWord(mower);
    return withCharging ? `${text}${this.chargingNote()}` : text;
  }
  stateWord(mower) {
    const preset = this.preset;
    if (preset?.states?.[mower.state] && !preset.plainStates?.includes(mower.state)) {
      return this.hass.formatEntityState(mower);
    }
    return translateOwn(this.language(), `state.${this.activity}`) ?? (this.hass.localize(`component.lawn_mower.entity_component._.state.${this.activity}`) || this.hass.formatEntityState(mower));
  }
  /** A mowing or returning mower isn't charging, whatever a lagging charging sensor says. Without a sensor, the preset's states tell. */
  charging() {
    if (this.activity === "mowing" || this.activity === "returning") {
      return false;
    }
    return this.slotState("charging")?.state === "on" || this.chargingByState();
  }
  chargingByState() {
    return !!this.preset?.chargingStates?.includes(this.hass?.states[this.config.entity]?.state ?? "");
  }
  /** ", lataa" after a state or a battery, unless the state itself already says so, as Sunseeker's "Lataa" does. */
  chargingNote() {
    return this.charging() && !this.chargingByState() ? `, ${this.text("common.charging")}` : "";
  }
  batteryIcon() {
    const level = numberOf(this.slotState("battery"));
    if (level === null) {
      return "mdi:battery-unknown";
    }
    const step = Math.round(level / 10) * 10;
    if (this.charging()) {
      return step >= 100 ? "mdi:battery-charging-100" : `mdi:battery-charging-${Math.max(10, step)}`;
    }
    return step >= 100 ? "mdi:battery" : step < 10 ? "mdi:battery-outline" : `mdi:battery-${step}`;
  }
  batteryColor(level) {
    if (level < 15) {
      return "var(--error-color, #db4437)";
    }
    return level < 30 ? "var(--warning-color, #ffa600)" : "var(--primary-color)";
  }
  /** A slot's state with its unit, in the user's number format. */
  format(slot) {
    return withUnit(this.hass.formatEntityState(this.slotState(slot)));
  }
  name() {
    const device = this.device();
    const state = this.hass?.states[this.config.entity];
    return this.config?.name?.trim() || device?.name_by_user || device?.name || state && this.hass?.formatEntityName?.(state, [{ type: "device" }, { type: "entity" }]) || String(state?.attributes.friendly_name ?? this.config.entity);
  }
  device() {
    const deviceId = this.hass?.entities?.[this.config.entity]?.device_id;
    return deviceId ? this.hass?.devices?.[deviceId] : void 0;
  }
  slotState(slot) {
    const id = this.slots[slot];
    return id ? this.hass?.states[id] : void 0;
  }
  /** Whether a slot holds a number to show, as an unavailable or unknown sensor has none. */
  hasValue(slot) {
    return numberOf(this.slotState(slot)) !== null;
  }
  slotStates() {
    return Object.fromEntries(
      Object.keys(this.slots).map((slot) => [slot, this.slotState(slot)]).filter(([, entity]) => !!entity)
    );
  }
  timeZone() {
    return this.hass?.locale?.time_zone === "server" ? this.hass.config?.time_zone : void 0;
  }
  /** A text in the viewer's language, with `{name}` in it replaced, so a translation can put the value where it reads right. */
  text(key, values = {}) {
    return translate(this.language(), key).replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
  static get styles() {
    return [
      lookHeader,
      lookLine,
      lookMessage,
      i`
                /*
                 * A column of the card's height, its rows', with a gap between each two parts. What the rows leave over
                 * widens the gaps first, by up to 12 px each, and the edges above and below take the rest.
                 */
                ha-card {
                    /* The icons' size where a part doesn't set its own. */
                    --mdc-icon-size: 16px;
                    box-sizing: border-box;
                    /* ha-card's own transition covers every property, so the card would change size slowly. */
                    transition: none;
                    display: flex;
                    flex-direction: column;
                    position: relative;
                    padding: 16px;
                    container-type: inline-size;
                    font-variant-numeric: tabular-nums;
                }

                ha-card.narrow {
                    padding: 12px;
                }

                ha-card.line {
                    flex-direction: row;
                    padding: 12px;
                }

                .gap,
                .edge {
                    display: block;
                    flex: none;
                }

                .gap {
                    flex: 1000 0 12px;
                    max-height: 24px;
                }

                .gap.small {
                    flex-basis: 8px;
                    max-height: 20px;
                }

                /* Four rows leave the full layout 12 px gaps, less beside a picture whose texts stand taller than it. */
                .full .gap {
                    flex-basis: 8px;
                }

                .edge {
                    flex: 1 0 0;
                }

                button {
                    font: inherit;
                    color: inherit;
                    background: none;
                    border: 0;
                    padding: 0;
                    cursor: pointer;
                    text-align: inherit;
                }

                button:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }

                ha-icon {
                    flex: none;
                    display: flex;
                }

                .look-disc ha-state-icon {
                    display: flex;
                }

                .look-disc.success,
                .look-disc.error {
                    --look-state: var(--state);
                }

                .success {
                    --state: var(--success-color, #43a047);
                }

                .error {
                    --state: var(--error-color, #db4437);
                }

                .warning {
                    --state: var(--warning-color, #ffa600);
                }

                .info {
                    --state: var(--info-color, #039be5);
                }

                .unavailable .look-disc {
                    opacity: 0.5;
                }

                /* A hold on a touch screen would otherwise select the text, or open the browser's menu for the picture. */
                .acts {
                    user-select: none;
                    -webkit-touch-callout: none;
                }

                .acts img {
                    pointer-events: none;
                }

                /* The title, and the state on a line, which opens the mower and is underlined on hover as a text button is. */
                .name {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                /* The state: a pill that shows, in its colour on a 15 % tint, or neutral. */
                .state-pill {
                    flex: none;
                    max-width: 50%;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    font-size: 12px;
                    line-height: 18px;
                    padding: 0 8px;
                    border-radius: 999px;
                    color: var(--secondary-text-color);
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }

                .state-pill.success,
                .state-pill.error {
                    color: var(--state);
                    background: color-mix(in srgb, var(--state) 15%, transparent);
                }

                /* The ring or the picture, and the lines beside it, each one line cut short. */
                .top {
                    flex: none;
                    display: flex;
                    align-items: center;
                    gap: 14px;
                    min-width: 0;
                }

                .ring {
                    --size: 76px;
                    width: var(--size);
                    height: var(--size);
                    flex: none;
                    position: relative;
                    display: grid;
                    place-items: center;
                }

                /* Cut open in the middle rather than covered, as a theme's card background may be see-through. */
                .ring::before {
                    content: "";
                    position: absolute;
                    inset: 0;
                    border-radius: 50%;
                    mask: radial-gradient(closest-side, transparent calc(100% - 7.5px), #000 calc(100% - 6.5px));
                    background: conic-gradient(
                        var(--ring-color) calc(var(--value) * 1%),
                        color-mix(in srgb, var(--secondary-text-color) 14%, transparent) 0
                    );
                }

                .ring > div {
                    width: calc(var(--size) - 14px);
                    height: calc(var(--size) - 14px);
                    display: grid;
                    place-content: center;
                    justify-items: center;
                    text-align: center;
                }

                .ring b {
                    font-size: 20px;
                    line-height: 24px;
                    font-weight: 500;
                }

                .ring span {
                    font-size: 11px;
                    line-height: 14px;
                    color: var(--secondary-text-color);
                }

                .ring ha-icon {
                    --mdc-icon-size: 32px;
                    color: var(--secondary-text-color);
                }

                .narrow .ring {
                    --size: 72px;
                }

                .narrow .ring b {
                    font-size: 17px;
                    line-height: 20px;
                }

                .texts {
                    flex: 1 1 auto;
                    min-width: 0;
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                }

                .fact {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    min-width: 0;
                    font-size: 13px;
                    line-height: 20px;
                }

                .fact ha-icon {
                    color: var(--secondary-text-color);
                }

                .fact > span {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .quiet {
                    color: var(--secondary-text-color);
                }

                .picture {
                    position: relative;
                    flex: none;
                    width: 100px;
                    height: 76px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 10px;
                }

                .narrow .picture {
                    width: 80px;
                    height: 72px;
                }

                /* Mammotion's model pictures have transparent margins of their own, so they fill a framed box. A cut-out of the
                   mower's own gets the same box, with room around it. */
                .picture.model,
                .picture.framed {
                    overflow: hidden;
                    background: radial-gradient(circle at 50% 60%, var(--divider-color), var(--secondary-background-color));
                }

                .picture.model img {
                    width: 108px;
                    margin-top: 8px;
                }

                .narrow .picture.model img {
                    width: 88px;
                }

                /* Any other picture is shown whole, with no frame, as it may well have a background of its own. */
                .picture.own img {
                    max-width: 100%;
                    max-height: 100%;
                    border-radius: 10px;
                }

                .picture.framed img {
                    max-width: calc(100% - 16px);
                    max-height: calc(100% - 12px);
                    border-radius: 0;
                }

                .unavailable .picture img {
                    filter: grayscale(1) brightness(0.75);
                }

                /* A progress line, 4 px on a 14 % tint, that slides to a new value. */
                .bar {
                    flex: none;
                    height: 4px;
                    border-radius: 2px;
                    overflow: hidden;
                    background: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                }

                .texts .bar {
                    margin: 4px 0;
                }

                .bar i {
                    display: block;
                    height: 100%;
                    border-radius: 2px;
                    background: var(--primary-color);
                    transition:
                        width 0.6s ease-out,
                        background-color 0.6s ease-out;
                }

                .bar.mowing i {
                    background: var(--success-color, #43a047);
                }

                .bar-room {
                    flex: none;
                    height: 4px;
                }

                /* The compact status: one line, its text cut short before the marks at its end. */
                .status {
                    flex: none;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    height: 24px;
                    min-width: 0;
                }

                .status-text {
                    flex: 1 1 auto;
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    font-size: 13px;
                    line-height: 20px;
                }

                .status-text b {
                    font-weight: 600;
                }

                /* The full layout's line of pills, always kept, or of marks in their place. */
                .pills {
                    flex: none;
                    position: relative;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    height: 26px;
                    min-width: 0;
                }

                /* Pills that open a popup, as card-look.md has them: measured as pills that choose, in their status's colour. */
                .pill {
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    box-sizing: border-box;
                    height: 26px;
                    padding: 3px 10px 3px 8px;
                    border: 1px solid transparent;
                    border-radius: 999px;
                    font-size: 12px;
                    line-height: 18px;
                    white-space: nowrap;
                    color: var(--primary-text-color);
                    background: color-mix(in srgb, var(--state) 15%, transparent);
                }

                .pill ha-icon,
                .mark ha-icon {
                    color: var(--state);
                }

                /* While marks stand in their place: laid out out of sight, so their widths can still be measured. */
                .pill.aside {
                    position: absolute;
                    visibility: hidden;
                    pointer-events: none;
                }

                .pill.open,
                .mark.open {
                    border-color: var(--state);
                }

                .all-well {
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    height: 26px;
                    font-size: 12px;
                    line-height: 18px;
                    color: var(--secondary-text-color);
                }

                .all-well ha-icon {
                    color: var(--success-color, #43a047);
                }

                /* The marks: a pill's tint in a 24 px circle with only its icon, the last one with a badge of its count. */
                .marks {
                    flex: none;
                    display: flex;
                    gap: 4px;
                }

                .mark {
                    position: relative;
                    display: grid;
                    place-items: center;
                    box-sizing: border-box;
                    width: 24px;
                    height: 24px;
                    border: 1px solid transparent;
                    border-radius: 50%;
                    background: color-mix(in srgb, var(--state) 15%, transparent);
                }

                .badge {
                    position: absolute;
                    top: -4px;
                    right: -5px;
                    min-width: 14px;
                    height: 14px;
                    box-sizing: border-box;
                    padding: 0 3px;
                    border-radius: 999px;
                    font-size: 10px;
                    line-height: 14px;
                    font-weight: 700;
                    text-align: center;
                    color: var(--ha-card-background, var(--card-background-color, #fff));
                    background: var(--state);
                }

                /* The buttons: the main one a filled pill in the primary colour, cancel and dock round, all 36 px. */
                .buttons {
                    flex: none;
                    display: flex;
                    gap: 8px;
                    min-width: 0;
                }

                /* A press just outside a button counts too, to the middle of the gap, so a finger has 44 px. */
                .buttons > button {
                    position: relative;
                }

                .buttons > button::after {
                    content: "";
                    position: absolute;
                    inset: -4px;
                }

                .main {
                    flex: 1 1 auto;
                    min-width: 0;
                    height: 36px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    padding: 0 12px;
                    border-radius: 999px;
                    font-weight: 500;
                    color: var(--text-primary-color, #fff);
                    background: var(--primary-color);
                    --mdc-icon-size: 18px;
                }

                .main span {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .round {
                    flex: none;
                    display: grid;
                    place-items: center;
                    width: 36px;
                    height: 36px;
                    border-radius: 50%;
                    color: var(--primary-text-color);
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    --mdc-icon-size: 18px;
                }

                .round.stop {
                    background: color-mix(in srgb, var(--error-color, #db4437) 15%, transparent);
                }

                .round.main {
                    padding: 0;
                    color: var(--text-primary-color, #fff);
                    background: var(--primary-color);
                }

                button:disabled {
                    opacity: 0.38;
                    cursor: default;
                }

                /* Where the card is too narrow for the main button's words beside its icon, the icon goes first. A card of 260 px. */
                @container (max-width: 234px) {
                    .buttons .main ha-icon {
                        display: none;
                    }
                }

                /* The line: the shared one, with its marks and its buttons as 32 px icons at its end. */
                .line-buttons {
                    flex: none;
                    display: flex;
                    gap: 6px;
                }

                .line-buttons .round {
                    width: 32px;
                    height: 32px;
                    --mdc-icon-size: 18px;
                }

                .look-line-main.name {
                    color: var(--primary-text-color);
                }

                /* The tooltip box with 8 px of padding, as hosts-overview-card's blocks: a problem's icon and name above its text. */
                .tip {
                    position: absolute;
                    z-index: 2;
                    width: min(240px, calc(100% - 12px));
                    box-sizing: border-box;
                    padding: 8px;
                    border-radius: 8px;
                    font-size: 11px;
                    line-height: 15px;
                    white-space: normal;
                    color: var(--primary-text-color);
                    background: var(--card-background-color, #fff);
                    border: 1px solid var(--divider-color);
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
                    pointer-events: none;
                }

                .tip[hidden] {
                    display: none;
                }

                .tip.pinned {
                    pointer-events: auto;
                }

                .tip-block + .tip-block {
                    margin-top: 8px;
                }

                .tip-title {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    margin-bottom: 4px;
                    font-weight: 600;
                    --mdc-icon-size: 13px;
                }

                .tip-title ha-icon {
                    color: var(--state);
                }

                .tip-text {
                    white-space: pre-line;
                    overflow-wrap: anywhere;
                }

                .tip-buttons {
                    display: flex;
                    justify-content: flex-end;
                    margin-top: 6px;
                }

                .dismiss {
                    font-size: 11px;
                    line-height: 15px;
                    padding: 1px 8px;
                    border: 1px solid var(--divider-color);
                    border-radius: 999px;
                }

                @media (hover: hover) {
                    .name.acts:hover {
                        text-decoration: underline;
                    }

                    .picture.acts::after {
                        content: "";
                        position: absolute;
                        inset: 0;
                        border-radius: inherit;
                        pointer-events: none;
                    }

                    .picture.acts:hover::after {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    }

                    .pill:not(.open):hover,
                    .mark:not(.open):hover,
                    .dismiss:hover {
                        border-color: var(--secondary-text-color);
                    }

                    .main:not(:disabled):hover {
                        filter: brightness(1.1);
                    }

                    .round:not(.main):not(.stop):not(:disabled):hover {
                        background: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
                    }

                    .round.stop:not(:disabled):hover {
                        background: color-mix(in srgb, var(--error-color, #db4437) 26%, transparent);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .bar i {
                        transition: none;
                    }
                }
            `
    ];
  }
};
__decorateClass([
  n4({ attribute: false })
], MowerStatusCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], MowerStatusCard.prototype, "layout", 2);
__decorateClass([
  r5()
], MowerStatusCard.prototype, "config", 2);
__decorateClass([
  r5()
], MowerStatusCard.prototype, "picture", 2);
__decorateClass([
  r5()
], MowerStatusCard.prototype, "framedPictures", 2);
__decorateClass([
  r5()
], MowerStatusCard.prototype, "lastMowed", 2);
__decorateClass([
  r5()
], MowerStatusCard.prototype, "lastStart", 2);
__decorateClass([
  r5()
], MowerStatusCard.prototype, "dismissals", 2);
__decorateClass([
  r5()
], MowerStatusCard.prototype, "narrow", 2);
__decorateClass([
  r5()
], MowerStatusCard.prototype, "pillFit", 2);
__decorateClass([
  r5()
], MowerStatusCard.prototype, "marksKept", 2);
__decorateClass([
  r5()
], MowerStatusCard.prototype, "lineFit", 2);
__decorateClass([
  r5()
], MowerStatusCard.prototype, "lineSteps", 2);
MowerStatusCard = __decorateClass([
  t3("mower-status-card")
], MowerStatusCard);
var LEVEL_TONES = { red: "error", amber: "warning", blue: "info" };
var NOTICE_ICONS = {
  error: "mdi:alert-circle-outline",
  positioning: "mdi:crosshairs-question",
  blade: "mdi:saw-blade",
  missing: "mdi:help-circle-outline",
  rain: "mdi:weather-pouring",
  update: "mdi:update"
};
function pictureAddress(url) {
  try {
    const address = new URL(url, document.baseURI);
    return address.origin === location.origin ? address.pathname : `${address.origin}${address.pathname}`;
  } catch {
    return url.split(/[?#]/)[0];
  }
}
function isModelPicture(url) {
  return !!url?.startsWith(MAMMOTION_ASSETS);
}
function hasTransparentCorners(img) {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 8;
    const context = canvas.getContext("2d");
    if (!context) {
      return false;
    }
    context.drawImage(img, 0, 0, 8, 8);
    const { data } = context.getImageData(0, 0, 8, 8);
    return [0, 7, 56, 63].every((pixel) => data[pixel * 4 + 3] < 128);
  } catch {
    return false;
  }
}
export {
  MowerStatusCard
};
