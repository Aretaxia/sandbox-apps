var __defProp = Object.defineProperty;
var __export = (target, all3) => {
  for (var name in all3)
    __defProp(target, name, { get: all3[name], enumerable: true });
};

// src/server/index.ts
import * as NodeFs2 from "node:fs";
import * as NodePath3 from "node:path";

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Pipeable.js
var pipeArguments = (self, args2) => {
  let ret = self;
  for (let i = 0; i < args2.length; i++) ret = args2[i](ret);
  return ret;
};
var Prototype = {
  pipe() {
    return pipeArguments(this, arguments);
  }
};
var Class = /* @__PURE__ */ (function() {
  function PipeableBase() {
  }
  PipeableBase.prototype = Prototype;
  return PipeableBase;
})();

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Function.js
var dual = function(arity, body) {
  switch (arity) {
    case 0:
    case 1:
      throw new RangeError(`Invalid arity ${arity}`);
    case 2:
      return function(a, b) {
        if (arguments.length >= 2) {
          return body(a, b);
        }
        return function(self) {
          return body(self, a);
        };
      };
    case 3:
      return function(a, b, c) {
        if (arguments.length >= 3) {
          return body(a, b, c);
        }
        return function(self) {
          return body(self, a, b);
        };
      };
  }
  return function() {
    if (typeof arity === "function" ? arity(arguments) : arguments.length >= arity) {
      return body.apply(this, arguments);
    }
    const args2 = Array.prototype.slice.call(arguments);
    return (self) => body(self, ...args2);
  };
};
var identity = (a) => a;
var constant = (value3) => () => value3;
var constTrue = /* @__PURE__ */ constant(true);
var constFalse = /* @__PURE__ */ constant(false);
var constUndefined = /* @__PURE__ */ constant(void 0);
var constVoid = constUndefined;
function pipe(a, ...args2) {
  return pipeArguments(a, args2);
}
function memoize(f) {
  const cache2 = /* @__PURE__ */ new WeakMap();
  return (a) => {
    const cached3 = cache2.get(a);
    if (cached3 !== void 0) return cached3;
    const result2 = f(a);
    cache2.set(a, result2);
    return result2;
  };
}
function memoizeIdempotent(f) {
  const cache2 = /* @__PURE__ */ new WeakMap();
  return (a) => {
    const cached3 = cache2.get(a);
    if (cached3 !== void 0) return cached3;
    const result2 = f(a);
    cache2.set(a, result2);
    if (result2 !== a) {
      cache2.set(result2, result2);
    }
    return result2;
  };
}

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/equal.js
var errorSiteKeys = ["line", "column", "sourceURL", "originalLine", "originalColumn"];
var ownKeys = (obj) => {
  const names = Object.getOwnPropertyNames(obj);
  const syms = Object.getOwnPropertySymbols(obj);
  return syms.length > 0 ? [...names, ...syms] : names;
};
var getAllObjectKeys = (obj) => {
  const own = ownKeys(obj);
  const proto = Object.getPrototypeOf(obj);
  if (proto === Object.prototype || proto === null) return own;
  const keys = new Set(own);
  if (obj instanceof Error) {
    keys.delete("stack");
    for (const key of errorSiteKeys) {
      if (!Object.prototype.propertyIsEnumerable.call(obj, key)) keys.delete(key);
    }
  }
  let current = proto;
  while (current !== null && current !== Object.prototype) {
    for (const key of ownKeys(current)) keys.add(key);
    current = Object.getPrototypeOf(current);
  }
  if (typeof obj.constructor === "function" && proto === obj.constructor.prototype) {
    keys.delete("constructor");
  }
  return keys;
};
var byReferenceInstances = /* @__PURE__ */ new WeakSet();
var isDomReference = (u) => {
  for (let p = Object.getPrototypeOf(u); p !== null; p = Object.getPrototypeOf(p)) {
    if (Object.hasOwn(p, "DOCUMENT_NODE") && Object.hasOwn(p, "nodeType") || Object.getOwnPropertyDescriptor(p, Symbol.toStringTag)?.value === "AbstractRange" || Object.hasOwn(p, "compareBoundaryPoints") && Object.hasOwn(p, "startOffset")) return true;
  }
  return false;
};
var objectKind = (u) => Array.isArray(u) ? 5 : ArrayBuffer.isView(u) ? u instanceof DataView ? 7 : 6 : Object.getPrototypeOf(u) === Object.prototype ? 0 : u instanceof Date ? 1 : u instanceof RegExp ? 2 : u instanceof Map ? 3 : u instanceof Set ? 4 : u instanceof ArrayBuffer ? 8 : typeof SharedArrayBuffer !== "undefined" && u instanceof SharedArrayBuffer ? 9 : 0;
var toBytes = (u, kind) => {
  try {
    return kind === 7 ? new Uint8Array(u.buffer, u.byteOffset, u.byteLength) : new Uint8Array(u);
  } catch {
    return void 0;
  }
};
var backEdges = 0;
var addBackEdge = () => {
  backEdges++;
};
var hashCache = /* @__PURE__ */ new WeakMap();
var mix = (h) => {
  h ^= h >>> 16;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  h = Math.imul(h, 3266489909);
  return h ^ h >>> 16;
};
var combine = (self, b) => mix(Math.imul(self, 2654435761) + Math.imul(b, 2246822507));

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/predicate.js
var hasProperty = (self, property) => (typeof self === "object" && self !== null || typeof self === "function") && property in self;

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Hash.js
var symbol = "~effect/Hash";
var hash = (self) => {
  switch (typeof self) {
    case "number":
      return number(self);
    case "bigint":
      return string(self.toString(10));
    case "string":
      return string(self);
    case "function":
    case "object": {
      if (self === null) {
        break;
      }
      const kind = objectKind(self);
      if (kind === 1) {
        if (Number.isNaN(self.getTime())) {
          return string("Invalid Date");
        }
        return string(self.toISOString());
      } else if (kind === 2) {
        return string(self.toString());
      } else {
        if (byReferenceInstances.has(self)) {
          return random(self);
        }
        const cached3 = hashCache.get(self);
        if (cached3 !== void 0) {
          return cached3;
        }
        if (visitedObjects.has(self)) {
          addBackEdge();
          return string("[Circular]");
        }
        visitedObjects.add(self);
        const seen2 = backEdges;
        let h;
        try {
          if (isHash(self)) {
            h = self[symbol]();
          } else if (typeof self === "function") {
            h = random(self);
          } else if (kind >= 7) {
            const bytes2 = toBytes(self, kind);
            h = bytes2 === void 0 ? random(self) : hashIndexed(bytes2);
          } else if (kind >= 5) {
            h = hashIndexed(self);
          } else if (kind === 3) {
            h = hashUnordered(mapSeed, self, hashMapEntry);
          } else if (kind === 4) {
            h = hashUnordered(setSeed, self, hashSetElement);
          } else {
            h = isDomReference(self) ? random(self) : structure(self);
          }
        } finally {
          visitedObjects.delete(self);
        }
        if (seen2 === backEdges) {
          hashCache.set(self, h);
        }
        return h;
      }
    }
  }
  return optimize(mix(string(String(self))));
};
var random = (self) => {
  let h = randomHashCache.get(self);
  if (h === void 0) {
    randomHashCache.set(self, h = optimize(Math.random() * 4294967296 | 0));
  }
  return h;
};
var combine2 = /* @__PURE__ */ dual(2, combine);
var optimize = (n) => n & 3221225471 | n >>> 1 & 1073741824;
var isHash = (u) => hasProperty(u, symbol) && typeof u[symbol] === "function";
var float64 = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(8));
var number = (n) => {
  const h = n | 0;
  if (h === n) {
    return optimize(h);
  }
  float64.setFloat64(0, n !== n ? NaN : n);
  return optimize(combine(float64.getInt32(0), float64.getInt32(4)));
};
var string = (str) => {
  let h = 5381, i = str.length;
  while (i) {
    h = h * 33 ^ str.charCodeAt(--i);
  }
  return optimize(h);
};
var structureKeys = (o, keys) => hashUnordered(12289, keys, (key) => combine(hash(key), hash(o[key])));
var structure = (o) => structureKeys(o, getAllObjectKeys(o));
var hashUnordered = (seed, iter, f) => {
  let h = seed;
  for (const element of iter) {
    h ^= f(element);
  }
  return optimize(h);
};
var array = (arr) => {
  let h = 6151;
  for (const element of arr) {
    h = combine(h, hash(element));
  }
  return optimize(h);
};
var hashIndexed = (arr) => {
  let h = 6151;
  for (let i = 0; i < arr.length; i++) {
    h = combine(h, hash(arr[i]));
  }
  return optimize(h);
};
var mapSeed = /* @__PURE__ */ string("Map");
var setSeed = /* @__PURE__ */ string("Set");
var hashMapEntry = ([k, v]) => combine(hash(k), hash(v));
var hashSetElement = (element) => combine(setSeed, hash(element));
var randomHashCache = /* @__PURE__ */ new WeakMap();
var visitedObjects = /* @__PURE__ */ new WeakSet();

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Equal.js
var symbol2 = "~effect/Equal";
function equals() {
  if (arguments.length === 1) {
    return (self) => compareBoth(self, arguments[0]);
  }
  return compareBoth(arguments[0], arguments[1]);
}
function compareBoth(self, that) {
  if (self == null || that == null) return self === that;
  const selfType = typeof self;
  if (selfType !== "object" && selfType !== "function") {
    return self === that || self !== self && that !== that;
  }
  if (self === that) {
    if (pathLeft.length > 0 && !hashCache.has(self)) hash(self);
    return true;
  }
  if (selfType !== typeof that || byReferenceInstances.has(self) || byReferenceInstances.has(that)) {
    return false;
  }
  return compareObjects(self, that);
}
function compareObjects(self, that) {
  const depth = pathLeft.length;
  const prev = seen.get(self);
  if (prev === that) return true;
  let known;
  if (!depth || prev !== void 0) {
    known = results.get(self);
    const cached3 = known?.get(that);
    if (cached3 !== void 0) return cached3;
  }
  let revisited = false;
  for (let i = depth; i-- > 0; ) {
    const sameLeft = pathLeft[i] === self;
    if (sameLeft || pathRight[i] === that) {
      addBackEdge();
      if (sameLeft && pathRight[i] === that) return true;
      revisited = true;
    }
  }
  if (revisited && hash(self) !== hash(that)) return false;
  const seenBack = backEdges;
  pathLeft.push(self);
  pathRight.push(that);
  let result2;
  try {
    result2 = compareStructure(self, that);
  } finally {
    pathLeft.pop();
    pathRight.pop();
    if (!depth) seen.clear();
  }
  if (seenBack !== backEdges) return result2 && hash(self) === hash(that);
  if (depth && prev === void 0) {
    if (result2) seen.set(self, that);
  } else {
    if (!known) results.set(self, known = /* @__PURE__ */ new WeakMap());
    known.set(that, result2);
  }
  return result2;
}
var pathLeft = [];
var pathRight = [];
var seen = /* @__PURE__ */ new Map();
var results = /* @__PURE__ */ new WeakMap();
function compareStructure(self, that) {
  const selfHash = hashCache.get(self);
  if (selfHash !== void 0 && selfHash !== (hashCache.get(that) ?? selfHash)) return false;
  const kind = objectKind(self);
  if (kind === 1 || kind === 2) {
    if (objectKind(that) !== kind) return false;
    if (kind === 2) return self.toString() === that.toString();
    if (hash(self) !== hash(that)) return false;
    const a = self.getTime();
    const b = that.getTime();
    return a === b || a !== a && b !== b;
  }
  const bothEquals = isEqual(self);
  if (bothEquals !== isEqual(that) || typeof self === "function" && !bothEquals) {
    return false;
  }
  if ((bothEquals || isHash(self) || isHash(that)) && hash(self) !== hash(that)) {
    return false;
  }
  if (bothEquals) {
    return self[symbol2](that);
  }
  if (kind !== objectKind(that)) {
    return false;
  }
  if (kind >= 7) {
    const selfBytes = toBytes(self, kind);
    const thatBytes = toBytes(that, kind);
    return selfBytes !== void 0 && thatBytes !== void 0 && compareTypedArrays(selfBytes, thatBytes);
  } else if (kind === 5) {
    return compareArrays(self, that);
  } else if (kind === 6) {
    return self.byteLength === that.byteLength && compareTypedArrays(self, that);
  } else if (kind === 3) {
    return self.size === that.size && compareHashed(self, that, entryHash, equalEntries);
  } else if (kind === 4) {
    return self.size === that.size && compareHashed(self, that, hash, compareBoth);
  }
  return !isDomReference(self) && !isDomReference(that) && compareRecords(self, that);
}
function compareArrays(self, that) {
  if (self.length !== that.length) {
    return false;
  }
  for (let i = 0; i < self.length; i++) {
    if (!compareBoth(self[i], that[i])) {
      return false;
    }
  }
  return true;
}
function compareTypedArrays(self, that) {
  if (self.length !== that.length) {
    return false;
  }
  for (let i = 0; i < self.length; i++) {
    if (self[i] !== that[i]) {
      return false;
    }
  }
  return true;
}
function compareRecords(self, that) {
  const selfKeys = getAllObjectKeys(self);
  const thatKeys = getAllObjectKeys(that);
  const thatIsSet = thatKeys instanceof Set;
  if ((selfKeys instanceof Set ? selfKeys.size : selfKeys.length) !== (thatIsSet ? thatKeys.size : thatKeys.length)) {
    return false;
  }
  for (const key of selfKeys) {
    if (!(thatIsSet ? thatKeys.has(key) : Object.hasOwn(that, key)) || !compareBoth(self[key], that[key])) {
      return false;
    }
  }
  return true;
}
function compareHashed(self, that, hashOf, equivalent) {
  const groups = /* @__PURE__ */ new Map();
  let remaining = 0;
  for (const item of that) {
    const h = hashOf(item);
    const group = groups.get(h);
    if (group) group.push(item);
    else groups.set(h, [item]);
    remaining++;
  }
  outer: for (const item of self) {
    const group = groups.get(hashOf(item));
    if (group) {
      for (let i = 0; i < group.length; i++) {
        if (equivalent(item, group[i])) {
          group[i] = group[group.length - 1];
          group.pop();
          remaining--;
          continue outer;
        }
      }
    }
    return false;
  }
  return remaining === 0;
}
var entryHash = (entry) => hash(entry[0]);
var equalEntries = (self, that) => compareBoth(self[0], that[0]) && compareBoth(self[1], that[1]);
var isEqual = (u) => hasProperty(u, symbol2) && typeof u[symbol2] === "function";

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/record.js
function ownEnumerableKeys(self) {
  const keys = Object.keys(self);
  for (const key of Object.getOwnPropertySymbols(self)) {
    if (Object.prototype.propertyIsEnumerable.call(self, key)) {
      keys.push(key);
    }
  }
  return keys;
}
function assignProperty(self, key, value3) {
  if (key === "__proto__") {
    Object.defineProperty(self, key, {
      value: value3,
      writable: true,
      enumerable: true,
      configurable: true
    });
  } else {
    ;
    self[key] = value3;
  }
}
function assignProperties(self, source) {
  if (!Object.hasOwn(source, "__proto__")) {
    Object.assign(self, source);
    return;
  }
  for (const key of ownEnumerableKeys(source)) {
    assignProperty(self, key, source[key]);
  }
}

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Predicate.js
function isString(input) {
  return typeof input === "string";
}
function isNumber(input) {
  return typeof input === "number";
}
function isSymbol(input) {
  return typeof input === "symbol";
}
function isPropertyKey(u) {
  return isString(u) || isNumber(u) || isSymbol(u);
}
function isFunction(input) {
  return typeof input === "function";
}
function isUndefined(input) {
  return input === void 0;
}
function isNotUndefined(input) {
  return input !== void 0;
}
function isNull(input) {
  return input === null;
}
function isNotNull(input) {
  return input !== null;
}
function isNullish(input) {
  return input === null || input === void 0;
}
function isNotNullish(input) {
  return input != null;
}
function isUnknown(_) {
  return true;
}
function isObject(input) {
  return typeof input === "object" && input !== null && !Array.isArray(input);
}
function isObjectKeyword(input) {
  return typeof input === "object" && input !== null || isFunction(input);
}
var hasProperty2 = /* @__PURE__ */ dual(2, hasProperty);
var isTagged = /* @__PURE__ */ dual(2, (self, tag2) => hasProperty2(self, "_tag") && self["_tag"] === tag2);
function isError(input) {
  return input instanceof Error;
}
function isIterable(input) {
  return hasProperty2(input, Symbol.iterator) || isString(input);
}

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Redactable.js
var symbolRedactable = /* @__PURE__ */ Symbol.for("~effect/Redactable");
var isRedactable = (u) => hasProperty2(u, symbolRedactable);
function redact(u) {
  if (isRedactable(u)) return getRedacted(u);
  return u;
}
function getRedacted(redactable) {
  return redactable[symbolRedactable](globalThis[currentFiberTypeId]?.context ?? emptyContext);
}
var currentFiberTypeId = "~effect/Fiber/currentFiber";
var emptyMap = /* @__PURE__ */ new Map();
var emptyContext = {
  "~effect/Context": {},
  base: emptyMap,
  depth: 0,
  mapUnsafe: emptyMap,
  pipe() {
    return pipeArguments(this, arguments);
  }
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Formatter.js
function format(input, options) {
  const space = options?.space ?? 0;
  const ancestors = /* @__PURE__ */ new WeakSet();
  const gap = !space ? "" : typeof space === "number" ? " ".repeat(space) : space;
  const ind = (d) => gap.repeat(d);
  const wrap = (v, body) => {
    const ctor = v?.constructor;
    return ctor && ctor !== Object.prototype.constructor && ctor.name ? `${ctor.name}(${body})` : body;
  };
  const ownKeys2 = (o) => {
    try {
      return Reflect.ownKeys(o);
    } catch {
      return ["[ownKeys threw]"];
    }
  };
  function recur(v, d = 0) {
    try {
      return recurUnsafe(v, d);
    } catch {
      if (typeof v === "object" && v !== null || typeof v === "function") ancestors.delete(v);
      return "[inspection threw]";
    }
  }
  function recurUnsafe(v, d = 0) {
    if (typeof v === "string") return JSON.stringify(v);
    if (typeof v === "number" || v == null || typeof v === "boolean" || typeof v === "symbol") return String(v);
    if (typeof v === "bigint") return String(v) + "n";
    if (typeof v === "object" || typeof v === "function") {
      if (ancestors.has(v)) return CIRCULAR;
      ancestors.add(v);
      let output;
      if (symbolRedactable in v) {
        output = recur(getRedacted(v), d);
      } else if (Array.isArray(v)) {
        output = !gap || v.length <= 1 ? `[${v.map((x) => recur(x, d)).join(",")}]` : `[
${ind(d + 1)}${v.map((x) => recur(x, d + 1)).join(",\n" + ind(d + 1))}
${ind(d)}]`;
      } else if (v instanceof Date) {
        output = formatDate(v);
      } else if (!options?.ignoreToString && hasProperty(v, "toString") && typeof v["toString"] === "function" && v["toString"] !== Object.prototype.toString && v["toString"] !== Array.prototype.toString) {
        const s = safeToString(v);
        output = v instanceof Error && v.cause !== void 0 ? `${s} (cause: ${recur(v.cause, d)})` : s;
      } else if (Symbol.iterator in v) {
        output = `${v.constructor.name}(${recur(Array.from(v), d)})`;
      } else {
        const keys = ownKeys2(v);
        if (!gap || keys.length <= 1) {
          const body = `{${keys.map((k) => `${formatPropertyKey(k)}:${recur(safeGet(v, k), d)}`).join(",")}}`;
          output = wrap(v, body);
        } else {
          const body = `{
${keys.map((k) => `${ind(d + 1)}${formatPropertyKey(k)}: ${recur(safeGet(v, k), d + 1)}`).join(",\n")}
${ind(d)}}`;
          output = wrap(v, body);
        }
      }
      ancestors.delete(v);
      return output;
    }
    return String(v);
  }
  return recur(input, 0);
}
var CIRCULAR = "[Circular]";
function formatPropertyKey(name) {
  return typeof name === "string" ? JSON.stringify(name) : String(name);
}
function formatPath(path) {
  return path.map((key) => `[${formatPropertyKey(key)}]`).join("");
}
function formatDate(date) {
  try {
    return date.toISOString();
  } catch {
    return "Invalid Date";
  }
}
function safeToString(input) {
  try {
    const s = input.toString();
    return typeof s === "string" ? s : String(s);
  } catch {
    return "[toString threw]";
  }
}
function safeGet(input, key) {
  try {
    return input[key];
  } catch {
    return "[property access threw]";
  }
}
function formatJson(input, options) {
  const ancestors = [];
  let sources;
  return JSON.stringify(input, function(key, value3) {
    const original = Object.getOwnPropertyDescriptor(sources?.get(this) ?? this, key)?.value;
    const redacted = hasProperty(original, symbolRedactable) ? redact(original) : redact(value3);
    if (typeof redacted === "bigint") {
      return format(redacted);
    }
    if (typeof redacted !== "object" || redacted === null) {
      return redacted;
    }
    const current = redacted instanceof Error && !hasProperty(redacted, "toJSON") ? {
      ...redacted,
      name: redacted.name,
      message: redacted.message
    } : redacted;
    while (ancestors.length > 0 && ancestors[ancestors.length - 1] !== this) {
      ancestors.pop();
    }
    if (ancestors.includes(redacted)) {
      return void 0;
    }
    ancestors.push(redacted);
    if (current !== redacted) {
      ancestors.push(current);
    }
    if (!hasGetter(current) || isJsonPrimitiveWrapper(current)) {
      return current;
    }
    const view = redactingView(current);
    (sources ??= /* @__PURE__ */ new WeakMap()).set(view, current);
    ancestors.push(view);
    return view;
  }, options?.space) ?? "null";
}
var lookupGetter = Object.prototype.__lookupGetter__;
function hasGetter(object) {
  const keys = Object.getOwnPropertyNames(object);
  for (let i = 0; i < keys.length; i++) {
    const getter = lookupGetter !== void 0 ? lookupGetter.call(object, keys[i]) : Object.getOwnPropertyDescriptor(object, keys[i])?.get;
    if (getter !== void 0) {
      return true;
    }
  }
  return false;
}
function redactingView(object) {
  const view = Array.isArray(object) ? [] : {};
  const keys = Array.isArray(object) ? Array.from({
    length: object.length
  }, (_, i) => String(i)) : Object.keys(object);
  for (const key of keys) {
    Object.defineProperty(view, key, {
      enumerable: true,
      get: () => {
        const value3 = Reflect.get(object, key);
        return Object.getOwnPropertyDescriptor(object, key)?.get !== void 0 ? redact(value3) : value3;
      }
    });
  }
  return view;
}
function isJsonPrimitiveWrapper(object) {
  for (const valueOf of [Number.prototype.valueOf, Boolean.prototype.valueOf, String.prototype.valueOf]) {
    try {
      Reflect.apply(valueOf, object, []);
      return true;
    } catch {
    }
  }
  return false;
}

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Inspectable.js
var NodeInspectSymbol = /* @__PURE__ */ Symbol.for("nodejs.util.inspect.custom");
var toJson = (input) => {
  try {
    input = redact(input);
    if (hasProperty2(input, "toJSON") && isFunction(input["toJSON"]) && input["toJSON"].length === 0) {
      return input.toJSON();
    } else if (Array.isArray(input)) {
      return input.map(toJson);
    }
    return input;
  } catch {
    return "[toJSON threw]";
  }
};
var toStringUnknown = (u, whitespace = 2) => {
  if (typeof u === "string") {
    return u;
  }
  try {
    return typeof u === "object" ? formatJson(u, {
      space: whitespace
    }) : format(u, {
      space: whitespace
    });
  } catch {
    return String(u);
  }
};
var BaseProto = {
  toJSON() {
    return toJson(this);
  },
  [NodeInspectSymbol]() {
    return this.toJSON();
  },
  toString() {
    return format(this.toJSON());
  }
};
var Class2 = class {
  /**
   * Node.js custom inspection method.
   *
   * **When to use**
   *
   * Use to expose the class JSON representation to Node.js inspection.
   *
   * @since 2.0.0
   */
  [NodeInspectSymbol]() {
    return this.toJSON();
  }
  /**
   * Returns a formatted string representation of this object.
   *
   * **When to use**
   *
   * Use to format the class JSON representation as a string.
   *
   * @since 2.0.0
   */
  toString() {
    return format(this.toJSON());
  }
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/stackTraceLimit.js
var isStackTraceLimitWritable = () => {
  const desc = Object.getOwnPropertyDescriptor(Error, "stackTraceLimit");
  if (desc === void 0) {
    return Object.isExtensible(Error);
  }
  return Object.hasOwn(desc, "writable") ? desc.writable === true : desc.set !== void 0;
};
var canWriteStackTraceLimit = /* @__PURE__ */ isStackTraceLimitWritable();
var getStackTraceLimit = () => Error.stackTraceLimit;
var setStackTraceLimit = (value3) => {
  if (canWriteStackTraceLimit) {
    ;
    Error.stackTraceLimit = value3;
  }
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Utils.js
var SingleShotGen = class {
  constructor(self) {
    this.value = self;
    this.done = false;
  }
  /**
   * Yields the stored value once, then completes with the value sent back in.
   *
   * **When to use**
   *
   * Use to advance a `SingleShotGen` through its single yield and completion
   * step.
   *
   * @since 2.0.0
   */
  next(a) {
    if (this.done) {
      this.value = a;
      return this;
    }
    this.done = true;
    return {
      value: this.value,
      done: false
    };
  }
};
var pickInternalCall = () => {
  const InternalTypeId = "~effect/Utils/internal";
  const standard = {
    [InternalTypeId]: (body) => {
      return body();
    }
  };
  const forced = {
    [InternalTypeId]: (body) => {
      try {
        return body();
      } finally {
      }
    }
  };
  const limit = getStackTraceLimit();
  if (limit === 0) return forced[InternalTypeId];
  setStackTraceLimit(2);
  const error = standard[InternalTypeId](() => new Error());
  setStackTraceLimit(limit);
  return error.stack?.includes(InternalTypeId) === true ? standard[InternalTypeId] : forced[InternalTypeId];
};
var internalCall = /* @__PURE__ */ pickInternalCall();

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/core.js
var EffectTypeId = `~effect/Effect`;
var ExitTypeId = `~effect/Exit`;
var effectVariance = {
  _A: identity,
  _E: identity,
  _R: identity
};
var identifier = `${EffectTypeId}/identifier`;
var args = `${EffectTypeId}/args`;
var evaluate = `${EffectTypeId}/evaluate`;
var contA = `${EffectTypeId}/successCont`;
var contE = `${EffectTypeId}/failureCont`;
var contAll = `${EffectTypeId}/ensureCont`;
var Yield = /* @__PURE__ */ Symbol.for("effect/Effect/Yield");
var PipeInspectableProto = {
  pipe() {
    return pipeArguments(this, arguments);
  },
  toJSON() {
    return {
      ...this
    };
  },
  toString() {
    return format(this.toJSON(), {
      ignoreToString: true,
      space: 2
    });
  },
  [NodeInspectSymbol]() {
    return this.toJSON();
  }
};
var StructuralProto = {
  [symbol]() {
    return structureKeys(this, ownEnumerableKeys(this));
  },
  [symbol2](that) {
    const selfKeys = ownEnumerableKeys(this);
    if (selfKeys.length !== ownEnumerableKeys(that).length) return false;
    for (const key of selfKeys) {
      if (!Object.prototype.propertyIsEnumerable.call(that, key) || !equals(this[key], that[key])) {
        return false;
      }
    }
    return true;
  }
};
var EffectProto = {
  [EffectTypeId]: effectVariance,
  ...PipeInspectableProto,
  [Symbol.iterator]() {
    return new SingleShotGen(this);
  }
};
var isEffect = (u) => hasProperty(u, EffectTypeId);
var isExit = (u) => hasProperty(u, ExitTypeId);
var CauseTypeId = "~effect/Cause";
var CauseReasonTypeId = "~effect/Cause/Reason";
var isCause = (self) => hasProperty(self, CauseTypeId);
var CauseImpl = class {
  constructor(failures) {
    this[CauseTypeId] = CauseTypeId;
    this.reasons = failures;
  }
  pipe() {
    return pipeArguments(this, arguments);
  }
  toJSON() {
    return {
      _id: "Cause",
      reasons: this.reasons.map((f) => f.toJSON())
    };
  }
  toString() {
    return `Cause(${format(this.reasons)})`;
  }
  [NodeInspectSymbol]() {
    return this.toJSON();
  }
  [symbol2](that) {
    return isCause(that) && this.reasons.length === that.reasons.length && this.reasons.every((e, i) => equals(e, that.reasons[i]));
  }
  [symbol]() {
    return array(this.reasons);
  }
};
var annotationsMap = /* @__PURE__ */ new WeakMap();
var annotateReasonMap = (reason, annotations, options) => {
  if (annotations.size === 0) return reason;
  const overwrite = options?.overwrite === true;
  const newAnnotations = new Map(reason.annotations);
  for (const [key, value3] of annotations) {
    if (overwrite || !newAnnotations.has(key)) {
      newAnnotations.set(key, value3);
    }
  }
  if (!overwrite && newAnnotations.size === reason.annotations.size) return reason;
  const self = Object.assign(Object.create(Object.getPrototypeOf(reason)), reason);
  self.annotations = newAnnotations;
  return self;
};
var ReasonBase = class {
  constructor(_tag, annotations, originalError) {
    if (annotations !== constEmptyAnnotations && typeof originalError === "object" && originalError !== null && annotations.size > 0) {
      const prevAnnotations = annotationsMap.get(originalError);
      if (prevAnnotations) {
        annotations = new Map([...prevAnnotations, ...annotations]);
      }
      annotationsMap.set(originalError, annotations);
    }
    this[CauseReasonTypeId] = CauseReasonTypeId;
    this.annotations = annotations;
    this._tag = _tag;
  }
  annotate(annotations, options) {
    return annotateReasonMap(this, annotations.mapUnsafe, options);
  }
  pipe() {
    return pipeArguments(this, arguments);
  }
  [NodeInspectSymbol]() {
    return this.toString();
  }
};
var constEmptyAnnotations = /* @__PURE__ */ new Map();
var Fail = class extends ReasonBase {
  constructor(error, annotations = constEmptyAnnotations) {
    super("Fail", annotations, error);
    this.error = error;
  }
  toString() {
    return `Fail(${format(this.error)})`;
  }
  toJSON() {
    return {
      _tag: "Fail",
      error: this.error
    };
  }
  [symbol2](that) {
    return isFailReason(that) && equals(this.error, that.error) && equals(this.annotations, that.annotations);
  }
  [symbol]() {
    const error = hash(this.error);
    return combine(combine(hash(this.annotations), error), string(this._tag));
  }
};
var causeFromReasons = (reasons) => new CauseImpl(reasons);
var dedupeReasons = (self, that) => {
  const buckets = /* @__PURE__ */ new Map();
  const out = [];
  for (const reason of self.concat(that)) {
    const hash2 = hash(reason);
    const bucket = buckets.get(hash2);
    if (bucket === void 0) {
      buckets.set(hash2, [reason]);
    } else if (bucket.some((previous) => equals(previous, reason))) {
      continue;
    } else {
      bucket.push(reason);
    }
    out.push(reason);
  }
  return out;
};
var causeCombine = /* @__PURE__ */ dual(2, (self, that) => {
  if (self.reasons.length === 0) {
    return that;
  } else if (that.reasons.length === 0) {
    return self;
  }
  const reasons = dedupeReasons(self.reasons, that.reasons);
  return reasons.length === self.reasons.length && reasons.every((reason, i) => reason === self.reasons[i]) ? self : new CauseImpl(reasons);
});
var causeAddInterrupts = (self, interrupts) => {
  const reasons = self.reasons.slice();
  for (const reason of interrupts.reasons) {
    if (isInterruptReason(reason) && !reasons.some((r) => isInterruptReason(r) && r.fiberId === reason.fiberId && r.annotations === reason.annotations)) {
      reasons.push(reason);
    }
  }
  return reasons.length === self.reasons.length ? self : new CauseImpl(reasons);
};
var causeEmpty = /* @__PURE__ */ new CauseImpl([]);
var causeFail = (error) => new CauseImpl([new Fail(error)]);
var Die = class extends ReasonBase {
  constructor(defect, annotations = constEmptyAnnotations) {
    super("Die", annotations, defect);
    this.defect = defect;
  }
  toString() {
    return `Die(${format(this.defect)})`;
  }
  toJSON() {
    return {
      _tag: "Die",
      defect: this.defect
    };
  }
  [symbol2](that) {
    return isDieReason(that) && equals(this.defect, that.defect) && equals(this.annotations, that.annotations);
  }
  [symbol]() {
    const defect = hash(this.defect);
    return combine(combine(hash(this.annotations), defect), string(this._tag));
  }
};
var causeDie = (defect) => new CauseImpl([new Die(defect)]);
var causeAnnotateMap = (self, annotations, options) => {
  if (annotations.size === 0) return self;
  return new CauseImpl(self.reasons.map((f) => annotateReasonMap(f, annotations, options)));
};
var isFailReason = (self) => self._tag === "Fail";
var isDieReason = (self) => self._tag === "Die";
var isInterruptReason = (self) => self._tag === "Interrupt";
function defaultEvaluate(_fiber) {
  return exitDie(`Effect.evaluate: Not implemented`);
}
var makePrimitiveProto = (options) => ({
  ...EffectProto,
  toJSON() {
    return {
      _id: "Effect",
      op: this[identifier],
      ...args in this ? {
        args: this[args]
      } : void 0
    };
  },
  [identifier]: options.op,
  [evaluate]: options[evaluate] ?? defaultEvaluate,
  [contA]: options[contA],
  [contE]: options[contE],
  [contAll]: options[contAll]
});
var makePrimitive = (options) => {
  const Proto5 = makePrimitiveProto(options);
  const PrimitiveImpl = function(value3) {
    this[args] = value3;
  };
  PrimitiveImpl.prototype = Proto5;
  return function(value3) {
    return new PrimitiveImpl(value3);
  };
};
var makeExit = (options) => {
  const opHash = string(options.op);
  const Proto5 = {
    [ExitTypeId]: ExitTypeId,
    _tag: options.op,
    get [options.prop]() {
      return this[args];
    },
    ...EffectProto,
    [identifier]: options.op,
    [evaluate]: options[evaluate],
    toString() {
      return `${options.op}(${format(this[args])})`;
    },
    toJSON() {
      return {
        _id: "Exit",
        _tag: options.op,
        [options.prop]: this[args]
      };
    },
    [symbol2](that) {
      return isExit(that) && that._tag === this._tag && equals(this[args], that[args]);
    },
    [symbol]() {
      return combine(opHash, hash(this[args]));
    }
  };
  const ExitPrimitive = function(value3) {
    this[args] = value3;
  };
  ExitPrimitive.prototype = Proto5;
  return function(value3) {
    return new ExitPrimitive(value3);
  };
};
var exitSucceed = /* @__PURE__ */ makeExit({
  op: "Success",
  prop: "value",
  [evaluate](fiber2) {
    const cont = fiber2.getCont(contA);
    return cont ? cont[contA](this[args], fiber2, this) : fiber2.yieldWith(this);
  }
});
var StackTraceKey = "effect/Cause/StackTrace";
var InterruptorStackTrace = {
  key: "effect/Cause/InterruptorStackTrace"
};
var needsStackFrame = (cause) => {
  for (let i = 0; i < cause.reasons.length; i++) {
    if (!cause.reasons[i].annotations.has(StackTraceKey)) return true;
  }
  return false;
};
var exitFailCause = /* @__PURE__ */ makeExit({
  op: "Failure",
  prop: "cause",
  [evaluate](fiber2) {
    let cause = this[args];
    let annotated = false;
    if (fiber2.cache.stackFrame && needsStackFrame(cause)) {
      cause = causeAnnotateMap(cause, /* @__PURE__ */ new Map([[StackTraceKey, fiber2.cache.stackFrame]]));
      annotated = true;
    }
    let cont = fiber2.getCont(contE);
    const interruptedCause = fiber2._interruptedCause;
    if (interruptedCause && fiber2.interruptible) {
      let skippedHandler = false;
      while (cont && fiber2.interruptible) {
        skippedHandler ||= identifier in cont;
        cont = fiber2.getCont(contE);
      }
      if (skippedHandler) {
        cause = causeFromReasons(cause.reasons.filter((reason) => reason._tag !== "Fail"));
      }
      cause = causeAddInterrupts(cause, interruptedCause);
      annotated = true;
    }
    return cont ? cont[contE](cause, fiber2, annotated ? void 0 : this) : fiber2.yieldWith(annotated ? exitFailCause(cause) : this);
  }
});
var exitFail = (e) => exitFailCause(causeFail(e));
var exitDie = (defect) => exitFailCause(causeDie(defect));
var withFiber = /* @__PURE__ */ makePrimitive({
  op: "WithFiber",
  [evaluate](fiber2) {
    return this[args](fiber2);
  }
});
var withFiberSucceed = /* @__PURE__ */ makePrimitive({
  op: "WithFiberSucceed",
  [evaluate](fiber2) {
    const value3 = this[args](fiber2);
    const cont = fiber2.getCont(contA);
    return cont ? cont[contA](value3, fiber2) : fiber2.yieldWith(exitSucceed(value3));
  }
});
var YieldableError = /* @__PURE__ */ (function() {
  class YieldableError2 extends globalThis.Error {
  }
  const proto = /* @__PURE__ */ makePrimitiveProto({
    op: "YieldableError",
    [evaluate]() {
      return exitFail(this);
    }
  });
  delete proto.toString;
  Object.assign(YieldableError2.prototype, proto);
  return YieldableError2;
})();
var Error2 = /* @__PURE__ */ (function() {
  const plainArgsSymbol = /* @__PURE__ */ Symbol.for("effect/Data/Error/plainArgs");
  return class Base extends YieldableError {
    constructor(args2) {
      super(args2?.message, args2?.cause ? {
        cause: args2.cause
      } : void 0);
      if (args2) {
        assignProperties(this, args2);
        Object.defineProperty(this, plainArgsSymbol, {
          value: args2,
          enumerable: false
        });
      }
    }
    toJSON() {
      return {
        ...this[plainArgsSymbol],
        ...this
      };
    }
  };
})();
var TaggedError = (tag2) => {
  class Base extends Error2 {
    _tag = tag2;
  }
  ;
  Base.prototype.name = tag2;
  return Base;
};
var NoSuchElementErrorTypeId = "~effect/Cause/NoSuchElementError";
var NoSuchElementError = class extends (/* @__PURE__ */ TaggedError("NoSuchElementError")) {
  [NoSuchElementErrorTypeId] = NoSuchElementErrorTypeId;
  constructor(message) {
    super({
      message
    });
  }
};
var DoneTypeId = "~effect/Cause/Done";
var isDone = (u) => hasProperty(u, DoneTypeId);
var DoneVoid = {
  [DoneTypeId]: DoneTypeId,
  _tag: "Done",
  value: void 0
};
var Done = (value3) => {
  if (value3 === void 0) return DoneVoid;
  return {
    [DoneTypeId]: DoneTypeId,
    _tag: "Done",
    value: value3
  };
};
var doneVoid = /* @__PURE__ */ exitFail(DoneVoid);
var done = (value3) => {
  if (value3 === void 0) return doneVoid;
  return exitFail(Done(value3));
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Effectable.js
var Prototype2 = (options) => makePrimitiveProto({
  op: options.label,
  [evaluate]: options.evaluate
});

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/fiberCachedKeys.js
var SchedulerKey = "effect/Scheduler";
var MaxOpsBeforeYieldKey = "effect/Scheduler/MaxOpsBeforeYield";
var PreventSchedulerYieldKey = "effect/Scheduler/PreventSchedulerYield";
var TracerKey = "effect/Tracer";
var ParentSpanKey = "effect/Tracer/ParentSpan";
var TracerEnabledKey = "effect/References/TracerEnabled";
var CurrentStackFrameKey = "effect/References/CurrentStackFrame";
var CurrentLogLevelKey = "effect/References/CurrentLogLevel";
var MinimumLogLevelKey = "effect/References/MinimumLogLevel";
var FiberRuntimeMetricsKey = "effect/Metric/FiberRuntimeMetrics";
var SupervisorKey = "effect/Supervisor";
var defaultMaxOpsBeforeYield = 2048;
var defaultPreventSchedulerYield = false;
var defaultTracerEnabled = true;
var defaultCurrentLogLevel = "Info";
var defaultMinimumLogLevel = "Info";
var runtimeKeys = [SchedulerKey, TracerKey, TracerEnabledKey, ParentSpanKey, CurrentLogLevelKey, MinimumLogLevelKey, CurrentStackFrameKey, FiberRuntimeMetricsKey, SupervisorKey, MaxOpsBeforeYieldKey, PreventSchedulerYieldKey];
var fiberCachedKeys = /* @__PURE__ */ new Set(runtimeKeys);

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/option.js
var TypeId = "~effect/Option";
var CommonProto = {
  [TypeId]: {
    _A: (_) => _
  },
  ...PipeInspectableProto,
  [Symbol.iterator]() {
    return new SingleShotGen(this);
  }
};
var SomeProto = /* @__PURE__ */ Object.defineProperty(/* @__PURE__ */ Object.assign(/* @__PURE__ */ Object.create(CommonProto), {
  _tag: "Some",
  _op: "Some",
  [symbol2](that) {
    return isOption(that) && isSome(that) && equals(this.value, that.value);
  },
  [symbol]() {
    return combine2(hash(this._tag))(hash(this.value));
  },
  toString() {
    return `some(${format(this.value)})`;
  },
  toJSON() {
    return {
      _id: "Option",
      _tag: this._tag,
      value: toJson(this.value)
    };
  }
}), "valueOrUndefined", {
  get() {
    return this.value;
  }
});
var NoneHash = /* @__PURE__ */ hash("None");
var NoneProto = /* @__PURE__ */ Object.assign(/* @__PURE__ */ Object.create(CommonProto), {
  _tag: "None",
  _op: "None",
  valueOrUndefined: void 0,
  [symbol2](that) {
    return isOption(that) && isNone(that);
  },
  [symbol]() {
    return NoneHash;
  },
  toString() {
    return `none()`;
  },
  toJSON() {
    return {
      _id: "Option",
      _tag: this._tag
    };
  }
});
var isOption = (input) => hasProperty2(input, TypeId);
var isNone = (fa) => fa._tag === "None";
var isSome = (fa) => fa._tag === "Some";
var none = /* @__PURE__ */ Object.create(NoneProto);
var SomeImpl = function(value3) {
  this.value = value3;
};
SomeImpl.prototype = SomeProto;
var some = (value3) => new SomeImpl(value3);

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/result.js
var TypeId2 = "~effect/Result";
var CommonProto2 = {
  [TypeId2]: {
    /* v8 ignore next 2 */
    _A: (_) => _,
    _E: (_) => _
  },
  ...PipeInspectableProto,
  [Symbol.iterator]() {
    return new SingleShotGen(this);
  }
};
var SuccessProto = /* @__PURE__ */ Object.assign(/* @__PURE__ */ Object.create(CommonProto2), {
  _tag: "Success",
  _op: "Success",
  [symbol2](that) {
    return isResult(that) && isSuccess(that) && equals(this.success, that.success);
  },
  [symbol]() {
    return combine2(hash(this._tag))(hash(this.success));
  },
  toString() {
    return `success(${format(this.success)})`;
  },
  toJSON() {
    return {
      _id: "Result",
      _tag: this._tag,
      success: toJson(this.success)
    };
  }
});
var FailureProto = /* @__PURE__ */ Object.assign(/* @__PURE__ */ Object.create(CommonProto2), {
  _tag: "Failure",
  _op: "Failure",
  [symbol2](that) {
    return isResult(that) && isFailure(that) && equals(this.failure, that.failure);
  },
  [symbol]() {
    return combine2(hash(this._tag))(hash(this.failure));
  },
  toString() {
    return `failure(${format(this.failure)})`;
  },
  toJSON() {
    return {
      _id: "Result",
      _tag: this._tag,
      failure: toJson(this.failure)
    };
  }
});
var isResult = (input) => hasProperty2(input, TypeId2);
var isFailure = (result2) => result2._tag === "Failure";
var isSuccess = (result2) => result2._tag === "Success";
var FailureImpl = function(failure) {
  this.failure = failure;
};
FailureImpl.prototype = FailureProto;
var fail = (failure) => new FailureImpl(failure);
var SuccessImpl = function(success) {
  this.success = success;
};
SuccessImpl.prototype = SuccessProto;
var succeed = (success) => new SuccessImpl(success);

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Order.js
function make(compare) {
  return (self, that) => self === that ? 0 : compare(self, that);
}
var String2 = /* @__PURE__ */ make((self, that) => self < that ? -1 : 1);
var Number2 = /* @__PURE__ */ make((self, that) => {
  if (globalThis.Number.isNaN(self) && globalThis.Number.isNaN(that)) return 0;
  if (globalThis.Number.isNaN(self)) return -1;
  if (globalThis.Number.isNaN(that)) return 1;
  return self < that ? -1 : 1;
});
var mapInput = /* @__PURE__ */ dual(2, (self, f) => make((b1, b2) => self(f(b1), f(b2))));
var isGreaterThan = (O) => dual(2, (self, that) => O(self, that) === 1);

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Option.js
var none2 = () => none;
var some2 = some;
var isNone2 = isNone;
var isSome2 = isSome;
var match = /* @__PURE__ */ dual(2, (self, {
  onNone,
  onSome
}) => isNone2(self) ? onNone() : onSome(self.value));
var getOrElse = /* @__PURE__ */ dual(2, (self, onNone) => isNone2(self) ? onNone() : self.value);
var orElse = /* @__PURE__ */ dual(2, (self, that) => isNone2(self) ? that() : self);
var fromNullishOr = (a) => a == null ? none2() : some2(a);
var fromUndefinedOr = (a) => a === void 0 ? none2() : some2(a);
var getOrUndefined = /* @__PURE__ */ getOrElse(constUndefined);
var map = /* @__PURE__ */ dual(2, (self, f) => isNone2(self) ? none2() : some2(f(self.value)));
var flatMap = /* @__PURE__ */ dual(2, (self, f) => isNone2(self) ? none2() : f(self.value));

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Context.js
var ServiceTypeId = "~effect/Context/Service";
var Service = function() {
  function KeyClass() {
  }
  const self = KeyClass;
  Object.setPrototypeOf(self, ServiceProto);
  const init = (key, options) => {
    self.key = key;
    if (options?.defaultValue) {
      self[ReferenceTypeId] = ReferenceTypeId;
      self.defaultValue = options.defaultValue;
    }
    if (options?.make) {
      ;
      self.make = options.make;
    }
    if (options?.fiberCached) {
      fiberCachedKeys.add(key);
    }
    return self;
  };
  return arguments.length > 0 ? init(arguments[0], arguments[1]) : init;
};
var ServiceProto = /* @__PURE__ */ Object.assign({
  [ServiceTypeId]: ServiceTypeId
}, /* @__PURE__ */ Prototype2({
  label: "Service",
  evaluate(fiber2) {
    return exitSucceed(get(fiber2.context, this));
  }
}), {
  toJSON() {
    return {
      _id: "Service",
      key: this.key
    };
  },
  of(self) {
    return self;
  },
  context(self) {
    return make2(this, self);
  },
  use(f) {
    return withFiber((fiber2) => f(get(fiber2.context, this)));
  },
  useSync(f) {
    return withFiber((fiber2) => exitSucceed(f(get(fiber2.context, this))));
  }
});
var ReferenceTypeId = "~effect/Context/Reference";
var TypeId3 = "~effect/Context";
var FlattenAfterBaseHits = 8;
var makeFlat = (cacheRoot, base, maxDepth) => {
  const self = Object.create(Proto);
  self.cacheRoot = cacheRoot ?? {};
  self.base = base;
  self.depth = 0;
  self.maxDepth = maxDepth;
  return self;
};
var makeOverlay = (cacheRoot, base, overlay, depth, maxDepth) => {
  const self = Object.create(OverlayProto);
  self.cacheRoot = cacheRoot ?? {};
  self.base = base;
  self.overlay = overlay;
  self.depth = depth;
  self._flat = void 0;
  self.baseHits = 0;
  self.maxDepth = maxDepth;
  return self;
};
var applyOverlays = (map10, overlay) => {
  if (!overlay) return;
  applyOverlays(map10, overlay.parent);
  map10.set(overlay.key, overlay.value);
};
var replaceOverlay = (overlay, key, value3) => {
  let target = overlay;
  while (target !== void 0 && target.key !== key) target = target.parent;
  if (target === void 0) return void 0;
  const replaced = {
    key,
    value: value3,
    parent: target.parent
  };
  let head2;
  let tail;
  for (let node = overlay; node !== target; node = node.parent) {
    const copy3 = {
      key: node.key,
      value: node.value,
      parent: replaced
    };
    if (tail === void 0) head2 = copy3;
    else tail.parent = copy3;
    tail = copy3;
  }
  return head2 ?? replaced;
};
var flatten = (self) => {
  if (self._flat) return self._flat;
  if (!self.overlay) return self._flat = self.base;
  const map10 = new Map(self.base);
  applyOverlays(map10, self.overlay);
  return self._flat = map10;
};
var copyMap = (self) => {
  const map10 = new Map(self._flat ?? self.base);
  if (!self._flat) applyOverlays(map10, self.overlay);
  return map10;
};
var notFound = /* @__PURE__ */ Symbol();
var lookup = (self, key) => {
  const impl = self;
  if (impl.overlay !== void 0) return overlayLookup(impl, key);
  const value3 = impl.base.get(key);
  return value3 === void 0 && !impl.base.has(key) ? notFound : value3;
};
var overlayLookup = (self, key) => {
  for (let overlay = self.overlay; overlay; overlay = overlay.parent) {
    if (overlay.key === key) return overlay.value;
  }
  const value3 = self.base.get(key);
  if (value3 === void 0 && !self.base.has(key)) return notFound;
  if (++self.baseHits >= self.base.size && self.baseHits >= FlattenAfterBaseHits) {
    self.base = self.mapUnsafe;
    self.overlay = void 0;
    self.depth = 0;
  }
  return value3;
};
var makeUnsafe = (mapUnsafe, options) => {
  const maxDepth = options?.maxDepth;
  return makeFlat(void 0, mapUnsafe, Number.isInteger(maxDepth) && maxDepth >= 0 ? maxDepth : 8);
};
var Proto = {
  get mapUnsafe() {
    return this.base;
  },
  ...PipeInspectableProto,
  [TypeId3]: {
    _Services: identity
  },
  toJSON() {
    return {
      _id: "Context",
      services: Array.from(this.mapUnsafe, ([key, value3]) => ({
        key,
        value: value3
      }))
    };
  },
  [symbol2](that) {
    if (!isContext(that)) return false;
    const self = this.mapUnsafe;
    const other = that.mapUnsafe;
    if (self.size !== other.size) return false;
    for (const [key, value3] of self) {
      if (!other.has(key) || !equals(value3, other.get(key))) return false;
    }
    return true;
  },
  [symbol]() {
    return number(this.mapUnsafe.size);
  }
};
var OverlayProto = /* @__PURE__ */ Object.create(Proto, {
  mapUnsafe: {
    get() {
      return flatten(this);
    },
    enumerable: true,
    configurable: true
  }
});
var hasSameCache = (self, that) => self.cacheRoot === that.cacheRoot;
var isContext = (u) => hasProperty(u, TypeId3);
var isReference = (u) => !!u[ReferenceTypeId];
var empty = () => emptyContext2;
var emptyContext2 = /* @__PURE__ */ makeUnsafe(/* @__PURE__ */ new Map());
var make2 = (key, service3) => makeUnsafe(/* @__PURE__ */ new Map([[key.key, service3]]));
var add = /* @__PURE__ */ dual(3, (self, key, service3) => addUnsafe(self, key.key, service3));
var addUnsafe = (self, key, service3) => {
  const impl = self;
  const cacheRoot = fiberCachedKeys.has(key) ? void 0 : impl.cacheRoot;
  const overlay = replaceOverlay(impl.overlay, key, service3);
  if (overlay !== void 0) {
    return makeOverlay(cacheRoot, impl.base, overlay, impl.depth, impl.maxDepth);
  }
  if (impl.depth >= impl.maxDepth) {
    const map10 = copyMap(impl);
    map10.set(key, service3);
    return makeFlat(cacheRoot, map10, impl.maxDepth);
  }
  return makeOverlay(cacheRoot, impl.base, {
    key,
    value: service3,
    parent: impl.overlay
  }, impl.depth + 1, impl.maxDepth);
};
var getOrUndefined2 = /* @__PURE__ */ dual(2, (self, key) => getOrUndefinedUnsafe(self, key.key));
var getOrUndefinedUnsafe = (self, key) => {
  const value3 = lookup(self, key);
  return value3 === notFound ? void 0 : value3;
};
var getUnsafe = /* @__PURE__ */ dual(2, (self, service3) => {
  const value3 = lookup(self, service3.key);
  if (value3 === notFound) {
    if (isReference(service3)) return getDefaultValue(service3);
    throw serviceNotFoundError(service3);
  }
  return value3;
});
var get = getUnsafe;
var defaultValueCacheKey = "~effect/Context/defaultValue";
var getDefaultValue = (ref) => {
  if (defaultValueCacheKey in ref) {
    return ref[defaultValueCacheKey];
  }
  return ref[defaultValueCacheKey] = ref.defaultValue();
};
var getReferenceUnsafe = (self, ref) => {
  const value3 = lookup(self, ref.key);
  return value3 === notFound ? getDefaultValue(ref) : value3;
};
var ServiceNotFoundErrorTypeId = "~effect/Context/ServiceNotFoundError";
var serviceNotFoundError = (service3) => {
  const error = Object.assign(new Error(`Service not found${service3.key ? `: ${service3.key}` : ""}`), {
    key: service3.key
  });
  Object.defineProperty(error, ServiceNotFoundErrorTypeId, {
    value: ServiceNotFoundErrorTypeId
  });
  if (error.stack) {
    const lines = error.stack.split("\n");
    lines.splice(1, 3);
    error.stack = lines.join("\n");
  }
  return error;
};
var getOption = /* @__PURE__ */ dual(2, (self, service3) => {
  const value3 = lookup(self, service3.key);
  if (value3 !== notFound) return some2(value3);
  return isReference(service3) ? some2(getDefaultValue(service3)) : none2();
});
var merge = /* @__PURE__ */ dual(2, (self, that) => {
  const impl = self;
  if (impl.overlay === void 0 && impl.base.size === 0) return that;
  const right = that.mapUnsafe;
  if (right.size === 0) return self;
  let cacheRoot = isContext(impl.cacheRoot) ? void 0 : impl.cacheRoot;
  right.forEach((_, key) => {
    if (fiberCachedKeys.has(key)) cacheRoot = void 0;
  });
  if (right.size <= impl.maxDepth) {
    const entries = /* @__PURE__ */ new Map();
    applyOverlays(entries, impl.overlay);
    right.forEach((value3, key) => entries.set(key, value3));
    let overlay;
    for (const [key, value3] of entries) {
      if (entries.size > impl.maxDepth || impl.base.has(key)) {
        overlay = void 0;
        break;
      }
      overlay = {
        key,
        value: value3,
        parent: overlay
      };
    }
    if (overlay) return makeOverlay(cacheRoot, impl.base, overlay, entries.size, impl.maxDepth);
  }
  const map10 = copyMap(impl);
  right.forEach((value3, key) => map10.set(key, value3));
  return makeFlat(cacheRoot, map10, impl.maxDepth);
});
var mergeAll = (...ctxs) => {
  const map10 = /* @__PURE__ */ new Map();
  for (let i = 0; i < ctxs.length; i++) {
    ctxs[i].mapUnsafe.forEach((value3, key) => {
      map10.set(key, value3);
    });
  }
  return makeUnsafe(map10);
};
var Reference = Service;

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/array.js
var isArrayNonEmpty = (self) => self.length > 0;

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/count.js
var normalize = (n) => n > 0 ? Math.floor(n) : 0;

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Result.js
var succeed2 = succeed;
var fail2 = fail;
var isFailure2 = isFailure;
var isSuccess2 = isSuccess;
var match2 = /* @__PURE__ */ dual(2, (self, {
  onFailure,
  onSuccess
}) => isFailure2(self) ? onFailure(self.failure) : onSuccess(self.success));
var getOrThrowWith = /* @__PURE__ */ dual(2, (self, onFailure) => {
  if (isSuccess2(self)) {
    return self.success;
  }
  throw onFailure(self.failure);
});
var getOrThrow = /* @__PURE__ */ getOrThrowWith(identity);

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Array.js
var Array2 = globalThis.Array;
var fromIterable = (collection) => Array2.isArray(collection) ? collection : Array2.from(collection);
var isArray = Array2.isArray;
var isArrayNonEmpty2 = isArrayNonEmpty;
var isReadonlyArrayNonEmpty = isArrayNonEmpty;
var sort = /* @__PURE__ */ dual(2, (self, O) => {
  const out = Array2.from(self);
  return out.includes(void 0) ? sortWith(out, identity, O) : out.sort(O);
});
var sortWith = /* @__PURE__ */ dual(3, (self, f, order) => Array2.from(self).map((a) => [a, f(a)]).sort(([, a], [, b]) => order(a, b)).map(([_]) => _));
var empty2 = () => [];
var of = (a) => [a];
var map2 = /* @__PURE__ */ dual(2, (self, f) => self.map(f));

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Duration.js
var TypeId4 = "~effect/Duration";
var bigint0 = /* @__PURE__ */ BigInt(0);
var bigint1 = /* @__PURE__ */ BigInt(1);
var bigint2 = /* @__PURE__ */ BigInt(2);
var bigint10 = /* @__PURE__ */ BigInt(10);
var bigint1e3 = /* @__PURE__ */ BigInt(1e3);
var bigint1e6 = /* @__PURE__ */ BigInt(1e6);
var bigint1e9 = /* @__PURE__ */ BigInt(1e9);
var bigintNanosPerMinute = /* @__PURE__ */ BigInt(6e10);
var bigintNanosPerHour = /* @__PURE__ */ BigInt(36e11);
var bigintNanosPerDay = /* @__PURE__ */ BigInt(864e11);
var bigintNanosPerWeek = /* @__PURE__ */ BigInt(6048e11);
var roundTiesAwayFromZero = (input) => BigInt(Math.sign(input) * Math.round(Math.abs(input)));
var roundMillisToNanos = (millis2) => Number.isInteger(millis2) ? BigInt(millis2) * bigint1e6 : roundTiesAwayFromZero(millis2 * 1e6);
var fromNanosNumber = (nanos2) => make3(Number.isFinite(nanos2) ? roundTiesAwayFromZero(nanos2) : nanos2);
var nanosToUnit = (nanos2, divisor) => {
  const value3 = Number(nanos2);
  if (Number.isFinite(value3)) return value3 / divisor;
  const scale = BigInt(divisor);
  return Number(nanos2 / scale) + Number(nanos2 % scale) / divisor;
};
var parseNanos = (input, scale) => {
  const decimalIndex = input.indexOf(".");
  if (decimalIndex === -1) return BigInt(input) * scale;
  const isNegative = input[0] === "-";
  const fractional = input.slice(decimalIndex + 1);
  const fractionalScale = bigint10 ** BigInt(fractional.length);
  const scaled = (BigInt(input.slice(isNegative ? 1 : 0, decimalIndex)) * fractionalScale + BigInt(fractional)) * scale;
  return divideTiesAwayFromZero(isNegative ? -scaled : scaled, fractionalScale);
};
var divideTiesAwayFromZero = (numerator, denominator) => {
  const absolute = numerator < bigint0 ? -numerator : numerator;
  const rounded = absolute / denominator + (absolute % denominator * bigint2 >= denominator ? bigint1 : bigint0);
  return numerator < bigint0 ? -rounded : rounded;
};
var fromMillisString = (input, scale) => {
  const millis2 = Number(input) * scale;
  if (!Number.isFinite(millis2)) return make3(millis2);
  const nanos2 = parseNanos(input, BigInt(scale) * bigint1e6);
  return make3(Number.isInteger(millis2) && BigInt(millis2) * bigint1e6 === nanos2 ? millis2 : nanos2);
};
var DURATION_REGEXP = /^(-?\d+(?:\.\d+)?)\s+(nanos?|micros?|millis?|seconds?|minutes?|hours?|days?|weeks?)$/;
var fromInputUnsafe = (input) => {
  switch (typeof input) {
    case "number":
      return millis(input);
    case "bigint":
      return nanos(input);
    case "string": {
      if (input === "Infinity") {
        return infinity;
      }
      if (input === "-Infinity") {
        return negativeInfinity;
      }
      const match8 = DURATION_REGEXP.exec(input);
      if (!match8) break;
      const [_, valueStr, unit] = match8;
      if (unit === "nano" || unit === "nanos") {
        return nanos(parseNanos(valueStr, bigint1));
      }
      if (unit === "micro" || unit === "micros") {
        return nanos(parseNanos(valueStr, bigint1e3));
      }
      switch (unit) {
        case "milli":
        case "millis":
          return fromMillisString(valueStr, 1);
        case "second":
        case "seconds":
          return fromMillisString(valueStr, 1e3);
        case "minute":
        case "minutes":
          return fromMillisString(valueStr, 6e4);
        case "hour":
        case "hours":
          return fromMillisString(valueStr, 36e5);
        case "day":
        case "days":
          return fromMillisString(valueStr, 864e5);
        case "week":
        case "weeks":
          return fromMillisString(valueStr, 6048e5);
      }
      break;
    }
    case "object": {
      if (input === null) break;
      if (TypeId4 in input) return input;
      if (Array.isArray(input)) {
        if (input.length !== 2 || !input.every(isNumber)) {
          return invalid(input);
        }
        if (Number.isNaN(input[0]) || Number.isNaN(input[1])) {
          return zero;
        }
        if (input[0] === -Infinity || input[1] === -Infinity) {
          return negativeInfinity;
        }
        if (input[0] === Infinity || input[1] === Infinity) {
          return infinity;
        }
        const nanos3 = input[0] * 1e9 + input[1];
        return Number.isFinite(nanos3) && Number.isInteger(input[0]) && Number.isInteger(input[1]) ? make3(BigInt(input[0]) * bigint1e9 + BigInt(input[1])) : fromNanosNumber(nanos3);
      }
      const obj = input;
      let millis2 = 0;
      if (obj.weeks) millis2 += obj.weeks * 6048e5;
      if (obj.days) millis2 += obj.days * 864e5;
      if (obj.hours) millis2 += obj.hours * 36e5;
      if (obj.minutes) millis2 += obj.minutes * 6e4;
      if (obj.seconds) millis2 += obj.seconds * 1e3;
      if (obj.milliseconds) millis2 += obj.milliseconds;
      if (!obj.microseconds && !obj.nanoseconds) {
        if (!Number.isFinite(millis2)) return make3(millis2);
        const exact2 = sumObjectNanos(obj);
        return exact2 === void 0 || BigInt(millis2) * bigint1e6 === exact2 ? make3(millis2) : make3(exact2);
      }
      const nanos2 = millis2 * 1e6 + (obj.microseconds ?? 0) * 1e3 + (obj.nanoseconds ?? 0);
      const exact = Number.isFinite(nanos2) ? sumObjectNanos(obj) : void 0;
      return exact === void 0 ? fromNanosNumber(nanos2) : make3(exact);
    }
  }
  return invalid(input);
};
var isIntegerOrUnset = (n) => !n || Number.isInteger(n);
var sumObjectNanos = (obj) => {
  if (!isIntegerOrUnset(obj.weeks) || !isIntegerOrUnset(obj.days) || !isIntegerOrUnset(obj.hours) || !isIntegerOrUnset(obj.minutes) || !isIntegerOrUnset(obj.seconds) || !isIntegerOrUnset(obj.milliseconds) || !isIntegerOrUnset(obj.microseconds) || !isIntegerOrUnset(obj.nanoseconds)) return void 0;
  let nanos2 = bigint0;
  if (obj.weeks) nanos2 += BigInt(obj.weeks) * bigintNanosPerWeek;
  if (obj.days) nanos2 += BigInt(obj.days) * bigintNanosPerDay;
  if (obj.hours) nanos2 += BigInt(obj.hours) * bigintNanosPerHour;
  if (obj.minutes) nanos2 += BigInt(obj.minutes) * bigintNanosPerMinute;
  if (obj.seconds) nanos2 += BigInt(obj.seconds) * bigint1e9;
  if (obj.milliseconds) nanos2 += BigInt(obj.milliseconds) * bigint1e6;
  if (obj.microseconds) nanos2 += BigInt(obj.microseconds) * bigint1e3;
  if (obj.nanoseconds) nanos2 += BigInt(obj.nanoseconds);
  return nanos2;
};
var invalid = (input) => {
  throw new Error(`Invalid Input: ${input}`);
};
var zeroDurationValue = {
  _tag: "Millis",
  millis: 0
};
var infinityDurationValue = {
  _tag: "Infinity"
};
var negativeInfinityDurationValue = {
  _tag: "NegativeInfinity"
};
var DurationProto = {
  [TypeId4]: TypeId4,
  [symbol]() {
    switch (this.value._tag) {
      case "Millis":
        return hash(roundMillisToNanos(this.value.millis));
      case "Nanos":
        return hash(this.value.nanos);
      default:
        return structure(this.value);
    }
  },
  [symbol2](that) {
    return isDuration(that) && equals2(this, that);
  },
  toString() {
    switch (this.value._tag) {
      case "Infinity":
        return "Infinity";
      case "NegativeInfinity":
        return "-Infinity";
      case "Nanos":
        return `${this.value.nanos} nanos`;
      case "Millis":
        return `${this.value.millis} millis`;
    }
  },
  toJSON() {
    switch (this.value._tag) {
      case "Millis":
        return {
          _id: "Duration",
          _tag: "Millis",
          millis: this.value.millis
        };
      case "Nanos":
        return {
          _id: "Duration",
          _tag: "Nanos",
          nanos: String(this.value.nanos)
        };
      case "Infinity":
        return {
          _id: "Duration",
          _tag: "Infinity"
        };
      case "NegativeInfinity":
        return {
          _id: "Duration",
          _tag: "NegativeInfinity"
        };
    }
  },
  [NodeInspectSymbol]() {
    return this.toJSON();
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
};
var make3 = (input) => {
  const duration = Object.create(DurationProto);
  if (typeof input === "number") {
    if (isNaN(input) || input === 0 || Object.is(input, -0)) {
      duration.value = zeroDurationValue;
    } else if (!Number.isFinite(input)) {
      duration.value = input > 0 ? infinityDurationValue : negativeInfinityDurationValue;
    } else if (!Number.isInteger(input)) {
      duration.value = {
        _tag: "Nanos",
        nanos: roundMillisToNanos(input)
      };
    } else {
      duration.value = {
        _tag: "Millis",
        millis: input
      };
    }
  } else if (input === bigint0) {
    duration.value = zeroDurationValue;
  } else {
    duration.value = {
      _tag: "Nanos",
      nanos: input
    };
  }
  return duration;
};
var isDuration = (u) => hasProperty2(u, TypeId4);
var isFinite = (self) => self.value._tag !== "Infinity" && self.value._tag !== "NegativeInfinity";
var zero = /* @__PURE__ */ make3(0);
var infinity = /* @__PURE__ */ make3(Infinity);
var negativeInfinity = /* @__PURE__ */ make3(-Infinity);
var nanos = (nanos2) => make3(nanos2);
var millis = (millis2) => make3(millis2);
var minutes = (minutes2) => make3(minutes2 * 6e4);
var toMillis = (self) => match3(fromInputUnsafe(self), {
  onMillis: identity,
  onNanos: (nanos2) => nanosToUnit(nanos2, 1e6),
  onInfinity: () => Infinity,
  onNegativeInfinity: () => -Infinity
});
var toNanosUnsafe = (input) => {
  const self = fromInputUnsafe(input);
  switch (self.value._tag) {
    case "Infinity":
    case "NegativeInfinity":
      throw new Error("Cannot convert infinite duration to nanos");
    case "Nanos":
      return self.value.nanos;
    case "Millis":
      return roundMillisToNanos(self.value.millis);
  }
};
var match3 = /* @__PURE__ */ dual(2, (self, options) => {
  switch (self.value._tag) {
    case "Millis":
      return options.onMillis(self.value.millis);
    case "Nanos":
      return options.onNanos(self.value.nanos);
    case "Infinity":
      return options.onInfinity();
    case "NegativeInfinity":
      return (options.onNegativeInfinity ?? options.onInfinity)();
  }
});
var matchPair = /* @__PURE__ */ dual(3, (self, that, options) => {
  if (self.value._tag === "Infinity" || self.value._tag === "NegativeInfinity" || that.value._tag === "Infinity" || that.value._tag === "NegativeInfinity") return options.onInfinity(self, that);
  if (self.value._tag === "Millis") {
    return that.value._tag === "Millis" ? options.onMillis(self.value.millis, that.value.millis) : options.onNanos(toNanosUnsafe(self), that.value.nanos);
  } else {
    return options.onNanos(self.value.nanos, toNanosUnsafe(that));
  }
});
var Equivalence = (self, that) => matchPair(self, that, {
  onMillis: (self2, that2) => self2 === that2,
  onNanos: (self2, that2) => self2 === that2,
  onInfinity: (self2, that2) => self2.value._tag === that2.value._tag
});
var equals2 = /* @__PURE__ */ dual(2, (self, that) => Equivalence(self, that));

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Scheduler.js
var defaultScheduler;
var getDefaultScheduler = () => defaultScheduler ??= new MixedScheduler();
var setMicrotask = (f) => {
  let cancelled = false;
  Promise.resolve().then(() => {
    if (!cancelled) f();
  });
  return () => {
    cancelled = true;
  };
};
var postTask = (scheduler, f) => {
  let cancelled = false;
  scheduler.postTask(() => {
    if (cancelled) return;
    try {
      f();
    } catch (error) {
      setTimeout(() => {
        throw error;
      }, 0);
    }
  });
  return () => {
    cancelled = true;
  };
};
var channel;
var makeChannel = () => {
  const tasks = [];
  const {
    port1,
    port2
  } = new MessageChannel();
  port1.onmessage = () => tasks.shift()();
  return {
    postTask(task) {
      port2.postMessage(0);
      tasks.push(task);
    }
  };
};
var setTimer = typeof globalThis.setImmediate === "function" ? (f) => {
  const timer = globalThis.setImmediate(f);
  return () => globalThis.clearImmediate(timer);
} : (f) => {
  const scheduler = globalThis.scheduler;
  if (typeof scheduler?.postTask === "function") return postTask(scheduler, f);
  if ("onmessage" in globalThis && typeof MessageChannel === "function") {
    return postTask(channel ??= makeChannel(), f);
  }
  const timer = setTimeout(f, 0);
  return () => clearTimeout(timer);
};
var setImmediate2 = (f) => {
  try {
    return setTimer(f);
  } catch {
    return setMicrotask(f);
  }
};
var MixedScheduler = class {
  executionMode;
  setImmediate;
  constructor(executionMode = "async", setImmediateFn) {
    this.executionMode = executionMode;
    this.setImmediate = setImmediateFn ?? (executionMode === "sync" ? setMicrotask : setImmediate2);
  }
  /**
   * Returns whether the fiber has reached its operation budget and should yield.
   *
   * **When to use**
   *
   * Use to decide whether a fiber should yield after consuming its current
   * operation budget.
   *
   * @since 2.0.0
   */
  shouldYield(fiber2) {
    return fiber2.currentOpCount >= fiber2.cache.maxOpsBeforeYield;
  }
  /**
   * Creates a dispatcher that schedules work through this scheduler.
   *
   * **When to use**
   *
   * Use when you need a standalone dispatcher from a scheduler instance, for
   * example in tests that enqueue tasks and then flush them deterministically.
   *
   * @since 4.0.0
   */
  makeDispatcher() {
    return new MixedSchedulerDispatcher(this.setImmediate);
  }
};
var MixedSchedulerDispatcher = class {
  // Sorted by priority, each bucket holding its tasks in FIFO order
  buckets = [];
  running = void 0;
  setImmediate;
  constructor(setImmediateFn) {
    this.setImmediate = setImmediateFn;
  }
  /**
   * @since 2.0.0
   */
  scheduleTask(task, priority) {
    const buckets = this.buckets;
    let index = 0;
    while (index < buckets.length && buckets[index][0] < priority) index++;
    if (index === buckets.length) {
      buckets.push([priority, [task]]);
    } else if (buckets[index][0] === priority) {
      buckets[index][1].push(task);
    } else {
      buckets.splice(index, 0, [priority, [task]]);
    }
    this.running ??= this.setImmediate(this.afterScheduled);
  }
  /**
   * @since 2.0.0
   */
  afterScheduled = () => {
    this.running = void 0;
    this.runTasks();
  };
  /**
   * @since 2.0.0
   */
  runTasks() {
    const buckets = this.buckets;
    this.buckets = [];
    for (let i = 0; i < buckets.length; i++) {
      const toRun = buckets[i][1];
      for (let j = 0; j < toRun.length; j++) {
        toRun[j]();
      }
    }
  }
  /**
   * @since 2.0.0
   */
  flush() {
    while (this.buckets.length > 0) {
      this.running?.();
      this.running = void 0;
      this.runTasks();
    }
  }
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Data.js
var Error3 = Error2;
var TaggedError2 = TaggedError;

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/encoding/EncodingError.js
var EncodingErrorTypeId = "~effect/encoding/EncodingError";
var EncodingError = class extends (/* @__PURE__ */ TaggedError2("EncodingError")) {
  /**
   * Marks this value as an encoding or decoding error for runtime guards.
   *
   * **When to use**
   *
   * Use to identify `EncodingError` instances through `isEncodingError`.
   *
   * @since 4.0.0
   */
  [EncodingErrorTypeId] = EncodingErrorTypeId;
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/encoding/Hex.js
var random2 = (length) => {
  switch (length) {
    case 16:
      return random16();
    case 32:
      return random32();
    default: {
      let result2 = "";
      for (let i = length >>> 3; i > 0; i--) {
        result2 += random8();
      }
      return result2;
    }
  }
};
var hexCharCodes = /* @__PURE__ */ Uint8Array.from("0123456789abcdef", (c) => c.charCodeAt(0));
var randomWord = () => Math.random() * 4294967296 >>> 0;
var random8 = () => {
  const a = randomWord();
  return String.fromCharCode(hexCharCodes[a >>> 28], hexCharCodes[a >>> 24 & 15], hexCharCodes[a >>> 20 & 15], hexCharCodes[a >>> 16 & 15], hexCharCodes[a >>> 12 & 15], hexCharCodes[a >>> 8 & 15], hexCharCodes[a >>> 4 & 15], hexCharCodes[a & 15]);
};
var random16 = () => {
  const a = randomWord();
  const b = randomWord();
  return String.fromCharCode(hexCharCodes[a >>> 28], hexCharCodes[a >>> 24 & 15], hexCharCodes[a >>> 20 & 15], hexCharCodes[a >>> 16 & 15], hexCharCodes[a >>> 12 & 15], hexCharCodes[a >>> 8 & 15], hexCharCodes[a >>> 4 & 15], hexCharCodes[a & 15], hexCharCodes[b >>> 28], hexCharCodes[b >>> 24 & 15], hexCharCodes[b >>> 20 & 15], hexCharCodes[b >>> 16 & 15], hexCharCodes[b >>> 12 & 15], hexCharCodes[b >>> 8 & 15], hexCharCodes[b >>> 4 & 15], hexCharCodes[b & 15]);
};
var random32 = () => {
  const a = randomWord();
  const b = randomWord();
  const c = randomWord();
  const d = randomWord();
  return String.fromCharCode(hexCharCodes[a >>> 28], hexCharCodes[a >>> 24 & 15], hexCharCodes[a >>> 20 & 15], hexCharCodes[a >>> 16 & 15], hexCharCodes[a >>> 12 & 15], hexCharCodes[a >>> 8 & 15], hexCharCodes[a >>> 4 & 15], hexCharCodes[a & 15], hexCharCodes[b >>> 28], hexCharCodes[b >>> 24 & 15], hexCharCodes[b >>> 20 & 15], hexCharCodes[b >>> 16 & 15], hexCharCodes[b >>> 12 & 15], hexCharCodes[b >>> 8 & 15], hexCharCodes[b >>> 4 & 15], hexCharCodes[b & 15], hexCharCodes[c >>> 28], hexCharCodes[c >>> 24 & 15], hexCharCodes[c >>> 20 & 15], hexCharCodes[c >>> 16 & 15], hexCharCodes[c >>> 12 & 15], hexCharCodes[c >>> 8 & 15], hexCharCodes[c >>> 4 & 15], hexCharCodes[c & 15], hexCharCodes[d >>> 28], hexCharCodes[d >>> 24 & 15], hexCharCodes[d >>> 20 & 15], hexCharCodes[d >>> 16 & 15], hexCharCodes[d >>> 12 & 15], hexCharCodes[d >>> 8 & 15], hexCharCodes[d >>> 4 & 15], hexCharCodes[d & 15]);
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Tracer.js
var ParentSpanKey2 = "effect/Tracer/ParentSpan";
var ParentSpan = class extends (/* @__PURE__ */ Service()(ParentSpanKey2)) {
};
var make4 = (options) => options;
var DisablePropagation = /* @__PURE__ */ Reference("effect/Tracer/DisablePropagation", {
  defaultValue: constFalse
});
var CurrentTraceLevel = /* @__PURE__ */ Reference("effect/Tracer/CurrentTraceLevel", {
  defaultValue: () => "Info"
});
var MinimumTraceLevel = /* @__PURE__ */ Reference("effect/Tracer/MinimumTraceLevel", {
  defaultValue: () => "All"
});
var nativeTracer = /* @__PURE__ */ make4({
  span: (options) => new NativeSpan(options)
});
var NativeSpan = class {
  _tag = "Span";
  sampled;
  name;
  parent;
  annotations;
  links;
  startTime;
  kind;
  status;
  _traceId = void 0;
  _spanId = void 0;
  _attributes = void 0;
  _events = void 0;
  constructor(options) {
    this.name = options.name;
    this.parent = options.parent;
    this.annotations = options.annotations;
    this.links = options.links;
    this.startTime = options.startTime;
    this.kind = options.kind;
    this.sampled = options.sampled;
    this.status = {
      _tag: "Started",
      startTime: options.startTime
    };
  }
  get traceId() {
    return this._traceId ??= getOrUndefined(this.parent)?.traceId ?? random2(32);
  }
  get spanId() {
    return this._spanId ??= random2(16);
  }
  get attributes() {
    return this._attributes ??= /* @__PURE__ */ new Map();
  }
  get events() {
    return this._events ??= [];
  }
  end(endTime, exit3) {
    if (this.status._tag === "Ended") return;
    this.status = {
      _tag: "Ended",
      endTime,
      exit: exit3,
      startTime: this.status.startTime
    };
  }
  attribute(key, value3) {
    if (this.status._tag === "Ended") return;
    this.attributes.set(key, value3);
  }
  event(name, startTime, attributes) {
    if (this.status._tag === "Ended") return;
    this.events.push([name, startTime, attributes ?? {}]);
  }
  addLinks(links) {
    if (this.status._tag === "Ended") return;
    this.links.push(...links);
  }
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/references.js
var CurrentStackFrame = /* @__PURE__ */ Reference(CurrentStackFrameKey, {
  defaultValue: constUndefined
});
var TracerTimingEnabled = /* @__PURE__ */ Reference("effect/References/TracerTimingEnabled", {
  defaultValue: constTrue
});
var TracerSpanAnnotations = /* @__PURE__ */ Reference("effect/References/TracerSpanAnnotations", {
  defaultValue: () => ({})
});
var TracerSpanLinks = /* @__PURE__ */ Reference("effect/References/TracerSpanLinks", {
  defaultValue: () => []
});
var CurrentLogAnnotations = /* @__PURE__ */ Reference("effect/References/CurrentLogAnnotations", {
  defaultValue: () => ({})
});
var UnhandledLogLevel = /* @__PURE__ */ Reference("effect/References/UnhandledLogLevel", {
  defaultValue: () => "Error"
});
var CurrentLogSpans = /* @__PURE__ */ Reference("effect/References/CurrentLogSpans", {
  defaultValue: () => []
});

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/tracer.js
var makeStackCleaner = (line) => (stack) => {
  let cache2;
  return () => {
    if (cache2 !== void 0) return cache2;
    const trace = stack();
    if (!trace) return void 0;
    const lines = trace.split("\n");
    if (lines[line] !== void 0) {
      cache2 = lines[line].trim();
      return cache2;
    }
  };
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/effect.js
var Interrupt = class extends ReasonBase {
  constructor(fiberId2, annotations = constEmptyAnnotations) {
    super("Interrupt", annotations, "Interrupted");
    this.fiberId = fiberId2;
  }
  toString() {
    return `Interrupt(${this.fiberId})`;
  }
  toJSON() {
    return {
      _tag: "Interrupt",
      fiberId: this.fiberId
    };
  }
  [symbol2](that) {
    return isInterruptReason(that) && this.fiberId === that.fiberId && this.annotations === that.annotations;
  }
  [symbol]() {
    return string(`${this._tag}:${this.fiberId}`);
  }
};
var causeInterrupt = (fiberId2) => new CauseImpl([new Interrupt(fiberId2)]);
var hasFails = (self) => self.reasons.some(isFailReason);
var findError = (self) => {
  for (let i = 0; i < self.reasons.length; i++) {
    const reason = self.reasons[i];
    if (reason._tag === "Fail") {
      return succeed2(reason.error);
    }
  }
  return fail2(self);
};
var hasDies = (self) => self.reasons.some(isDieReason);
var causeElectDefects = (self) => hasDies(self) && hasFails(self) ? causeFromReasons(self.reasons.map((reason) => reason._tag === "Fail" && !isDone(reason.error) ? new Die(reason.error, reason.annotations) : reason)) : self;
var findRecoverableError = (self) => hasDies(self) ? fail2(causeElectDefects(self)) : findError(self);
var hasInterrupts = (self) => self.reasons.some(isInterruptReason);
var causeFilterInterruptors = (self) => {
  let interruptors;
  for (let i = 0; i < self.reasons.length; i++) {
    const f = self.reasons[i];
    if (f._tag !== "Interrupt") continue;
    interruptors ??= /* @__PURE__ */ new Set();
    if (f.fiberId !== void 0) {
      interruptors.add(f.fiberId);
    }
  }
  return interruptors ? succeed2(interruptors) : fail2(self);
};
var causeMap = /* @__PURE__ */ dual(2, (self, f) => {
  let hasFail = false;
  const failures = self.reasons.map((failure) => {
    if (isFailReason(failure)) {
      hasFail = true;
      return new Fail(f(failure.error), failure.annotations);
    }
    return failure;
  });
  return hasFail ? causeFromReasons(failures) : self;
});
var causeSquash = (self) => {
  let die6;
  for (const reason of self.reasons) {
    if (reason._tag === "Fail") return reason.error;
    if (reason._tag === "Die") die6 ??= reason;
  }
  if (die6 !== void 0) return die6.defect;
  if (self.reasons.length > 0) return new globalThis.Error("All fibers interrupted without error");
  return new globalThis.Error("Empty cause");
};
var causePrettyErrors = (self, options) => {
  const errors = [];
  const interrupts = [];
  if (self.reasons.length === 0) return errors;
  const prevStackLimit = getStackTraceLimit();
  if (prevStackLimit !== 0) setStackTraceLimit(1);
  try {
    for (const failure of self.reasons) {
      if (failure._tag === "Interrupt") {
        interrupts.push(failure);
        continue;
      }
      errors.push(causePrettyError(failure._tag === "Die" ? failure.defect : failure.error, failure.annotations, options));
    }
    if (errors.length === 0) {
      const cause = new Error("The fiber was interrupted by:");
      cause.name = "InterruptCause";
      cause.stack = interruptCauseStack(cause, interrupts);
      const error = new globalThis.Error("All fibers interrupted without error", {
        cause
      });
      error.name = "InterruptError";
      error.stack = `${error.name}: ${error.message}`;
      errors.push(causePrettyError(error, interrupts[0].annotations, options));
    }
  } finally {
    if (prevStackLimit !== 0) setStackTraceLimit(prevStackLimit);
  }
  return errors;
};
var causePrettyError = (original, annotations, options, seen2 = /* @__PURE__ */ new Set()) => {
  const kind = typeof original;
  let error;
  if (original && kind === "object") {
    seen2.add(original);
    const cause = original.cause;
    error = new globalThis.Error(causePrettyMessage(original), {
      cause: cause !== void 0 && !seen2.has(cause) ? causePrettyError(cause, void 0, void 0, seen2) : void 0
    });
    if (typeof original.name === "string") {
      error.name = original.name;
    }
    if (typeof original.stack === "string") {
      error.stack = cleanErrorStack(original.stack, error, annotations);
    } else {
      const stack = `${error.name}: ${error.message}`;
      error.stack = annotations ? addStackAnnotations(stack, annotations) : stack;
    }
    if (options?.includeCauseInStack) {
      error.stack = renderPrettyError(error);
    }
    for (const key of Object.keys(original)) {
      if (!(key in error)) {
        ;
        error[key] = original[key];
      }
    }
  } else {
    error = new globalThis.Error(!original ? `Unknown error: ${original}` : kind === "string" ? original : formatJson(original));
    const stack = `${error.name}: ${error.message}`;
    error.stack = annotations ? addStackAnnotations(stack, annotations) : stack;
  }
  return error;
};
var causePrettyMessage = (u) => {
  if (typeof u.message === "string") {
    return u.message;
  } else if (typeof u.toString === "function" && u.toString !== Object.prototype.toString && u.toString !== Array.prototype.toString) {
    try {
      return u.toString();
    } catch {
    }
  }
  return formatJson(u);
};
var locationRegExp = /\((.*)\)/g;
var cleanErrorStack = (stack, error, annotations) => {
  const message = `${error.name}: ${error.message}`;
  const lines = (stack.startsWith(message) ? stack.slice(message.length) : stack).split("\n");
  const out = [message];
  for (let i = 1; i < lines.length; i++) {
    if (/Generator\.next|~effect\/(?:Effect|Utils)/.test(lines[i])) {
      break;
    }
    out.push(lines[i]);
  }
  return annotations ? addStackAnnotations(out.join("\n"), annotations) : out.join("\n");
};
var addStackAnnotations = (stack, annotations) => {
  const frame = annotations?.get(StackTraceKey);
  if (frame) {
    stack = `${stack}
${currentStackTrace(frame)}`;
  }
  return stack;
};
var interruptCauseStack = (error, interrupts) => {
  const out = [`${error.name}: ${error.message}`];
  for (const current of interrupts) {
    const fiberId2 = current.fiberId !== void 0 ? `#${current.fiberId}` : "unknown";
    const frame = current.annotations.get(InterruptorStackTrace.key);
    out.push(`    at fiber (${fiberId2})`);
    if (frame) out.push(currentStackTrace(frame));
  }
  return out.join("\n");
};
var currentStackTrace = (frame) => {
  const out = [];
  let current = frame;
  let i = 0;
  while (current && i < 10) {
    const stack = current.stack();
    if (stack) {
      const locationMatchAll = stack.matchAll(locationRegExp);
      let match8 = false;
      for (const [, location] of locationMatchAll) {
        match8 = true;
        out.push(`    at ${current.name} (${location})`);
      }
      if (!match8) {
        out.push(`    at ${current.name} (${stack.replace(/^at /, "")})`);
      }
    } else {
      out.push(`    at ${current.name}`);
    }
    current = current.parent;
    i++;
  }
  return out.join("\n");
};
var causePretty = (cause) => causePrettyErrors(cause).map(renderPrettyError).join("\n");
var renderPrettyError = (e) => e.cause ? `${e.stack} {
${renderErrorCause(e.cause, "  ")}
}` : e.stack;
var renderErrorCause = (cause, prefix) => {
  const lines = cause.stack.split("\n");
  let stack = `${prefix}[cause]: ${lines[0]}`;
  for (let i = 1, len = lines.length; i < len; i++) {
    stack += `
${prefix}${lines[i]}`;
  }
  if (cause.cause) {
    stack += ` {
${renderErrorCause(cause.cause, `${prefix}  `)}
${prefix}}`;
  }
  return stack;
};
var FiberTypeId = "~effect/Fiber";
var fiberVariance = {
  _A: identity,
  _E: identity
};
var nextFiberId = 0;
var AsyncResource = /* @__PURE__ */ (() => {
  try {
    return globalThis.process?.getBuiltinModule?.("node:async_hooks")?.AsyncResource;
  } catch {
    return void 0;
  }
})();
var captureAsyncContext = () => AsyncResource === void 0 ? void 0 : new AsyncResource("effect/Fiber");
var getCurrentFiber = () => globalThis[currentFiberTypeId];
var FiberImpl = class {
  constructor(context3, interruptible2 = true, parent) {
    this.setContext(context3);
    this.id = ++nextFiberId;
    this.currentOpCount = 0;
    this.interruptible = interruptible2;
    this._stack = [];
    this._observers = void 0;
    this._exit = void 0;
    this._children = void 0;
    this._interruptedCause = void 0;
    this._yielded = void 0;
    this._autoYielded = false;
    this._running = false;
    this._deferredInterrupt = false;
    this._parent = void 0;
    this._asyncContext = void 0;
    this.cache.runtimeMetrics?.recordFiberStart(this.context);
    this.supervisor = this.cache.supervisor;
    this.supervisor?.onStart(this, parent);
  }
  get [FiberTypeId]() {
    return fiberVariance;
  }
  get currentDispatcher() {
    return this._dispatcher ??= this.cache.scheduler.makeDispatcher();
  }
  getRef(ref) {
    return getReferenceUnsafe(this.context, ref);
  }
  addObserver(cb) {
    if (this._exit) {
      cb(this._exit);
      return constVoid;
    }
    ;
    (this._observers ??= []).push(cb);
    return () => this.removeObserver(cb);
  }
  removeObserver(cb) {
    if (this._exit || this._observers === void 0) return;
    const index = this._observers.indexOf(cb);
    if (index >= 0) {
      this._observers.splice(index, 1);
    }
  }
  interruptUnsafe(fiberId2, annotations) {
    if (this._exit) {
      return;
    }
    let cause = causeInterrupt(fiberId2);
    if (this.cache.stackFrame) {
      cause = causeAnnotateMap(cause, /* @__PURE__ */ new Map([[StackTraceKey, this.cache.stackFrame]]));
    }
    if (annotations) {
      cause = causeAnnotateMap(cause, annotations.mapUnsafe);
    }
    this._interruptedCause = this._interruptedCause ? causeAddInterrupts(this._interruptedCause, cause) : cause;
    if (this.interruptible) {
      if (this._running) {
        this._deferredInterrupt = true;
      } else {
        this.evaluate(failCause(this._interruptedCause));
      }
    }
  }
  pollUnsafe() {
    return this._exit;
  }
  evaluate(effect2) {
    if (this._exit) {
      return;
    } else if (this._asyncContext !== void 0) {
      const asyncContext = this._asyncContext;
      this._asyncContext = void 0;
      let entered = false;
      try {
        return asyncContext.runInAsyncScope(() => {
          entered = true;
          return this.evaluate(effect2);
        });
      } catch (error) {
        if (entered) throw error;
      } finally {
        asyncContext.emitDestroy();
      }
      return this.evaluate(effect2);
    } else if (this._yielded !== void 0) {
      const yielded = this._yielded;
      this._yielded = void 0;
      yielded();
    }
    const exit3 = this.runLoop(effect2);
    if (exit3 === Yield) {
      this._asyncContext = captureAsyncContext();
      return;
    }
    const interruptChildren = fiberMiddleware.interruptChildren && fiberMiddleware.interruptChildren(this, exit3);
    if (interruptChildren !== void 0) {
      this.interruptible = false;
      return this.evaluate(interruptChildren);
    }
    this._exit = exit3;
    this.cache.runtimeMetrics?.recordFiberEnd(this.context, exit3);
    if (this._parent) {
      this._parent._children?.delete(this);
      this._parent = void 0;
    }
    this.supervisor?.onEnd(this, exit3);
    if (this._observers !== void 0) {
      const observers = this._observers;
      this._observers = void 0;
      for (let i = 0; i < observers.length; i++) {
        observers[i](exit3);
      }
    }
    this._children = void 0;
    this.context = empty();
    const cache2 = this.cache;
    if (cache2.span !== void 0 || cache2.stackFrame !== void 0) {
      this.cache = {
        ...cache2,
        span: void 0,
        stackFrame: void 0
      };
    }
  }
  runLoop(effect2) {
    const prevFiber = globalThis[currentFiberTypeId];
    globalThis[currentFiberTypeId] = this;
    const prevRunning = this._running;
    this._running = true;
    let yielding = false;
    let resuming = this._autoYielded;
    this._autoYielded = false;
    let current = effect2;
    this.currentOpCount = resuming ? 1 : 0;
    try {
      while (true) {
        try {
          if (this._deferredInterrupt) {
            this._deferredInterrupt = false;
            current = failCause(this._interruptedCause);
          }
          this.currentOpCount++;
          const cache2 = this.cache;
          if (!resuming && !yielding && !cache2.preventYield && cache2.scheduler.shouldYield(this)) {
            yielding = true;
            current = this.yieldNow(current, 0, true);
          } else {
            resuming = false;
            current = cache2.tracerContext ? cache2.tracerContext(current, this) : current[evaluate](this);
          }
          if (current === Yield) {
            const yielded = this._yielded;
            if (ExitTypeId in yielded) {
              this._deferredInterrupt = false;
              this._yielded = void 0;
              return yielded;
            } else if (this._deferredInterrupt) {
              this._yielded = void 0;
              yielded();
              continue;
            }
            return Yield;
          }
        } catch (error) {
          if (!hasProperty(current, evaluate)) {
            this._stack.length = 0;
            return exitDie(`Fiber.runLoop: Not a valid effect: ${String(current)}`);
          }
          current = exitDie(error);
        }
      }
    } finally {
      this._running = prevRunning;
      globalThis[currentFiberTypeId] = prevFiber;
    }
  }
  getCont(symbol4) {
    if (this._deferredInterrupt) {
      this._deferredInterrupt = false;
      return deferredInterruptCont;
    }
    while (true) {
      const op = this._stack.pop();
      if (!op) return void 0;
      const all3 = op[contAll];
      if (all3 !== void 0) {
        const cont = all3.call(op, this);
        if (cont) {
          ;
          cont[symbol4] = cont;
          return cont;
        }
      }
      if (op[symbol4]) return op;
    }
  }
  // Primitives built by other versions of effect call succeedWith, children
  // and currentSpanLocal, so they stay fiber members.
  // Passes a success value straight to the next continuation instead of
  // returning an Exit for the run loop to unwrap. Each call counts as an
  // operation, and every `maxInlineSteps`th call returns an Exit instead, so
  // continuations calling continuations never nest deeper than that.
  succeedWith(value3) {
    if ((++this.currentOpCount & maxInlineSteps - 1) === 0) {
      return exitSucceed(value3);
    }
    const cont = this.getCont(contA);
    return cont ? cont[contA](value3, this) : this.yieldWith(exitSucceed(value3));
  }
  yieldWith(value3) {
    this._yielded = value3;
    return Yield;
  }
  // Resumes with `effect` from a scheduled task, unless the fiber is resumed
  // some other way first, such as by an interrupt.
  yieldNow(effect2, priority = 0, automatic = false, dispatcher = this.currentDispatcher) {
    let resumed = false;
    dispatcher.scheduleTask(() => {
      if (resumed) return;
      this._autoYielded = automatic;
      this.evaluate(effect2);
    }, priority);
    return this.yieldWith(() => {
      resumed = true;
    });
  }
  children() {
    return this._children ??= /* @__PURE__ */ new Set();
  }
  pipe() {
    return pipeArguments(this, arguments);
  }
  setContext(context3) {
    const previous = this.context;
    this.context = context3;
    if (previous !== void 0 && hasSameCache(previous, context3)) return;
    const root = context3.cacheRoot;
    const cache2 = root._fiberCache ??= deriveFiberContextCache(previous, context3) ?? makeFiberContextCache(context3);
    if (this.cache?.scheduler !== cache2.scheduler) {
      this._dispatcher = void 0;
    }
    this.cache = cache2;
  }
  get currentSpanLocal() {
    const span = this.cache.span;
    return span?._tag === "Span" ? span : void 0;
  }
};
var deriveFiberContextCache = (previous, context3) => {
  const overlay = context3.overlay;
  const cache2 = previous?.cacheRoot._fiberCache;
  if (cache2 === void 0 || overlay === void 0 || overlay.parent !== previous.overlay || context3.base !== previous.base) return;
  if (overlay.key === ParentSpanKey) return {
    ...cache2,
    span: overlay.value
  };
  if (overlay.key === CurrentStackFrameKey) return {
    ...cache2,
    stackFrame: overlay.value
  };
};
var makeFiberContextCache = (context3) => {
  const get6 = (key) => getOrUndefinedUnsafe(context3, key);
  const currentTracer = get6(TracerKey);
  return {
    scheduler: get6(SchedulerKey) ?? getDefaultScheduler(),
    tracer: currentTracer,
    tracerContext: currentTracer?.["context"],
    tracerEnabled: get6(TracerEnabledKey) ?? defaultTracerEnabled,
    span: get6(ParentSpanKey),
    logLevel: get6(CurrentLogLevelKey) ?? defaultCurrentLogLevel,
    minimumLogLevel: get6(MinimumLogLevelKey) ?? defaultMinimumLogLevel,
    stackFrame: get6(CurrentStackFrameKey),
    runtimeMetrics: get6(FiberRuntimeMetricsKey),
    supervisor: get6(SupervisorKey),
    maxOpsBeforeYield: get6(MaxOpsBeforeYieldKey) ?? defaultMaxOpsBeforeYield,
    preventYield: get6(PreventSchedulerYieldKey) ?? defaultPreventSchedulerYield
  };
};
var deferredInterruptCont = {
  [contA](_value, fiber2) {
    return failCause(fiber2._interruptedCause);
  },
  [contE](_cause, fiber2) {
    return failCause(fiber2._interruptedCause);
  }
};
var maxInlineSteps = 32;
var fiberMiddleware = {
  interruptChildren: void 0
};
var fiberStackAnnotations = (fiber2) => {
  if (!fiber2.cache.stackFrame) return void 0;
  const annotations = /* @__PURE__ */ new Map();
  annotations.set(InterruptorStackTrace.key, fiber2.cache.stackFrame);
  return makeUnsafe(annotations);
};
var fiberInterruptChildren = (fiber2, exit3) => {
  if (fiber2._children === void 0 || fiber2._children.size === 0) {
    return void 0;
  }
  return flatMap2(fiberInterruptAll(fiber2._children), () => exit3);
};
var fiberAwait = (self) => {
  const impl = self;
  if (impl._exit) return succeed3(impl._exit);
  return callbackNoSignal((resume) => {
    if (impl._exit) return resume(succeed3(impl._exit));
    return sync(self.addObserver((exit3) => resume(succeed3(exit3))));
  }, impl);
};
var fiberAwaitAll = (self) => suspend(() => {
  const fibers = Array.from(self);
  return callbackNoSignal((resume) => {
    const exits = [];
    let cancel = void 0;
    function loop() {
      while (exits.length < fibers.length) {
        const fiber2 = fibers[exits.length];
        if (fiber2._exit) {
          exits.push(fiber2._exit);
          continue;
        }
        cancel = fiber2.addObserver((exit3) => {
          exits.push(exit3);
          loop();
        });
        return;
      }
      resume(succeed3(exits));
    }
    loop();
    return sync(() => cancel?.());
  }, fibers);
});
var fiberJoin = (self) => {
  const impl = self;
  if (impl._exit) return impl._exit;
  return callbackNoSignal((resume) => {
    if (impl._exit) return resume(impl._exit);
    return sync(self.addObserver(resume));
  }, impl);
};
var fiberInterrupt = (self) => withFiber((fiber2) => fiberInterruptAs(self, fiber2.id));
var fiberInterruptAs = /* @__PURE__ */ dual((args2) => hasProperty(args2[0], FiberTypeId), (self, fiberId2, annotations) => withFiber((parent) => {
  let ann = fiberStackAnnotations(parent);
  ann = ann && annotations ? merge(ann, annotations) : ann ?? annotations;
  self.interruptUnsafe(fiberId2, ann);
  return asVoid(fiberAwait(self));
}));
var fiberInterruptAll = (fibers) => withFiber((parent) => {
  const annotations = fiberStackAnnotations(parent);
  let fiberArr = empty2();
  for (const fiber2 of fibers) {
    fiber2.interruptUnsafe(parent.id, annotations);
    fiberArr.push(fiber2);
  }
  return asVoid(fiberAwaitAll(fiberArr));
});
var succeed3 = exitSucceed;
var failCause = exitFailCause;
var fail3 = exitFail;
var sync = /* @__PURE__ */ makePrimitive({
  op: "Sync",
  [evaluate](fiber2) {
    const thunk = this[args];
    const value3 = thunk();
    const cont = fiber2.getCont(contA);
    return cont ? cont[contA](value3, fiber2) : fiber2.yieldWith(exitSucceed(value3));
  }
});
var suspend = /* @__PURE__ */ makePrimitive({
  op: "Suspend",
  [evaluate](_fiber) {
    const thunk = this[args];
    return thunk();
  }
});
var fromResult = /* @__PURE__ */ match2({
  onFailure: fail3,
  onSuccess: succeed3
});
var yieldNowWith = /* @__PURE__ */ makePrimitive({
  op: "Yield",
  [evaluate](fiber2) {
    return fiber2.yieldNow(exitVoid, this[args] ?? 0);
  }
});
var yieldNow = /* @__PURE__ */ yieldNowWith(0);
var succeedNone = /* @__PURE__ */ succeed3(/* @__PURE__ */ none2());
var failCauseSync = (evaluate3) => suspend(() => failCause(evaluate3()));
var die = (defect) => exitDie(defect);
var failSync = (error) => suspend(() => fail3(error()));
var void_ = /* @__PURE__ */ succeed3(void 0);
var try_ = (options) => {
  const evaluate3 = typeof options === "function" ? options : options.try;
  const catcher = typeof options === "function" ? (cause) => new UnknownError(cause, "An error occurred in Effect.try") : options.catch;
  return suspend(() => {
    try {
      return succeed3(evaluate3());
    } catch (err) {
      return fail3(catcher(err));
    }
  });
};
var promise = (evaluate3) => callbackOptions(function(resume, signal) {
  evaluate3(signal).then((a) => resume(succeed3(a)), (e) => resume(die(e)));
}, evaluate3.length !== 0);
var tryPromise = (options) => {
  const f = typeof options === "function" ? options : options.try;
  const catcher = typeof options === "function" ? (cause) => new UnknownError(cause, "An error occurred in Effect.tryPromise") : options.catch;
  return callbackOptions(function(resume, signal) {
    const failWithCatch = (cause) => suspend(() => {
      try {
        return fail3(internalCall(() => catcher(cause)));
      } catch (err) {
        return die(err);
      }
    });
    try {
      f(signal).then((a) => resume(succeed3(a)), (e) => resume(failWithCatch(e)));
    } catch (err) {
      resume(failWithCatch(err));
    }
  }, f.length !== 0);
};
var callbackOptions = /* @__PURE__ */ (function() {
  const Proto5 = /* @__PURE__ */ makePrimitiveProto({
    op: "Async",
    [evaluate](fiber2) {
      let resumed = false;
      let yielded = false;
      const controller = this.withSignal ? new AbortController() : void 0;
      const onCancel = this.register.call(fiber2.cache.scheduler, (effect2) => {
        if (resumed) return;
        resumed = true;
        if (yielded) {
          fiber2.evaluate(effect2);
        } else {
          yielded = effect2;
        }
      }, controller?.signal);
      if (yielded !== false) return yielded;
      yielded = true;
      fiber2.supervisor?.onBlock(fiber2, this.blockedOn);
      fiber2.yieldWith(() => {
        resumed = true;
        fiber2.supervisor?.onUnblock(fiber2);
      });
      const cancel = controller === void 0 ? onCancel : suspend(() => {
        controller.abort();
        return onCancel ?? exitVoid;
      });
      if (cancel !== void 0) fiber2._stack.push(asyncFinalizer(cancel));
      return Yield;
    }
  });
  const AsyncImpl = function(register2, withSignal, blockedOn) {
    this.register = register2;
    this.withSignal = withSignal;
    this.blockedOn = blockedOn;
  };
  AsyncImpl.prototype = Proto5;
  return function(register2, withSignal, blockedOn) {
    return new AsyncImpl(register2, withSignal, blockedOn);
  };
})();
var asyncFinalizer = /* @__PURE__ */ makePrimitive({
  op: "AsyncFinalizer",
  [contAll](fiber2) {
    if (fiber2.interruptible) {
      fiber2.interruptible = false;
      fiber2._stack.push(setInterruptibleTrue);
    }
  },
  [contE](cause, _fiber) {
    return hasInterrupts(cause) ? new ContImpl(combineFinalizerCause(exitFailCause(cause), this[args]), returnPayload, failCause(cause)) : failCause(cause);
  }
});
var callback = (register2, options) => callbackOptions(register2, register2.length >= 2, options?.blockedOn);
var callbackNoSignal = (register2, blockedOn) => callbackOptions(register2, false, blockedOn);
var never = /* @__PURE__ */ (() => {
  const self = /* @__PURE__ */ callback(constVoid);
  self.blockedOn = self;
  return self;
})();
var gen = (...args2) => {
  if (args2.length === 1) {
    const body2 = args2[0];
    return suspend(() => fromIteratorUnsafe(body2()));
  }
  const [options, body] = args2;
  return suspend(() => fromIteratorUnsafe(body.call(options.self)));
};
var fnBody = (bodyOrOptions, pipeables) => typeof bodyOrOptions === "function" ? bodyOrOptions : pipeables.shift().bind(bodyOrOptions.self);
var fnUntraced = (bodyOrOptions, ...pipeables) => {
  const body = fnBody(bodyOrOptions, pipeables);
  const fn3 = pipeables.length === 0 ? function() {
    return suspend(() => fromIteratorUnsafe(body.apply(this, arguments)));
  } : function(...args2) {
    let effect2 = suspend(() => fromIteratorUnsafe(body.apply(this, args2)));
    for (let i = 0; i < pipeables.length; i++) {
      effect2 = pipeables[i](effect2, ...args2);
    }
    return effect2;
  };
  return defineFunctionLength(body.length, fn3);
};
var defineFunctionLength = (length, fn3) => Object.defineProperty(fn3, "length", {
  value: length,
  configurable: true
});
var fnStackCleaner = /* @__PURE__ */ makeStackCleaner(2);
var fn = function() {
  const nameFirst = typeof arguments[0] === "string";
  const curried = nameFirst || arguments.length === 1 && typeof arguments[0] === "object";
  const name = nameFirst ? arguments[0] : "Effect.fn";
  const options = nameFirst ? arguments[1] : curried ? arguments[0] : void 0;
  const prevLimit = getStackTraceLimit();
  let defError;
  if (prevLimit !== 0) {
    setStackTraceLimit(2);
    defError = new globalThis.Error();
    setStackTraceLimit(prevLimit);
  }
  if (curried) {
    return (body, ...pipeables) => makeFn(name, body, defError, pipeables, nameFirst, options);
  }
  return makeFn(name, arguments[0], defError, Array.prototype.slice.call(arguments, 1), nameFirst, options);
};
var makeFn = (name, bodyOrOptions, defError, pipeables, addSpan, options) => {
  const body = fnBody(bodyOrOptions, pipeables);
  const definitionName = `${name} (definition)`;
  const definitionStack = defError ? fnStackCleaner(() => defError.stack) : constUndefined;
  const definitionFrame = (prev) => ({
    name: definitionName,
    stack: definitionStack,
    parent: prev
  });
  const makeCallFrame = (callError) => (prev) => ({
    name,
    stack: callError ? fnStackCleaner(() => callError.stack) : constUndefined,
    parent: definitionFrame(prev)
  });
  const captureCallSite = options?.captureStackTrace !== false;
  return defineFunctionLength(body.length, function(...args2) {
    let result2 = suspend(() => {
      const iter = body.apply(this, args2);
      return isEffect(iter) ? iter : fromIteratorUnsafe(iter);
    });
    for (let i = 0; i < pipeables.length; i++) {
      result2 = pipeables[i](result2, ...args2);
    }
    if (!isEffect(result2)) {
      return result2;
    }
    let frame = definitionFrame;
    if (captureCallSite) {
      const prevLimit = getStackTraceLimit();
      let callError;
      if (prevLimit !== 0) {
        setStackTraceLimit(2);
        callError = new globalThis.Error();
        setStackTraceLimit(prevLimit);
      }
      frame = makeCallFrame(callError);
    }
    return addSpan ? withSpanAndFrame(result2, name, options, frame) : updateService(result2, CurrentStackFrame, frame);
  });
};
var fnUntracedEager = (bodyOrOptions, ...pipeables) => {
  const body = fnBody(bodyOrOptions, pipeables);
  return defineFunctionLength(body.length, pipeables.length === 0 ? function() {
    return fromIteratorEagerUnsafe(() => body.apply(this, arguments));
  } : function(...args2) {
    let effect2 = fromIteratorEagerUnsafe(() => body.apply(this, args2));
    for (const pipeable of pipeables) {
      effect2 = pipeable(effect2, ...args2);
    }
    return effect2;
  });
};
var fromIteratorEagerUnsafe = (evaluate3) => {
  try {
    const iterator = evaluate3();
    let value3 = void 0;
    while (true) {
      const state = iterator.next(value3);
      if (state.done) {
        return succeed3(state.value);
      }
      const primitive = state.value;
      if (primitive && primitive._tag === "Success") {
        value3 = primitive.value;
        continue;
      } else if (primitive && primitive._tag === "Failure") {
        return state.value;
      } else {
        let isFirstExecution = true;
        return suspend(() => {
          if (isFirstExecution) {
            isFirstExecution = false;
            return flatMap2(state.value, (value4) => fromIteratorUnsafe(iterator, value4));
          } else {
            return suspend(() => fromIteratorUnsafe(evaluate3()));
          }
        });
      }
    }
  } catch (error) {
    return die(error);
  }
};
var fromIteratorUnsafe = /* @__PURE__ */ (function() {
  const Proto5 = /* @__PURE__ */ makePrimitiveProto({
    op: "Iterator",
    [contA](value3, fiber2) {
      const iter = this.iterator;
      while (true) {
        const state = iter.next(value3);
        if (state.done) return fiber2.succeedWith(state.value);
        if (!effectIsExit(state.value)) {
          fiber2._stack.push(this);
          return state.value;
        } else if (state.value._tag === "Failure") {
          return state.value;
        }
        value3 = state.value.value;
      }
    },
    [evaluate](fiber2) {
      return this[contA](this.initial, fiber2);
    }
  });
  const IteratorImpl = function(iterator, initial) {
    this.iterator = iterator;
    this.initial = initial;
  };
  IteratorImpl.prototype = Proto5;
  return function(iterator, initial) {
    return new IteratorImpl(iterator, initial);
  };
})();
var as = /* @__PURE__ */ dual(2, (self, value3) => new ContImpl(self, returnPayload, succeed3(value3)));
var evaluateCont = function(fiber2) {
  fiber2._stack.push(this);
  return this[args];
};
var OnSuccessProto = /* @__PURE__ */ makePrimitiveProto({
  op: "OnSuccess",
  [evaluate]: evaluateCont
});
var ContImpl = function(self, cont, payload) {
  this[args] = self;
  this[contA] = cont;
  this.payload = payload;
};
ContImpl.prototype = OnSuccessProto;
var returnPayload = function() {
  return this.payload;
};
var succeedPayload = function(_value, fiber2) {
  return fiber2.succeedWith(this.payload);
};
var continuationMarksStack = /* @__PURE__ */ (() => {
  const limit = /* @__PURE__ */ getStackTraceLimit();
  if (limit === 0) return false;
  const marker = "~effect/Effect/stackProbe";
  const probe = {
    [marker]: function stackProbe() {
      return new Error();
    }
  };
  setStackTraceLimit(1);
  const error = /* @__PURE__ */ probe[marker]();
  setStackTraceLimit(limit);
  return error.stack?.includes("[as " + marker + "]") === true;
})();
var mapCont = function(value3, fiber2) {
  const f = this.payload;
  return fiber2.succeedWith(continuationMarksStack ? f(value3) : internalCall(() => f(value3)));
};
var andThenCont = function(value3) {
  const f = this.payload;
  return f(value3);
};
var tapCont = function(value3) {
  const f = this.payload;
  return new ContImpl(f(value3), succeedPayload, value3);
};
var tapEffectCont = function(value3) {
  return new ContImpl(this.payload, succeedPayload, value3);
};
var asSome = (self) => map3(self, some2);
var andThen = /* @__PURE__ */ dual(2, (self, f) => new ContImpl(self, isEffect(f) ? returnPayload : andThenCont, f));
var tap = /* @__PURE__ */ dual(2, (self, f) => new ContImpl(self, isEffect(f) ? tapEffectCont : tapCont, f));
var asVoid = (self) => new ContImpl(self, returnPayload, exitVoid);
var raceAllFirst = (all3, options) => withFiber((parent) => {
  const fibers = /* @__PURE__ */ new Set();
  onExitUnsafe(parent, () => fibers.size === 0 ? void 0 : fiberInterruptAll(fibers));
  return callbackNoSignal((resume) => {
    let done4 = false;
    let i = 0;
    for (const effect2 of all3) {
      if (done4) break;
      const index = i++;
      const fiber2 = new FiberImpl(parent.context);
      fibers.add(fiber2);
      fiber2.addObserver((exit3) => {
        fibers.delete(fiber2);
        const isWinner = !done4;
        done4 = true;
        resume(exit3);
        if (isWinner) {
          interruptRaceLosers(fibers, parent);
          options?.onWinner?.({
            fiber: fiber2,
            index,
            parentFiber: parent
          });
        }
      });
      if (done4) fiber2.interruptUnsafe(parent.id, fiberStackAnnotations(parent));
      else fiber2.evaluate(effect2);
      if (done4) break;
    }
  }, fibers);
});
var interruptRaceLosers = (fibers, parent) => {
  const annotations = fiberStackAnnotations(parent);
  for (const fiber2 of fibers) {
    fiber2.interruptUnsafe(parent.id, annotations);
  }
};
var raceFirst = /* @__PURE__ */ dual((args2) => isEffect(args2[1]), (self, that, options) => raceAllFirst([self, that], options));
var flatMap2 = /* @__PURE__ */ dual(2, (self, f) => new ContImpl(self, andThenCont, f));
var effectIsExit = (effect2) => effect2[ExitTypeId] !== void 0;
var flatMapEager = /* @__PURE__ */ dual(2, (self, f) => {
  if (effectIsExit(self)) {
    return self._tag === "Success" ? f(self.value) : self;
  }
  return flatMap2(self, f);
});
var flatten2 = (self) => flatMap2(self, identity);
var map3 = /* @__PURE__ */ dual(2, (self, f) => new ContImpl(self, mapCont, f));
var mapEager = /* @__PURE__ */ dual(2, (self, f) => effectIsExit(self) ? exitMap(self, f) : map3(self, f));
var mapErrorEager = /* @__PURE__ */ dual(2, (self, f) => effectIsExit(self) ? exitMapError(self, f) : mapError(self, f));
var exitInterrupt = (fiberId2) => exitFailCause(causeInterrupt(fiberId2));
var exitIsSuccess = (self) => self._tag === "Success";
var exitIsFailure = (self) => self._tag === "Failure";
var exitFilterCause = (self) => self._tag === "Failure" ? succeed2(self.cause) : fail2(self);
var exitHasInterrupts = (self) => self._tag === "Failure" && hasInterrupts(self.cause);
var exitVoid = /* @__PURE__ */ exitSucceed(void 0);
var exitMap = /* @__PURE__ */ dual(2, (self, f) => self._tag === "Success" ? exitSucceed(f(self.value)) : self);
var exitMapError = /* @__PURE__ */ dual(2, (self, f) => {
  if (self._tag === "Success") return self;
  return exitFailCause(causeMap(self.cause, f));
});
var exitZipRight = /* @__PURE__ */ dual(2, (self, that) => exitIsSuccess(self) ? that : self);
var exitAsVoidAll = (exits) => {
  const failures = [];
  for (const exit3 of exits) {
    if (exit3._tag === "Failure") {
      failures.push(...exit3.cause.reasons);
    }
  }
  return failures.length === 0 ? exitVoid : exitFailCause(causeFromReasons(failures));
};
var serviceOption = (service3) => withFiber((fiber2) => succeed3(getOption(fiber2.context, service3)));
var updateContext = /* @__PURE__ */ dual(2, (self, f) => withFiber((fiber2) => {
  const prevContext = fiber2.context;
  const nextContext = f(prevContext);
  if (prevContext === nextContext) return self;
  fiber2.setContext(nextContext);
  onExitUnsafe(fiber2, () => {
    fiber2.setContext(prevContext);
    return void 0;
  });
  return self;
}));
var updateService = /* @__PURE__ */ dual(3, (self, service3, f) => updateContext(self, (s) => {
  const prev = getUnsafe(s, service3);
  const next = f(prev);
  if (prev === next) return s;
  return add(s, service3, next);
}));
var context = () => getContext;
var getContext = /* @__PURE__ */ withFiber((fiber2) => succeed3(fiber2.context));
var contextWith = (f) => withFiber((fiber2) => f(fiber2.context));
var provideContext = /* @__PURE__ */ dual(2, (self, context3) => {
  if (effectIsExit(self)) return self;
  return updateContext(self, merge(context3));
});
var provideService = function(first, second, third) {
  switch (arguments.length) {
    case 1:
      return dual(2, (self, implementation) => provideServiceImpl(self, first, implementation));
    case 2:
      return (self) => provideServiceImpl(self, first, second);
  }
  return provideServiceImpl(first, second, third);
};
var provideServiceImpl = (self, service3, implementation) => updateContext(self, add(service3, implementation));
var zipWith = /* @__PURE__ */ dual((args2) => isEffect(args2[1]), (self, that, f, options) => options?.concurrent ? map3(all([self, that], {
  concurrency: 2
}), ([a, a2]) => f(a, a2)) : flatMap2(self, (a) => map3(that, (a2) => f(a, a2))));
var when = /* @__PURE__ */ dual(2, (self, condition) => flatMap2(condition, (pass) => pass ? asSome(self) : succeedNone));
var forever = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, options) => whileLoop({
  while: constTrue,
  body: constant(options?.disableYield ? self : flatMap2(self, (_) => yieldNow)),
  step: constVoid
}));
var catchCause = /* @__PURE__ */ dual(2, (self, f) => catchCauseUnary(self, f.length !== 1 ? (cause) => f(cause) : f));
var catchCauseUnary = (self, f) => new OnFailureImpl(self, f);
var OnFailureProto = /* @__PURE__ */ makePrimitiveProto({
  op: "OnFailure",
  [evaluate]: evaluateCont
});
var OnFailureImpl = function(self, f) {
  this[args] = self;
  this[contE] = f;
};
OnFailureImpl.prototype = OnFailureProto;
var catchCauseFilter = /* @__PURE__ */ dual(3, (self, filter7, f) => catchCauseUnary(self, (cause) => {
  const eb = filter7(cause);
  return isFailure2(eb) ? failCause(eb.failure) : f(eb.success, cause);
}));
var catch_ = /* @__PURE__ */ dual(2, (self, f) => catchCauseFilter(self, findRecoverableError, (e) => f(e)));
var tapCauseFilter = /* @__PURE__ */ dual(3, (self, filter7, f) => catchCauseUnary(self, (cause) => {
  const result2 = filter7(cause);
  if (isFailure2(result2)) {
    return failCause(cause);
  }
  return andThen(f(result2.success, cause), failCause(cause));
}));
var tapError = /* @__PURE__ */ dual(2, (self, f) => tapCauseFilter(self, findError, (e) => f(e)));
var catchIf = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, predicate, f, orElse2) => catchCauseUnary(self, (cause) => {
  const error = findRecoverableError(cause);
  if (isFailure2(error)) return failCause(error.failure);
  if (!predicate(error.success)) {
    return orElse2 ? orElse2(error.success) : failCause(cause);
  }
  return f(error.success);
}));
var catchTag = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, k, f, orElse2) => {
  const pred = Array.isArray(k) ? (e) => hasProperty(e, "_tag") && k.includes(e._tag) : isTagged(k);
  return catchIf(self, pred, f, orElse2);
});
var catchReason = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, errorTag, reasonTag, f, orElse2) => catchIf(self, (e) => isTagged(e, errorTag) && hasProperty(e, "reason") && (orElse2 !== void 0 || isTagged(e.reason, reasonTag)), (e) => {
  const reason = e.reason;
  if (isTagged(reason, reasonTag)) return f(reason, e);
  return orElse2 ? orElse2(reason, e) : fail3(e);
}));
var mapError = /* @__PURE__ */ dual(2, (self, f) => catchCauseUnary(self, (cause) => failCause(causeMap(cause, f))));
var orDie = (self) => catch_(self, die);
var orElseSucceed = /* @__PURE__ */ dual(2, (self, f) => catch_(self, (error) => sync(() => f(error))));
var ignoreCauseLogger = (log) => log === "Unhandled" ? (...message) => withFiber((fiber2) => {
  const level = fiber2.getRef(UnhandledLogLevel);
  return level === void 0 ? void_ : logWithLevel(level)(...message);
}) : logWithLevel(log === true ? void 0 : log);
var ignore = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, options) => {
  if (!options?.log) {
    return matchEffect(self, {
      onFailure: (_) => void_,
      onSuccess: (_) => void_
    });
  }
  const logEffect = ignoreCauseLogger(options.log);
  return matchCauseEffect(self, {
    onFailure(cause) {
      const error = findRecoverableError(cause);
      return isFailure2(error) ? failCause(error.failure) : options.message === void 0 ? logEffect(cause) : logEffect(options.message, cause);
    },
    onSuccess: (_) => void_
  });
});
var ignoreCause = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, options) => {
  if (!options?.log) {
    return matchCauseEffect(self, {
      onFailure: (_) => void_,
      onSuccess: (_) => void_
    });
  }
  const logEffect = ignoreCauseLogger(options.log);
  return matchCauseEffect(self, {
    onFailure: (cause) => options.message === void 0 ? logEffect(cause) : logEffect(options.message, cause),
    onSuccess: (_) => void_
  });
});
var option = (self) => match4(self, {
  onFailure: none2,
  onSuccess: some2
});
var result = (self) => matchEager(self, {
  onFailure: fail2,
  onSuccess: succeed2
});
var matchCauseEffect = /* @__PURE__ */ dual(2, (self, options) => new OnSuccessAndFailureImpl(self, options.onSuccess.length !== 1 ? (a) => options.onSuccess(a) : options.onSuccess, options.onFailure.length !== 1 ? (cause) => options.onFailure(cause) : options.onFailure));
var OnSuccessAndFailureProto = /* @__PURE__ */ makePrimitiveProto({
  op: "OnSuccessAndFailure",
  [evaluate]: evaluateCont
});
var OnSuccessAndFailureImpl = function(self, onSuccess, onFailure) {
  this[args] = self;
  this[contA] = onSuccess;
  this[contE] = onFailure;
};
OnSuccessAndFailureImpl.prototype = OnSuccessAndFailureProto;
var matchSuccess = function(value3, fiber2) {
  const handlers = this.payload;
  return fiber2.succeedWith(continuationMarksStack ? handlers.onSuccess(value3) : internalCall(() => handlers.onSuccess(value3)));
};
var makeMatch = (op, onFailure) => {
  const Proto5 = makePrimitiveProto({
    op,
    [evaluate]: evaluateCont,
    [contA]: matchSuccess,
    [contE]: onFailure
  });
  const MatchImpl2 = function(self, handlers) {
    this[args] = self;
    this.payload = handlers;
  };
  MatchImpl2.prototype = Proto5;
  return MatchImpl2;
};
var MatchImpl = /* @__PURE__ */ makeMatch("Match", function(cause, fiber2) {
  const error = findRecoverableError(cause);
  if (isFailure2(error)) return failCause(error.failure);
  const handlers = this.payload;
  return fiber2.succeedWith(continuationMarksStack ? handlers.onFailure(error.success) : internalCall(() => handlers.onFailure(error.success)));
});
var matchEffect = /* @__PURE__ */ dual(2, (self, options) => matchCauseEffect(self, {
  onFailure: (cause) => {
    const error = findRecoverableError(cause);
    return isFailure2(error) ? failCause(error.failure) : options.onFailure(error.success);
  },
  onSuccess: options.onSuccess
}));
var match4 = /* @__PURE__ */ dual(2, (self, options) => new MatchImpl(self, options));
var matchEager = /* @__PURE__ */ dual(2, (self, options) => {
  if (effectIsExit(self)) {
    if (self._tag === "Success") return exitSucceed(options.onSuccess(self.value));
    const error = findRecoverableError(self.cause);
    if (isFailure2(error)) return exitFailCause(error.failure);
    return exitSucceed(options.onFailure(error.success));
  }
  return match4(self, options);
});
var exit = (self) => effectIsExit(self) ? exitSucceed(self) : exitPrimitive(self);
var exitPrimitive = /* @__PURE__ */ makePrimitive({
  op: "Exit",
  [evaluate](fiber2) {
    fiber2._stack.push(this);
    return this[args];
  },
  [contA](value3, fiber2, exit3) {
    return fiber2.succeedWith(exit3 ?? exitSucceed(value3));
  },
  [contE](cause, fiber2, exit3) {
    return fiber2.succeedWith(exit3 ?? exitFailCause(cause));
  }
});
var ScopeTypeId = "~effect/Scope";
var ScopeCloseableTypeId = "~effect/Scope/Closeable";
var scopeTag = /* @__PURE__ */ Service("effect/Scope");
var scopeClose = (self, exit_) => withFiber((fiber2) => {
  fiberEnterUninterruptibleUnsafe(fiber2);
  return scopeCloseUnsafe(self, exit_) ?? void_;
});
var scopeCloseUnsafe = (self, exit_) => {
  const state = self.state;
  if (state._tag === "Closed") return;
  self.state = {
    _tag: "Closed",
    exit: exit_
  };
  if (self.parent !== void 0) {
    scopeRemoveFinalizerUnsafe(self.parent, self);
  }
  if (state._tag === "Empty") return;
  if (state.finalizer !== void 0) {
    return runFinalizer(state.finalizer, exit_);
  }
  const finalizers = state.finalizers;
  if (finalizers.size === 1) {
    return runFinalizer(finalizers.values().next().value, exit_);
  }
  return scopeCloseFinalizers(self, finalizers, exit_);
};
var runFinalizer = (finalizer, exit_) => {
  try {
    return finalizer(exit_);
  } catch (defect) {
    return exitDie(defect);
  }
};
var combineFinalizerCause = (exit_, finalizer) => exitIsSuccess(exit_) ? finalizer : catchCauseUnary(finalizer, (cause) => failCause(causeElectDefects(causeCombine(exit_.cause, cause))));
var scopeCloseFinalizers = /* @__PURE__ */ fnUntraced(function* (self, finalizers, exit_) {
  let exits = [];
  const fibers = [];
  const arr = Array.from(finalizers);
  const parent = getCurrentFiber();
  for (let i = arr.length - 1; i >= 0; i--) {
    const [key, finalizer] = arr[i];
    if (self.strategy === "sequential") {
      exits.push(yield* exit(runFinalizer(finalizer, exit_)));
    } else if (key !== parent) {
      fibers.push(forkUnsafe(parent, runFinalizer(finalizer, exit_), true, true, "inherit"));
    }
  }
  if (fibers.length > 0) {
    exits = yield* fiberAwaitAll(fibers);
  }
  return yield* exitAsVoidAll(exits);
});
var scopeForkUnsafe = (scope3, finalizerStrategy) => {
  const child = makeScope(finalizerStrategy, scope3);
  if (scope3.state._tag === "Closed") {
    child.state = scope3.state;
    return child;
  }
  scopeAddFinalizerUnsafe(scope3, child, (exit3) => scopeClose(child, exit3));
  return child;
};
var scopeAddFinalizerExit = (scope3, finalizer) => {
  return suspend(() => {
    if (scope3.state._tag === "Closed") {
      return finalizer(scope3.state.exit);
    }
    scopeAddFinalizerUnsafe(scope3, {}, finalizer);
    return void_;
  });
};
var scopeAddFinalizer = (scope3, finalizer) => scopeAddFinalizerExit(scope3, constant(finalizer));
var scopeAddFinalizerUnsafe = (scope3, key, finalizer) => {
  if (scope3.state._tag === "Empty") {
    scope3.state = {
      _tag: "Open",
      finalizerKey: key,
      finalizer,
      finalizers: void 0
    };
  } else if (scope3.state._tag === "Open") {
    const state = scope3.state;
    if (state.finalizer !== void 0) {
      state.finalizers = /* @__PURE__ */ new Map([[state.finalizerKey, state.finalizer]]);
      state.finalizerKey = void 0;
      state.finalizer = void 0;
      state.finalizers.set(key, finalizer);
    } else {
      state.finalizers.set(key, finalizer);
    }
  }
};
var scopeRemoveFinalizerUnsafe = (scope3, key) => {
  if (scope3.state._tag !== "Open") return;
  const state = scope3.state;
  if (state.finalizerKey === key) {
    scope3.state = constScopeEmpty;
  } else if (state.finalizers !== void 0) {
    state.finalizers.delete(key);
    if (state.finalizers.size === 0) {
      scope3.state = constScopeEmpty;
    }
  }
};
var scopeMakeUnsafe = (finalizerStrategy) => makeScope(finalizerStrategy, void 0);
var makeScope = (finalizerStrategy = "sequential", parent) => ({
  [ScopeCloseableTypeId]: ScopeCloseableTypeId,
  [ScopeTypeId]: ScopeTypeId,
  strategy: finalizerStrategy,
  parent,
  state: constScopeEmpty
});
var constScopeEmpty = {
  _tag: "Empty"
};
var scope = scopeTag;
var provideScope = /* @__PURE__ */ provideService(scopeTag);
var scoped = (self) => withFiber((fiber2) => {
  const prev = fiber2.context;
  const scope3 = scopeMakeUnsafe();
  fiber2.setContext(add(fiber2.context, scopeTag, scope3));
  onExitUnsafe(fiber2, (exit3) => {
    fiber2.setContext(prev);
    return scopeCloseUnsafe(scope3, exit3);
  });
  return self;
});
var scopedWith = (f) => suspend(() => {
  const scope3 = scopeMakeUnsafe();
  return onExit(f(scope3), (exit3) => suspend(() => scopeCloseUnsafe(scope3, exit3) ?? void_));
});
var acquireRelease = (acquire, release2, options) => contextWith((context3) => uninterruptibleMask((restore) => flatMap2(scope, (scope3) => tap(options?.interruptible ? restore(acquire) : acquire, (a) => scopeAddFinalizerExit(scope3, (exit3) => provideContext(release2(a, exit3), context3))))));
var addFinalizer = (finalizer) => flatMap2(scope, (scope3) => contextWith((context3) => scopeAddFinalizerExit(scope3, (exit3) => provideContext(finalizer(exit3), context3))));
var OnExitImpl = /* @__PURE__ */ (function() {
  const Proto5 = /* @__PURE__ */ makePrimitiveProto({
    op: "OnExit",
    [evaluate](fiber2) {
      fiber2._stack.push(this);
      return this.effect;
    },
    [contAll](fiber2) {
      if (fiber2.interruptible && this.interruptible !== true) {
        fiber2._stack.push(setInterruptibleTrue);
        fiber2.interruptible = false;
      }
    },
    [contA](value3, _, exit3) {
      exit3 ??= exitSucceed(value3);
      let eff;
      try {
        eff = this.onExit(exit3);
      } catch (defect) {
        eff = exitDie(defect);
      }
      return eff ? new ContImpl(eff, returnPayload, exit3) : exit3;
    },
    [contE](cause, _, exit3) {
      exit3 ??= exitFailCause(cause);
      let eff;
      try {
        eff = this.onExit(exit3);
      } catch (defect) {
        eff = exitDie(defect);
      }
      return eff ? new ContImpl(combineFinalizerCause(exit3, eff), returnPayload, exit3) : exit3;
    }
  });
  const OnExitImpl2 = function(effect2, onExit4, interruptible2) {
    this.effect = effect2;
    this.onExit = onExit4;
    this.interruptible = interruptible2;
  };
  OnExitImpl2.prototype = Proto5;
  return OnExitImpl2;
})();
var onExitPrimitive = (effect2, onExit4, interruptible2) => new OnExitImpl(effect2, onExit4, interruptible2);
var onExitUnsafe = (fiber2, f) => {
  ;
  fiber2._stack.push(new OnExitImpl(void 0, f, void 0));
};
var onExit = /* @__PURE__ */ dual(2, onExitPrimitive);
var ensuring = /* @__PURE__ */ dual(2, (self, finalizer) => onExit(self, (_) => finalizer));
var onExitFilter = /* @__PURE__ */ dual(3, (self, filter7, f) => onExit(self, (exit3) => {
  const b = filter7(exit3);
  return isFailure2(b) ? void_ : f(b.success, exit3);
}));
var onError = /* @__PURE__ */ dual(2, (self, f) => onExitFilter(self, exitFilterCause, f));
var onErrorFilter = /* @__PURE__ */ dual(3, (self, filter7, f) => onExit(self, (exit3) => {
  if (exit3._tag !== "Failure") {
    return void_;
  }
  const result2 = filter7(exit3.cause);
  return isFailure2(result2) ? void_ : f(result2.success, exit3.cause);
}));
var onInterrupt = /* @__PURE__ */ dual(2, (self, finalizer) => onErrorFilter(causeFilterInterruptors, finalizer)(self));
var infiniteTTL = /* @__PURE__ */ constant(Infinity);
var makeCachedUnsafe = (self, ttlMillis) => {
  let expiresAt = 0;
  let exit3;
  let current;
  const join7 = (fiber2, run2) => {
    run2.awaiters++;
    onExitUnsafe(fiber2, () => {
      if (--run2.awaiters > 0 || run2.done) return;
      if (current === run2) current = void 0;
      return fiberInterrupt(run2.fiber);
    });
    return fiberJoin(run2.fiber);
  };
  return [withFiber((fiber2) => {
    if (current !== void 0) {
      return fiber2 === current.fiber ? fiberJoin(current.fiber) : join7(fiber2, current);
    }
    if (exit3 !== void 0 && (expiresAt === Infinity || fiber2.getRef(ClockRef).currentTimeMillisUnsafe() < expiresAt)) {
      return exit3;
    }
    exit3 = void 0;
    const clock = fiber2.getRef(ClockRef);
    const run2 = {
      fiber: new FiberImpl(fiber2.context, true, fiber2),
      awaiters: 0,
      done: false
    };
    current = run2;
    const joined3 = join7(fiber2, run2);
    run2.fiber.evaluate(onExitPrimitive(self, (exit_) => {
      run2.done = true;
      if (current !== run2) return;
      current = void 0;
      if (exitHasInterrupts(exit_)) return;
      const duration = ttlMillis(exit_);
      expiresAt = duration === Infinity ? Infinity : clock.currentTimeMillisUnsafe() + duration;
      exit3 = exit_;
    }));
    return run2.fiber._exit ?? joined3;
  }), sync(() => {
    current = void 0;
    exit3 = void 0;
  })];
};
var cached = (self) => sync(() => makeCachedUnsafe(self, infiniteTTL)[0]);
var interrupt = /* @__PURE__ */ withFiber((fiber2) => failCause(causeInterrupt(fiber2.id)));
var uninterruptible = (self) => withFiber((fiber2) => {
  if (!fiber2.interruptible) return self;
  fiber2.interruptible = false;
  fiber2._stack.push(setInterruptibleTrue);
  return self;
});
var setInterruptible = /* @__PURE__ */ makePrimitive({
  op: "SetInterruptible",
  [contAll](fiber2) {
    fiber2.interruptible = this[args];
    if (fiber2._interruptedCause && fiber2.interruptible) {
      return () => failCause(fiber2._interruptedCause);
    }
  }
});
var setInterruptibleTrue = /* @__PURE__ */ setInterruptible(true);
var setInterruptibleFalse = /* @__PURE__ */ setInterruptible(false);
var setFiberInterruptible = (fiber2) => {
  fiber2.interruptible = true;
  fiber2._stack.push(setInterruptibleFalse);
  if (fiber2._interruptedCause) return failCause(fiber2._interruptedCause);
};
var fiberEnterUninterruptibleUnsafe = (fiber2) => {
  const impl = fiber2;
  if (!impl.interruptible) return;
  impl.interruptible = false;
  impl._stack.push(setInterruptibleTrue);
};
var interruptible = (self) => withFiber((fiber2) => {
  if (fiber2.interruptible) return self;
  return setFiberInterruptible(fiber2) ?? self;
});
var uninterruptibleMask = (f) => withFiber((fiber2) => {
  if (!fiber2.interruptible) return f(identity);
  fiber2.interruptible = false;
  fiber2._stack.push(setInterruptibleTrue);
  return f(interruptible);
});
var all = (arg, options) => {
  if (isIterable(arg)) {
    return forEach(arg, options?.mode === "result" ? result : identity, options);
  }
  const fields = arg;
  if (options?.discard) {
    const effects = ownEnumerableKeys(fields).map((key) => fields[key]);
    return forEach(effects, options.mode === "result" ? result : identity, options);
  }
  const f = (effect2) => options?.mode === "result" ? result(effect2) : effect2;
  return suspend(() => {
    const keys = ownEnumerableKeys(fields);
    return map3(forEach(keys.map((key) => fields[key]), f, {
      concurrency: options?.concurrency
    }), (values) => {
      const out = {};
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        if (key in out) {
          Object.defineProperty(out, key, {
            value: values[i],
            writable: true,
            enumerable: true,
            configurable: true
          });
        } else {
          out[key] = values[i];
        }
      }
      return out;
    });
  });
};
var whileLoop = /* @__PURE__ */ makePrimitive({
  op: "While",
  [contA](value3, fiber2) {
    this[args].step(value3);
    if (this[args].while()) {
      fiber2._stack.push(this);
      return this[args].body();
    }
    return exitVoid;
  },
  [evaluate](fiber2) {
    if (this[args].while()) {
      fiber2._stack.push(this);
      return this[args].body();
    }
    return exitVoid;
  }
});
var forEach = /* @__PURE__ */ dual((args2) => typeof args2[1] === "function", (iterable, f, options) => suspend(() => {
  const concurrency = resolveConcurrency(options?.concurrency);
  if (concurrency === 1) {
    return forEachSequential(iterable, f, options);
  }
  const items = fromIterable(iterable);
  let length = items.length;
  if (length === 0) {
    return options?.discard ? void_ : succeed3([]);
  }
  const out = options?.discard ? void 0 : new Array(length);
  const eff = forEachConcurrent({
    f,
    out
  }, items, {
    concurrency
  });
  return eff ? as(eff, out) : succeed3(out);
}));
var arrayValues = Array.prototype[Symbol.iterator];
var noArgs = [];
var forEachSequential = (iterable, f, options) => {
  const out = options?.discard ? void 0 : [];
  const iterate = iterable[Symbol.iterator];
  let index = 0;
  let loop;
  if (iterate === arrayValues && Array.isArray(iterable)) {
    const items = iterable;
    let length = Math.trunc(items.length);
    if (!(length > 0)) return out ? succeed3(out) : void_;
    loop = whileLoop({
      while: () => index < length,
      body: () => f(items[index], index++),
      step: (b) => {
        if (out) out.push(b);
        length = Math.trunc(items.length);
      }
    });
  } else {
    const iterator = Reflect.apply(iterate, iterable, noArgs);
    let state = iterator.next();
    loop = whileLoop({
      while: () => !state.done,
      body: () => f(state.value, index++),
      step: (b) => {
        if (out) out.push(b);
        state = iterator.next();
      }
    });
  }
  return out ? as(loop, out) : loop;
};
var resolveConcurrency = (concurrency) => concurrency === "unbounded" ? Number.POSITIVE_INFINITY : Math.max(1, concurrency ?? 1);
var iterateEager = () => (options) => {
  const onItem = options.onItem;
  const step2 = options.step;
  const resumeSequential = (state, items, index, end2, effect2) => flatMap2(exit(effect2), (itemExit) => step2(state, items[index], itemExit, index) ?? runSequential(state, items, index + 1, end2) ?? void_);
  const runSequential = (state, items, index = 0, end2 = items.length) => {
    for (; index < end2; index++) {
      const item = items[index];
      const effect2 = onItem(state, item, index);
      if (!effectIsExit(effect2)) {
        return resumeSequential(state, items, index, end2, effect2);
      }
      const terminal = step2(state, item, effect2, index);
      if (terminal) return terminal._tag === "Failure" ? terminal : void 0;
    }
  };
  return runSequential;
};
var iterateConcurrentImpl = (options) => {
  const onItem = options.onItem;
  const step2 = options.step;
  return (state, items, opts) => {
    let index = 0;
    const end2 = opts.end ?? items.length;
    const concurrency = opts.concurrency;
    let done4 = false;
    let parentFiber;
    let fibers;
    let resume;
    let terminal;
    let effect2;
    const failDefect = (error) => {
      const defect = exitDie(error);
      terminal = defect;
      done4 = true;
      return fibers && fibers.size > 0 ? flatMap2(uninterruptible(fiberInterruptAll(Array.from(fibers))), () => terminal ?? defect) : defect;
    };
    const go = () => {
      let paused = false;
      for (; !terminal && index < end2; index++) {
        const item = items[index];
        const eff = effect2 ?? onItem(state, item, index);
        if (effectIsExit(eff)) {
          terminal = step2(state, item, eff, index);
          if (terminal) break;
        } else if (!parentFiber) {
          fibers = /* @__PURE__ */ new Set();
          return callbackNoSignal((cb) => {
            parentFiber = getCurrentFiber();
            effect2 = eff;
            resume = cb;
            let result2;
            try {
              result2 = go();
            } catch (error) {
              return cb(failDefect(error));
            }
            if (result2) return cb(result2);
            return suspend(() => {
              terminal ??= exitVoid;
              return flatMap2(fibers ? fiberInterruptAll(fibers) : void_, () => terminal?._tag === "Failure" ? terminal : void_);
            });
          }, fibers);
        } else {
          effect2 = void 0;
          const fiber2 = forkUnsafe(parentFiber, eff, true, true, "inherit");
          if (fiber2._exit) {
            terminal = step2(state, item, fiber2._exit, index);
            if (terminal) break;
            continue;
          }
          fibers.add(fiber2);
          const currentIndex = index;
          fiber2.addObserver((exit3) => {
            fibers.delete(fiber2);
            try {
              if (terminal) {
                if (exit3._tag === "Failure") {
                  const reasons = exit3.cause.reasons.filter((reason) => reason._tag !== "Interrupt");
                  if (reasons.length > 0) {
                    const cause = causeFromReasons(reasons);
                    terminal = exitFailCause(terminal._tag === "Failure" ? causeElectDefects(causeCombine(terminal.cause, cause)) : cause);
                  }
                }
              } else {
                const result2 = step2(state, item, exit3, currentIndex);
                if (result2) {
                  terminal = result2;
                  go();
                }
              }
              if (paused) {
                const eff2 = go();
                if (eff2) resume(eff2);
              } else if (done4 && fibers.size === 0) {
                resume(terminal ?? void_);
              }
            } catch (error) {
              resume(failDefect(error));
            }
          });
          if (fibers.size < concurrency) continue;
          paused = true;
          index++;
          return;
        }
      }
      done4 = true;
      if (terminal) {
        if (fibers && fibers.size > 0) {
          const annotations = fiberStackAnnotations(parentFiber);
          fibers.forEach((f) => f.interruptUnsafe(parentFiber.id, annotations));
          return;
        }
        if (resume || terminal._tag === "Failure") {
          return terminal;
        }
      } else if (resume) {
        if (!fibers) {
          return exitVoid;
        } else if (fibers.size === 0) {
          resume(void_);
        }
      }
    };
    return go();
  };
};
var iterateConcurrent = () => (options) => iterateConcurrentImpl(options);
var forEachConcurrent = /* @__PURE__ */ iterateConcurrentImpl({
  onItem(state, item, index) {
    return state.f(item, index);
  },
  step(state, _, exit3, index) {
    if (exit3._tag === "Failure") return exit3;
    else if (state.out) {
      state.out[index] = exit3.value;
    }
  }
});
var forkChild = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, options) => withFiberSucceed((fiber2) => {
  interruptChildrenPatch();
  return forkUnsafe(fiber2, self, options?.startImmediately, false, options?.uninterruptible ?? false);
}));
var forkUnsafe = (parent, effect2, immediate = false, daemon = false, uninterruptible3 = false) => {
  const parentRuntime = parent;
  const interruptible2 = uninterruptible3 === "inherit" ? parentRuntime.interruptible : !uninterruptible3;
  const child = new FiberImpl(parentRuntime.context, interruptible2, parentRuntime);
  if (!daemon) {
    parentRuntime.children().add(child);
    child._parent = parentRuntime;
  }
  if (immediate) {
    child.evaluate(effect2);
  } else {
    child._asyncContext = captureAsyncContext();
    child.yieldNow(effect2, 0, false, parentRuntime.currentDispatcher);
  }
  return child;
};
var forkDetach = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, options) => withFiberSucceed((fiber2) => forkUnsafe(fiber2, self, options?.startImmediately, true, options?.uninterruptible)));
var fiberScopeFinalizer = (fiber2) => () => withFiber((current) => current === fiber2 ? void_ : fiberInterrupt(fiber2));
var forkIn = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, scope3, options) => withFiber((parent) => {
  const fiber2 = scope3.state._tag === "Closed" ? new FiberImpl(parent.context, true, parent) : forkUnsafe(parent, self, options?.startImmediately, true, options?.uninterruptible);
  if (!fiber2._exit) {
    if (scope3.state._tag !== "Closed") {
      scopeAddFinalizerUnsafe(scope3, fiber2, fiberScopeFinalizer(fiber2));
      fiber2.addObserver(() => scopeRemoveFinalizerUnsafe(scope3, fiber2));
    } else {
      fiber2.interruptUnsafe(parent.id, fiberStackAnnotations(parent));
    }
  }
  return succeed3(fiber2);
}));
var forkScoped = /* @__PURE__ */ dual((args2) => isEffect(args2[0]), (self, options) => flatMap2(scope, (scope3) => forkIn(self, scope3, options)));
var runFiber = (context3, effect2, options) => {
  const fiber2 = new FiberImpl(context3, options?.uninterruptible !== true);
  fiber2.evaluate(effect2);
  if (!fiber2._exit) {
    const signal = options?.signal;
    if (signal) {
      if (signal.aborted) {
        fiber2.interruptUnsafe();
      } else {
        const abort = () => fiber2.interruptUnsafe();
        signal.addEventListener("abort", abort, {
          once: true
        });
        fiber2.addObserver(() => signal.removeEventListener("abort", abort));
      }
    }
    options?.onFiberStart?.(fiber2);
  }
  return fiber2;
};
var runForkWith = (context3) => (effect2, options) => runFiber(options?.scheduler ? addUnsafe(context3, SchedulerKey, options.scheduler) : context3, effect2, options);
var fiberRunIn = /* @__PURE__ */ dual(2, (self, scope3) => {
  if (self._exit) {
    return self;
  } else if (scope3.state._tag === "Closed") {
    self.interruptUnsafe(self.id);
    return self;
  }
  scopeRemoveFinalizerUnsafe(scope3, self);
  scopeAddFinalizerUnsafe(scope3, self, fiberScopeFinalizer(self));
  self.addObserver(() => scopeRemoveFinalizerUnsafe(scope3, self));
  return self;
});
var runFork = (effect2, options) => runFiber(options?.scheduler ? makeUnsafe(/* @__PURE__ */ new Map([[SchedulerKey, options.scheduler]])) : empty(), effect2, options);
var runCallbackWith = (context3) => {
  const runFork3 = runForkWith(context3);
  return (effect2, options) => {
    const fiber2 = runFork3(effect2, options);
    if (options?.onExit) {
      fiber2.addObserver(options.onExit);
    }
    return (interruptor) => {
      return fiber2.interruptUnsafe(interruptor);
    };
  };
};
var runCallback = /* @__PURE__ */ runCallbackWith(/* @__PURE__ */ empty());
var runPromiseExitWith = (context3) => {
  const runFork3 = runForkWith(context3);
  return (effect2, options) => {
    const fiber2 = runFork3(effect2, options);
    return new Promise((resolve5) => {
      fiber2.addObserver((exit3) => resolve5(exit3));
    });
  };
};
var runPromiseExit = /* @__PURE__ */ runPromiseExitWith(/* @__PURE__ */ empty());
var runPromiseWith = (context3) => {
  const runPromiseExit3 = runPromiseExitWith(context3);
  return (effect2, options) => runPromiseExit3(effect2, options).then((exit3) => {
    if (exit3._tag === "Failure") {
      throw causeSquash(exit3.cause);
    }
    return exit3.value;
  });
};
var runPromise = /* @__PURE__ */ runPromiseWith(/* @__PURE__ */ empty());
var runSyncExitWith = (context3) => {
  const runFork3 = runForkWith(context3);
  return (effect2) => {
    if (effectIsExit(effect2)) return effect2;
    const scheduler = new MixedScheduler("sync");
    const fiber2 = runFork3(effect2, {
      scheduler
    });
    fiber2._dispatcher?.flush();
    return fiber2._exit ?? exitDie(new AsyncFiberError(fiber2));
  };
};
var runSyncExit = /* @__PURE__ */ runSyncExitWith(/* @__PURE__ */ empty());
var runSyncWith = (context3) => {
  const runSyncExit3 = runSyncExitWith(context3);
  return (effect2) => {
    const exit3 = runSyncExit3(effect2);
    if (exit3._tag === "Failure") throw causeSquash(exit3.cause);
    return exit3.value;
  };
};
var runSync = /* @__PURE__ */ runSyncWith(/* @__PURE__ */ empty());
var succeedTrue = /* @__PURE__ */ succeed3(true);
var succeedFalse = /* @__PURE__ */ succeed3(false);
var LatchTypeId = "~effect/Latch";
var Latch = class {
  [LatchTypeId] = LatchTypeId;
  waiters = [];
  scheduled = void 0;
  _isOpen;
  constructor(isOpen) {
    this._isOpen = isOpen;
  }
  scheduleUnsafe(fiber2) {
    if (this.waiters.length === 0) {
      return succeedTrue;
    }
    if (this.scheduled === void 0) {
      this.scheduled = this.waiters;
      fiber2.currentDispatcher.scheduleTask(this.flushScheduled, 0);
    } else {
      for (let i = 0; i < this.waiters.length; i++) {
        this.scheduled.push(this.waiters[i]);
      }
    }
    this.waiters = [];
    return succeedTrue;
  }
  flushScheduled = () => {
    if (this.scheduled === void 0) return;
    const waiters = this.scheduled;
    this.scheduled = void 0;
    for (let i = 0; i < waiters.length; i++) {
      waiters[i](exitVoid);
    }
  };
  flushWaiters() {
    const waiters = this.waiters;
    this.waiters = [];
    this.flushScheduled();
    for (let i = 0; i < waiters.length; i++) {
      waiters[i](exitVoid);
    }
  }
  open = /* @__PURE__ */ withFiber((fiber2) => {
    if (this._isOpen) return succeedFalse;
    this._isOpen = true;
    return this.scheduleUnsafe(fiber2);
  });
  release = /* @__PURE__ */ withFiber((fiber2) => this._isOpen ? succeedFalse : this.scheduleUnsafe(fiber2));
  openUnsafe() {
    if (this._isOpen) return false;
    this._isOpen = true;
    this.flushWaiters();
    return true;
  }
  await = /* @__PURE__ */ callbackNoSignal((resume) => {
    if (this._isOpen) {
      return resume(void_);
    }
    this.waiters.push(resume);
    return sync(() => {
      let index = this.waiters.indexOf(resume);
      if (index !== -1) {
        this.waiters.splice(index, 1);
      } else if (this.scheduled !== void 0) {
        index = this.scheduled.indexOf(resume);
        if (index !== -1) {
          this.scheduled.splice(index, 1);
        }
      }
    });
  }, this);
  closeUnsafe() {
    if (!this._isOpen) return false;
    this._isOpen = false;
    return true;
  }
  close = /* @__PURE__ */ sync(() => this.closeUnsafe());
  whenOpen = (self) => flatMap2(this.await, () => self);
  isOpen() {
    return this._isOpen;
  }
};
var makeLatchUnsafe = (open3) => new Latch(open3 ?? false);
var bigint02 = /* @__PURE__ */ BigInt(0);
var NoopSpanProto = {
  _tag: "Span",
  spanId: "noop",
  traceId: "noop",
  sampled: false,
  status: {
    _tag: "Ended",
    startTime: bigint02,
    endTime: bigint02,
    exit: exitVoid
  },
  attributes: /* @__PURE__ */ new Map(),
  links: [],
  kind: "internal",
  attribute() {
  },
  event() {
  },
  end() {
  },
  addLinks() {
  }
};
var noopSpan = (options) => Object.assign(Object.create(NoopSpanProto), options);
var filterDisablePropagation = (span) => {
  if (!span) return none2();
  return get(span.annotations, DisablePropagation) ? span._tag === "Span" ? filterDisablePropagation(getOrUndefined(span.parent)) : none2() : some2(span);
};
var makeSpanUnsafe = (fiber2, name, options) => {
  const disablePropagation = !fiber2.cache.tracerEnabled || options?.annotations && get(options.annotations, DisablePropagation);
  const parent = options?.parent !== void 0 ? some2(options.parent) : options?.root ? none2() : filterDisablePropagation(fiber2.cache.span);
  let span;
  if (disablePropagation) {
    span = noopSpan({
      name,
      parent,
      annotations: add(options?.annotations ?? empty(), DisablePropagation, true)
    });
  } else {
    const tracer2 = fiber2.cache.tracer ?? nativeTracer;
    const clock = fiber2.getRef(ClockRef);
    const timingEnabled = fiber2.getRef(TracerTimingEnabled);
    const annotationsFromEnv = fiber2.getRef(TracerSpanAnnotations);
    const linksFromEnv = fiber2.getRef(TracerSpanLinks);
    const level = options?.level ?? fiber2.getRef(CurrentTraceLevel);
    const links = options?.links !== void 0 ? [...linksFromEnv, ...options.links] : linksFromEnv.length === 0 ? [] : linksFromEnv.slice();
    span = tracer2.span({
      name,
      parent,
      annotations: options?.annotations ?? empty(),
      links,
      startTime: timingEnabled ? clock.currentTimeNanosUnsafe() : bigint02,
      kind: options?.kind ?? "internal",
      root: options?.root ?? false,
      sampled: options?.sampled ?? (isSome2(parent) && parent.value.sampled === false ? false : !isLogLevelGreaterThan(fiber2.getRef(MinimumTraceLevel), level))
    });
    for (const key in annotationsFromEnv) {
      span.attribute(key, annotationsFromEnv[key]);
    }
    if (options?.attributes !== void 0) {
      for (const key in options.attributes) {
        span.attribute(key, options.attributes[key]);
      }
    }
  }
  return span;
};
var endSpanUnsafe = (span, exit3, clock, timingEnabled) => {
  if (span.status._tag === "Ended") return;
  span.end(timingEnabled ? clock.currentTimeNanosUnsafe() : bigint02, exit3);
};
var endSpan = (span, exit3, clock, timingEnabled) => sync(() => endSpanUnsafe(span, exit3, clock, timingEnabled));
var withSpanAndFrame = (self, name, options, frame) => withFiber((fiber2) => {
  const span = makeSpanUnsafe(fiber2, name, options);
  const clock = fiber2.getRef(ClockRef);
  const timingEnabled = fiber2.getRef(TracerTimingEnabled);
  const context3 = fiber2.context;
  onExitUnsafe(fiber2, (exit3) => {
    fiber2.setContext(context3);
    if (fiber2.cache.tracerContext) return endSpan(span, exit3, clock, timingEnabled);
    endSpanUnsafe(span, exit3, clock, timingEnabled);
  });
  fiber2.setContext(add(add(context3, ParentSpan, span), CurrentStackFrame, frame(fiber2.cache.stackFrame, span)));
  return self;
});
var ClockRef = /* @__PURE__ */ Reference("effect/Clock", {
  defaultValue: () => new ClockImpl()
});
var MAX_TIMER_MILLIS = 2 ** 31 - 1;
var ClockImpl = class {
  currentTimeMillisUnsafe() {
    return Date.now();
  }
  currentTimeMillis = /* @__PURE__ */ sync(() => this.currentTimeMillisUnsafe());
  currentTimeNanosUnsafe() {
    return wallTimeNanos();
  }
  currentTimeNanos = /* @__PURE__ */ sync(() => this.currentTimeNanosUnsafe());
  monotonicTimeNanosUnsafe() {
    return monotonicNowNanos();
  }
  monotonicTimeNanos = /* @__PURE__ */ sync(() => this.monotonicTimeNanosUnsafe());
  sleep(duration) {
    return this.sleepMillis(toMillis(duration));
  }
  sleepMillis(millis2) {
    if (millis2 <= 0) return yieldNow;
    else if (!Number.isFinite(millis2)) return never;
    return callbackNoSignal((resume) => {
      const continuation = millis2 > MAX_TIMER_MILLIS ? this.sleepMillis(millis2 - MAX_TIMER_MILLIS) : void_;
      const handle = setTimeout(() => resume(continuation), Math.min(millis2, MAX_TIMER_MILLIS));
      return sync(() => clearTimeout(handle));
    });
  }
};
var nanosPerMilli = /* @__PURE__ */ BigInt(1e6);
var monotonicNowNanos = /* @__PURE__ */ (function() {
  const processHrtime = globalThis.process?.hrtime;
  if (typeof processHrtime?.bigint === "function") {
    return () => processHrtime.bigint();
  }
  if (typeof performance !== "undefined" && typeof performance.now === "function") {
    return () => BigInt(Math.round(performance.now() * 1e6));
  }
  let previous = /* @__PURE__ */ BigInt(0);
  return () => {
    const current = BigInt(Date.now()) * nanosPerMilli;
    if (current > previous) {
      previous = current;
    }
    return previous;
  };
})();
var wallTimeNanos = /* @__PURE__ */ (function() {
  const reanchorThresholdNanos = /* @__PURE__ */ BigInt(1e9);
  let origin;
  return () => {
    const monotonic = monotonicNowNanos();
    const wall = BigInt(Date.now()) * nanosPerMilli;
    if (origin === void 0) {
      origin = wall - monotonic;
    } else {
      const projected = origin + monotonic;
      const skew = wall > projected ? wall - projected : projected - wall;
      if (skew > reanchorThresholdNanos) {
        origin = wall - monotonic;
      }
    }
    return origin + monotonic;
  };
})();
var clockWith = (f) => withFiber((fiber2) => f(fiber2.getRef(ClockRef)));
var sleep = (duration) => clockWith((clock) => clock.sleep(fromInputUnsafe(duration)));
var currentTimeMillis = /* @__PURE__ */ clockWith((clock) => clock.currentTimeMillis);
var TimeoutErrorTypeId = "~effect/Cause/TimeoutError";
var TimeoutError = class extends (/* @__PURE__ */ TaggedError("TimeoutError")) {
  [TimeoutErrorTypeId] = TimeoutErrorTypeId;
  constructor(message) {
    super({
      message
    });
  }
};
var IllegalArgumentErrorTypeId = "~effect/Cause/IllegalArgumentError";
var IllegalArgumentError = class extends (/* @__PURE__ */ TaggedError("IllegalArgumentError")) {
  [IllegalArgumentErrorTypeId] = IllegalArgumentErrorTypeId;
  constructor(message) {
    super({
      message
    });
  }
};
var ExceededCapacityErrorTypeId = "~effect/Cause/ExceededCapacityError";
var ExceededCapacityError = class extends (/* @__PURE__ */ TaggedError("ExceededCapacityError")) {
  [ExceededCapacityErrorTypeId] = ExceededCapacityErrorTypeId;
  constructor(message) {
    super({
      message
    });
  }
};
var AsyncFiberErrorTypeId = "~effect/Cause/AsyncFiberError";
var AsyncFiberError = class extends (/* @__PURE__ */ TaggedError("AsyncFiberError")) {
  [AsyncFiberErrorTypeId] = AsyncFiberErrorTypeId;
  constructor(fiber2) {
    super({
      message: "An asynchronous Effect was executed with Effect.runSync",
      fiber: fiber2
    });
  }
};
var UnknownErrorTypeId = "~effect/Cause/UnknownError";
var UnknownError = class extends (/* @__PURE__ */ TaggedError("UnknownError")) {
  [UnknownErrorTypeId] = UnknownErrorTypeId;
  constructor(cause, message) {
    super({
      message,
      cause
    });
  }
};
var ConsoleRef = /* @__PURE__ */ Reference("effect/Console", {
  defaultValue: () => globalThis.console
});
var logLevelToOrder = (level) => {
  switch (level) {
    case "All":
      return Number.MIN_SAFE_INTEGER;
    case "Fatal":
      return 5e4;
    case "Error":
      return 4e4;
    case "Warn":
      return 3e4;
    case "Info":
      return 2e4;
    case "Debug":
      return 1e4;
    case "Trace":
      return 0;
    case "None":
      return Number.MAX_SAFE_INTEGER;
  }
};
var LogLevelOrder = /* @__PURE__ */ mapInput(Number2, logLevelToOrder);
var isLogLevelGreaterThan = /* @__PURE__ */ isGreaterThan(LogLevelOrder);
var CurrentLoggers = /* @__PURE__ */ Reference("effect/Logger/CurrentLoggers", {
  defaultValue: () => /* @__PURE__ */ new Set([defaultLogger, tracerLogger])
});
var LogToStderr = /* @__PURE__ */ Reference("effect/Logger/LogToStderr", {
  defaultValue: constFalse
});
var LoggerTypeId = "~effect/Logger";
var LoggerProto = {
  [LoggerTypeId]: {
    _Message: identity,
    _Output: identity
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
};
var loggerMake = (log) => {
  const self = Object.create(LoggerProto);
  self.log = log;
  return self;
};
var formatLabel = (key) => key.replace(/[\s="]/g, "_");
var formatLogSpan = (self, now3) => {
  const label2 = formatLabel(self[0]);
  return `${label2}=${now3 - self[1]}ms`;
};
var logWithLevel = (level) => (...message) => {
  let cause = void 0;
  for (let i = 0, len = message.length; i < len; i++) {
    const msg = message[i];
    if (isCause(msg)) {
      if (cause) {
        ;
        message.splice(i, 1);
      } else {
        message = message.slice(0, i).concat(message.slice(i + 1));
      }
      cause = cause ? causeFromReasons(cause.reasons.concat(msg.reasons)) : msg;
      i--;
    }
  }
  if (cause === void 0) {
    cause = causeEmpty;
  }
  return withFiber((fiber2) => {
    const logLevel = level ?? fiber2.cache.logLevel;
    if (isLogLevelGreaterThan(fiber2.cache.minimumLogLevel, logLevel)) {
      return void_;
    }
    const clock = fiber2.getRef(ClockRef);
    const loggers = fiber2.getRef(CurrentLoggers);
    if (loggers.size > 0) {
      const date = new Date(clock.currentTimeMillisUnsafe());
      for (const logger of loggers) {
        logger.log({
          cause,
          fiber: fiber2,
          date,
          logLevel,
          message
        });
      }
    }
    return void_;
  });
};
var colors = {
  bold: "1",
  red: "31",
  green: "32",
  yellow: "33",
  blue: "34",
  cyan: "36",
  white: "37",
  gray: "90",
  black: "30",
  bgBrightRed: "101"
};
var logLevelColors = {
  None: [],
  All: [],
  Trace: [colors.gray],
  Debug: [colors.blue],
  Info: [colors.green],
  Warn: [colors.yellow],
  Error: [colors.red],
  Fatal: [colors.bgBrightRed, colors.black]
};
var defaultDateFormat = (date) => `${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}:${date.getSeconds().toString().padStart(2, "0")}.${date.getMilliseconds().toString().padStart(3, "0")}`;
var defaultLogger = /* @__PURE__ */ loggerMake(({
  cause,
  date,
  fiber: fiber2,
  logLevel,
  message
}) => {
  const message_ = Array.isArray(message) ? message.slice() : [message];
  if (cause.reasons.length > 0) {
    message_.push(causePretty(cause));
  }
  const now3 = date.getTime();
  const spans = fiber2.getRef(CurrentLogSpans);
  let spanString = "";
  for (const span of spans) {
    spanString += ` ${formatLogSpan(span, now3)}`;
  }
  const annotations = fiber2.getRef(CurrentLogAnnotations);
  if (Object.keys(annotations).length > 0) {
    message_.push(annotations);
  }
  const console = fiber2.getRef(ConsoleRef);
  const log = fiber2.getRef(LogToStderr) ? console.error : console.log;
  log(`[${defaultDateFormat(date)}] ${logLevel.toUpperCase()} (#${fiber2.id})${spanString}:`, ...message_);
});
var tracerLogger = /* @__PURE__ */ loggerMake(({
  cause,
  fiber: fiber2,
  logLevel,
  message
}) => {
  const clock = fiber2.getRef(ClockRef);
  const annotations = fiber2.getRef(CurrentLogAnnotations);
  const span = fiber2.cache.span;
  if (span === void 0 || span._tag === "ExternalSpan" || span.status._tag === "Ended") return;
  const attributes = {};
  for (const [key, value3] of Object.entries(annotations)) {
    assignProperty(attributes, key, value3);
  }
  attributes["effect.fiberId"] = fiber2.id;
  attributes["effect.logLevel"] = logLevel.toUpperCase();
  if (cause.reasons.length > 0) {
    attributes["effect.cause"] = causePretty(cause);
  }
  span.event(toStringUnknown(Array.isArray(message) && message.length === 1 ? message[0] : message), clock.currentTimeNanosUnsafe(), attributes);
});
function interruptChildrenPatch() {
  fiberMiddleware.interruptChildren ??= fiberInterruptChildren;
}

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Deferred.js
var TypeId5 = "~effect/Deferred";
var DeferredProto = {
  [TypeId5]: {
    _A: identity,
    _E: identity
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
};
var DeferredImpl = function() {
  this.resumes = void 0;
  this.effect = void 0;
};
DeferredImpl.prototype = DeferredProto;
var makeUnsafe2 = () => new DeferredImpl();
var _await = (self) => callbackNoSignal((resume) => {
  if (self.effect) return resume(self.effect);
  self.resumes ??= [];
  self.resumes.push(resume);
  return sync(() => {
    const resumes = self.resumes;
    if (resumes === void 0) return;
    const index = resumes.indexOf(resume);
    if (index >= 0) resumes.splice(index, 1);
  });
}, self);
var completeWith = /* @__PURE__ */ dual(2, (self, effect2) => sync(() => doneUnsafe(self, effect2)));
var done2 = completeWith;
var fail4 = /* @__PURE__ */ dual(2, (self, error) => done2(self, exitFail(error)));
var failCause2 = /* @__PURE__ */ dual(2, (self, cause) => done2(self, exitFailCause(cause)));
var interruptWith = /* @__PURE__ */ dual(2, (self, fiberId2) => failCause2(self, causeInterrupt(fiberId2)));
var isDoneUnsafe = (self) => self.effect !== void 0;
var doneUnsafe = (self, effect2) => {
  if (self.effect) return false;
  self.effect = effect2;
  if (self.resumes) {
    const resumes = self.resumes;
    self.resumes = void 0;
    for (let i = 0; i < resumes.length; i++) {
      resumes[i](effect2);
    }
  }
  return true;
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Scope.js
var Scope = scopeTag;
var makeUnsafe3 = scopeMakeUnsafe;
var provide = provideScope;
var addFinalizerExit = scopeAddFinalizerExit;
var addFinalizer2 = scopeAddFinalizer;
var forkUnsafe2 = scopeForkUnsafe;
var close = scopeClose;

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Layer.js
var TypeId6 = "~effect/Layer";
var MemoMapTypeId = "~effect/Layer/MemoMap";
var makeMemoMapEntry = (memoMap, layer12) => {
  const entry = {
    observers: 0,
    deferred: makeUnsafe2(),
    scope: makeUnsafe3(),
    finalizer: (exit3) => suspend(() => {
      if (--entry.observers > 0) return void_;
      memoMap.map.delete(layer12);
      return close(entry.scope, exit3);
    })
  };
  return entry;
};
var memoMapObserve = (entry, scope3) => {
  if (scope3.state._tag === "Closed") return false;
  entry.observers++;
  scopeAddFinalizerUnsafe(scope3, {}, entry.finalizer);
  return true;
};
var LayerProto = {
  [TypeId6]: {
    _ROut: identity,
    _E: identity,
    _RIn: identity
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
};
var fromBuildUnsafe = (build) => {
  const self = Object.create(LayerProto);
  self.build = build;
  return self;
};
var fromBuild = (build) => fromBuildUnsafe((memoMap, scope3) => {
  const layerScope = forkUnsafe2(scope3);
  return onExit(build(memoMap, layerScope), (exit3) => exit3._tag === "Failure" ? close(layerScope, exit3) : void_);
});
var fromBuildMemo = (build) => {
  const self = fromBuild((memoMap, scope3) => memoMap.getOrElseMemoize(self, scope3, build));
  return self;
};
var MemoMapImpl = class {
  get [MemoMapTypeId]() {
    return MemoMapTypeId;
  }
  parent;
  fresh;
  constructor(parent, fresh) {
    this.parent = parent;
    this.fresh = fresh;
  }
  map = /* @__PURE__ */ new Map();
  get(layer12, scope3) {
    const local = this.map.get(layer12);
    if (local) {
      memoMapObserve(local, scope3);
      return local.deferred.effect ?? _await(local.deferred);
    }
    if (this.fresh?.has(layer12)) return void 0;
    return this.parent?.get(layer12, scope3);
  }
  getOrElseMemoize(layer12, scope3, build) {
    return suspend(() => {
      let deferred;
      return onExitPrimitive(suspend(() => {
        const existing = this.get(layer12, scope3);
        if (existing) return existing;
        const entry = makeMemoMapEntry(this, layer12);
        if (!memoMapObserve(entry, scope3)) return build(this, scope3);
        deferred = entry.deferred;
        this.map.set(layer12, entry);
        return build(this, entry.scope);
      }), (exit3) => {
        if (deferred) doneUnsafe(deferred, exit3);
      });
    });
  }
};
var makeMemoMapUnsafe = () => new MemoMapImpl();
var forkMemoMapUnsafe = (parent, options) => new MemoMapImpl(parent, options?.fresh ? new Set(options.fresh) : void 0);
var CurrentMemoMap = class _CurrentMemoMap extends (/* @__PURE__ */ Service()("effect/Layer/CurrentMemoMap")) {
  static forkOrCreate(self, options) {
    const current = getOrUndefined2(self, _CurrentMemoMap);
    return current ? forkMemoMapUnsafe(current, options) : makeMemoMapUnsafe();
  }
};
var buildWithMemoMap = /* @__PURE__ */ dual(3, (self, memoMap, scope3) => provideService(map3(suspend(() => self.build(memoMap, scope3)), add(CurrentMemoMap, memoMap)), CurrentMemoMap, memoMap));
var succeed4 = function() {
  if (arguments.length === 1) {
    return (resource) => succeedContext(make2(arguments[0], resource));
  }
  return succeedContext(make2(arguments[0], arguments[1]));
};
var succeedContext = (context3) => fromBuildUnsafe(constant(succeed3(context3)));
var effect = function() {
  if (arguments.length === 1) {
    return (effect2) => effectImpl(arguments[0], effect2);
  }
  return effectImpl(arguments[0], arguments[1]);
};
var effectImpl = (service3, effect2) => effectContext(map3(effect2, (value3) => make2(service3, value3)));
var effectContext = (effect2) => fromBuildMemo((_, scope3) => provide(effect2, scope3));
var mergeAllEffect = (layers, memoMap, scope3) => {
  const parentScope = forkUnsafe2(scope3, "parallel");
  return forEach(layers, (layer12) => layer12.build(memoMap, forkUnsafe2(parentScope, "sequential")), {
    concurrency: layers.length
  }).pipe(map3((context3) => mergeAll(...context3)));
};
var mergeAll2 = (...layers) => fromBuildMemo((memoMap, scope3) => mergeAllEffect(layers, memoMap, scope3));
var provideWith = (self, that, f) => fromBuildMemo((memoMap, scope3) => flatMap2(Array.isArray(that) ? mergeAllEffect(that, memoMap, scope3) : that.build(memoMap, scope3), (context3) => self.build(memoMap, scope3).pipe(provideContext(context3), map3((merged) => f(merged, context3)))));
var provideMerge = /* @__PURE__ */ dual(2, (self, that) => provideWith(self, that, (self2, that2) => merge(that2, self2)));

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Exit.js
var succeed5 = exitSucceed;
var failCause3 = exitFailCause;
var fail5 = exitFail;
var void_2 = exitVoid;
var isSuccess3 = exitIsSuccess;
var isFailure3 = exitIsFailure;

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Cause.js
var isCause2 = isCause;
var isFailReason2 = isFailReason;
var fromReasons = causeFromReasons;
var fail6 = causeFail;
var die2 = causeDie;
var map4 = causeMap;
var isDone2 = isDone;
var Done2 = Done;
var done3 = done;
var UnknownError2 = UnknownError;

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Clock.js
var currentTimeMillis2 = currentTimeMillis;

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/dateTime.js
var TypeId7 = "~effect/DateTime";
var TimeZoneTypeId = "~effect/DateTime/TimeZone";
var Proto2 = {
  [TypeId7]: TypeId7,
  pipe() {
    return pipeArguments(this, arguments);
  },
  [NodeInspectSymbol]() {
    return this.toString();
  },
  toJSON() {
    return toDateUtc(this).toJSON();
  }
};
var ProtoUtc = {
  ...Proto2,
  _tag: "Utc",
  [symbol]() {
    return number(this.epochMilliseconds);
  },
  [symbol2](that) {
    return isDateTime(that) && that._tag === "Utc" && this.epochMilliseconds === that.epochMilliseconds;
  },
  toString() {
    return `DateTime.Utc(${toDateUtc(this).toJSON()})`;
  }
};
var ProtoZoned = {
  ...Proto2,
  _tag: "Zoned",
  [symbol]() {
    return combine2(number(this.epochMilliseconds))(hash(this.zone));
  },
  [symbol2](that) {
    return isDateTime(that) && that._tag === "Zoned" && this.epochMilliseconds === that.epochMilliseconds && equals(this.zone, that.zone);
  },
  toString() {
    return `DateTime.Zoned(${formatIsoZoned(this)})`;
  }
};
var ProtoTimeZone = {
  [TimeZoneTypeId]: TimeZoneTypeId,
  [NodeInspectSymbol]() {
    return this.toString();
  }
};
var ProtoTimeZoneNamed = {
  ...ProtoTimeZone,
  _tag: "Named",
  [symbol]() {
    return string(`Named:${this.resolvedId}`);
  },
  [symbol2](that) {
    return isTimeZone(that) && that._tag === "Named" && this.resolvedId === (that.resolvedId ?? that.id);
  },
  toString() {
    return `TimeZone.Named(${this.id})`;
  },
  toJSON() {
    return {
      _id: "TimeZone",
      _tag: "Named",
      id: this.id
    };
  }
};
var ProtoTimeZoneOffset = {
  ...ProtoTimeZone,
  _tag: "Offset",
  [symbol]() {
    return string(`Offset:${this.offset}`);
  },
  [symbol2](that) {
    return isTimeZone(that) && that._tag === "Offset" && this.offset === that.offset;
  },
  toString() {
    return `TimeZone.Offset(${offsetToString(this.offset)})`;
  },
  toJSON() {
    return {
      _id: "TimeZone",
      _tag: "Offset",
      offset: this.offset
    };
  }
};
var cacheSlot = {
  value: void 0,
  enumerable: false,
  writable: true
};
var sealedCaches = /* @__PURE__ */ new WeakMap();
var cacheAccessor = (key, slots) => ({
  get() {
    return Object.isExtensible(this) ? void 0 : sealedCaches.get(this)?.[key];
  },
  set(value3) {
    if (Object.isExtensible(this)) {
      for (const slot of slots) {
        Object.defineProperty(this, slot, cacheSlot);
      }
      this[key] = value3;
    } else {
      let caches = sealedCaches.get(this);
      if (caches === void 0) {
        caches = {};
        sealedCaches.set(this, caches);
      }
      caches[key] = value3;
    }
  }
});
var zonedSlots = ["partsUtc", "adjustedEpochMilliseconds", "partsAdjusted"];
Object.defineProperty(ProtoUtc, "partsUtc", cacheAccessor("partsUtc", ["partsUtc"]));
Object.defineProperties(ProtoZoned, {
  partsUtc: cacheAccessor("partsUtc", zonedSlots),
  adjustedEpochMilliseconds: cacheAccessor("adjustedEpochMilliseconds", zonedSlots),
  partsAdjusted: cacheAccessor("partsAdjusted", zonedSlots)
});
var isDateTime = (u) => hasProperty2(u, TypeId7);
var isTimeZone = (u) => hasProperty2(u, TimeZoneTypeId);
var makeUtc = (epochMillis) => {
  const self = Object.create(ProtoUtc);
  self.epochMilliseconds = epochMillis;
  return self;
};
var minEpochMillis = -864e13 + 12 * 60 * 60 * 1e3;
var maxEpochMillis = 864e13 - 14 * 60 * 60 * 1e3;
var now = /* @__PURE__ */ map3(currentTimeMillis2, makeUtc);
var toDateUtc = (self) => new Date(self.epochMilliseconds);
var toDate = (self) => {
  if (self._tag === "Utc") {
    return new Date(self.epochMilliseconds);
  } else if (self.zone._tag === "Offset") {
    return new Date(self.epochMilliseconds + self.zone.offset);
  } else if (self.adjustedEpochMilliseconds !== void 0) {
    return new Date(self.adjustedEpochMilliseconds);
  }
  let bc = false;
  const parts = self.zone.format.formatToParts(self.epochMilliseconds).filter((_) => {
    if (_.type === "era") {
      bc = _.value === "BC";
      return false;
    }
    return _.type !== "literal";
  });
  const year = Number(parts[2].value);
  const date = /* @__PURE__ */ new Date(0);
  date.setUTCFullYear(bc ? 1 - year : year, Number(parts[0].value) - 1, Number(parts[1].value));
  date.setUTCHours(Number(parts[3].value), Number(parts[4].value), Number(parts[5].value), parts[6]?.type === "fractionalSecond" ? Number(parts[6].value) : (self.epochMilliseconds % 1e3 + 1e3) % 1e3);
  self.adjustedEpochMilliseconds = date.getTime();
  return date;
};
var zonedOffset = (self) => {
  const date = toDate(self);
  return date.getTime() - toEpochMillis(self);
};
var offsetToString = (offset2) => {
  const abs = Math.abs(offset2);
  let hours = Math.floor(abs / (60 * 60 * 1e3));
  let minutes2 = Math.round(abs % (60 * 60 * 1e3) / (60 * 1e3));
  if (minutes2 === 60) {
    hours += 1;
    minutes2 = 0;
  }
  return `${offset2 < 0 ? "-" : "+"}${String(hours).padStart(2, "0")}:${String(minutes2).padStart(2, "0")}`;
};
var zonedOffsetIso = (self) => offsetToString(zonedOffset(self));
var toEpochMillis = (self) => self.epochMilliseconds;
var constDayMillis = 24 * 60 * 60 * 1e3;
var formatIso = (self) => toDateUtc(self).toISOString();
var formatIsoOffset = (self) => {
  const date = toDate(self);
  return self._tag === "Utc" ? date.toISOString() : `${date.toISOString().slice(0, -1)}${zonedOffsetIso(self)}`;
};
var formatIsoZoned = (self) => self.zone._tag === "Offset" ? formatIsoOffset(self) : `${formatIsoOffset(self)}[${self.zone.id}]`;

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/String.js
var String3 = globalThis.String;
var loneSurrogate = /[\uD800-\uDFFF]/u;
var isWellFormed = (self) => self.isWellFormed?.() ?? !loneSurrogate.test(self);
var SPLIT_LOWER_UPPER_REGEXP = new RegExp("([\\p{Ll}\\p{N}]\\p{M}*)(\\p{Lu})", "gu");
var SPLIT_UPPER_UPPER_REGEXP = new RegExp("(\\p{Lu}\\p{M}*)(\\p{Lu}\\p{M}*\\p{Ll})", "gu");
var SPLIT_REGEXP = [SPLIT_LOWER_UPPER_REGEXP, SPLIT_UPPER_UPPER_REGEXP, new RegExp("(\\p{L}\\p{M}*)(\\p{N})", "gu"), new RegExp("(\\p{N}\\p{M}*)(\\p{L})", "gu")];

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Pull.js
var catchDone = /* @__PURE__ */ dual(2, (effect2, f) => catchCauseFilter(effect2, filterDoneLeftover, (l) => f(l)));
var isDoneCause = (cause) => cause.reasons.some(isDoneFailure);
var isDoneFailure = (failure) => failure._tag === "Fail" && isDone2(failure.error);
var filterDone = (cause) => {
  let done4;
  let hasFailure = false;
  for (const reason of cause.reasons) {
    if (isDoneFailure(reason)) {
      done4 ??= reason.error;
    } else if (reason._tag !== "Interrupt") {
      hasFailure = true;
    }
  }
  if (done4 === void 0) return fail2(cause);
  return hasFailure ? fail2(fromReasons(cause.reasons.filter((reason) => !isDoneFailure(reason)))) : succeed2(done4);
};
var filterDoneLeftover = (cause) => {
  const done4 = filterDone(cause);
  return isFailure2(done4) ? done4 : succeed2(done4.success.value);
};
var doneExitFromCause = (cause) => {
  const halt = filterDone(cause);
  return !isFailure2(halt) ? succeed5(halt.success.value) : failCause3(halt.failure);
};
var matchEffect2 = /* @__PURE__ */ dual(2, (self, options) => matchCauseEffect(self, {
  onSuccess: options.onSuccess,
  onFailure: (cause) => {
    const halt = filterDone(cause);
    return !isFailure2(halt) ? options.onDone(halt.success.value) : options.onFailure(halt.failure);
  }
}));

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Schedule.js
var TypeId8 = "~effect/Schedule";
var CurrentMetadata = /* @__PURE__ */ Reference("effect/Schedule/CurrentMetadata", {
  defaultValue: /* @__PURE__ */ constant({
    input: void 0,
    output: void 0,
    duration: zero,
    attempt: 0,
    start: 0,
    now: 0,
    elapsed: 0,
    elapsedSincePrevious: 0
  })
});
var ScheduleProto = {
  [TypeId8]: {
    _Out: identity,
    _In: identity,
    _Env: identity
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
};
var isSchedule = (u) => hasProperty2(u, TypeId8);
var fromStep = (step2) => {
  const self = Object.create(ScheduleProto);
  self.step = step2;
  return self;
};
var metadataFn = () => {
  let n = 0;
  let previous;
  let start;
  return (now3, input) => {
    if (start === void 0) start = now3;
    const elapsed = now3 - start;
    const elapsedSincePrevious = previous === void 0 ? 0 : now3 - previous;
    previous = now3;
    return {
      input,
      attempt: ++n,
      start,
      now: now3,
      elapsed,
      elapsedSincePrevious
    };
  };
};
var fromStepWithMetadata = (step2) => fromStep(map3(step2, (f) => {
  const meta = metadataFn();
  return (now3, input) => f(meta(now3, input));
}));
var toStep = (schedule2) => catchCause(schedule2.step, (cause) => succeed3(() => failCause(cause)));
var toStepWithMetadata = (schedule2) => clockWith((clock) => map3(toStep(schedule2), (step2) => {
  const metaFn = metadataFn();
  return (input) => suspend(() => {
    const now3 = clock.currentTimeMillisUnsafe();
    return flatMap2(step2(now3, input), ([output, duration]) => {
      const meta = metaFn(now3, input);
      meta.output = output;
      meta.duration = duration;
      return as(sleep(duration), meta);
    });
  });
}));
var passthrough = (self) => fromStep(map3(toStep(self), (step2) => (now3, input) => matchEffect2(step2(now3, input), {
  onSuccess: (result2) => succeed3([input, result2[1]]),
  onFailure: failCause,
  onDone: () => done3(input)
})));
var spaced = (duration) => {
  const decoded = fromInputUnsafe(duration);
  return fromStepWithMetadata(succeed3((meta) => succeed3([meta.attempt - 1, decoded])));
};
var while_ = /* @__PURE__ */ dual(2, (self, predicate) => fromStep(map3(toStep(self), (step2) => {
  const meta = metadataFn();
  return (now3, input) => flatMap2(step2(now3, input), (result2) => {
    const [output, duration] = result2;
    const eff = predicate({
      ...meta(now3, input),
      output,
      duration
    });
    return flatMap2(isEffect(eff) ? eff : succeed3(eff), (check) => check ? succeed3(result2) : done3(output));
  });
})));
var forever2 = /* @__PURE__ */ spaced(zero);

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/schedule.js
var repeatOrElse = /* @__PURE__ */ dual(3, (self, schedule2, orElse2) => flatMap2(toStepWithMetadata(schedule2), (step2) => {
  let meta = CurrentMetadata.defaultValue();
  const loop = (input) => matchEffect2(step2(input), {
    onSuccess(meta_) {
      meta = meta_;
      return flatMap2(provideService(self, CurrentMetadata, meta), loop);
    },
    onFailure: failCause,
    onDone: succeed3
  });
  return catchCauseFilter(flatMap2(provideService(self, CurrentMetadata, meta), loop), findRecoverableError, (error) => orElse2(error, meta.attempt === 0 ? none2() : some2(meta)));
}));
var repeat = /* @__PURE__ */ dual(2, (self, options) => {
  const schedule2 = typeof options === "function" ? options(identity) : isSchedule(options) ? options : buildFromOptions(options);
  return repeatOrElse(self, schedule2, fail3);
});
var passthroughForever = /* @__PURE__ */ passthrough(forever2);
var buildFromOptions = (options) => {
  let schedule2 = options.schedule ? passthrough(options.schedule) : passthroughForever;
  if (options.while) {
    schedule2 = while_(schedule2, ({
      input
    }) => {
      const applied = options.while(input);
      return isEffect(applied) ? applied : succeed3(applied);
    });
  }
  if (options.until) {
    schedule2 = while_(schedule2, ({
      input
    }) => {
      const applied = options.until(input);
      return isEffect(applied) ? map3(applied, (b) => !b) : succeed3(!applied);
    });
  }
  if (options.times !== void 0) {
    schedule2 = while_(schedule2, ({
      attempt
    }) => succeed3(attempt <= options.times));
  }
  return schedule2;
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Effect.js
var isEffect2 = isEffect;
var all2 = all;
var forEach2 = forEach;
var whileLoop2 = whileLoop;
var promise2 = promise;
var tryPromise2 = tryPromise;
var succeed6 = succeed3;
var suspend2 = suspend;
var sync2 = sync;
var void_3 = void_;
var callback2 = callback;
var never2 = never;
var gen2 = gen;
var fail7 = fail3;
var failSync2 = failSync;
var failCause4 = failCause;
var failCauseSync2 = failCauseSync;
var die3 = die;
var try_2 = try_;
var withFiber2 = withFiber;
var fromResult2 = fromResult;
var flatMap3 = flatMap2;
var flatten3 = flatten2;
var andThen2 = andThen;
var tap2 = tap;
var option2 = option;
var exit2 = exit;
var map5 = map3;
var as2 = as;
var asVoid2 = asVoid;
var zipWith2 = zipWith;
var catch_2 = catch_;
var catchTag2 = catchTag;
var catchReason2 = catchReason;
var catchCause2 = catchCause;
var catchIf2 = catchIf;
var mapError2 = mapError;
var orDie2 = orDie;
var tapError2 = tapError;
var ignore2 = ignore;
var ignoreCause2 = ignoreCause;
var orElseSucceed2 = orElseSucceed;
var sleep2 = sleep;
var raceFirst2 = raceFirst;
var when2 = when;
var matchCauseEffect2 = matchCauseEffect;
var matchEffect3 = matchEffect;
var context2 = context;
var contextWith2 = contextWith;
var provideContext2 = provideContext;
var serviceOption2 = serviceOption;
var provideService2 = provideService;
var scope2 = scope;
var scoped2 = scoped;
var scopedWith2 = scopedWith;
var acquireRelease2 = acquireRelease;
var addFinalizer3 = addFinalizer;
var ensuring2 = ensuring;
var onError2 = onError;
var onExitPrimitive2 = onExitPrimitive;
var onExit2 = onExit;
var cached2 = cached;
var interrupt2 = interrupt;
var onInterrupt2 = onInterrupt;
var uninterruptible2 = uninterruptible;
var uninterruptibleMask2 = uninterruptibleMask;
var forever3 = forever;
var repeat2 = repeat;
var forkChild2 = forkChild;
var forkIn2 = forkIn;
var forkScoped2 = forkScoped;
var forkDetach2 = forkDetach;
var runFork2 = runFork;
var runForkWith2 = runForkWith;
var runCallbackWith2 = runCallbackWith;
var runCallback2 = runCallback;
var runPromise2 = runPromise;
var runPromiseWith2 = runPromiseWith;
var runPromiseExit2 = runPromiseExit;
var runPromiseExitWith2 = runPromiseExitWith;
var runSync2 = runSync;
var runSyncWith2 = runSyncWith;
var runSyncExit2 = runSyncExit;
var runSyncExitWith2 = runSyncExitWith;
var fnUntraced2 = fnUntraced;
var fn2 = fn;
var effectify = (fn3, onError4, onSyncError) => (...args2) => callback2((resume) => {
  let synchronous = true;
  let pending;
  try {
    fn3(...args2, (err, result2) => {
      const effect2 = err ? onError4 ? suspend2(() => fail7(onError4(err, args2))) : fail7(err) : succeed6(result2);
      if (synchronous) {
        pending ??= effect2;
      } else {
        resume(effect2);
      }
    });
  } catch (err) {
    pending = onSyncError ? fail7(onSyncError(err, args2)) : die3(err);
  }
  synchronous = false;
  if (pending) {
    resume(pending);
  }
});
var mapEager2 = mapEager;
var mapErrorEager2 = mapErrorEager;
var flatMapEager2 = flatMapEager;
var fnUntracedEager2 = fnUntracedEager;

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Fiber.js
var await_ = fiberAwait;
var awaitAll = fiberAwaitAll;
var join = fiberJoin;
var interrupt3 = fiberInterrupt;
var getCurrent = getCurrentFiber;
var runIn = fiberRunIn;

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/BigInt.js
var BigInt2 = globalThis.BigInt;
var toNumber = (b) => {
  if (b > BigInt2(Number.MAX_SAFE_INTEGER) || b < BigInt2(Number.MIN_SAFE_INTEGER)) {
    return none2();
  }
  return some2(Number(b));
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/ByteSize.js
var bigint03 = /* @__PURE__ */ BigInt(0);
var bigint12 = /* @__PURE__ */ BigInt(1);
var decimalBase = /* @__PURE__ */ BigInt(1e3);
var binaryBase = /* @__PURE__ */ BigInt(1024);
var decimalUnits = [{
  symbol: "B",
  factor: bigint12,
  names: ["B", "byte", "bytes"]
}, {
  symbol: "kB",
  factor: decimalBase,
  names: ["kB", "kilobyte", "kilobytes"]
}, {
  symbol: "MB",
  factor: decimalBase ** /* @__PURE__ */ BigInt(2),
  names: ["MB", "megabyte", "megabytes"]
}, {
  symbol: "GB",
  factor: decimalBase ** /* @__PURE__ */ BigInt(3),
  names: ["GB", "gigabyte", "gigabytes"]
}, {
  symbol: "TB",
  factor: decimalBase ** /* @__PURE__ */ BigInt(4),
  names: ["TB", "terabyte", "terabytes"]
}, {
  symbol: "PB",
  factor: decimalBase ** /* @__PURE__ */ BigInt(5),
  names: ["PB", "petabyte", "petabytes"]
}, {
  symbol: "EB",
  factor: decimalBase ** /* @__PURE__ */ BigInt(6),
  names: ["EB", "exabyte", "exabytes"]
}, {
  symbol: "ZB",
  factor: decimalBase ** /* @__PURE__ */ BigInt(7),
  names: ["ZB", "zettabyte", "zettabytes"]
}, {
  symbol: "YB",
  factor: decimalBase ** /* @__PURE__ */ BigInt(8),
  names: ["YB", "yottabyte", "yottabytes"]
}, {
  symbol: "RB",
  factor: decimalBase ** /* @__PURE__ */ BigInt(9),
  names: ["RB", "ronnabyte", "ronnabytes"]
}, {
  symbol: "QB",
  factor: decimalBase ** /* @__PURE__ */ BigInt(10),
  names: ["QB", "quettabyte", "quettabytes"]
}];
var binaryUnits = [decimalUnits[0], {
  symbol: "KiB",
  factor: binaryBase,
  names: ["KiB", "kibibyte", "kibibytes"]
}, {
  symbol: "MiB",
  factor: binaryBase ** /* @__PURE__ */ BigInt(2),
  names: ["MiB", "mebibyte", "mebibytes"]
}, {
  symbol: "GiB",
  factor: binaryBase ** /* @__PURE__ */ BigInt(3),
  names: ["GiB", "gibibyte", "gibibytes"]
}, {
  symbol: "TiB",
  factor: binaryBase ** /* @__PURE__ */ BigInt(4),
  names: ["TiB", "tebibyte", "tebibytes"]
}, {
  symbol: "PiB",
  factor: binaryBase ** /* @__PURE__ */ BigInt(5),
  names: ["PiB", "pebibyte", "pebibytes"]
}, {
  symbol: "EiB",
  factor: binaryBase ** /* @__PURE__ */ BigInt(6),
  names: ["EiB", "exbibyte", "exbibytes"]
}, {
  symbol: "ZiB",
  factor: binaryBase ** /* @__PURE__ */ BigInt(7),
  names: ["ZiB", "zebibyte", "zebibytes"]
}, {
  symbol: "YiB",
  factor: binaryBase ** /* @__PURE__ */ BigInt(8),
  names: ["YiB", "yobibyte", "yobibytes"]
}];
var allUnits = [...decimalUnits, .../* @__PURE__ */ binaryUnits.slice(1)];
var unitsByName = /* @__PURE__ */ new Map(/* @__PURE__ */ allUnits.flatMap((unit) => unit.names.map((name) => [name, unit])));
var make5 = (value3) => value3;
var invalid2 = (message) => {
  throw new Error(`Invalid ByteSize: ${message}`);
};
var fromNumber = (input) => {
  if (!Number.isSafeInteger(input) || input < 0) {
    return invalid2(`expected a non-negative safe integer, received ${input}`);
  }
  return make5(BigInt(input));
};
var maxSafeInteger = /* @__PURE__ */ BigInt(Number.MAX_SAFE_INTEGER);
var scaleDecimal = (quantity, factor) => {
  const match8 = /^(\d+)(?:\.(\d+))?(?:e([+-]\d+))?$/.exec(quantity);
  if (match8 === null) return void 0;
  const fraction = match8[2] ?? "";
  const numerator = BigInt(match8[1] + fraction) * factor;
  const shift = Number(match8[3] ?? 0) - fraction.length;
  if (shift >= 0) return numerator * BigInt(10) ** BigInt(shift);
  const scale = BigInt(10) ** BigInt(-shift);
  return numerator % scale === bigint03 ? numerator / scale : void 0;
};
var fromStringUnsafe = (input) => {
  const match8 = /^\s*(\d+(?:\.\d+)?)\s*([A-Za-z]+)\s*$/.exec(input);
  if (match8 === null) return invalid2(`unsupported syntax ${JSON.stringify(input)}`);
  const unit = unitsByName.get(match8[2]);
  if (unit === void 0) return invalid2(`unsupported unit ${JSON.stringify(match8[2])}`);
  const value3 = scaleDecimal(match8[1], unit.factor);
  if (value3 === void 0) return invalid2(`${JSON.stringify(input)} does not represent an integral number of bytes`);
  return make5(value3);
};
var fromInputUnsafe2 = (input) => {
  switch (typeof input) {
    case "bigint":
      if (input < bigint03) return invalid2(`expected a non-negative bigint, received ${input}`);
      return make5(input);
    case "number":
      return fromNumber(input);
    case "string":
      return fromStringUnsafe(input);
  }
  return invalid2(`unsupported input ${input}`);
};
var bytes = (value3) => typeof value3 === "bigint" ? fromInputUnsafe2(value3) : fromNumber(value3);

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/pathFilter.js
var TypeId9 = "~effect/PathFilter";
var isFilter = (u) => hasProperty2(u, TypeId9);
var splitScope = (scope3) => {
  if (scope3 === "") {
    return [];
  }
  const segments = scope3.split("/");
  for (const segment of segments) {
    if (segment === "" || segment === "." || segment === "..") {
      throw new Error(`PathFilter scope must not contain empty, "." or ".." segments: ${scope3}`);
    }
  }
  return segments;
};
var incrementals = /* @__PURE__ */ new WeakMap();
var register = (matcher, incremental2) => {
  incrementals.set(matcher, incremental2);
  return matcher;
};
var fromMatcher = (matcher, directory = true) => ({
  initial: "",
  step: (path, name) => path === "" ? name : `${path}/${name}`,
  accepts: (path, isDirectory) => matcher.match(path, isDirectory),
  matchesBelow: (path) => matcher.matchesBelow === void 0 || matcher.matchesBelow(path),
  directory
});
var Pending = class {
  depth;
  constructor(depth) {
    this.depth = depth;
  }
};
var outside = /* @__PURE__ */ new Pending(-1);
var linkBaseline = -2;
var compileRule = (rule) => {
  const pending = [];
  for (let depth = 0; depth <= rule.scope.length; depth++) {
    pending.push(new Pending(depth));
  }
  return {
    include: rule._tag === "Include",
    inherit: rule.subtree === "inherit",
    barrier: rule.subtree === "barrier",
    directoryOnly: rule.directoryOnly,
    scope: rule.scope,
    incremental: incrementals.get(rule.matcher) ?? fromMatcher(rule.matcher),
    pending
  };
};
var advance = (rule, state, name, explicit) => {
  const step2 = explicit ? rule.incremental.stepExplicit : rule.incremental.step;
  if (!(state instanceof Pending)) {
    return step2 === void 0 ? outside : step2(state, name);
  }
  if (state === outside) {
    return outside;
  }
  if (state.depth < rule.scope.length) {
    return rule.scope[state.depth] === name ? rule.pending[state.depth + 1] : outside;
  }
  return step2 === void 0 ? outside : step2(rule.incremental.initial, name);
};
var accepted = (rule, state, directory) => !(state instanceof Pending) && (directory || !rule.directoryOnly) && rule.incremental.accepts(state, directory);
var reachable = (rule, state) => {
  if (!(state instanceof Pending)) {
    return rule.incremental.matchesBelow(state);
  }
  if (state === outside) {
    return false;
  }
  return state.depth < rule.scope.length || rule.incremental.matchesBelow(rule.incremental.initial);
};
var literals = (rule, state) => {
  if (state instanceof Pending && state.depth < rule.scope.length) {
    return [rule.scope[state.depth]];
  }
  return rule.incremental.literals?.(state instanceof Pending ? rule.incremental.initial : state);
};
var isUnlisted = (name) => name === "." || name === "..";
var prunedBelow = {
  prune: true,
  reached: false,
  candidates: []
};
var make6 = (rules, defaultExcluded) => {
  const compiled = rules.map(compileRule);
  const excluded = (decision) => decision >= 0 ? !compiled[decision].include : decision === linkBaseline || defaultExcluded;
  const below = (states, inherited) => {
    if (!excluded(inherited)) {
      return {
        prune: false,
        reached: inherited >= 0,
        candidates: void 0
      };
    }
    let reached = false;
    let candidates = [];
    for (let i = Math.max(inherited + 1, 0); i < compiled.length; i++) {
      const rule = compiled[i];
      if (!rule.include || !reachable(rule, states[i])) {
        continue;
      }
      reached = true;
      const names = candidates && literals(rule, states[i]);
      candidates = names && candidates.concat(names.filter((name) => !isUnlisted(name)));
    }
    return {
      prune: !reached,
      reached,
      candidates: reached ? candidates : []
    };
  };
  const step2 = (state, name, directory, link4) => {
    if (state.barrier !== -1) {
      return {
        state,
        decision: state.barrier,
        excluded: true,
        ...prunedBelow
      };
    }
    const next = new Array(compiled.length);
    let decision = state.inherited;
    let inherited = state.inherited;
    for (let i = 0; i < compiled.length; i++) {
      const rule2 = compiled[i];
      const value3 = advance(rule2, state.rules[i], name, false);
      next[i] = value3;
      if (accepted(rule2, value3, directory)) {
        if (rule2.inherit && i > inherited && rule2.include === excluded(decision)) {
          inherited = i;
        }
        if (i > decision) {
          decision = i;
        }
      }
    }
    const rule = compiled[decision];
    const isExcluded = excluded(decision);
    if (isExcluded && rule?.barrier) {
      return {
        state: {
          rules: next,
          inherited,
          barrier: decision
        },
        decision,
        excluded: true,
        ...prunedBelow
      };
    }
    let children = next;
    if (link4) {
      children = compiled.map((rule2, i) => rule2.include ? advance(rule2, state.rules[i], name, true) : next[i]);
      if (inherited >= 0 && compiled[inherited].include && !(inherited !== state.inherited && accepted(compiled[inherited], children[inherited], directory))) {
        inherited = linkBaseline;
      }
    }
    return {
      state: {
        rules: children,
        inherited,
        barrier: -1
      },
      decision,
      excluded: isExcluded,
      ...below(children, inherited)
    };
  };
  const initial = {
    rules: compiled.map((rule) => rule.pending[0]),
    inherited: -1,
    barrier: -1
  };
  return {
    initial,
    root: below(initial.rules, -1),
    needsDirectory: compiled.some((rule) => rule.directoryOnly || rule.incremental.directory),
    step: step2,
    excluded
  };
};
var evaluators = /* @__PURE__ */ new WeakMap();
var evaluator = (filter7) => {
  let evaluator2 = evaluators.get(filter7);
  if (evaluator2 === void 0) {
    evaluator2 = make6(filter7.rules, filter7.default === "exclude");
    evaluators.set(filter7, evaluator2);
  }
  return evaluator2;
};
var leaves = (filter7) => [filter7, ...filter7.restrictions];
var evaluate2 = (evaluator2, segments, directory) => {
  let state = evaluator2.initial;
  let decision = -1;
  for (let i = 0; i < segments.length; i++) {
    const visit = evaluator2.step(state, segments[i], i < segments.length - 1 || directory, false);
    decision = visit.decision;
    if (visit.state.barrier !== -1) {
      return decision;
    }
    state = visit.state;
  }
  return decision;
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/glob.js
var maxExpansions = 1e4;
var maxExpandedLength = 2 ** 22;
var maxBraceDepth = 64;
var compile = (patterns, dot) => {
  const nodes = [];
  const starts = /* @__PURE__ */ new Set();
  for (const pattern of patterns) {
    for (const expanded of expandBraces(pattern)) {
      const start = nodes.length;
      if (compilePattern(expanded, nodes)) {
        starts.add(start);
      }
    }
  }
  return fromNodes(nodes, starts, dot);
};
var fromNodes = (nodes, starts, dot) => {
  const initial = closure(nodes, starts);
  return {
    nodes,
    initial,
    dot,
    masks: nodes.length <= 32 ? compileMasks(nodes, initial) : void 0
  };
};
var compileMasks = (nodes, initial) => {
  let start = 0;
  for (const state of initial) {
    start |= 1 << state;
  }
  let globstar = 0;
  let end2 = 0;
  let endFile = 0;
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const bit = 1 << i;
    if (node._tag === "Globstar") {
      globstar |= bit;
    } else if (node._tag === "End") {
      end2 |= bit;
      if (!node.directoryOnly) {
        endFile |= bit;
      }
    }
  }
  return {
    initial: start,
    globstar,
    end: end2,
    endFile
  };
};
var isUnc = (path) => path.startsWith("//") && path[2] !== void 0 && path[2] !== "/";
var compilePattern = (pattern, nodes) => {
  if (pattern === "" || isUnc(pattern)) {
    return false;
  }
  const raw = splitSegments(pattern);
  const globstar = raw.indexOf("**");
  if (globstar !== -1 && raw.some((segment, i) => i > globstar && (segment === "." || segment === ".."))) {
    return false;
  }
  const {
    directory,
    segments
  } = normalize2(raw);
  if (segments.length === 0) {
    return false;
  }
  for (const segment of segments) {
    if (segment !== "**") {
      nodes.push(compileSegment(Array.from(segment)));
    } else if (nodes[nodes.length - 1] !== globstarNode) {
      nodes.push(globstarNode);
    }
  }
  nodes.push({
    _tag: "End",
    directoryOnly: directory
  });
  return true;
};
var globstarNode = {
  _tag: "Globstar"
};
var splitSegments = (pattern) => {
  const segments = [];
  let start = 0;
  for (let i = 0; i < pattern.length; i++) {
    if (pattern[i] === "\\") {
      i++;
    } else if (pattern[i] === "/") {
      segments.push(pattern.slice(start, i));
      start = i + 1;
    }
  }
  segments.push(pattern.slice(start));
  return segments;
};
var drive = /^[A-Za-z]:/;
var isDrive = (segment) => segment.length === 2 && drive.test(segment);
var isRoot = (name) => name === "" || name.length === 3 && name[2] === "/" && drive.test(name);
var isAbsolute = (path) => path.startsWith("/") || path[2] === "/" && drive.test(path);
var normalize2 = (raw) => {
  const segments = [];
  let i = 0;
  if (raw.length > 1 && (raw[0] === "" || isDrive(raw[0]))) {
    segments.push(raw[0] === "" ? "" : `${raw[0]}/`);
    i = 1;
  }
  let directory = false;
  for (; i < raw.length; i++) {
    const segment = raw[i];
    if (segment === "" || segment === ".") {
      directory = i === raw.length - 1 && segments.length > 0;
    } else {
      segments.push(segment);
      directory = false;
    }
  }
  if (segments.length === 0 && raw.includes(".")) {
    segments.push(".");
  }
  return {
    segments,
    directory
  };
};
var compileSegment = (chars) => {
  const tokens = [];
  let literal = "";
  let magic = false;
  let classes = true;
  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    if (char === "\\" && i + 1 < chars.length) {
      literal += chars[++i];
      tokens.push({
        _tag: "Char",
        code: chars[i].codePointAt(0)
      });
    } else if (char === "*") {
      magic = true;
      if (tokens[tokens.length - 1]?._tag !== "Star") {
        tokens.push({
          _tag: "Star"
        });
      }
    } else if (char === "?") {
      magic = true;
      tokens.push({
        _tag: "Any"
      });
    } else if (char === "[" && classes) {
      const parsed = parseClass(chars, i);
      if (parsed === void 0) {
        classes = false;
        literal += char;
        tokens.push({
          _tag: "Char",
          code: char.codePointAt(0)
        });
      } else {
        magic = true;
        tokens.push(parsed.token);
        i = parsed.end;
      }
    } else {
      literal += char;
      tokens.push({
        _tag: "Char",
        code: char.codePointAt(0)
      });
    }
  }
  return magic ? makeWildcard(tokens) : {
    _tag: "Literal",
    value: literal
  };
};
var makeWildcard = (tokens) => {
  const first = tokens[0];
  return {
    _tag: "Wildcard",
    tokens,
    leadingDot: first?._tag === "Char" && first.code === 46,
    affixes: compileAffixes(tokens)
  };
};
var compileAffixes = (tokens) => {
  let prefix = "";
  let suffix;
  for (const token of tokens) {
    if (token._tag === "Star" && suffix === void 0) {
      suffix = "";
    } else if (token._tag === "Char" && (token.code < 55296 || token.code > 57343)) {
      const char = String.fromCodePoint(token.code);
      if (suffix === void 0) {
        prefix += char;
      } else {
        suffix += char;
      }
    } else {
      return void 0;
    }
  }
  return suffix === void 0 ? void 0 : {
    prefix,
    suffix
  };
};
var range = (from, to) => [from.codePointAt(0), to.codePointAt(0)];
var posixClasses = {
  alnum: [.../* @__PURE__ */ range("0", "9"), .../* @__PURE__ */ range("A", "Z"), .../* @__PURE__ */ range("a", "z")],
  alpha: [.../* @__PURE__ */ range("A", "Z"), .../* @__PURE__ */ range("a", "z")],
  blank: [9, 9, 32, 32],
  cntrl: [0, 31, 127, 127],
  digit: /* @__PURE__ */ range("0", "9"),
  graph: [33, 126],
  lower: /* @__PURE__ */ range("a", "z"),
  print: [32, 126],
  punct: [33, 47, 58, 64, 91, 96, 123, 126],
  space: [9, 13, 32, 32],
  upper: /* @__PURE__ */ range("A", "Z"),
  word: [.../* @__PURE__ */ range("0", "9"), .../* @__PURE__ */ range("A", "Z"), 95, 95, .../* @__PURE__ */ range("a", "z")],
  xdigit: [.../* @__PURE__ */ range("0", "9"), .../* @__PURE__ */ range("A", "F"), .../* @__PURE__ */ range("a", "f")]
};
var parsePosixClass = (chars, open3) => {
  for (let i = open3 + 2; i < chars.length && i <= open3 + 8; i++) {
    if (chars[i] === ":" && chars[i + 1] === "]") {
      const ranges = posixClasses[chars.slice(open3 + 2, i).join("")];
      return ranges === void 0 ? void 0 : {
        ranges,
        end: i + 1
      };
    }
  }
  return void 0;
};
var parseClass = (chars, open3) => {
  let i = open3 + 1;
  const negated = chars[i] === "!" || chars[i] === "^";
  if (negated) {
    i++;
  }
  const ranges = [];
  for (let first = true; i < chars.length; i++, first = false) {
    let char = chars[i];
    if (char === "/") {
      return void 0;
    }
    if (char === "]" && !first) {
      return {
        token: {
          _tag: "Class",
          ranges,
          negated
        },
        end: i
      };
    }
    if (char === "[" && chars[i + 1] === ":") {
      const posix2 = parsePosixClass(chars, i);
      if (posix2 !== void 0) {
        ranges.push(...posix2.ranges);
        i = posix2.end;
        continue;
      }
    }
    if (char === "\\" && i + 1 < chars.length) {
      char = chars[++i];
    }
    if (chars[i + 1] === "-" && i + 2 < chars.length && chars[i + 2] !== "]") {
      let next = i + 2;
      if (chars[next] === "/") {
        return void 0;
      }
      if (chars[next] === "\\" && next + 1 < chars.length) {
        next++;
      }
      ranges.push(...range(char, chars[next]));
      i = next;
      continue;
    }
    ranges.push(...range(char, char));
  }
  return void 0;
};
var expandBraces = (pattern) => {
  const chars = Array.from(pattern);
  const groups = matchBraceGroups(chars);
  if (groups.size === 0) {
    return [pattern];
  }
  const sequence = parseBraceSequence(chars, 0, chars.length, groups, 0);
  if (sequence === void 0) {
    return [pattern];
  }
  const count = countExpansions(sequence);
  return count > maxExpansions || count * pattern.length > maxExpandedLength ? [pattern] : expandSequence(sequence);
};
var matchBraceGroups = (chars) => {
  const groups = /* @__PURE__ */ new Map();
  const stack = [];
  let classes = true;
  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    if (char === "\\") {
      i++;
    } else if (char === "/") {
      classes = true;
    } else if (char === "[" && classes) {
      const parsed = parseClass(chars, i);
      if (parsed === void 0) {
        classes = false;
      } else {
        i = parsed.end;
      }
    } else if (char === "{") {
      stack.push({
        open: i,
        commas: []
      });
    } else if (char === ",") {
      stack[stack.length - 1]?.commas.push(i);
    } else if (char === "}") {
      const group = stack.pop();
      if (group !== void 0 && group.commas.length > 0) {
        groups.set(group.open, {
          commas: group.commas,
          close: i
        });
      }
    }
  }
  return groups;
};
var parseBraceSequence = (chars, start, end2, groups, depth) => {
  if (depth > maxBraceDepth) {
    return void 0;
  }
  const parts = [];
  let text = "";
  for (let i = start; i < end2; i++) {
    const group = groups.get(i);
    if (group === void 0) {
      if (chars[i] === "\\" && i + 1 < end2) {
        text += chars[i++];
      }
      text += chars[i];
      continue;
    }
    const alternatives = [];
    let from = i + 1;
    for (const to of [...group.commas, group.close]) {
      const alternative = parseBraceSequence(chars, from, to, groups, depth + 1);
      if (alternative === void 0) {
        return void 0;
      }
      alternatives.push(alternative);
      from = to + 1;
    }
    if (text !== "") {
      parts.push(text);
      text = "";
    }
    parts.push(alternatives);
    i = group.close;
  }
  if (text !== "") {
    parts.push(text);
  }
  return parts;
};
var countExpansions = (sequence) => {
  let count = 1;
  for (const part of sequence) {
    if (typeof part !== "string") {
      let sum2 = 0;
      for (const alternative of part) {
        sum2 += countExpansions(alternative);
      }
      count *= sum2;
      if (count > maxExpansions) {
        return Infinity;
      }
    }
  }
  return count;
};
var expandSequence = (sequence) => {
  let out = [""];
  for (const part of sequence) {
    if (typeof part === "string") {
      out = out.map((prefix) => prefix + part);
    } else {
      const alternatives = part.flatMap(expandSequence);
      out = out.flatMap((prefix) => alternatives.map((alternative) => prefix + alternative));
    }
  }
  return out;
};
var matchToken = (token, code) => {
  switch (token._tag) {
    case "Char":
      return token.code === code;
    case "Any":
      return true;
    case "Star":
      return false;
    case "Class": {
      let found2 = false;
      for (let i = 0; i < token.ranges.length && !found2; i += 2) {
        found2 = code >= token.ranges[i] && code <= token.ranges[i + 1];
      }
      return found2 !== token.negated;
    }
  }
};
var width = (code) => code > 65535 ? 2 : 1;
var matchWildcard = (node, name, dot) => {
  if (name === "." || name === ".." || name.startsWith(".") && !dot && !node.leadingDot) {
    return false;
  }
  if (node.affixes !== void 0) {
    const {
      prefix,
      suffix
    } = node.affixes;
    return name.length >= prefix.length + suffix.length && name.startsWith(prefix) && name.endsWith(suffix);
  }
  const {
    tokens
  } = node;
  let t = 0;
  let c = 0;
  let star = -1;
  let resume = 0;
  while (c < name.length) {
    if (tokens[t]?._tag === "Star") {
      star = t++;
      resume = c;
      continue;
    }
    const code = name.codePointAt(c);
    if (t < tokens.length && matchToken(tokens[t], code)) {
      t++;
      c += width(code);
    } else if (star !== -1) {
      t = star + 1;
      resume += width(name.codePointAt(resume));
      c = resume;
    } else {
      return false;
    }
  }
  while (tokens[t]?._tag === "Star") {
    t++;
  }
  return t === tokens.length;
};
var closure = (nodes, states) => {
  for (const state of states) {
    if (nodes[state]._tag === "Globstar") {
      states.add(state + 1);
    }
  }
  return states;
};
var step = (compiled, states, name) => {
  const explicit = /* @__PURE__ */ new Set();
  const viaGlobstar = /* @__PURE__ */ new Set();
  const root = isRoot(name);
  for (const state of states) {
    const node = compiled.nodes[state];
    switch (node._tag) {
      case "Globstar": {
        if (!root && name !== "." && name !== ".." && (compiled.dot || !name.startsWith("."))) {
          viaGlobstar.add(state);
        }
        break;
      }
      case "Literal": {
        if (node.value === name) {
          explicit.add(state + 1);
        }
        break;
      }
      case "Wildcard": {
        if (!root && matchWildcard(node, name, compiled.dot)) {
          explicit.add(state + 1);
        }
        break;
      }
    }
  }
  return {
    explicit: closure(compiled.nodes, explicit),
    globstar: closure(compiled.nodes, viaGlobstar)
  };
};
var union = (step2) => {
  if (step2.globstar.size === 0) {
    return step2.explicit;
  }
  const states = new Set(step2.explicit);
  for (const state of step2.globstar) {
    states.add(state);
  }
  return states;
};
var accepts = (compiled, states, isDirectory) => {
  for (const state of states) {
    const node = compiled.nodes[state];
    if (node._tag === "End" && (isDirectory || !node.directoryOnly)) {
      return true;
    }
  }
  return false;
};
var canDescend = (compiled, states) => {
  for (const state of states) {
    if (compiled.nodes[state]._tag !== "End") {
      return true;
    }
  }
  return false;
};
var stepMasks = (compiled, masks, states, name, root, explicit = false) => {
  let next = !explicit && !root && name !== "." && name !== ".." && (compiled.dot || !name.startsWith(".")) ? states & masks.globstar : 0;
  let segments = states & ~(masks.globstar | masks.end);
  while (segments !== 0) {
    const bit = segments & -segments;
    segments ^= bit;
    const node = compiled.nodes[31 - Math.clz32(bit)];
    if (node._tag === "Literal" ? node.value === name : node._tag === "Wildcard" && !root && matchWildcard(node, name, compiled.dot)) {
      next |= bit << 1;
    }
  }
  return next | (next & masks.globstar) << 1;
};
var literalNames = (compiled, states) => {
  const names = [];
  for (const state of states) {
    const node = compiled.nodes[state];
    if (node._tag === "Literal") {
      names.push(node.value);
    } else if (node._tag !== "End") {
      return void 0;
    }
  }
  return names;
};
var bits = function* (mask) {
  while (mask !== 0) {
    const bit = mask & -mask;
    mask ^= bit;
    yield 31 - Math.clz32(bit);
  }
};
var incremental = (compiled) => {
  const {
    masks
  } = compiled;
  if (masks !== void 0) {
    return {
      initial: masks.initial,
      step: (states, name) => stepMasks(compiled, masks, states, name, false),
      stepExplicit: (states, name) => stepMasks(compiled, masks, states, name, false, true),
      accepts: (states, directory) => (states & (directory ? masks.end : masks.endFile)) !== 0,
      matchesBelow: (states) => (states & ~masks.end) !== 0,
      literals: (states) => literalNames(compiled, bits(states)),
      directory: masks.end !== masks.endFile
    };
  }
  return {
    initial: compiled.initial,
    step: (states, name) => union(step(compiled, states, name)),
    stepExplicit: (states, name) => step(compiled, states, name).explicit,
    accepts: (states, directory) => accepts(compiled, states, directory),
    matchesBelow: (states) => canDescend(compiled, states),
    literals: (states) => literalNames(compiled, states),
    directory: compiled.nodes.some((node) => node._tag === "End" && node.directoryOnly)
  };
};
var pathMatcher = (compiled) => {
  const machine = incremental(compiled);
  const run2 = (path) => {
    let state = machine.initial;
    let empty6 = true;
    for (const name of path.split("/")) {
      if (name !== "" && name !== ".") {
        state = machine.step(state, name);
        empty6 = false;
      }
    }
    return {
      state,
      empty: empty6
    };
  };
  return register({
    match: (path, directory) => {
      const {
        empty: empty6,
        state
      } = run2(path);
      return !empty6 && machine.accepts(state, directory);
    },
    matchesBelow: (directory) => machine.matchesBelow(run2(directory).state)
  }, machine);
};
var isRelativePattern = (pattern) => namesSegments(pattern, false);
var namesSegments = (pattern, absolute) => expandBraces(pattern).every((expanded) => (absolute || !isAbsolute(expanded)) && splitSegments(expanded).every((segment) => {
  const decoded = segment.replace(/\\(.)/gsu, "$1");
  return decoded !== ".." && !decoded.includes("/");
}));
var join2 = (parent, name) => {
  if (parent === "") {
    return name === "" ? "/" : name;
  }
  return parent.endsWith("/") ? parent + name : `${parent}/${name}`;
};
var isMissing = (error) => error.reason._tag === "NotFound" || error.reason._tag === "BadResource";
var isIgnorable = (error) => isMissing(error) || error.reason._tag === "PermissionDenied";
var isNotLink = (error) => isIgnorable(error) || error.reason._tag === "Unknown";
var DIRECTORY_CONCURRENCY = 16;
var byName = /* @__PURE__ */ mapInput(String2, (entry) => entry.name);
var make7 = (fs, filters) => (input, options) => {
  let filter7;
  let absolute;
  try {
    absolute = compileAbsolute(input);
    filter7 = absolute === void 0 ? filters.fromInput(input) : filters.select([filters.include(absolute.matcher)]);
  } catch (error) {
    return die3(error);
  }
  if (absolute === void 0) {
    return walk(fs, filter7, options?.root ?? "");
  }
  const {
    includesRoot,
    root
  } = absolute;
  const paths = map5(walk(fs, filter7, root), map2((path) => join2(root, path)));
  if (!includesRoot) {
    return paths;
  }
  return zipWith2(fs.stat(root).pipe(as2(true), catchIf2(isMissing, () => succeed6(false))), paths, (exists, paths2) => exists ? [root, ...paths2] : paths2);
};
var compileAbsolute = (input) => {
  if (typeof input !== "string" || !isAbsolute(input) || isUnc(input)) {
    return void 0;
  }
  if (!namesSegments(input, true)) {
    throw new Error(`FileSystem.glob patterns must not contain ".." segments or escaped "/": ${input}`);
  }
  const root = input.startsWith("/") ? "/" : input.slice(0, 3);
  const compiled = compile([input], false);
  const states = union(step(compiled, compiled.initial, root === "/" ? "" : root));
  return {
    root,
    matcher: pathMatcher(fromNodes(compiled.nodes, new Set(states), false)),
    includesRoot: accepts(compiled, states, true)
  };
};
var candidatesOf = (belows) => {
  for (const below of belows) {
    if (below.candidates !== void 0) {
      return below.candidates;
    }
  }
  return void 0;
};
var walk = /* @__PURE__ */ fnUntraced2(function* (fs, filter7, root) {
  const evaluators2 = leaves(filter7).map(evaluator);
  const roots = evaluators2.map((evaluator2) => evaluator2.root);
  if (roots.some((below) => below.prune)) {
    return [];
  }
  const needsDirectory = evaluators2.some((evaluator2) => evaluator2.needsDirectory);
  const toFsPath = (relative) => relative === "" ? root === "" ? "." : root : join2(root, relative);
  const probe = (parent, name) => {
    const path = toFsPath(join2(parent, name));
    return fs.stat(path).pipe(map5((info) => info.type), catchReason2("PlatformError", "NotFound", () => fs.readLink(path).pipe(as2("SymbolicLink"), catchIf2(isNotLink, () => succeed6(void 0)))), catchIf2(isMissing, () => succeed6(void 0)), flatMap3((type) => type === "Directory" ? fs.readLink(path).pipe(as2("SymbolicLink"), catchIf2(isNotLink, () => succeed6(type))) : succeed6(type)), map5((type) => type === void 0 ? void 0 : {
      name,
      type
    }));
  };
  const entries = (relative, candidates, named2) => named2 && candidates !== void 0 ? map5(forEach2(new Set(candidates), (name) => probe(relative, name), {
    concurrency: 16
  }), (found2) => ({
    entries: sort(found2.filter(isNotUndefined), byName),
    named: true
  })) : map5(catchIf2(fs.readDirectoryEntries(toFsPath(relative)), named2 ? isMissing : isIgnorable, () => succeed6([])), (listing) => ({
    entries: sort(listing, byName),
    named: false
  }));
  const visit = ({
    name,
    type
  }, parent, states) => {
    const relative = join2(parent, name);
    const step2 = (own, link4) => evaluators2.map((evaluator2, i) => evaluator2.step(states[i], name, own, link4));
    const child = (visits, isDirectory, link4) => {
      const accepted2 = visits.every((visit2) => !visit2.excluded);
      const descend = isDirectory && visits.every((visit2) => !visit2.prune) && (!link4 || visits.some((visit2) => visit2.reached));
      if (!accepted2 && !descend) {
        return void 0;
      }
      return {
        relative,
        accepted: accepted2,
        states: visits.map((visit2) => visit2.state),
        descend,
        candidates: descend ? candidatesOf(visits) : void 0
      };
    };
    if (type === "Directory" || type === "File") {
      return child(step2(type === "Directory", false), type === "Directory", false);
    }
    if (!needsDirectory) {
      const visits = step2(false, false);
      if (visits.some((visit2) => visit2.prune)) {
        return child(visits, false, false);
      }
    }
    const path = toFsPath(relative);
    return fs.stat(path).pipe(map5((info) => info.type === "Directory"), catchIf2(isIgnorable, () => succeed6(false)), flatMap3((isDirectory) => {
      if (!isDirectory) {
        return succeed6(child(step2(false, false), false, false));
      }
      if (type === "SymbolicLink") {
        return succeed6(child(step2(false, true), true, true));
      }
      return fs.readLink(path).pipe(as2(child(step2(false, true), true, true)), catchIf2(isNotLink, () => succeed6(child(step2(true, false), true, false))));
    }));
  };
  let slots = DIRECTORY_CONCURRENCY;
  let finishing = false;
  const failed = makeUnsafe2();
  const fork = (walk2) => walk2.pipe(onError2((cause) => sync2(() => {
    if (!finishing) {
      doneUnsafe(failed, failCause4(cause));
    }
  })), ensuring2(sync2(() => {
    slots++;
  })), forkChild2);
  const directory = fnUntraced2(function* (relative, states, candidates, named2) {
    const listing = yield* entries(relative, candidates, named2);
    const children = [];
    const pending = [];
    for (const entry of listing.entries) {
      const child = visit(entry, relative, states);
      if (isEffect2(child)) {
        const index2 = children.push(void 0) - 1;
        pending.push(map5(child, (child2) => {
          children[index2] = child2;
        }));
      } else {
        children.push(child);
      }
    }
    if (pending.length > 0) {
      yield* all2(pending, {
        concurrency: 16,
        discard: true
      });
    }
    const subtrees = [];
    for (const child of children) {
      if (child?.descend) {
        const walk2 = directory(child.relative, child.states, child.candidates, listing.named);
        if (slots > 0) {
          slots--;
          subtrees.push(join(yield* fork(walk2)));
        } else {
          subtrees.push(succeed6(yield* walk2));
        }
      }
    }
    const out = [];
    let index = 0;
    for (const child of children) {
      if (child === void 0) {
        continue;
      }
      if (child.accepted) {
        out.push(child.relative);
      }
      if (child.descend) {
        for (const path of yield* subtrees[index++]) {
          out.push(path);
        }
      }
    }
    return out;
  });
  return yield* raceFirst2(ensuring2(directory("", evaluators2.map((evaluator2) => evaluator2.initial), candidatesOf(roots), true), sync2(() => {
    finishing = true;
  })), _await(failed));
});

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/PathFilter.js
var PathFilter_exports = {};
__export(PathFilter_exports, {
  concat: () => concat,
  empty: () => empty3,
  exclude: () => exclude,
  excludes: () => excludes,
  fromInput: () => fromInput,
  include: () => include,
  isPathFilter: () => isPathFilter,
  make: () => make8,
  match: () => match5,
  restrict: () => restrict,
  select: () => select
});
var TypeId10 = TypeId9;
var PathFilterProto = {
  [TypeId10]: TypeId10,
  toJSON() {
    return {
      _id: "PathFilter",
      rules: this.rules.map(({
        _tag,
        directoryOnly,
        scope: scope3,
        subtree
      }) => ({
        _tag,
        directoryOnly,
        scope: scope3,
        subtree
      })),
      default: this.default,
      restrictions: this.restrictions.map((restriction) => restriction.toJSON())
    };
  },
  toString() {
    return `PathFilter(${format(this.toJSON())})`;
  },
  [NodeInspectSymbol]() {
    return this.toJSON();
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
};
var isPathFilter = (u) => isFilter(u);
var make8 = (rules) => makeFilter(Array.from(rules), "include", []);
var makeFilter = (rules, defaultResult, restrictions) => {
  const self = Object.create(PathFilterProto);
  self.rules = rules;
  self.default = defaultResult;
  self.restrictions = restrictions;
  return self;
};
var empty3 = /* @__PURE__ */ make8([]);
var fromInput = (input) => {
  if (isPathFilter(input)) {
    return input;
  }
  const items = typeof input === "string" ? [input] : Array.from(input);
  const selects = items.some((item) => typeof item === "string" && !item.startsWith("!"));
  return makeFilter(toRules(items, false), selects ? "exclude" : "include", []);
};
var select = (rules, options) => makeFilter(toRules(typeof rules === "string" ? [rules] : Array.from(rules), options?.dot ?? false), "exclude", []);
var toRules = (items, dot) => items.map((item) => typeof item !== "string" ? item : item.startsWith("!") ? exclude(item.slice(1)) : include(item, {
  dot
}));
var toMatcher = (pattern, dot) => {
  if (typeof pattern !== "string") {
    return pattern;
  }
  if (!isRelativePattern(pattern)) {
    throw new Error(`PathFilter patterns must be relative, without ".." segments or escaped "/": ${pattern}`);
  }
  return pathMatcher(compile([pattern], dot ?? true));
};
var exclude = (pattern, options) => ({
  _tag: "Exclude",
  matcher: toMatcher(pattern, options?.dot),
  directoryOnly: options?.directoryOnly ?? false,
  scope: splitScope(options?.scope ?? ""),
  subtree: options?.subtree ?? "barrier"
});
var include = (pattern, options) => ({
  _tag: "Include",
  matcher: toMatcher(pattern, options?.dot),
  directoryOnly: options?.directoryOnly ?? false,
  scope: splitScope(options?.scope ?? ""),
  subtree: options?.subtree ?? "self"
});
var concat = /* @__PURE__ */ dual(2, (self, that) => {
  const left = fromInput(self);
  const right = fromInput(that);
  if (left.restrictions.length > 0 || right.restrictions.length > 0) {
    throw new Error("PathFilter.concat cannot combine restricted filters; restrict the combined rules instead");
  }
  if (left.default !== right.default) {
    throw new Error(`PathFilter.concat requires filters with the same default, not ${left.default} and ${right.default}`);
  }
  return makeFilter([...left.rules, ...right.rules], left.default, []);
});
var restrict = /* @__PURE__ */ dual(2, (self, by) => {
  const left = fromInput(self);
  const right = fromInput(by);
  const head2 = right.restrictions.length === 0 ? right : makeFilter(right.rules, right.default, []);
  return makeFilter(left.rules, left.default, [...left.restrictions, head2, ...right.restrictions]);
});
var none3 = {
  _tag: "None"
};
var segmentsOf = (path) => {
  const segments = [];
  for (const segment of path.split("/")) {
    if (segment === "..") {
      throw new Error(`PathFilter paths must not contain ".." segments: ${path}`);
    }
    if (segment !== "" && segment !== ".") {
      segments.push(segment);
    }
  }
  return segments;
};
var match5 = /* @__PURE__ */ dual((args2) => isPathFilter(args2[0]), (self, path, options) => {
  const segments = segmentsOf(path);
  const directory = options?.directory ?? false;
  for (let i = self.restrictions.length - 1; i >= 0; i--) {
    const restriction = self.restrictions[i];
    const evaluator2 = evaluator(restriction);
    const decision = evaluate2(evaluator2, segments, directory);
    if (evaluator2.excluded(decision)) {
      return toMatch(restriction, decision);
    }
  }
  return toMatch(self, evaluate2(evaluator(self), segments, directory));
});
var toMatch = (filter7, decision) => {
  if (decision < 0) {
    return none3;
  }
  const rule = filter7.rules[decision];
  return rule._tag === "Exclude" ? {
    _tag: "Exclude",
    rule
  } : {
    _tag: "Include",
    rule
  };
};
var excludes = /* @__PURE__ */ dual((args2) => isPathFilter(args2[0]), (self, path, options) => {
  const segments = segmentsOf(path);
  const directory = options?.directory ?? false;
  return leaves(self).some((leaf) => {
    const evaluator2 = evaluator(leaf);
    return evaluator2.excluded(evaluate2(evaluator2, segments, directory));
  });
});

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/PlatformError.js
var TypeId11 = "~effect/PlatformError";
var BadArgument = class extends (/* @__PURE__ */ TaggedError2("BadArgument")) {
  /**
   * Formats the module, method, and optional description that rejected the argument.
   *
   * **When to use**
   *
   * Use to read the formatted error message for a rejected platform argument.
   *
   * @since 4.0.0
   */
  get message() {
    return `${this.module}.${this.method}${this.description ? `: ${this.description}` : ""}`;
  }
};
var SystemError = class extends Error3 {
  /**
   * Formats the normalized system error tag with operation and path details.
   *
   * **When to use**
   *
   * Use to read the formatted error message for a normalized system failure.
   *
   * @since 4.0.0
   */
  get message() {
    return `${this._tag}: ${this.module}.${this.method}${this.pathOrDescriptor !== void 0 ? ` (${this.pathOrDescriptor})` : ""}${this.description ? `: ${this.description}` : ""}`;
  }
};
var PlatformError = class extends (/* @__PURE__ */ TaggedError2("PlatformError")) {
  constructor(reason) {
    if ("cause" in reason) {
      super({
        reason,
        cause: reason.cause
      });
    } else {
      super({
        reason
      });
    }
  }
  /**
   * Marks this value as a platform error wrapper for runtime guards.
   *
   * **When to use**
   *
   * Use to identify `PlatformError` values through their runtime type marker.
   *
   * @since 4.0.0
   */
  [TypeId11] = TypeId11;
  get message() {
    return this.reason.message;
  }
};
var systemError = (options) => new PlatformError(new SystemError(options));
var badArgument = (options) => new PlatformError(new BadArgument(options));

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Latch.js
var makeUnsafe4 = makeLatchUnsafe;

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/MutableRef.js
var TypeId12 = "~effect/MutableRef";
var MutableRefProto = {
  [TypeId12]: TypeId12,
  ...PipeInspectableProto,
  toJSON() {
    return {
      _id: "MutableRef",
      current: toJson(this.current)
    };
  }
};
var make9 = (value3) => {
  const ref = Object.create(MutableRefProto);
  ref.current = value3;
  return ref;
};
var set = /* @__PURE__ */ dual(2, (self, value3) => {
  self.current = value3;
  return self;
});

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/MutableList.js
var Empty = /* @__PURE__ */ Symbol.for("effect/MutableList/Empty");
var make10 = () => ({
  head: void 0,
  tail: void 0,
  length: 0
});
var compactHead = (self) => {
  const head2 = self.head;
  if (head2.offset >= 1024 && head2 === self.tail && head2.mutable && (head2.array.length - head2.offset) * 8 <= head2.offset) {
    self.head = self.tail = {
      array: head2.array.slice(head2.offset),
      mutable: true,
      offset: 0,
      next: void 0
    };
  }
};
var emptyBucket = () => ({
  array: [],
  mutable: true,
  offset: 0,
  next: void 0
});
var append = (self, message) => {
  if (!self.tail) {
    self.head = self.tail = emptyBucket();
  } else if (!self.tail.mutable) {
    self.tail.next = emptyBucket();
    self.tail = self.tail.next;
  }
  self.tail.array.push(message);
  self.length++;
};
var prepend = (self, message) => {
  self.head = {
    array: [message],
    mutable: true,
    offset: 0,
    next: self.head
  };
  if (!self.tail) self.tail = self.head;
  self.length++;
};
var clear = (self) => {
  self.head = self.tail = void 0;
  self.length = 0;
};
var takeN = (self, n) => {
  n = normalize(n);
  if (n <= 0 || !self.head) return [];
  n = Math.min(n, self.length);
  if (n === self.length && self.head?.offset === 0 && !self.head.next) {
    const array3 = self.head.array;
    clear(self);
    return array3;
  }
  const array2 = new Array(n);
  let index = 0;
  let chunk = self.head;
  while (chunk) {
    while (chunk.offset < chunk.array.length) {
      array2[index++] = chunk.array[chunk.offset];
      if (chunk.mutable) chunk.array[chunk.offset] = void 0;
      chunk.offset++;
      if (index === n) {
        self.head = chunk.offset === chunk.array.length && chunk.next ? chunk.next : chunk;
        self.length -= n;
        if (self.length === 0) clear(self);
        else compactHead(self);
        return array2;
      }
    }
    chunk = chunk.next;
  }
  clear(self);
  return array2;
};
var takeNVoid = (self, n) => {
  n = normalize(n);
  if (n <= 0 || !self.head) return;
  n = Math.min(n, self.length);
  if (n === self.length && self.head?.offset === 0 && !self.head.next) {
    clear(self);
    return;
  }
  let count = 0;
  let chunk = self.head;
  while (chunk) {
    const size = chunk.array.length - chunk.offset;
    if (count + size > n) {
      chunk.offset += n - count;
      self.head = chunk;
      self.length -= n;
      compactHead(self);
      return;
    }
    count += size;
    chunk = chunk.next;
  }
  clear(self);
  return;
};
var takeAll = (self) => takeN(self, self.length);
var take = (self) => {
  if (!self.head) return Empty;
  const message = self.head.array[self.head.offset];
  if (self.head.mutable) self.head.array[self.head.offset] = void 0;
  self.head.offset++;
  self.length--;
  if (self.head.offset === self.head.array.length) {
    if (self.head.next) {
      self.head = self.head.next;
    } else {
      clear(self);
    }
  } else {
    compactHead(self);
  }
  return message;
};
var filter2 = (self, f) => {
  const array2 = [];
  let chunk = self.head;
  let index = 0;
  while (chunk) {
    for (let i = chunk.offset; i < chunk.array.length; i++) {
      if (f(chunk.array[i], index++)) {
        array2.push(chunk.array[i]);
      }
    }
    chunk = chunk.next;
  }
  if (array2.length === 0) {
    clear(self);
    return;
  }
  self.head = self.tail = {
    array: array2,
    mutable: true,
    offset: 0,
    next: void 0
  };
  self.length = array2.length;
};
var remove = (self, value3) => filter2(self, (v) => v !== value3);

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/PubSub.js
var TypeId13 = "~effect/PubSub";
var SubscriptionTypeId = "~effect/PubSub/Subscription";
var make11 = (options) => sync2(() => makePubSubUnsafe(options.atomicPubSub(), /* @__PURE__ */ new Map(), makeUnsafe3(), makeUnsafe4(false), make9(false), options.strategy(), make9(none2())));
var unbounded = (options) => make11({
  atomicPubSub: () => makeAtomicUnbounded(options),
  strategy: () => new DroppingStrategy()
});
var makeAtomicUnbounded = (options) => {
  const replay = options?.replay;
  return new UnboundedPubSub(replay && replay > 0 ? new ReplayBuffer(Math.ceil(replay)) : void 0);
};
var publish = /* @__PURE__ */ dual(2, (self, value3) => suspend2(() => {
  if (self.shutdownFlag.current || isSome2(self.ended.current)) {
    return succeed6(false);
  }
  if (self.pubsub.publish(value3)) {
    self.strategy.completeSubscribersUnsafe(self.pubsub, self.subscribers);
    return succeed6(true);
  }
  return self.strategy.handleSurplus(self.pubsub, self.subscribers, [value3], self.shutdownFlag, self.ended, self);
}));
var subscribe = (self) => uninterruptible2(contextWith2((services) => {
  const localScope = get(services, Scope);
  const scope3 = forkUnsafe2(self.scope);
  const subscription = makeSubscriptionUnsafe(self.pubsub, self.subscribers, self.strategy, self.ended);
  return addFinalizer2(scope3, unsubscribe(subscription)).pipe(andThen2(addFinalizerExit(localScope, (exit3) => close(scope3, exit3))), as2(subscription));
}));
var unsubscribe = (self) => uninterruptible2(withFiber2((state) => {
  set(self.shutdownFlag, true);
  return forEach2(takeAll(self.pollers), (d) => interruptWith(d, state.id), {
    discard: true,
    concurrency: "unbounded"
  }).pipe(tap2(() => sync2(() => {
    self.subscribers.delete(self.subscription);
    self.subscription.unsubscribe();
    self.replayWindow.close();
    self.strategy.onPubSubEmptySpaceUnsafe(self.pubsub, self.subscribers);
  })), when2(self.shutdownHook.open), asVoid2);
}));
var takeAll2 = (self) => suspend2(function loop(value3) {
  if (self.shutdownFlag.current) {
    return interrupt2;
  }
  let as3 = self.pollers.length === 0 ? self.subscription.pollUpTo(Number.POSITIVE_INFINITY) : [];
  if (value3) {
    as3 = value3.concat(as3);
  }
  self.strategy.onPubSubEmptySpaceUnsafe(self.pubsub, self.subscribers);
  if (self.replayWindow.remaining > 0) {
    return succeed6(self.replayWindow.takeAll().concat(as3));
  } else if (!isArrayNonEmpty2(as3)) {
    return flatMap3(pollForItem(self), (item) => loop([item]));
  }
  return succeed6(as3);
});
var pollForItem = (self) => callbackNoSignal((resume) => {
  if (self.shutdownFlag.current) return resume(interrupt2);
  if (isSome2(self.ended.current)) {
    const message = self.pollers.length === 0 ? self.subscription.poll() : Empty;
    if (message !== Empty) {
      self.strategy.onPubSubEmptySpaceUnsafe(self.pubsub, self.subscribers);
      return resume(succeed6(message));
    }
    return resume(succeed6(self.ended.current.value));
  }
  const deferred = makeUnsafe2();
  let set2 = self.subscribers.get(self.subscription);
  if (!set2) {
    set2 = /* @__PURE__ */ new Set();
    self.subscribers.set(self.subscription, set2);
  }
  set2.add(self.pollers);
  append(self.pollers, deferred);
  self.strategy.completePollersUnsafe(self.pubsub, self.subscribers, self.subscription, self.pollers);
  if (deferred.effect) return resume(deferred.effect);
  deferred.resumes = [resume];
  return sync2(() => remove(self.pollers, deferred));
}, self);
var AbsentValue = /* @__PURE__ */ Symbol.for("effect/PubSub/AbsentValue");
var addSubscribers = (subscribers, subscription, pollers) => {
  if (!subscribers.has(subscription)) {
    subscribers.set(subscription, /* @__PURE__ */ new Set());
  }
  const set2 = subscribers.get(subscription);
  set2.add(pollers);
};
var removeSubscribers = (subscribers, subscription, pollers) => {
  if (!subscribers.has(subscription)) {
    return;
  }
  const set2 = subscribers.get(subscription);
  set2.delete(pollers);
  if (set2.size === 0) {
    subscribers.delete(subscription);
  }
};
var makeSubscriptionUnsafe = (pubsub, subscribers, strategy, ended) => new SubscriptionImpl(pubsub, subscribers, pubsub.subscribe(), make10(), makeUnsafe4(false), make9(false), strategy, pubsub.replayWindow(), ended);
var UnboundedPubSub = class {
  publisherHead = {
    value: AbsentValue,
    replayIndex: void 0,
    subscribers: 0,
    next: null
  };
  publisherTail = this.publisherHead;
  publisherIndex = 0;
  subscribersIndex = 0;
  capacity = Number.MAX_SAFE_INTEGER;
  replayBuffer;
  constructor(replayBuffer) {
    this.replayBuffer = replayBuffer;
  }
  replayWindow() {
    return this.replayBuffer ? new ReplayWindowImpl(this.replayBuffer) : emptyReplayWindow;
  }
  isEmpty() {
    return this.publisherHead === this.publisherTail;
  }
  isFull() {
    return false;
  }
  size() {
    return this.publisherIndex - this.subscribersIndex;
  }
  publish(value3) {
    const replayIndex = this.replayBuffer?.offer(value3);
    const subscribers = this.publisherTail.subscribers;
    if (subscribers !== 0) {
      const node = {
        value: value3,
        replayIndex,
        subscribers,
        next: null
      };
      this.publisherTail.next = node;
      this.publisherTail = this.publisherTail.next;
      this.publisherIndex += 1;
    }
    return true;
  }
  publishAll(elements) {
    if (this.publisherTail.subscribers !== 0) {
      for (const a of elements) {
        this.publish(a);
      }
    } else if (this.replayBuffer) {
      this.replayBuffer.offerAll(elements);
    }
    return [];
  }
  slide() {
    if (this.publisherHead !== this.publisherTail) {
      const node = this.publisherHead.next;
      const value3 = node.value;
      this.publisherHead = this.publisherHead.next;
      this.publisherHead.value = AbsentValue;
      this.subscribersIndex += 1;
      this.replayBuffer?.slide(value3, node.replayIndex);
    }
  }
  subscribe() {
    this.publisherTail.subscribers += 1;
    return new UnboundedPubSubSubscription(this, this.publisherTail, this.publisherIndex, false);
  }
};
var UnboundedPubSubSubscription = class {
  self;
  subscriberHead;
  subscriberIndex;
  unsubscribed;
  constructor(self, subscriberHead, subscriberIndex, unsubscribed) {
    this.self = self;
    this.subscriberHead = subscriberHead;
    this.subscriberIndex = subscriberIndex;
    this.unsubscribed = unsubscribed;
  }
  isEmpty() {
    if (this.unsubscribed) {
      return true;
    }
    let empty6 = true;
    let loop = true;
    while (loop) {
      if (this.subscriberHead === this.self.publisherTail) {
        loop = false;
      } else {
        if (this.subscriberHead.next.value !== AbsentValue) {
          empty6 = false;
          loop = false;
        } else {
          this.subscriberHead = this.subscriberHead.next;
          this.subscriberIndex += 1;
        }
      }
    }
    return empty6;
  }
  size() {
    if (this.unsubscribed) {
      return 0;
    }
    return this.self.publisherIndex - Math.max(this.subscriberIndex, this.self.subscribersIndex);
  }
  poll() {
    if (this.unsubscribed) {
      return Empty;
    }
    let loop = true;
    let polled = Empty;
    while (loop) {
      if (this.subscriberHead === this.self.publisherTail) {
        loop = false;
      } else {
        const elem = this.subscriberHead.next.value;
        if (elem !== AbsentValue) {
          polled = elem;
          this.subscriberHead.subscribers -= 1;
          if (this.subscriberHead.subscribers === 0) {
            this.self.publisherHead = this.self.publisherHead.next;
            this.self.publisherHead.value = AbsentValue;
            this.self.subscribersIndex += 1;
          }
          loop = false;
        }
        this.subscriberHead = this.subscriberHead.next;
        this.subscriberIndex += 1;
      }
    }
    return polled;
  }
  pollUpTo(n) {
    n = normalize(n);
    const builder = [];
    let i = 0;
    while (i !== n) {
      const a = this.poll();
      if (a === Empty) {
        i = n;
      } else {
        builder.push(a);
        i += 1;
      }
    }
    return builder;
  }
  unsubscribe() {
    if (!this.unsubscribed) {
      this.unsubscribed = true;
      this.self.publisherTail.subscribers -= 1;
      while (this.subscriberHead !== this.self.publisherTail) {
        if (this.subscriberHead.next.value !== AbsentValue) {
          this.subscriberHead.subscribers -= 1;
          if (this.subscriberHead.subscribers === 0) {
            this.self.publisherHead = this.self.publisherHead.next;
            this.self.publisherHead.value = AbsentValue;
            this.self.subscribersIndex += 1;
          }
        }
        this.subscriberHead = this.subscriberHead.next;
      }
    }
  }
};
var SubscriptionImpl = class {
  [SubscriptionTypeId] = {
    _A: identity
  };
  pubsub;
  subscribers;
  subscription;
  pollers;
  shutdownHook;
  shutdownFlag;
  strategy;
  replayWindow;
  ended;
  constructor(pubsub, subscribers, subscription, pollers, shutdownHook, shutdownFlag, strategy, replayWindow, ended) {
    this.pubsub = pubsub;
    this.subscribers = subscribers;
    this.subscription = subscription;
    this.pollers = pollers;
    this.shutdownHook = shutdownHook;
    this.shutdownFlag = shutdownFlag;
    this.strategy = strategy;
    this.replayWindow = replayWindow;
    this.ended = ended;
  }
  pipe() {
    return pipeArguments(this, arguments);
  }
};
var PubSubImpl = class {
  [TypeId13] = {
    _A: identity
  };
  pubsub;
  subscribers;
  scope;
  shutdownHook;
  shutdownFlag;
  strategy;
  ended;
  constructor(pubsub, subscribers, scope3, shutdownHook, shutdownFlag, strategy, ended) {
    this.pubsub = pubsub;
    this.subscribers = subscribers;
    this.scope = scope3;
    this.shutdownHook = shutdownHook;
    this.shutdownFlag = shutdownFlag;
    this.strategy = strategy;
    this.ended = ended;
  }
  pipe() {
    return pipeArguments(this, arguments);
  }
};
var makePubSubUnsafe = (pubsub, subscribers, scope3, shutdownHook, shutdownFlag, strategy, ended) => new PubSubImpl(pubsub, subscribers, scope3, shutdownHook, shutdownFlag, strategy, ended);
var DroppingStrategy = class {
  get shutdown() {
    return void_3;
  }
  handleSurplus(_pubsub, _subscribers, _elements, _isShutdown) {
    return succeed6(false);
  }
  onPubSubEmptySpaceUnsafe(_pubsub, _subscribers) {
  }
  completePollersUnsafe(pubsub, subscribers, subscription, pollers) {
    return strategyCompletePollersUnsafe(this, pubsub, subscribers, subscription, pollers);
  }
  completeSubscribersUnsafe(pubsub, subscribers) {
    return strategyCompleteSubscribersUnsafe(this, pubsub, subscribers);
  }
};
var strategyCompletePollersUnsafe = (strategy, pubsub, subscribers, subscription, pollers) => {
  let keepPolling = true;
  while (keepPolling && !subscription.isEmpty()) {
    const poller = take(pollers);
    if (poller === Empty) {
      removeSubscribers(subscribers, subscription, pollers);
      if (pollers.length === 0) {
        keepPolling = false;
      } else {
        addSubscribers(subscribers, subscription, pollers);
      }
    } else {
      const pollResult = subscription.poll();
      if (pollResult === Empty) {
        prepend(pollers, poller);
      } else {
        doneUnsafe(poller, succeed5(pollResult));
        strategy.onPubSubEmptySpaceUnsafe(pubsub, subscribers);
      }
    }
  }
};
var strategyCompleteSubscribersUnsafe = (strategy, pubsub, subscribers) => {
  for (const [subscription, pollersSet] of subscribers) {
    for (const pollers of pollersSet) {
      strategy.completePollersUnsafe(pubsub, subscribers, subscription, pollers);
    }
  }
};
var ReplayBuffer = class {
  capacity;
  head = {
    value: AbsentValue,
    index: 0,
    next: null
  };
  tail = this.head;
  slideValues = [];
  size = 0;
  index = 0;
  publisherIndex = 0;
  constructor(capacity) {
    this.capacity = capacity;
  }
  slide(value3, publisherIndex) {
    this.slideValues[this.index % this.capacity] = {
      value: value3,
      index: publisherIndex
    };
    this.index++;
  }
  offer(a) {
    const index = this.publisherIndex++;
    this.tail.value = a;
    this.tail.index = index;
    this.tail.next = {
      value: AbsentValue,
      index: 0,
      next: null
    };
    this.tail = this.tail.next;
    if (this.size === this.capacity) {
      const dropped = this.head;
      this.head = dropped.next;
      dropped.next = null;
      dropped.value = AbsentValue;
    } else {
      this.size += 1;
    }
    return index;
  }
  offerAll(as3) {
    for (const a of as3) {
      this.offer(a);
    }
  }
};
var ReplayWindowImpl = class {
  buffer;
  values;
  index = 0;
  remaining;
  slideIndex;
  newestIndex = -1;
  constructor(buffer2) {
    this.buffer = buffer2;
    this.remaining = buffer2.size;
    this.slideIndex = buffer2.index;
    this.values = new Array(this.remaining);
    let node = buffer2.head;
    for (let i = 0; i < this.remaining; i++) {
      this.values[i] = node.value;
      this.newestIndex = node.index;
      node = node.next;
    }
  }
  close() {
    this.values.length = 0;
    this.remaining = 0;
  }
  sync() {
    const slides = this.buffer.index - this.slideIndex;
    if (slides === 0 || this.remaining === 0) {
      return;
    }
    const count = Math.min(slides, this.buffer.capacity);
    const start = this.buffer.index - count;
    for (let i = 0; i < count; i++) {
      const entry = this.buffer.slideValues[(start + i) % this.buffer.capacity];
      if (entry.index > this.newestIndex) {
        this.index = (this.index + 1) % this.values.length;
        this.values[(this.index + this.remaining - 1) % this.values.length] = entry.value;
        this.newestIndex = entry.index;
      }
    }
    this.slideIndex = this.buffer.index;
  }
  take() {
    if (this.remaining === 0) {
      return void 0;
    }
    this.sync();
    const value3 = this.values[this.index];
    this.values[this.index] = AbsentValue;
    this.index = (this.index + 1) % this.values.length;
    this.remaining--;
    if (this.remaining === 0) {
      this.close();
    }
    return value3;
  }
  takeN(n) {
    n = normalize(n);
    const len = Math.min(n, this.remaining);
    const items = new Array(len);
    for (let i = 0; i < len; i++) {
      items[i] = this.take();
    }
    return items;
  }
  takeAll() {
    return this.takeN(this.remaining);
  }
};
var emptyReplayWindow = {
  remaining: 0,
  take: () => void 0,
  takeN: () => [],
  takeAll: () => [],
  close: () => void 0
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Queue.js
var TypeId14 = "~effect/Queue";
var EnqueueTypeId = "~effect/Queue/Enqueue";
var DequeueTypeId = "~effect/Queue/Dequeue";
var variance = {
  _A: identity,
  _E: identity
};
var QueueProto = {
  [TypeId14]: variance,
  [EnqueueTypeId]: variance,
  [DequeueTypeId]: variance,
  ...PipeInspectableProto,
  toJSON() {
    return {
      _id: "effect/Queue",
      state: this.state._tag,
      size: sizeUnsafe(this)
    };
  }
};
var make12 = (options) => withFiber((fiber2) => {
  const self = Object.create(QueueProto);
  self.dispatcher = fiber2.currentDispatcher;
  self.capacity = options?.capacity ?? Number.POSITIVE_INFINITY;
  self.strategy = options?.strategy ?? "suspend";
  self.messages = make10();
  self.scheduleRunning = false;
  self.state = {
    _tag: "Open",
    takers: /* @__PURE__ */ new Set(),
    offers: /* @__PURE__ */ new Set(),
    awaiters: /* @__PURE__ */ new Set()
  };
  return succeed3(self);
});
var bounded = (capacity) => make12({
  capacity
});
var sliding = (capacity) => make12({
  capacity,
  strategy: "sliding"
});
var offer = /* @__PURE__ */ dual(2, (self, message) => (
  // A suspending queue goes straight to the wait, whose registration makes
  // the offer: it resumes at once unless the queue is open and full.
  self.strategy === "suspend" ? offerOrWait(self, message) : suspend(() => offerUnsafe(self, message) ? exitTrue : exitFalse)
));
var offerUnsafe = (self, message) => {
  if (self.state._tag !== "Open") {
    return false;
  } else if (self.messages.length >= self.capacity) {
    if (self.capacity <= 0 && self.state.takers.size > (self.strategy === "sliding" ? 0 : self.messages.length)) {
      append(self.messages, message);
      if (self.strategy === "sliding") {
        takeNVoid(self.messages, self.messages.length - self.state.takers.size);
      }
      releaseTakers(self);
      return true;
    } else if (self.strategy === "sliding") {
      if (self.capacity > 0) {
        take(self.messages);
        append(self.messages, message);
      }
      return true;
    }
    return false;
  }
  append(self.messages, message);
  scheduleReleaseTaker(self);
  return true;
};
var failCause5 = /* @__PURE__ */ dual(2, (self, cause) => sync(() => failCauseUnsafe(self, cause)));
var failCauseUnsafe = (self, cause) => {
  if (self.state._tag !== "Open") {
    return false;
  }
  const exit3 = exitFailCause(cause);
  const fail11 = exitZipRight(exit3, exitFailDone);
  if (self.state.offers.size === 0 && self.messages.length === 0) {
    finalize(self, fail11);
    return true;
  }
  self.state = {
    ...self.state,
    _tag: "Closing",
    exit: fail11
  };
  scheduleReleaseTaker(self);
  return true;
};
var endUnsafe = (self) => failCauseUnsafe(self, causeFail(Done()));
var shutdown = (self) => sync(() => shutdownUnsafe(self));
var shutdownUnsafe = (self) => {
  if (self.state._tag === "Done") {
    return false;
  }
  clear(self.messages);
  const offers = self.state.offers;
  finalize(self, self.state._tag === "Open" ? exitInterrupt2 : self.state.exit);
  for (const entry of offers) {
    resumeUnoffered(entry);
  }
  return true;
};
var takeAll3 = (self) => takeBetween(self, 1, Number.POSITIVE_INFINITY);
var takeBetween = /* @__PURE__ */ dual(3, (self, min3, max3) => {
  min3 = normalize(min3);
  max3 = normalize(max3);
  return suspendTake(() => takeBetweenUnsafe(self, min3, max3) ?? andThen(awaitTake(self, () => canTake(self, min3)), takeBetween(self, min3, max3)));
});
var take2 = /* @__PURE__ */ makePrimitive({
  // Holds the queue itself, so a take allocates no closure. Like
  // `suspendTake`, it delivers an available message in the same fiber step.
  op: "QueueTake",
  [evaluate](fiber2) {
    const self = this[args];
    const exit3 = takeUnsafe(self);
    return exit3 !== void 0 ? exit3[evaluate](fiber2) : andThen(awaitTake(self, () => canTake(self, 1)), take2(self));
  }
});
var poll = (self) => suspendTake(() => {
  const result2 = takeUnsafe(self);
  if (result2 === void 0) {
    return succeed3(none2());
  }
  if (result2._tag === "Success") {
    return succeed3(some2(result2.value));
  }
  return succeed3(none2());
});
var takeUnsafe = (self) => {
  if (self.state._tag === "Done") {
    return self.state.exit;
  }
  if (self.messages.length > 0) {
    const message = take(self.messages);
    releaseCapacity(self);
    return exitSucceed(message);
  } else if (self.capacity <= 0 && self.state.offers.size > 0) {
    const message = takeOfferUnsafe(self.state.offers);
    releaseCapacity(self);
    return exitSucceed(message);
  }
  return void 0;
};
var sizeUnsafe = (self) => self.state._tag === "Done" ? 0 : self.messages.length;
var exitFalse = /* @__PURE__ */ exitSucceed(false);
var exitTrue = /* @__PURE__ */ exitSucceed(true);
var exitFailDone = /* @__PURE__ */ exitFail(/* @__PURE__ */ Done());
var exitInterrupt2 = /* @__PURE__ */ exitInterrupt();
var releaseTakers = (self) => {
  if (self.state._tag === "Done" || self.state.takers.size === 0) {
    return;
  }
  for (const taker of self.state.takers) {
    if (!taker.ready()) continue;
    self.state.takers.delete(taker);
    taker.resume(exitVoid);
    if (self.messages.length === 0) {
      break;
    }
  }
};
var scheduleReleaseTaker = (self) => {
  if (self.scheduleRunning || self.state._tag === "Done" || self.state.takers.size === 0) {
    return;
  }
  self.scheduleRunning = true;
  self.dispatcher.scheduleTask(() => {
    self.scheduleRunning = false;
    releaseTakers(self);
  }, 0);
};
var takeBetweenUnsafe = (self, min3, max3) => {
  if (self.state._tag === "Done") {
    return self.state.exit;
  } else if (max3 <= 0 || min3 <= 0) {
    return exitSucceed([]);
  } else if (!canTake(self, min3)) {
    return void 0;
  }
  const messages = self.messages.length > 0 ? takeN(self.messages, max3) : [takeOfferUnsafe(self.state.offers)];
  releaseCapacity(self);
  return exitSucceed(messages);
};
var suspendTake = /* @__PURE__ */ makePrimitive({
  op: "QueueTake",
  [evaluate](fiber2) {
    const effect2 = this[args]();
    return isExit(effect2) ? effect2[evaluate](fiber2) : effect2;
  }
});
var canTake = (self, min3) => self.messages.length >= (self.state._tag === "Closing" ? 1 : Math.min(min3, self.capacity || 1)) || self.capacity <= 0 && self.state._tag !== "Done" && self.state.offers.size > 0;
var awaitTake = (self, ready) => callbackNoSignal((resume) => {
  if (self.state._tag === "Done") return resume(self.state.exit);
  if (ready()) return resume(exitVoid);
  const taker = {
    ready,
    resume
  };
  self.state.takers.add(taker);
  return sync(() => {
    if (self.state._tag !== "Done") self.state.takers.delete(taker);
  });
}, self);
var offerOrWait = (self, message) => callbackNoSignal((resume) => offerUnsafe(self, message) ? resume(exitTrue) : waitToOffer(self, {
  _tag: "Single",
  message,
  resume
}), self);
var waitToOffer = (self, entry) => {
  if (self.state._tag !== "Open") return resumeUnoffered(entry);
  const offers = self.state.offers;
  offers.add(entry);
  return sync(() => {
    if (self.state._tag === "Done") return;
    offers.delete(entry);
    if (self.state._tag === "Closing" && offers.size === 0 && self.messages.length === 0) {
      finalize(self, self.state.exit);
    }
  });
};
var resumeUnoffered = (entry) => entry._tag === "Single" ? entry.resume(exitFalse) : entry.resume(exitSucceed(entry.remaining.slice(entry.offset)));
var takeOfferUnsafe = (offers) => {
  const entry = offers.values().next().value;
  if (entry._tag === "Single") {
    offers.delete(entry);
    entry.resume(exitTrue);
    return entry.message;
  }
  const message = entry.remaining[entry.offset++];
  if (entry.offset === entry.remaining.length) {
    offers.delete(entry);
    entry.resume(exitSucceed([]));
  }
  return message;
};
var releaseCapacity = (self) => {
  if (self.state._tag === "Done") {
    return isDoneCause(self.state.exit.cause);
  } else if (self.state.offers.size === 0) {
    if (self.state._tag === "Closing" && self.messages.length === 0) {
      finalize(self, self.state.exit, true);
      return isDoneCause(self.state.exit.cause);
    }
    return false;
  }
  for (const entry of self.state.offers) {
    let n = self.capacity - self.messages.length;
    if (n <= 0) break;
    else if (entry._tag === "Single") {
      append(self.messages, entry.message);
      self.state.offers.delete(entry);
      entry.resume(exitTrue);
    } else {
      for (; entry.offset < entry.remaining.length; entry.offset++) {
        if (n === 0) return false;
        append(self.messages, entry.remaining[entry.offset]);
        n--;
      }
      self.state.offers.delete(entry);
      entry.resume(exitSucceed([]));
    }
    const state = self.state;
    if (state._tag === "Done") {
      return isDoneCause(state.exit.cause);
    }
  }
  return false;
};
var finalize = (self, exit3, deferNotify = false) => {
  if (self.state._tag === "Done") {
    return;
  }
  const openState = self.state;
  self.state = {
    _tag: "Done",
    exit: exit3
  };
  if (openState.takers.size === 0 && openState.awaiters.size === 0) return;
  const notify = () => {
    for (const taker of openState.takers) {
      taker.resume(exit3);
    }
    openState.takers.clear();
    for (const awaiter of openState.awaiters) {
      awaiter(exit3);
    }
    openState.awaiters.clear();
  };
  if (deferNotify) self.dispatcher.scheduleTask(notify, 0);
  else notify();
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Semaphore.js
var makeUnsafe5 = (permits) => new SemaphoreImpl(permits);
var firstAvailableWaiter = (self) => {
  if (self.free < self.waiterPermitsLowerBound) return void 0;
  for (const waiter of self.waiters) {
    if (waiter.permits <= self.free) return waiter;
  }
};
var takePermits = (self, n, onAcquire, restore = identity, spanName, options) => withFiber((fiber2) => {
  if (self.free >= n && firstAvailableWaiter(self) === void 0) {
    self.taken += n;
    return onAcquire(fiber2);
  }
  const span = spanName === void 0 ? void 0 : makeSpanUnsafe(fiber2, spanName, options);
  const waiter = {
    permits: n,
    resume: void 0
  };
  const remove3 = (exit3) => {
    if (self.waiters.delete(waiter)) {
      if (self.waiters.size === 0) self.waiterPermitsLowerBound = Infinity;
      self.releaseUnsafe(fiber2, 0);
      if (span) {
        endSpanUnsafe(span, exit3, fiber2.getRef(ClockRef), fiber2.getRef(TracerTimingEnabled));
      }
    }
    return void 0;
  };
  self.waiters.add(waiter);
  if (n < self.waiterPermitsLowerBound) self.waiterPermitsLowerBound = n;
  onExitUnsafe(fiber2, remove3);
  const wait = restore(callbackNoSignal((resume) => {
    if (firstAvailableWaiter(self) === waiter) {
      resume(void_);
    } else {
      waiter.resume = resume;
    }
  }, self));
  const claim = withFiber(() => {
    if (firstAvailableWaiter(self) !== waiter) return loop;
    self.taken += n;
    const acquired = onAcquire(fiber2);
    remove3(exitVoid);
    return acquired;
  });
  const loop = flatMap2(wait, () => claim);
  return loop;
});
var TypeId15 = "~effect/Semaphore";
var withPermitsImpl = (self, n, spanName, options) => (effect2) => uninterruptibleMask((restore) => takePermits(self, n, (fiber2) => {
  onExitUnsafe(fiber2, () => {
    self.releaseUnsafe(fiber2, n);
    return void 0;
  });
  return restore(effect2);
}, restore, spanName, options));
var SemaphoreImpl = class {
  [TypeId15] = TypeId15;
  waiters = /* @__PURE__ */ new Set();
  // A lower bound on the permits of queued requests. Removals leave it stale
  // until the queue empties, which only costs extra scanning.
  waiterPermitsLowerBound = Infinity;
  taken = 0;
  permits;
  constructor(permits) {
    this.permits = permits;
  }
  get free() {
    return this.permits - this.taken;
  }
  take(n) {
    return takePermits(this, n, () => succeed3(n));
  }
  takeScoped(n) {
    return uninterruptibleMask((restore) => flatMap2(scope, (scope3) => takePermits(this, n, () => scopeAddFinalizer(scope3, this.release(n)), restore)));
  }
  takeIfAvailable(n) {
    return suspend(() => {
      if (this.free < n) return succeed3(false);
      this.taken += n;
      return succeed3(true);
    });
  }
  releaseUnsafe(fiber2, n) {
    this.taken -= n;
    if (this.waiters.size > 0) {
      fiber2.currentDispatcher.scheduleTask(() => {
        let remaining = this.free;
        const woken = [];
        for (const waiter of this.waiters) {
          if (remaining < this.waiterPermitsLowerBound) break;
          if (waiter.permits > remaining) continue;
          remaining -= waiter.permits;
          woken.push(waiter);
        }
        for (const waiter of woken) {
          if (!this.waiters.has(waiter)) continue;
          const resume = waiter.resume;
          waiter.resume = void 0;
          resume?.(void_);
        }
      }, 0);
    }
    return this.free;
  }
  resize(permits) {
    return withFiber((fiber2) => {
      this.permits = permits;
      if (this.free < 0) return void_;
      this.releaseUnsafe(fiber2, 0);
      return void_;
    });
  }
  release(n) {
    return withFiber((fiber2) => succeed3(this.releaseUnsafe(fiber2, n)));
  }
  get releaseAll() {
    return withFiber((fiber2) => succeed3(this.releaseUnsafe(fiber2, this.taken)));
  }
  withPermits(n) {
    return withPermitsImpl(this, n);
  }
  withPermit = /* @__PURE__ */ this.withPermits(1);
  withPermitsIfAvailable(n) {
    return (self) => uninterruptibleMask((restore) => {
      if (this.free < n) return succeedNone;
      this.taken += n;
      return onExitPrimitive(restore(asSome(self)), () => {
        this.releaseUnsafe(getCurrentFiber(), n);
        return void 0;
      }, true);
    });
  }
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Channel.js
var TypeId16 = "~effect/Channel";
var isChannel = (u) => hasProperty2(u, TypeId16);
var ChannelProto = {
  [TypeId16]: {
    _Env: identity,
    _InErr: identity,
    _InElem: identity,
    _OutErr: identity,
    _OutElem: identity
  },
  pipe() {
    return pipeArguments(this, arguments);
  }
};
var fromTransform = (transform3) => {
  const self = Object.create(ChannelProto);
  self.transform = (upstream, scope3) => catchCause2(transform3(upstream, scope3), (cause) => succeed6(failCause4(cause)));
  return self;
};
var transformPull = (self, f) => fromTransform((upstream, scope3) => flatMap3(toTransform(self)(upstream, scope3), (pull) => f(pull, scope3)));
var fromPull = (effect2) => fromTransform((_, __) => effect2);
var fromTransformBracket = (f) => fromTransform(fnUntraced2(function* (upstream, scope3) {
  const closableScope = forkUnsafe2(scope3);
  const onCause = (cause) => close(closableScope, doneExitFromCause(cause));
  const pull = yield* onError2(f(upstream, scope3, closableScope), onCause);
  return onError2(pull, onCause);
}));
var toTransform = (channel2) => channel2.transform;
var asyncQueue = (scope3, f, options) => make12({
  capacity: options?.bufferSize,
  strategy: options?.strategy
}).pipe(tap2((queue) => addFinalizer2(scope3, shutdown(queue))), tap2((queue) => provide(f(queue), scope3).pipe(catchCause2((cause) => failCause5(queue, cause)), forkIn2(scope3, {
  startImmediately: true
}))));
var callbackArray = (f, options) => fromTransform((_, scope3) => map5(asyncQueue(scope3, f, options), takeAll3));
var suspend3 = (evaluate3) => fromTransform((upstream, scope3) => suspend2(() => toTransform(evaluate3())(upstream, scope3)));
var empty4 = /* @__PURE__ */ fromPull(/* @__PURE__ */ succeed6(/* @__PURE__ */ done3()));
var fail8 = (error) => fromPull(succeed6(fail7(error)));
var fromEffectDrain = (effect2) => fromPull(flatMap3(effect2, () => done3()));
var fromSubscriptionArray = (subscription) => fromPull(succeed6(onInterrupt2(takeAll2(subscription), () => done3())));
var fromPubSubArray = (pubsub) => unwrap(map5(subscribe(pubsub), fromSubscriptionArray));
var map6 = /* @__PURE__ */ dual(2, (self, f) => transformPull(self, (pull) => sync2(() => {
  let i = 0;
  return map5(pull, (o) => f(o, i++));
})));
var mapDone = /* @__PURE__ */ dual(2, (self, f) => mapDoneEffect(self, (o) => succeed6(f(o))));
var mapDoneEffect = /* @__PURE__ */ dual(2, (self, f) => transformPull(self, (pull) => succeed6(catchDone(pull, (done4) => flatMap3(f(done4), done3)))));
var concurrencyIsSequential = (concurrency) => concurrency === void 0 || concurrency !== "unbounded" && concurrency <= 1;
var mapEffect = /* @__PURE__ */ dual((args2) => isChannel(args2[0]), (self, f, options) => concurrencyIsSequential(options?.concurrency) ? mapEffectSequential(self, f) : mapEffectConcurrent(self, f, options));
var mapEffectSequential = (self, f) => fromTransform((upstream, scope3) => {
  let i = 0;
  return map5(toTransform(self)(upstream, scope3), flatMap3((o) => f(o, i++)));
});
var mapEffectConcurrent = (self, f, options) => fromTransformBracket(fnUntraced2(function* (upstream, scope3, forkedScope) {
  let i = 0;
  const pull = yield* toTransform(self)(upstream, scope3);
  const concurrencyN = options.concurrency === "unbounded" ? Number.MAX_SAFE_INTEGER : Math.min(options.concurrency, Number.MAX_SAFE_INTEGER);
  const queue = yield* bounded(0);
  yield* addFinalizer2(forkedScope, shutdown(queue));
  const runFork3 = runForkWith2(yield* context2());
  const trackFiber = runIn(forkedScope);
  if (options.unordered) {
    const semaphore = makeUnsafe5(concurrencyN);
    const release2 = constant(semaphore.release(1));
    const handle = matchCauseEffect2({
      onFailure: (cause) => flatMap3(failCause5(queue, cause), release2),
      onSuccess: (value3) => flatMap3(offer(queue, value3), release2)
    });
    yield* semaphore.take(1).pipe(flatMap3(() => pull), flatMap3((value3) => {
      const index = i++;
      trackFiber(runFork3(handle(suspend2(() => f(value3, index)))));
      return void_3;
    }), forever3({
      disableYield: true
    }), catchCause2((cause) => semaphore.withPermits(concurrencyN - 1)(failCause5(queue, cause))), forkIn2(forkedScope));
  } else {
    const effects = yield* bounded(concurrencyN - 2);
    yield* addFinalizer2(forkedScope, shutdown(effects));
    yield* take2(effects).pipe(flatten3, flatMap3((value3) => offer(queue, value3)), forever3({
      disableYield: true
    }), catchCause2((cause) => failCause5(queue, cause)), forkIn2(forkedScope));
    let errorCause;
    const onExit4 = (exit3) => {
      if (exit3._tag === "Success") return;
      errorCause = exit3.cause;
      failCauseUnsafe(queue, exit3.cause);
    };
    yield* pull.pipe(flatMap3((value3) => {
      if (errorCause) return failCause4(errorCause);
      const index = i++;
      const fiber2 = runFork3(suspend2(() => f(value3, index)));
      trackFiber(fiber2);
      fiber2.addObserver(onExit4);
      return offer(effects, join(fiber2));
    }), forever3({
      disableYield: true
    }), catchCause2((cause) => offer(effects, failCause3(cause)).pipe(andThen2(failCause5(effects, cause)))), forkIn2(forkedScope));
  }
  return take2(queue);
}));
var flattenArray = (self) => transformPull(self, (pull) => {
  let array2;
  let index = 0;
  const pump = suspend2(function loop() {
    if (array2 === void 0) {
      return flatMap3(pull, (array_) => {
        switch (array_.length) {
          case 0:
            return loop();
          case 1:
            return succeed6(array_[0]);
          default: {
            array2 = array_;
            return succeed6(array_[index++]);
          }
        }
      });
    }
    const next = array2[index++];
    if (index >= array2.length) {
      array2 = void 0;
      index = 0;
    }
    return succeed6(next);
  });
  return succeed6(pump);
});
var filterArray = /* @__PURE__ */ dual(2, (self, predicate) => transformPull(self, (pull) => succeed6(flatMap3(pull, function loop(arr) {
  const passes = [];
  for (let i = 0; i < arr.length; i++) {
    if (predicate(arr[i])) {
      passes.push(arr[i]);
    }
  }
  return isReadonlyArrayNonEmpty(passes) ? succeed6(passes) : flatMap3(pull, loop);
}))));
var tapError3 = /* @__PURE__ */ dual(2, (self, f) => transformPull(self, (pull) => succeed6(tapError2(pull, (err) => isDone2(err) ? void_3 : asVoid2(f(err))))));
var merge2 = /* @__PURE__ */ dual((args2) => isChannel(args2[0]) && isChannel(args2[1]), (left, right, options) => fromTransformBracket(fnUntraced2(function* (upstream, _scope, forkedScope) {
  const strategy = options?.haltStrategy ?? "both";
  const queue = yield* bounded(0);
  yield* addFinalizer2(forkedScope, shutdown(queue));
  let done4 = 0;
  function onExit4(side, cause) {
    done4++;
    if (!isDoneCause(cause)) {
      return failCause5(queue, cause);
    }
    switch (strategy) {
      case "both": {
        return done4 === 2 ? failCause5(queue, cause) : void_3;
      }
      case "left":
      case "right": {
        return side === strategy ? failCause5(queue, cause) : void_3;
      }
      case "either": {
        return failCause5(queue, cause);
      }
    }
  }
  const runSide = (side, channel2, scope3) => toTransform(channel2)(upstream, scope3).pipe(flatMap3((pull) => pull.pipe(flatMap3((value3) => offer(queue, value3)), forever3)), onError2((cause) => onExitPrimitive2(doneExitFromCause(cause), (exit3) => close(scope3, exit3)).pipe(matchCauseEffect2({
    onFailure: (cause2) => onExit4(side, cause2),
    onSuccess: () => onExit4(side, cause)
  }))), forkIn2(forkedScope, {
    startImmediately: true
  }));
  yield* runSide("left", left, forkUnsafe2(forkedScope));
  yield* runSide("right", right, forkUnsafe2(forkedScope));
  return take2(queue);
})));
var mergeEffect = /* @__PURE__ */ dual(2, (self, effect2) => merge2(self, fromEffectDrain(effect2), {
  haltStrategy: "left"
}));
var splitLines = () => fromTransform((upstream, _scope) => sync2(() => {
  let stringBuilder = "";
  let midCRLF = false;
  let done4 = none2();
  function splitLinesArray(chunk) {
    const chunkBuilder = [];
    function pushLine(segment) {
      if (stringBuilder.length === 0) {
        chunkBuilder.push(segment);
      } else {
        chunkBuilder.push(stringBuilder + segment);
        stringBuilder = "";
      }
    }
    for (let i = 0; i < chunk.length; i++) {
      const str = chunk[i];
      if (str.length !== 0) {
        let from = 0;
        let indexOfCR = str.indexOf("\r");
        let indexOfLF = str.indexOf("\n");
        if (midCRLF) {
          if (indexOfLF === 0) {
            from = 1;
            indexOfLF = str.indexOf("\n", from);
          }
          midCRLF = false;
        }
        while (indexOfCR !== -1 || indexOfLF !== -1) {
          if (indexOfCR === -1 || indexOfLF !== -1 && indexOfLF < indexOfCR) {
            pushLine(str.substring(from, indexOfLF));
            from = indexOfLF + 1;
            indexOfLF = str.indexOf("\n", from);
          } else {
            pushLine(str.substring(from, indexOfCR));
            if (str.length === indexOfCR + 1) {
              midCRLF = true;
              from = str.length;
              indexOfCR = -1;
            } else {
              from = indexOfCR + (indexOfLF === indexOfCR + 1 ? 2 : 1);
              indexOfCR = str.indexOf("\r", from);
              indexOfLF = str.indexOf("\n", from);
            }
          }
        }
        stringBuilder = stringBuilder + str.substring(from);
      }
    }
    return isReadonlyArrayNonEmpty(chunkBuilder) ? chunkBuilder : null;
  }
  const pullOrFlush = suspend2(() => {
    if (done4._tag === "Some") {
      return done3(done4.value);
    }
    return matchEffect2(upstream, {
      onSuccess: loop,
      onFailure: failCause4,
      onDone: (leftover) => {
        done4 = some2(leftover);
        if (stringBuilder.length > 0) {
          const last = stringBuilder;
          stringBuilder = "";
          midCRLF = false;
          return succeed6([last]);
        }
        return done3(leftover);
      }
    });
  });
  function loop(chunk) {
    const lines = splitLinesArray(chunk);
    return lines !== null ? succeed6(lines) : pullOrFlush;
  }
  return pullOrFlush;
}));
var decodeText = (encoding, options) => fromTransform((upstream, _scope) => sync2(() => {
  const decoder2 = new TextDecoder(encoding, options);
  const streamOptions = {
    stream: true
  };
  let pull = upstream.pipe(map5(map2((bytes2) => decoder2.decode(bytes2, streamOptions))), catchDone((leftover) => {
    pull = done3(leftover);
    const last = decoder2.decode();
    return last.length > 0 ? succeed6(of(last)) : pull;
  }));
  return suspend2(() => pull);
}));
var pipeTo = /* @__PURE__ */ dual(2, (self, that) => fromTransform((upstream, scope3) => flatMap3(toTransform(self)(upstream, scope3), (upstream2) => toTransform(that)(upstream2, scope3))));
var isUpstreamFailure = (reason) => reason._tag === "Die" && isDone2(reason.defect) && isCause2(reason.defect.value);
var hasUpstreamFailure = (cause) => cause.reasons.some(isUpstreamFailure);
var upstreamFailureToDefect = (pull) => catchCause2(pull, (cause) => isDoneCause(cause) ? failCause4(cause) : die3(Done2(cause)));
var unwrapUpstreamFailure = (cause) => hasUpstreamFailure(cause) ? fromReasons(cause.reasons.flatMap((reason) => isUpstreamFailure(reason) ? reason.defect.value.reasons : [reason])) : cause;
var restoreUpstreamFailure = (effect2) => catchCause2(effect2, (cause) => failCause4(unwrapUpstreamFailure(cause)));
var unwrap = (channel2) => fromTransform((upstream, scope3) => {
  let pull;
  return succeed6(suspend2(() => {
    if (pull) return pull;
    return channel2.pipe(provide(scope3), flatMap3((channel3) => toTransform(channel3)(upstream, scope3)), flatMap3((pull_) => pull = pull_));
  }));
});
var runWith = (self, f, onHalt) => suspend2(() => {
  const scope3 = makeUnsafe3();
  const makePull = toTransform(self)(done3(), scope3);
  return catchDone(flatMap3(makePull, f), onHalt ? onHalt : succeed6).pipe(onExit2((exit3) => close(scope3, exit3)));
});
var runDrain = (self) => runWith(self, (pull) => forever3(pull, {
  disableYield: true
}));
var runFold = /* @__PURE__ */ dual(3, (self, initial, f) => suspend2(() => {
  let state = initial();
  return runWith(self, (pull) => whileLoop2({
    while: constTrue,
    body: () => pull,
    step: (value3) => {
      state = f(state, value3);
    }
  }), () => succeed6(state));
}));
var toPullScoped = (self, scope3) => toTransform(self)(done3(), scope3);

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/stream.js
var TypeId17 = "~effect/Stream";
var streamVariance = {
  _R: identity,
  _E: identity,
  _A: identity
};
var Stream = function(channel2) {
  this.channel = channel2;
};
Stream.prototype = {
  [TypeId17]: streamVariance,
  pipe() {
    return pipeArguments(this, arguments);
  }
};
var fromChannel = (channel2) => new Stream(channel2);

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Sink.js
var TypeId18 = "~effect/Sink";
var endVoid = /* @__PURE__ */ succeed6([void 0]);
var sinkVariance = {
  _A: identity,
  _In: identity,
  _L: identity,
  _E: identity,
  _R: identity
};
var SinkProto = {
  [TypeId18]: sinkVariance,
  pipe() {
    return pipeArguments(this, arguments);
  }
};
var isSink = (u) => hasProperty2(u, TypeId18);
var fromChannel2 = (channel2) => fromTransform2((upstream, scope3) => toTransform(channel2)(upstream, scope3).pipe(flatMap3(forever3({
  disableYield: true
})), catchDone(succeed6)));
var fromTransform2 = (transform3) => {
  const self = Object.create(SinkProto);
  self.transform = transform3;
  return self;
};
var toChannel = (self) => fromTransform((upstream, scope3) => succeed6(flatMap3(self.transform(upstream, scope3), done3)));
var drain = /* @__PURE__ */ fromTransform2((upstream) => catchDone(forever3(upstream, {
  disableYield: true
}), () => endVoid));
var forEach3 = (f) => forEachArray(forEach2((_) => f(_), {
  discard: true
}));
var forEachArray = (f) => fromTransform2((upstream) => upstream.pipe(flatMap3(f), forever3({
  disableYield: true
}), catchDone(() => endVoid)));
var unwrap2 = (effect2) => fromChannel2(unwrap(map5(effect2, toChannel)));

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/rcRef.js
var TypeId19 = "~effect/RcRef";
var stateEmpty = {
  _tag: "Empty"
};
var stateClosed = {
  _tag: "Closed"
};
var variance2 = {
  _A: identity,
  _E: identity
};
var RcRefImpl = class {
  [TypeId19] = variance2;
  pipe() {
    return pipeArguments(this, arguments);
  }
  state = stateEmpty;
  acquire;
  context;
  scope;
  idleTimeToLive;
  constructor(acquire, context3, scope3, idleTimeToLive) {
    this.acquire = acquire;
    this.context = context3;
    this.scope = scope3;
    this.idleTimeToLive = idleTimeToLive;
  }
};
var make13 = (options) => withFiber2((fiber2) => {
  const context3 = fiber2.context;
  const scope3 = get(context3, Scope);
  const ref = new RcRefImpl(options.acquire, context3, scope3, options.idleTimeToLive !== void 0 ? fromInputUnsafe(options.idleTimeToLive) : void 0);
  return as2(addFinalizerExit(scope3, () => {
    const state = ref.state;
    ref.state = stateClosed;
    if (state._tag === "Acquired") return close(state.scope, void_2);
    if (state._tag === "Acquiring") return interrupt3(state.fiber);
    return void_3;
  }), ref);
});
var getState = (self, restore) => {
  switch (self.state._tag) {
    case "Closed": {
      return interrupt2;
    }
    case "Acquired": {
      const state = self.state;
      state.refCount++;
      return state.fiber ? as2(interrupt3(state.fiber), state) : succeed6(state);
    }
    case "Acquiring": {
      const state = self.state;
      state.awaiters++;
      return awaitAcquiring(self, state, restore);
    }
    case "Empty": {
      const acquiring = {
        _tag: "Acquiring",
        fiber: void 0,
        awaiters: 1,
        acquired: void 0
      };
      self.state = acquiring;
      const scope3 = makeUnsafe3();
      const acquire = provideContext2(self.acquire, add(self.context, Scope, scope3)).pipe(flatMap3((value3) => {
        if (self.state !== acquiring) {
          return interrupt2;
        }
        const state = {
          _tag: "Acquired",
          value: value3,
          scope: scope3,
          fiber: void 0,
          // Every caller still waiting holds a reference.
          refCount: acquiring.awaiters,
          invalidated: false
        };
        self.state = state;
        acquiring.acquired = state;
        return succeed6(state);
      }), onExit2((exit3) => {
        if (isSuccess3(exit3)) return void_3;
        if (self.state === acquiring) self.state = stateEmpty;
        return close(scope3, exit3);
      }));
      acquiring.fiber = runForkWith2(getCurrent().context)(acquire);
      return awaitAcquiring(self, acquiring, restore);
    }
  }
};
var awaitAcquiring = (self, acquiring, restore) => onExit2(restore(join(acquiring.fiber)), (exit3) => {
  const acquired = acquiring.acquired;
  if (acquired !== void 0) {
    return isFailure3(exit3) ? release(self, acquired) : void_3;
  }
  if (--acquiring.awaiters > 0 || self.state !== acquiring) return void_3;
  self.state = stateEmpty;
  return interrupt3(acquiring.fiber);
});
var get3 = (self_) => {
  const self = self_;
  return uninterruptibleMask2((restore) => flatMap3(scope2, (scope3) => flatMap3(getState(self, restore), (state) => as2(addFinalizerExit(scope3, () => release(self, state)), state.value))));
};
var release = (self, state) => {
  state.refCount--;
  if (state.refCount > 0) {
    return void_3;
  }
  const idleTimeToLive = self.idleTimeToLive;
  if (idleTimeToLive === void 0 || state.invalidated) {
    if (self.state === state) {
      self.state = stateEmpty;
    }
    return close(state.scope, void_2);
  } else if (!isFinite(idleTimeToLive)) {
    return void_3;
  }
  state.fiber = uninterruptibleMask2((restore) => flatMap3(restore(sleep2(idleTimeToLive)), () => {
    if (self.state === state && state.refCount === 0) {
      self.state = stateEmpty;
      return ignoreCause2(close(state.scope, void_2), {
        log: "Unhandled",
        message: "Unhandled error in RcRef finalizer"
      });
    }
    return void_3;
  })).pipe(ensuring2(sync2(() => {
    state.fiber = void 0;
  })), runForkWith2(self.context), runIn(self.scope));
  return void_3;
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/RcRef.js
var make14 = make13;
var get4 = get3;

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Stream.js
var TypeId20 = "~effect/Stream";
var isStream = (u) => hasProperty2(u, TypeId20);
var fromChannel3 = fromChannel;
var fromPull2 = (pull) => fromChannel3(fromPull(pull));
var transformPull2 = (self, f) => fromChannel3(fromTransform((_, scope3) => flatMap3(toPullScoped(self.channel, scope3), (pull) => f(pull, scope3))));
var toChannel2 = (stream) => stream.channel;
var callback3 = (f, options) => fromChannel3(callbackArray(f, options));
var empty5 = /* @__PURE__ */ fromChannel3(empty4);
var suspend4 = (stream) => {
  const suspended = fromChannel3(suspend3(() => stream().channel));
  suspendedStreams.set(suspended, stream);
  return suspended;
};
var suspendedStreams = /* @__PURE__ */ new WeakMap();
var fail9 = (error) => fromChannel3(fail8(error));
var fromPubSub = (pubsub) => fromChannel3(fromPubSubArray(pubsub));
var unwrap3 = (effect2) => fromChannel3(unwrap(map5(effect2, toChannel2)));
var map7 = /* @__PURE__ */ dual(2, (self, f) => suspend4(() => {
  let i = 0;
  return fromChannel3(map6(self.channel, map2((o) => f(o, i++))));
}));
var mapEffect2 = /* @__PURE__ */ dual((args2) => isStream(args2[0]), (self, f, options) => self.channel.pipe(flattenArray, mapEffect(f, options), map6(of), fromChannel3));
var tap3 = /* @__PURE__ */ dual((args2) => isStream(args2[0]), (self, f, options) => mapEffect2(self, (a) => as2(f(a), a), options));
var drainFork = /* @__PURE__ */ dual(2, (self, that) => mergeEffect2(self, runDrain2(that)));
var merge3 = /* @__PURE__ */ dual((args2) => isStream(args2[0]) && isStream(args2[1]), (self, that, options) => fromChannel3(merge2(toChannel2(self), toChannel2(that), options)));
var mergeEffect2 = /* @__PURE__ */ dual(2, (self, effect2) => self.channel.pipe(mergeEffect(effect2), fromChannel3));
var filter6 = /* @__PURE__ */ dual(2, (self, predicate) => fromChannel3(filterArray(toChannel2(self), predicate)));
var tapError4 = /* @__PURE__ */ dual(2, (self, f) => self.channel.pipe(tapError3(f), fromChannel3));
var transduce = /* @__PURE__ */ dual(2, (self, sink) => transformPull2(self, (upstream, scope3) => sync2(() => {
  let done4;
  let leftover;
  const upstreamWithLeftover = suspend2(() => {
    if (leftover !== void 0) {
      const chunk = leftover;
      leftover = void 0;
      return succeed6(chunk);
    }
    return upstream;
  }).pipe(catch_2((error) => {
    done4 = fail5(error);
    return done3();
  }));
  const pull = map5(suspend2(() => sink.transform(upstreamWithLeftover, scope3)), ([value3, leftover_]) => {
    leftover = leftover_;
    return of(value3);
  });
  return suspend2(() => done4 ? done4 : pull);
})));
var decodeText2 = /* @__PURE__ */ dual((args2) => isStream(args2[0]), (self, options) => self.channel.pipe(pipeTo(decodeText(options?.encoding)), fromChannel3));
var splitLines2 = (self) => self.channel.pipe(pipeTo(splitLines()), fromChannel3);
var run = /* @__PURE__ */ dual(2, (self, sink) => scopedWith2((scope3) => toPullScoped(self.channel, scope3).pipe(flatMap3((upstream) => runSink(sink, upstream, scope3)), map5(([a]) => a))));
var runSink = (sink, upstream, scope3) => restoreUpstreamFailure(
  // The upstream pull runs in this fiber, which already provides `R`.
  sink.transform(upstreamFailureToDefect(upstream), scope3)
);
var runCollect = (self) => runFold(self.channel, () => [], (acc, chunk) => {
  for (let i = 0; i < chunk.length; i++) {
    acc.push(chunk[i]);
  }
  return acc;
});
var runDrain2 = (self) => runDrain(self.channel);
var mkString = (self) => runFold(self.channel, () => "", (acc, chunk) => acc + chunk.join(""));

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/FileSystem.js
var TypeId21 = "~effect/FileSystem";
var FileSystem = /* @__PURE__ */ Service("effect/FileSystem");
var make15 = (impl) => FileSystem.of({
  ...impl,
  [TypeId21]: TypeId21,
  glob: make7(impl, PathFilter_exports),
  exists: (path) => pipe(impl.access(path), as2(true), catchTag2("PlatformError", (e) => e.reason._tag === "NotFound" ? succeed6(false) : fail7(e))),
  readFileString: (path, encoding) => flatMap3(impl.readFile(path), (_) => try_2({
    try: () => new TextDecoder(encoding).decode(_),
    catch: (cause) => badArgument({
      module: "FileSystem",
      method: "readFileString",
      description: "invalid encoding",
      cause
    })
  })),
  stream: fnUntraced2(function* (path, options) {
    const file = yield* impl.open(path, {
      flag: "r"
    });
    const offset2 = options?.offset === void 0 ? void 0 : fromInputUnsafe2(options.offset);
    if (offset2) {
      yield* file.seek(offset2, "start");
    }
    const bytesToRead = options?.bytesToRead === void 0 ? void 0 : fromInputUnsafe2(options.bytesToRead);
    let totalBytesRead = BigInt(0);
    const chunkSize = Number(BigInt(options?.chunkSize ?? 64 * 1024));
    const readChunk = file.readAlloc(chunkSize);
    return fromPull2(succeed6(flatMap3(suspend2(() => {
      if (bytesToRead !== void 0 && bytesToRead <= totalBytesRead) {
        return done3();
      }
      return bytesToRead !== void 0 && bytesToRead - totalBytesRead < chunkSize ? file.readAlloc(Number(bytesToRead - totalBytesRead)) : readChunk;
    }), match({
      onNone: () => done3(),
      onSome: (buf) => {
        totalBytesRead += BigInt(buf.length);
        return succeed6(of(buf));
      }
    }))));
  }, unwrap3),
  sink: (path, options) => pipe(impl.open(path, {
    ...options,
    flag: options?.flag ?? "w"
  }), map5((file) => forEach3((_) => file.writeAll(_))), unwrap2),
  writeFileString: (path, data, options) => flatMap3(try_2({
    try: () => new TextEncoder().encode(data),
    catch: (cause) => badArgument({
      module: "FileSystem",
      method: "writeFileString",
      description: "could not encode string",
      cause
    })
  }), (_) => impl.writeFile(path, _, options))
});
var FileTypeId = "~effect/FileSystem/File";
var WatchBackend = class extends (/* @__PURE__ */ Service()("effect/FileSystem/WatchBackend")) {
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Path.js
var TypeId22 = "~effect/Path";
var Path = /* @__PURE__ */ Service("effect/Path");
var make16 = (impl) => Path.of({
  ...impl,
  [TypeId22]: TypeId22,
  resolveWithin(root, input) {
    if (impl.parse(input).root !== "") return none2();
    const base = impl.resolve(root);
    const candidate = impl.resolve(base, input);
    const relative = impl.relative(base, candidate);
    return relative === ".." || relative.startsWith(`..${impl.sep}`) || impl.isAbsolute(relative) ? none2() : some2(candidate);
  }
});

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/schema/annotations.js
function resolve(ast) {
  return ast.checks ? ast.checks[ast.checks.length - 1].annotations : ast.annotations;
}
var STRUCTURAL_ANNOTATION_KEY = "~structural";
var SENTINELS_ANNOTATION_KEY = "~sentinels";
var CONSTRUCTOR_ANNOTATION_KEY = "~constructor";
var getExpected = /* @__PURE__ */ memoize((ast) => {
  const identifier2 = resolve(ast)?.identifier;
  if (typeof identifier2 === "string") return identifier2;
  return ast.getExpected(getExpected);
});

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/schema/parser.js
var missing = /* @__PURE__ */ Symbol.for("effect/schema/parser/missing");
var succeed8 = succeed5;
var missingExit = /* @__PURE__ */ succeed8(missing);
var sameExit = /* @__PURE__ */ Object.assign(/* @__PURE__ */ succeed8(missing), {
  [missing]: true
});
var isSameExit = (result2) => result2[missing] === true;
var toOption = (value3) => value3 === missing ? none2() : some2(value3);
var fromOptionExit = (option3) => option3._tag === "None" ? missingExit : succeed8(option3.value);

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/SchemaIssue.js
var TypeId23 = "~effect/SchemaIssue/Issue";
function isIssue(u) {
  return hasProperty2(u, TypeId23) && u[TypeId23] === TypeId23;
}
function hasInput(issue) {
  return Object.hasOwn(issue, "input");
}
var IssueNodeImpl = class {
  [TypeId23] = TypeId23;
  constructor(input, options) {
    if (options?.reportInput === true && input !== missing) {
      this.input = input;
    }
  }
};
var Filter = class extends IssueNodeImpl {
  _tag = "Filter";
  /**
   * The filter that failed.
   */
  filter;
  /**
   * The issue that occurred.
   */
  issue;
  constructor(filter7, issue, input, options) {
    super(input, options);
    this.filter = filter7;
    this.issue = issue;
  }
};
var Encoding = class extends IssueNodeImpl {
  _tag = "Encoding";
  /**
   * The schema that caused the issue.
   */
  ast;
  /**
   * The issue that occurred.
   */
  issue;
  constructor(ast, issue, input, options) {
    super(input, options);
    this.ast = ast;
    this.issue = issue;
  }
};
var Pointer = class extends IssueNodeImpl {
  _tag = "Pointer";
  /**
   * The path to the location in the input that caused the issue.
   */
  path;
  /**
   * The issue that occurred.
   */
  issue;
  constructor(path, issue) {
    super();
    this.path = path;
    this.issue = issue;
  }
};
var MissingKey = class extends IssueNodeImpl {
  _tag = "MissingKey";
  /**
   * The metadata for the issue.
   */
  annotations;
  constructor(annotations) {
    super();
    this.annotations = annotations;
  }
};
var UnexpectedKey = class extends IssueNodeImpl {
  _tag = "UnexpectedKey";
  /**
   * The schema that caused the issue.
   */
  ast;
  constructor(ast, input, options) {
    super(input, options);
    this.ast = ast;
  }
};
var Composite = class extends IssueNodeImpl {
  _tag = "Composite";
  /**
   * The schema that caused the issue.
   */
  ast;
  /**
   * The issues that occurred.
   */
  issues;
  constructor(ast, issues, input, options) {
    super(input, options);
    this.ast = ast;
    this.issues = issues;
  }
};
var InvalidType = class extends IssueNodeImpl {
  _tag = "InvalidType";
  /**
   * The schema that caused the issue.
   */
  ast;
  constructor(ast, input, options) {
    super(input, options);
    this.ast = ast;
  }
};
var InvalidValue = class extends IssueNodeImpl {
  _tag = "InvalidValue";
  /**
   * The metadata for the issue.
   */
  annotations;
  constructor(annotations, input, options) {
    super(input, options);
    this.annotations = annotations;
  }
};
var AnyOf = class extends IssueNodeImpl {
  _tag = "AnyOf";
  /**
   * The schema that caused the issue.
   */
  ast;
  /**
   * The issues that occurred.
   */
  issues;
  constructor(ast, issues, input, options) {
    super(input, options);
    this.ast = ast;
    this.issues = issues;
  }
};
var OneOf = class extends IssueNodeImpl {
  _tag = "OneOf";
  /**
   * The schema that caused the issue.
   */
  ast;
  /**
   * The schemas that were successful.
   */
  successes;
  constructor(ast, successes, input, options) {
    super(input, options);
    this.ast = ast;
    this.successes = successes;
  }
};
function makeFilterIssue(entry, input, options) {
  if (isIssue(entry)) {
    return entry;
  }
  if (typeof entry === "string") {
    return new InvalidValue({
      message: entry
    }, input, options);
  }
  const inner = typeof entry.issue === "string" ? new InvalidValue({
    message: entry.issue
  }, input, options) : entry.issue;
  return new Pointer(entry.path, inner);
}
function makeSingle(out, input, options) {
  if (out === void 0) {
    return void 0;
  }
  if (typeof out === "boolean") {
    return out ? void 0 : new InvalidValue(void 0, input, options);
  }
  return makeFilterIssue(out, input, options);
}
function normalizeFilterOutput(ast, out, input, options) {
  if (Array.isArray(out)) {
    if (!isReadonlyArrayNonEmpty(out)) {
      return void 0;
    }
    return out.length === 1 ? makeFilterIssue(out[0], input, options) : new Composite(ast, map2(out, (entry) => makeFilterIssue(entry, input, options)), input, options);
  }
  return makeSingle(out, input, options);
}
var defaultLeafHook = (issue) => {
  const message = findMessage(issue);
  if (message !== void 0) return message;
  switch (issue._tag) {
    case "InvalidType":
      return getExpectedMessage(getExpected(issue.ast), issue);
    case "InvalidValue": {
      const expected = findExpected(issue);
      if (expected !== void 0) return getExpectedMessage(expected, issue);
      const input = formatInput(issue);
      return input === void 0 ? "Expected a valid value" : `Invalid data ${input}`;
    }
    case "MissingKey":
      return "Missing key";
    case "UnexpectedKey": {
      const input = formatInput(issue);
      return input === void 0 ? "Expected no excess property" : `Unexpected key with value ${input}`;
    }
    case "Forbidden":
      return "Forbidden operation";
    case "OneOf": {
      const input = formatInput(issue);
      return input === void 0 ? "Expected exactly one member to match" : `Expected exactly one member to match the input ${input}`;
    }
  }
};
var defaultCheckHook = (issue) => findMessage(issue) ?? findMessage(issue.issue);
function formatInput(issue) {
  return hasInput(issue) ? format(issue.input) : void 0;
}
function findExpected(issue) {
  const expected = issue.annotations?.expected;
  return typeof expected === "string" ? expected : void 0;
}
function getExpectedMessage(expected, issue) {
  const input = formatInput(issue);
  return input === void 0 ? `Expected ${expected}` : `Expected ${expected}, got ${input}`;
}
function getFilterMessage(issue, checkHook) {
  const message = checkHook(issue);
  if (message !== void 0 || issue.issue._tag !== "InvalidValue") return message;
  const expected = findExpected(issue.issue);
  return expected === void 0 ? getExpectedMessage(formatCheck(issue.filter), issue) : getExpectedMessage(expected, issue.issue);
}
function formatCheck(check) {
  const expected = check.annotations?.expected;
  if (typeof expected === "string") return expected;
  switch (check._tag) {
    case "Filter":
      return "<filter>";
    case "FilterGroup":
      return check.checks.map((check2) => formatCheck(check2)).join(" & ");
  }
}
function makeFormatterDefault() {
  return (issue) => formatIssue(issue, "");
}
var defaultFormatter = /* @__PURE__ */ makeFormatterDefault();
function formatIssue(issue, path, messageOverride) {
  let message;
  switch (issue._tag) {
    case "Filter":
      return formatIssue(issue.issue, path, messageOverride ?? getFilterMessage(issue, defaultCheckHook));
    case "Encoding":
      return formatIssue(issue.issue, path, messageOverride);
    case "Pointer":
      return formatIssue(issue.issue, path + formatPath(issue.path), messageOverride);
    case "Composite":
    case "AnyOf": {
      if (issue._tag === "Composite" || issue.issues.length > 0) {
        return issue.issues.map((issue2) => formatIssue(issue2, path, messageOverride)).join("\n");
      }
      message = messageOverride ?? findMessage(issue) ?? getExpectedMessage(getExpected(issue.ast), issue);
      break;
    }
    default:
      message = messageOverride ?? defaultLeafHook(issue);
      break;
  }
  return path ? `${message}
  at ${path}` : message;
}
function findMessage(issue) {
  if (issue._tag === "Pointer" || issue._tag === "Composite") return;
  if (issue._tag === "Encoding") return findMessage(issue.issue);
  const annotations = issue._tag === "Filter" ? issue.filter.annotations : "annotations" in issue ? issue.annotations : issue.ast.annotations;
  const message = annotations?.[issue._tag === "MissingKey" ? "messageMissingKey" : issue._tag === "UnexpectedKey" ? "messageUnexpectedKey" : "message"];
  if (typeof message === "string") return message;
}

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/schema/cause.js
function getSchemaIssue(cause) {
  let issue;
  for (const reason of cause.reasons) {
    if (!isFailReason2(reason) || !isIssue(reason.error)) {
      return void 0;
    }
    issue ??= reason.error;
  }
  return issue;
}
function getSchemaIssueOrThrow(cause, message) {
  const issue = getSchemaIssue(cause);
  if (issue === void 0) {
    throw new Error(message, {
      cause
    });
  }
  return issue;
}

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/DateTime.js
var now2 = now;
var formatIso2 = formatIso;

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/base64.js
var decodeNative = (str, decodedLength, options) => {
  if (str.length < 128) return void 0;
  const NativeUint8Array = Uint8Array;
  if (typeof NativeUint8Array.fromBase64 !== "function") {
    const Buffer2 = getBuffer();
    if (Buffer2 === void 0) return void 0;
    const encoding = options?.alphabet ?? "base64";
    const bytes2 = new Uint8Array(decodedLength);
    const buffer2 = Buffer2.from(bytes2.buffer);
    const canonical = options !== void 0 && str.endsWith("=") ? str.slice(0, str.indexOf("=")) : str;
    return buffer2.write(str, encoding) === decodedLength && buffer2.toString(encoding) === canonical ? bytes2 : null;
  }
  try {
    const bytes2 = NativeUint8Array.fromBase64(str, options);
    return bytes2.length === decodedLength ? bytes2 : null;
  } catch {
    return null;
  }
};
var typedArrayPrototype = /* @__PURE__ */ Object.getPrototypeOf(Uint8Array.prototype);
var typedArrayBuffer = Object.getOwnPropertyDescriptor(typedArrayPrototype, "buffer").get;
var typedArrayByteOffset = Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteOffset").get;
var typedArrayByteLength = Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteLength").get;
var getBuffer = () => {
  const global = globalThis;
  return typeof global.process?.versions?.node === "string" && typeof global.Buffer === "function" ? global.Buffer : void 0;
};
var encodeBuffer = (bytes2, encoding) => {
  const Buffer2 = getBuffer();
  if (Buffer2 === void 0) return void 0;
  const byteLength = typedArrayByteLength.call(bytes2);
  if (byteLength < 32) return void 0;
  return Buffer2.from(typedArrayBuffer.call(bytes2), typedArrayByteOffset.call(bytes2), byteLength).toString(encoding);
};
var stripCrlf = (str) => str.indexOf("\n") === -1 && str.indexOf("\r") === -1 ? str : str.replace(/[\n\r]/g, "");

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/encoding/Base64.js
var encode = (input) => encodeBytes(typeof input === "string" ? encoder.encode(input) : input);
var decode = (str) => {
  const stripped = stripCrlf(str);
  const length = stripped.length;
  if (length % 4 !== 0) {
    return fail2(new EncodingError({
      kind: "Decode",
      module: "Base64",
      input: stripped,
      message: `Length must be a multiple of 4, but is ${length}`
    }));
  }
  const index = stripped.indexOf("=");
  if (index !== -1 && (index < length - 2 || index === length - 2 && stripped[length - 1] !== "=")) {
    return fail2(new EncodingError({
      kind: "Decode",
      module: "Base64",
      input: stripped,
      message: "Found a '=' character, but it is not at the end"
    }));
  }
  const missingOctets = stripped.endsWith("==") ? 2 : stripped.endsWith("=") ? 1 : 0;
  const decodedLength = 3 * (length / 4) - missingOctets;
  const native = decodeNative(stripped, decodedLength, void 0);
  if (native) return succeed2(native);
  if (native === null) {
    const invalid4 = invalidCharacter.exec(stripped);
    if (invalid4 !== null) {
      return fail2(new EncodingError({
        kind: "Decode",
        module: "Base64",
        input: stripped,
        message: `Invalid character ${invalid4[0]}`
      }));
    }
  }
  try {
    const result2 = new Uint8Array(decodedLength);
    for (let i = 0, j = 0; i < length; i += 4, j += 3) {
      const buffer2 = getCode(stripped.charCodeAt(i)) << 18 | getCode(stripped.charCodeAt(i + 1)) << 12 | getCode(stripped.charCodeAt(i + 2)) << 6 | getCode(stripped.charCodeAt(i + 3));
      result2[j] = buffer2 >> 16;
      result2[j + 1] = buffer2 >> 8 & 255;
      result2[j + 2] = buffer2 & 255;
    }
    return succeed2(result2);
  } catch (cause) {
    return fail2(new EncodingError({
      kind: "Decode",
      module: "Base64",
      input: stripped,
      message: cause instanceof Error ? cause.message : "Invalid input"
    }));
  }
};
var encodeBytes = (bytes2) => {
  const length = bytes2.length;
  const toBase64 = Uint8Array.prototype.toBase64;
  if (length >= 32) {
    if (typeof toBase64 === "function") return toBase64.call(bytes2);
    const encoded2 = encodeBuffer(bytes2, "base64");
    if (encoded2 !== void 0) return encoded2;
  }
  return length < 128 ? encodeShort(bytes2) : encodeLong(bytes2);
};
var encodeShort = (bytes2) => {
  const length = bytes2.length;
  let result2 = "";
  let i;
  for (i = 2; i < length; i += 3) {
    result2 += alphabet[bytes2[i - 2] >> 2];
    result2 += alphabet[(bytes2[i - 2] & 3) << 4 | bytes2[i - 1] >> 4];
    result2 += alphabet[(bytes2[i - 1] & 15) << 2 | bytes2[i] >> 6];
    result2 += alphabet[bytes2[i] & 63];
  }
  if (i === length + 1) {
    result2 += alphabet[bytes2[i - 2] >> 2];
    result2 += alphabet[(bytes2[i - 2] & 3) << 4];
    result2 += "==";
  }
  if (i === length) {
    result2 += alphabet[bytes2[i - 2] >> 2];
    result2 += alphabet[(bytes2[i - 2] & 3) << 4 | bytes2[i - 1] >> 4];
    result2 += alphabet[(bytes2[i - 1] & 15) << 2];
    result2 += "=";
  }
  return result2;
};
var encodeLong = (bytes2) => {
  const length = bytes2.length;
  const result2 = new Uint8Array(Math.ceil(length / 3) * 4);
  let i;
  let j = 0;
  for (i = 2; i < length; i += 3, j += 4) {
    result2[j] = alphabetCodes[bytes2[i - 2] >> 2];
    result2[j + 1] = alphabetCodes[(bytes2[i - 2] & 3) << 4 | bytes2[i - 1] >> 4];
    result2[j + 2] = alphabetCodes[(bytes2[i - 1] & 15) << 2 | bytes2[i] >> 6];
    result2[j + 3] = alphabetCodes[bytes2[i] & 63];
  }
  if (i === length + 1) {
    result2[j] = alphabetCodes[bytes2[i - 2] >> 2];
    result2[j + 1] = alphabetCodes[(bytes2[i - 2] & 3) << 4];
    result2[j + 2] = paddingCode;
    result2[j + 3] = paddingCode;
  }
  if (i === length) {
    result2[j] = alphabetCodes[bytes2[i - 2] >> 2];
    result2[j + 1] = alphabetCodes[(bytes2[i - 2] & 3) << 4 | bytes2[i - 1] >> 4];
    result2[j + 2] = alphabetCodes[(bytes2[i - 1] & 15) << 2];
    result2[j + 3] = paddingCode;
  }
  return decoder.decode(result2);
};
var encoder = /* @__PURE__ */ new TextEncoder();
var decoder = /* @__PURE__ */ new TextDecoder("utf-8", {
  ignoreBOM: true
});
var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
var alphabetCodes = /* @__PURE__ */ encoder.encode(alphabet);
var paddingCode = /* @__PURE__ */ "=".charCodeAt(0);
var invalidCharacter = /[^A-Za-z0-9+/=]/;
var codes = /* @__PURE__ */ new Uint8Array(123).fill(255);
for (let i = 0; i < alphabet.length; i++) codes[/* @__PURE__ */ alphabet.charCodeAt(i)] = i;
codes[/* @__PURE__ */ "=".charCodeAt(0)] = 0;
var getCode = (charCode) => {
  if (charCode >= codes.length || codes[charCode] === 255) {
    throw new TypeError(`Invalid character ${String.fromCharCode(charCode)}`);
  }
  return codes[charCode];
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/SchemaGetter.js
var makeGetter = (fields) => Object.assign(Object.create(Prototype), fields);
var passthrough_ = /* @__PURE__ */ makeGetter({
  _tag: "Passthrough"
});
function passthrough2() {
  return passthrough_;
}
function transform(f) {
  return makeGetter({
    _tag: "Transform",
    transform: f
  });
}
function transformEffect(f) {
  return makeGetter({
    _tag: "TransformEffect",
    transform: f
  });
}
function Number3() {
  return transform(globalThis.Number);
}
function encodeWithWellFormedString(encode2) {
  return transformEffect((input, options) => typeof input === "string" && !isWellFormed(input) ? fail7(new InvalidValue({
    expected: "a well-formed Unicode string"
  }, input, options)) : succeed6(encode2(input)));
}
function encodeBase64() {
  return encodeWithWellFormedString(encode);
}
function decodeBase64() {
  return transformEffect((input, options) => mapErrorEager2(fromResult2(decode(input)), () => new InvalidValue({
    expected: "a valid Base64 string"
  }, input, options)));
}

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/SchemaTransformation.js
var TypeId24 = "~effect/SchemaTransformation/Transformation";
var Transformation = class extends Class {
  [TypeId24] = TypeId24;
  _tag = "Transformation";
  decode;
  encode;
  constructor(decode2, encode2) {
    super();
    this.decode = decode2;
    this.encode = encode2;
  }
  flip() {
    return new Transformation(this.encode, this.decode);
  }
};
function isTransformation(u) {
  return hasProperty2(u, TypeId24) && u[TypeId24] === TypeId24;
}
var makeTransformation = (options) => {
  if (isTransformation(options)) {
    return options;
  }
  return new Transformation(options.decode, options.encode);
};
function transformEffect2(options) {
  return new Transformation(transformEffect(options.decode), transformEffect(options.encode));
}
function transform2(options) {
  return new Transformation(transform(options.decode), transform(options.encode));
}
var passthrough_2 = /* @__PURE__ */ new Transformation(/* @__PURE__ */ passthrough2(), /* @__PURE__ */ passthrough2());
function passthrough3() {
  return passthrough_2;
}
var numberFromString = /* @__PURE__ */ new Transformation(/* @__PURE__ */ Number3(), /* @__PURE__ */ transform((n) => Object.is(n, -0) ? "-0" : globalThis.String(n)));
var isJsonError = (input) => isObject(input) && typeof input["message"] === "string";
var decodeJsonError = (input) => {
  const hasCause = Object.hasOwn(input, "cause");
  const err = hasCause ? new Error(input.message, {
    cause: decodeDefect(input.cause)
  }) : new Error(input.message);
  if (typeof input.name === "string" && input.name !== "Error") err.name = input.name;
  if (typeof input.stack === "string") err.stack = input.stack;
  return err;
};
var encodeUnknownAsJson = (input) => {
  try {
    const json = formatJson(input);
    return json === void 0 ? format(input) : JSON.parse(json);
  } catch {
    return format(input);
  }
};
var encodeJsonError = (input, options, encodeDefect) => {
  const encoded2 = {
    name: input.name,
    message: typeof input.message === "string" ? input.message : ""
  };
  if (options?.includeStack && typeof input.stack === "string") {
    encoded2.stack = input.stack;
  }
  if (!options?.excludeCause && input.cause !== void 0) {
    encoded2.cause = encodeDefect(input.cause);
  }
  return encoded2;
};
var makeEncodeDefect = (options) => {
  const seen2 = /* @__PURE__ */ new WeakSet();
  const encode2 = (input) => {
    if (isError(input)) {
      if (seen2.has(input)) {
        return "[Circular]";
      }
      seen2.add(input);
      const encoded2 = encodeJsonError(input, options, encode2);
      seen2.delete(input);
      return encoded2;
    }
    return encodeUnknownAsJson(input);
  };
  return encode2;
};
var decodeDefect = (input) => isJsonError(input) ? decodeJsonError(input) : input;
var defectFromJson = (options) => transform2({
  decode: decodeDefect,
  encode: makeEncodeDefect(options)
});
var urlFromString = /* @__PURE__ */ transformEffect2({
  decode: (s, options) => URL.canParse(s) ? succeed6(new URL(s)) : fail7(new InvalidValue({
    expected: "a valid URL string"
  }, s, options)),
  encode: (url) => succeed6(url.href)
});
var uint8ArrayFromBase64String = /* @__PURE__ */ new Transformation(/* @__PURE__ */ decodeBase64(), /* @__PURE__ */ encodeBase64());

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/SchemaAST.js
function makeGuard(tag2) {
  return (ast) => ast._tag === tag2;
}
var isDeclaration = /* @__PURE__ */ makeGuard("Declaration");
var isNever2 = /* @__PURE__ */ makeGuard("Never");
var isLiteral = /* @__PURE__ */ makeGuard("Literal");
var isUniqueSymbol = /* @__PURE__ */ makeGuard("UniqueSymbol");
var isArrays = /* @__PURE__ */ makeGuard("Arrays");
var isObjects = /* @__PURE__ */ makeGuard("Objects");
var isSuspend = /* @__PURE__ */ makeGuard("Suspend");
var Link = class {
  to;
  transformation;
  constructor(to, transformation) {
    this.to = to;
    this.transformation = transformation;
  }
};
var defaultParseOptions = {};
var Context = class {
  isOptional;
  isMutable;
  /** Used for constructor default values (e.g. `withConstructorDefault` API) */
  constructorDefault;
  annotations;
  constructor(isOptional2, isMutable2, constructorDefault = void 0, annotations = void 0) {
    this.isOptional = isOptional2;
    this.isMutable = isMutable2;
    this.constructorDefault = constructorDefault;
    this.annotations = annotations;
  }
};
var TypeId25 = "~effect/Schema";
var ASTNodeImpl = class {
  [TypeId25] = TypeId25;
  annotations;
  checks;
  encoding;
  context;
  constructor(annotations = void 0, checks = void 0, encoding = void 0, context3 = void 0) {
    this.annotations = annotations;
    this.checks = checks;
    this.encoding = encoding;
    this.context = context3;
  }
  toString() {
    return `<${this._tag}>`;
  }
};
function flipChecks(ast) {
  return ast.checks === ast.encodingChecks ? ast : copy(ast, {
    checks: ast.encodingChecks,
    encodingChecks: ast.checks,
    encoding: void 0
  });
}
var Declaration = class extends ASTNodeImpl {
  _tag = "Declaration";
  typeParameters;
  run;
  encodingChecks;
  /**
   * Parser factory {@link flip} swaps in, so a declaration can behave
   * differently when encoding. `undefined` reuses `run`.
   */
  encodingRun;
  constructor(typeParameters, run2, annotations, checks, encoding, context3, encodingChecks, encodingRun) {
    super(annotations, checks, encoding, context3);
    this.typeParameters = typeParameters;
    this.run = run2;
    this.encodingChecks = encodingChecks;
    this.encodingRun = encodingRun;
  }
  /** @internal */
  getParser() {
    let run2;
    return (input, options) => {
      if (input === missing) return missingExit;
      run2 ??= this.run(this.typeParameters);
      try {
        return run2(input, this, options);
      } catch (error) {
        return die3(error);
      }
    };
  }
  /** @internal */
  recur(recur) {
    const typeParameters = mapOrSame(this.typeParameters, recur);
    return typeParameters === this.typeParameters ? this : copy(this, {
      typeParameters,
      encoding: void 0
    });
  }
  /** @internal */
  flip(recur) {
    const out = flipChecks(this.recur(recur));
    return this.run === this.encodingRun ? out : copy(out, {
      run: this.encodingRun ?? this.run,
      encodingRun: this.run,
      encoding: void 0
    });
  }
  /** @internal */
  getExpected() {
    const expected = this.annotations?.expected;
    if (typeof expected === "string") return expected;
    return "<Declaration>";
  }
};
var Null = class extends ASTNodeImpl {
  _tag = "Null";
  /** @internal */
  getParser() {
    return fromConst(this, null);
  }
  /** @internal */
  getExpected() {
    return "null";
  }
};
var null_ = /* @__PURE__ */ new Null();
var Undefined = class extends ASTNodeImpl {
  _tag = "Undefined";
  /** @internal */
  getParser() {
    return fromConst(this, void 0);
  }
  /** @internal */
  toCodecJson() {
    return replaceEncoding(this, [undefinedToNull]);
  }
  /** @internal */
  getExpected() {
    return "undefined";
  }
};
var undefinedToNull = /* @__PURE__ */ new Link(null_, /* @__PURE__ */ new Transformation(/* @__PURE__ */ transform(() => void 0), /* @__PURE__ */ transform(() => null)));
var undefined_2 = /* @__PURE__ */ new Undefined();
var Unknown = class extends ASTNodeImpl {
  _tag = "Unknown";
  /** @internal */
  getParser() {
    return fromRefinement(this, isUnknown);
  }
  /** @internal */
  getExpected() {
    return "unknown";
  }
};
var unknown = /* @__PURE__ */ new Unknown();
var Literal = class extends ASTNodeImpl {
  _tag = "Literal";
  constructor(literal, annotations, checks, encoding, context3) {
    super(annotations, checks, encoding, context3);
    if (typeof literal === "number" && !globalThis.Number.isFinite(literal)) {
      throw new Error(`A numeric literal must be finite, got ${format(literal)}`);
    }
    this.literal = literal;
  }
  /** @internal */
  getParser() {
    const literal = this.literal;
    return fromRefinement(this, (input) => input === literal);
  }
  /** @internal */
  matchPart(s, _options) {
    return s === globalThis.String(this.literal) ? this.literal : void 0;
  }
  /** @internal */
  toCodecJson() {
    return typeof this.literal === "bigint" ? literalToString(this) : this;
  }
  /** @internal */
  toCodecStringTree() {
    return typeof this.literal === "string" ? this : literalToString(this);
  }
  /** @internal */
  getExpected() {
    return typeof this.literal === "string" ? JSON.stringify(this.literal) : globalThis.String(this.literal);
  }
};
function literalToString(ast) {
  const literalAsString = globalThis.String(ast.literal);
  return replaceEncoding(ast, [new Link(new Literal(literalAsString), new Transformation(transform(() => ast.literal), transform(() => literalAsString)))]);
}
var String5 = class extends ASTNodeImpl {
  _tag = "String";
  /** @internal */
  getParser() {
    return fromRefinement(this, isString);
  }
  /** @internal */
  matchPart(s, options) {
    const checks = this.checks;
    return checks && !options.disableChecks && collectIssues(checks, s, void 0, this, options) ? void 0 : s;
  }
  /** @internal */
  getExpected() {
    return "string";
  }
};
var string2 = /* @__PURE__ */ new String5();
var Number4 = class extends ASTNodeImpl {
  _tag = "Number";
  /** @internal */
  getParser() {
    return fromRefinement(this, isNumber);
  }
  /** @internal */
  matchKey(s, options) {
    return this._match(isStringNumberRegExp, s, options);
  }
  /** @internal */
  matchPart(s, options) {
    return this._match(isStringFiniteRegExp, s, options);
  }
  /** @internal */
  getPrefixEnd(input, pos) {
    templateNumberPrefix.lastIndex = pos;
    return templateNumberPrefix.test(input) ? templateNumberPrefix.lastIndex : pos - 1;
  }
  _match(regexp, s, options) {
    if (!regexp.test(s)) return void 0;
    const value3 = globalThis.Number(s);
    if (options.disableChecks || !this.checks) return value3;
    return collectIssues(this.checks, value3, void 0, this, options) ? void 0 : value3;
  }
  /** @internal */
  toCodecJson() {
    if (this.checks && (hasCheck(this.checks, "effect/schema/isFinite") || hasCheck(this.checks, "effect/schema/isInt"))) {
      return this;
    }
    return replaceEncoding(this, [numberToJson]);
  }
  /** @internal */
  toCodecStringTree() {
    if (this.toCodecJson() === this) {
      return replaceEncoding(this, [finiteToString]);
    }
    return replaceEncoding(this, [numberToString]);
  }
  /** @internal */
  getExpected() {
    return "number";
  }
};
function hasCheck(checks, id) {
  return checks.some((check) => check.annotations?.representation?.id === id || check._tag === "FilterGroup" && hasCheck(check.checks, id));
}
var number2 = /* @__PURE__ */ new Number4();
var Arrays = class extends ASTNodeImpl {
  _tag = "Arrays";
  isMutable;
  elements;
  rest;
  encodingChecks;
  constructor(isMutable2, elements, rest, annotations, checks, encoding, context3, encodingChecks) {
    super(annotations, checks, encoding, context3);
    this.isMutable = isMutable2;
    this.elements = elements;
    this.rest = rest;
    this.encodingChecks = encodingChecks;
    let hasOptional = false;
    for (let i = 0; i < elements.length; i++) {
      if (isOptional(elements[i])) {
        hasOptional = true;
      } else if (hasOptional) {
        throw new Error("A required element cannot follow an optional element. ts(1257)");
      }
    }
    if (hasOptional && rest.length > 1) {
      throw new Error("A required element cannot follow an optional element. ts(1257)");
    }
    for (let i = 1; i < rest.length; i++) {
      if (isOptional(rest[i])) {
        throw new Error("An optional element cannot follow a rest element. ts(1266)");
      }
    }
  }
  /** @internal */
  getParser(compile3, compileField2 = compile3) {
    const ast = this;
    let elements;
    let rest;
    let itemRefinement;
    const elementLen = ast.elements.length;
    const tailLen = Math.max(0, ast.rest.length - 1);
    function getParser(tailThreshold, index) {
      if (index < elementLen) {
        return elements[index];
      } else if (index >= tailThreshold) {
        return rest[index - tailThreshold + 1];
      }
      return rest[0];
    }
    const finish = (state) => {
      const {
        input,
        len,
        options
      } = state;
      if (ast.rest.length === 0 && len > elementLen) {
        for (let i = elementLen; i < len; i++) {
          const unexpected = new UnexpectedKey(ast, input[i], options);
          const failure = addIssue(state, ast, new Pointer([i], unexpected));
          if (failure) return failure;
        }
      }
      if (state.issues) {
        return fail7(new Composite(ast, state.issues, input, options));
      }
      return succeed8(state.output);
    };
    const parse = (input, options) => {
      const len = input.length;
      const concurrency = options.concurrency === void 0 ? 1 : resolveConcurrency(options.concurrency);
      const output = [];
      const refinement = concurrency === 1 ? itemRefinement : void 0;
      let start = 0;
      let item;
      if (refinement !== void 0) {
        while (start < len && refinement(item = input[start])) output[start++] = item;
        if (start === len) return succeed8(output);
      }
      const state = {
        ast,
        getParser,
        input,
        len,
        tailThreshold: Math.max(elementLen, len - tailLen),
        output,
        issues: void 0,
        options
      };
      if (refinement !== void 0) {
        const exit3 = rest[0].parser(item, options);
        const terminal = stepArray(state, item, exit3, start++);
        if (terminal) return terminal;
      }
      const end2 = ast.rest.length === 0 ? elementLen : Math.max(len, elementLen + tailLen);
      const eff = concurrency === 1 ? parseArray(state, input, start, end2) : parseArrayConcurrent(state, input, {
        concurrency,
        end: end2
      });
      if (!eff) return finish(state);
      if (effectIsExit(eff)) return flatMapEager2(eff, () => finish(state));
      let first = true;
      return suspend2(() => {
        if (!first) return parse(input, options);
        first = false;
        return flatMap3(eff, () => finish(state));
      });
    };
    return (input, options) => {
      if (input === missing) return missingExit;
      try {
        if (!Array.isArray(input)) {
          return fail7(new InvalidType(ast, input, options));
        }
        if (!elements) {
          elements = ast.elements.map((ast2) => ({
            ast: ast2,
            parser: compileField2(ast2)
          }));
          rest = ast.rest.map((ast2) => ({
            ast: ast2,
            parser: compileField2(ast2)
          }));
          if (elementLen === 0 && rest.length === 1) itemRefinement = refinements.get(rest[0].parser);
        }
        return parse(input, options);
      } catch (error) {
        return die3(error);
      }
    };
  }
  /** @internal */
  recur(recur) {
    const elements = mapOrSame(this.elements, recur);
    const rest = mapOrSame(this.rest, recur);
    return elements === this.elements && rest === this.rest ? this : new Arrays(this.isMutable, elements, rest, this.annotations, this.checks, void 0, this.context, this.encodingChecks);
  }
  /** @internal */
  flip(recur) {
    return flipChecks(this.recur(recur));
  }
  /** @internal */
  getExpected() {
    return "array";
  }
};
function stepArray(s, item, exit3, i) {
  if (exit3._tag === "Failure") {
    return wrapPropertyKeyIssue(s, s.ast, i, exit3);
  }
  const value3 = isSameExit(exit3) ? item : exit3[args];
  if (value3 !== missing) {
    s.output[i] = value3;
  } else {
    const p = s.getParser(s.tailThreshold, i);
    if (isOptional(p.ast)) return;
    return addIssue(s, s.ast, new Pointer([i], new MissingKey(p.ast.context?.annotations)));
  }
}
var parseArrayOptions = {
  onItem(s, item, i) {
    const value3 = i < s.len ? item : missing;
    return s.getParser(s.tailThreshold, i).parser(value3, s.options);
  },
  step: stepArray
};
var parseArray = /* @__PURE__ */ iterateEager()(parseArrayOptions);
var parseArrayConcurrent = /* @__PURE__ */ iterateConcurrent()(parseArrayOptions);
var wrapPropertyKeyIssue = (s, ast, key, exit3) => {
  if (exit3.cause.reasons.length === 0) {
    return exit3;
  }
  const issue = getSchemaIssue(exit3.cause);
  if (issue === void 0) {
    return failCause3(map4(exit3.cause, (issue2) => new Composite(ast, [new Pointer([key], issue2)], s.input, s.options)));
  }
  return addIssue(s, ast, new Pointer([key], issue));
};
var addIssue = (s, ast, issue) => {
  if (s.options.errors !== "all") {
    return fail5(new Composite(ast, [issue], s.input, s.options));
  }
  if (s.issues) s.issues.push(issue);
  else s.issues = [issue];
};
var FINITE_PATTERN = "[+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)(?:[Ee][+-]?\\d+)?";
function getIndexSignatureKeys(input, parameter, options = defaultParseOptions) {
  let stringKeys;
  let symbolKeys;
  function go(parameter2) {
    switch (parameter2._tag) {
      case "String":
      case "TemplateLiteral":
        return (stringKeys ??= Object.keys(input)).filter((k) => parameter2.matchPart(k, options) !== void 0);
      case "Number":
        return (stringKeys ??= Object.keys(input)).filter((k) => parameter2.matchKey(k, options) !== void 0);
      case "Symbol":
        return (symbolKeys ??= Object.getOwnPropertySymbols(input)).filter((k) => Object.prototype.propertyIsEnumerable.call(input, k) && parameter2.matchKey(k, options) !== void 0);
      case "Union":
        return [...new Set(parameter2.types.flatMap(go))];
      default:
        return [];
    }
  }
  return go(parameterFromPropertyKey(toEncoded(parameter)));
}
var PropertySignature = class {
  name;
  type;
  constructor(name, type) {
    this.name = name;
    this.type = type;
  }
};
function isIndexSignatureParameterSide(ast) {
  switch (ast._tag) {
    case "String":
    case "Number":
    case "Symbol":
    case "TemplateLiteral":
      return true;
    case "Union":
      return ast.types.every(isIndexSignatureParameterSide);
    default:
      return false;
  }
}
function isIndexSignatureParameterEncodedSide(ast) {
  const encoded2 = getLastEncoding(ast);
  switch (encoded2._tag) {
    case "String":
    case "Number":
    case "Symbol":
    case "TemplateLiteral":
      return true;
    case "Union":
      return encoded2.types.every(isIndexSignatureParameterEncodedSide);
    default:
      return false;
  }
}
function isIndexSignatureParameter(ast) {
  return isIndexSignatureParameterSide(ast) && isIndexSignatureParameterEncodedSide(ast);
}
var IndexSignature = class {
  parameter;
  type;
  constructor(parameter, type) {
    if (!isIndexSignatureParameter(parameter)) {
      throw new Error(`Invalid index signature parameter ${parameter._tag}`);
    }
    this.parameter = parameter;
    this.type = type;
    if (isOptional(type) || type.encoding !== void 0 && isOptional(toEncoded(type))) {
      throw new Error("Cannot use `Schema.optionalKey` or `Schema.optional` with index signatures. Index signatures already allow keys to be absent; use `Schema.UndefinedOr` to allow `undefined` values.");
    }
  }
};
var Objects = class extends ASTNodeImpl {
  _tag = "Objects";
  propertySignatures;
  indexSignatures;
  encodingChecks;
  constructor(propertySignatures, indexSignatures, annotations, checks, encoding, context3, encodingChecks) {
    super(annotations, checks, encoding, context3);
    this.propertySignatures = propertySignatures;
    this.indexSignatures = indexSignatures;
    this.encodingChecks = encodingChecks;
  }
  /** @internal */
  getParser(compile3, compileField2 = compile3) {
    const ast = this;
    const hasProperties = ast.propertySignatures.length;
    const indexCount = ast.indexSignatures.length;
    if (!hasProperties && !indexCount) {
      return fromRefinement(ast, isNotNullish);
    }
    let properties;
    let indexes;
    const compileMembers = () => {
      if (!properties) {
        properties = ast.propertySignatures.map((ps) => ({
          parser: compileField2(ps.type),
          name: ps.name,
          type: ps.type,
          ownOnly: requiresOwnProperty(ps.name)
        }));
        indexes = indexCount ? ast.indexSignatures.map((is2) => ({
          is: is2,
          parserKey: compile3(parameterFromPropertyKey(is2.parameter)),
          parserValue: compileField2(is2.type)
        })) : void 0;
      }
      return properties;
    };
    const makeFallback = () => {
      const expectedKeys = new Set(ast.propertySignatures.map((ps) => typeof ps.name === "number" ? globalThis.String(ps.name) : ps.name));
      const finishIndex = (s, key, k2, inputValue, exitValue) => {
        if (exitValue._tag === "Failure") {
          return wrapPropertyKeyIssue(s, ast, key, exitValue) ?? void_2;
        }
        const value3 = isSameExit(exitValue) ? inputValue : exitValue[args];
        if (k2 !== missing && value3 !== missing) {
          if (hasProperties && (expectedKeys.has(key) || expectedKeys.has(typeof k2 === "number" ? globalThis.String(k2) : k2))) return void_2;
          assignProperty(s.out, k2, value3);
        }
        return void_2;
      };
      const parseIndex = (s, key, index, exitKey) => {
        if (!exitKey) {
          const eff = index.parserKey(key, s.options);
          if (!effectIsExit(eff)) {
            return flatMap3(exit2(eff), (exit3) => parseIndex(s, key, index, exit3));
          }
          exitKey = eff;
        }
        if (exitKey._tag === "Failure") {
          return wrapPropertyKeyIssue(s, ast, key, exitKey) ?? void_2;
        }
        const k2 = isSameExit(exitKey) ? key : exitKey[args];
        const inputValue = s.input[key];
        const result2 = index.parserValue(inputValue, s.options);
        return effectIsExit(result2) ? finishIndex(s, key, k2, inputValue, result2) : flatMap3(exit2(result2), (exit3) => finishIndex(s, key, k2, inputValue, exit3));
      };
      const parseStringIndex = (s, key, index) => {
        const inputValue = s.input[key];
        const result2 = index.parserValue(inputValue, s.options);
        return effectIsExit(result2) ? finishIndex(s, key, key, inputValue, result2) : flatMap3(exit2(result2), (exit3) => finishIndex(s, key, key, inputValue, exit3));
      };
      const parseIndexes = indexCount ? iterateConcurrent()({
        onItem: (s, [key, index]) => index.is.parameter === string2 ? parseStringIndex(s, key, index) : parseIndex(s, key, index),
        step: (_s, _item, exit3) => exit3._tag === "Failure" ? exit3 : void 0
      }) : void 0;
      return fnUntracedEager2(function* (input, options) {
        if (input === missing) {
          return missing;
        }
        if (!(typeof input === "object" && input !== null && !Array.isArray(input))) {
          return yield* fail7(new InvalidType(ast, input, options));
        }
        compileMembers();
        const record2 = input;
        const out = {};
        const state = {
          ast,
          input: record2,
          out,
          issues: void 0,
          options
        };
        const onExcessPropertyError = options.onExcessProperty === "error";
        const concurrency = options.concurrency === void 0 ? 1 : resolveConcurrency(options.concurrency);
        const indexKeys = indexCount && onExcessPropertyError ? ast.indexSignatures.map((index) => getIndexSignatureKeys(record2, index.parameter, options)) : void 0;
        if (onExcessPropertyError) {
          const coveredKeys = indexKeys ? new Set(expectedKeys) : expectedKeys;
          if (indexKeys) {
            for (const keys of indexKeys) {
              for (const key of keys) coveredKeys.add(key);
            }
          }
          const inputKeys = ownEnumerableKeys(record2);
          for (let i = 0; i < inputKeys.length; i++) {
            const key = inputKeys[i];
            if (!coveredKeys.has(key)) {
              const unexpected = new UnexpectedKey(ast, record2[key], options);
              const failure = addIssue(state, ast, new Pointer([key], unexpected));
              if (failure) return yield* failure;
            }
          }
        }
        if (hasProperties) {
          const eff = concurrency === 1 ? parseProperties(state, properties) : parsePropertiesConcurrent(state, properties, {
            concurrency
          });
          if (eff) yield* eff;
        }
        if (indexCount && concurrency === 1) {
          for (let i = 0; i < indexCount; i++) {
            const index = indexes[i];
            const parse = index.is.parameter === string2 ? parseStringIndex : parseIndex;
            const keys = indexKeys?.[i] ?? (index.is.parameter === string2 ? Object.keys(record2) : getIndexSignatureKeys(record2, index.is.parameter, options));
            for (let j = 0; j < keys.length; j++) {
              const eff = parse(state, keys[j], index);
              if (!effectIsExit(eff)) yield* eff;
              else if (eff._tag === "Failure") return yield* eff;
            }
          }
        } else if (parseIndexes) {
          const keyPairs = empty2();
          for (let i = 0; i < indexCount; i++) {
            const index = indexes[i];
            const keys = indexKeys?.[i] ?? (index.is.parameter === string2 ? Object.keys(record2) : getIndexSignatureKeys(record2, index.is.parameter, options));
            for (let j = 0; j < keys.length; j++) {
              keyPairs.push([keys[j], index]);
            }
          }
          const eff = parseIndexes(state, keyPairs, {
            concurrency
          });
          if (eff) yield* eff;
        }
        if (state.issues) {
          return yield* fail7(new Composite(ast, state.issues, input, options));
        }
        return out;
      });
    };
    if (indexCount) return makeFallback();
    let fallback;
    const resume = (snapshot, index, pending) => {
      const property = properties[index];
      return flatMap3(exit2(pending), (exit3) => {
        const state = {
          ...snapshot,
          out: {
            ...snapshot.out
          }
        };
        const terminal = stepProperty(state, property, exit3);
        if (terminal) return terminal;
        const done4 = () => succeed8(state.out);
        const eff = parseProperties(state, properties.slice(index + 1));
        return eff ? flatMapEager2(eff, done4) : done4();
      });
    };
    return (input, options) => {
      if (input === missing) return missingExit;
      if (options.errors === "all" || options.onExcessProperty !== void 0 || options.concurrency !== void 0 && resolveConcurrency(options.concurrency) !== 1) {
        return (fallback ??= makeFallback())(input, options);
      }
      if (!(typeof input === "object" && input !== null && !Array.isArray(input))) {
        return fail7(new InvalidType(ast, input, options));
      }
      const props = compileMembers();
      const record2 = input;
      const out = {};
      const state = {
        ast,
        input: record2,
        out,
        issues: void 0,
        options
      };
      try {
        for (let index = 0; index < props.length; index++) {
          const property = props[index];
          const name = property.name;
          const hasKey = property.ownOnly ? Object.hasOwn(record2, name) : name in record2;
          const value3 = hasKey ? record2[name] : missing;
          const exit3 = property.parser(value3, options);
          if (!effectIsExit(exit3)) {
            return resume(state, index, exit3);
          }
          if (isSameExit(exit3)) {
            if (hasKey) assignProperty(out, name, value3);
            continue;
          }
          const terminal = stepProperty(state, property, exit3);
          if (terminal) return terminal;
        }
      } catch (error) {
        return die3(error);
      }
      return succeed8(out);
    };
  }
  /** @internal */
  recur(recur, recurParameter = recur) {
    const props = mapOrSame(this.propertySignatures, (ps) => {
      const t = recur(ps.type);
      return t === ps.type ? ps : new PropertySignature(ps.name, t);
    });
    const indexes = mapOrSame(this.indexSignatures, (is2) => {
      const p = recurParameter(is2.parameter);
      const t = recur(is2.type);
      return p === is2.parameter && t === is2.type ? is2 : new IndexSignature(p, t);
    });
    return props === this.propertySignatures && indexes === this.indexSignatures ? this : copy(this, {
      propertySignatures: props,
      indexSignatures: indexes,
      encoding: void 0
    });
  }
  /** @internal */
  flip(recur) {
    return flipChecks(this.recur(recur));
  }
  /** @internal */
  getExpected() {
    if (this.propertySignatures.length === 0 && this.indexSignatures.length === 0) return "object | array";
    return "object";
  }
};
function stepProperty(s, p, exit3) {
  if (exit3._tag === "Failure") {
    return wrapPropertyKeyIssue(s, s.ast, p.name, exit3);
  }
  if (isSameExit(exit3)) return;
  const value3 = exit3[args];
  if (value3 !== missing) {
    assignProperty(s.out, p.name, value3);
    return;
  }
  delete s.out[p.name];
  if (!isOptional(p.type)) {
    return addIssue(s, s.ast, new Pointer([p.name], new MissingKey(p.type.context?.annotations)));
  }
}
var parsePropertiesOptions = {
  onItem(s, p) {
    if (!(p.ownOnly ? Object.hasOwn(s.input, p.name) : p.name in s.input)) {
      return p.parser(missing, s.options);
    }
    const value3 = s.input[p.name];
    assignProperty(s.out, p.name, value3);
    return p.parser(value3, s.options);
  },
  step: stepProperty
};
var parseProperties = /* @__PURE__ */ iterateEager()(parsePropertiesOptions);
var parsePropertiesConcurrent = /* @__PURE__ */ iterateConcurrent()(parsePropertiesOptions);
function combineChecks(a, b) {
  if (!a) return b;
  if (!b) return a;
  return [...a, ...b];
}
function struct(fields, checks, annotations) {
  return new Objects(ownEnumerableKeys(fields).map((key) => {
    return new PropertySignature(key, fields[key].ast);
  }), [], annotations, checks);
}
function getAST(self) {
  return self.ast;
}
function union2(members, options, checks) {
  return new Union(members.map(getAST), options, void 0, checks);
}
var toCandidate = /* @__PURE__ */ memoizeIdempotent((ast) => {
  while (true) {
    if (isSuspend(ast)) return unknown;
    const encoding = ast.encoding;
    if (!encoding) {
      return ast.recur?.(toCandidate, identity) ?? ast;
    }
    if (encoding.some((link4) => link4.transformation._tag === "Middleware" && link4.transformation.decode !== identity)) return unknown;
    ast = encoding[encoding.length - 1].to;
  }
});
function getCandidateTypes(ast) {
  switch (ast._tag) {
    case "Null":
      return ["null"];
    case "Undefined":
      return ["undefined"];
    case "String":
    case "TemplateLiteral":
      return ["string"];
    case "Number":
      return ["number"];
    case "Boolean":
      return ["boolean"];
    case "Symbol":
    case "UniqueSymbol":
      return ["symbol"];
    case "BigInt":
      return ["bigint"];
    case "Arrays":
      return ["array"];
    case "ObjectKeyword":
      return ["object", "array", "function"];
    case "Objects":
      return ast.propertySignatures.length || ast.indexSignatures.length ? ["object"] : ["string", "number", "boolean", "symbol", "bigint", "object", "array", "function"];
    case "Enum":
      return Array.from(new Set(ast.enums.map(([, v]) => typeof v)));
    case "Literal":
      return [typeof ast.literal];
    case "Union":
      return Array.from(new Set(ast.types.flatMap(getCandidateTypes)));
    default:
      return ["null", "undefined", "string", "number", "boolean", "symbol", "bigint", "object", "array", "function"];
  }
}
function collectSentinels(ast) {
  switch (ast._tag) {
    default:
      return [];
    case "Declaration": {
      const s = ast.annotations?.[SENTINELS_ANNOTATION_KEY];
      return Array.isArray(s) ? s : [];
    }
    case "Objects":
      return ast.propertySignatures.flatMap((ps) => {
        const type = ps.type;
        if (!isOptional(type)) {
          if (isLiteral(type)) {
            return [{
              key: ps.name,
              literal: type.literal
            }];
          }
          if (isUniqueSymbol(type)) {
            return [{
              key: ps.name,
              literal: type.symbol
            }];
          }
        }
        return [];
      });
    case "Arrays":
      return ast.elements.flatMap((e, i) => {
        if (!isOptional(e)) {
          if (isLiteral(e)) {
            return [{
              key: i,
              literal: e.literal
            }];
          }
          if (isUniqueSymbol(e)) {
            return [{
              key: i,
              literal: e.symbol
            }];
          }
        }
        return [];
      });
    case "Union": {
      if (ast.types.length === 0) return [];
      const members = ast.types.map((type) => collectSentinels(toCandidate(type)));
      return members[0].filter((s) => members.every((sentinels) => sentinels.some((o) => o.key === s.key && o.literal === s.literal)));
    }
    case "Suspend":
      return collectSentinels(ast.thunk());
  }
}
var candidateIndexCache = /* @__PURE__ */ new WeakMap();
var emptyCandidates = /* @__PURE__ */ Object.freeze([]);
var getRuntimeType = (input) => input === null ? "null" : Array.isArray(input) ? "array" : typeof input;
var objectPrototypeKeys = /* @__PURE__ */ new Set(Reflect.ownKeys(Object.prototype)).add("__proto__");
var requiresOwnProperty = (key) => objectPrototypeKeys.has(typeof key === "number" ? globalThis.String(key) : key);
var hasPropertySignature = (input, key) => Object.hasOwn(input, key) || key in input && !requiresOwnProperty(key);
function getCandidateIndex(types2) {
  let index = candidateIndexCache.get(types2);
  if (index) return index;
  let bySentinel;
  let sentinelCandidateCount = 0;
  let otherwise;
  let literalCandidates;
  let onlyLiterals = true;
  const literalOf2 = [];
  for (let i = 0; i < types2.length; i++) {
    const a = types2[i];
    const encoded2 = toCandidate(a);
    if (isNever2(encoded2)) continue;
    if (isLiteral(encoded2) || isUniqueSymbol(encoded2)) {
      literalCandidates ??= /* @__PURE__ */ new Map();
      const literal = isLiteral(encoded2) ? encoded2.literal : encoded2.symbol;
      literalOf2[i] = literal;
      let arr = literalCandidates.get(literal);
      if (!arr) literalCandidates.set(literal, arr = []);
      arr.push(i);
    } else {
      onlyLiterals = false;
    }
    const sentinels = collectSentinels(encoded2);
    if (sentinels.length) {
      bySentinel ??= /* @__PURE__ */ new Map();
      sentinelCandidateCount++;
      for (const {
        key,
        literal
      } of sentinels) {
        let entry = bySentinel.get(key);
        if (!entry) bySentinel.set(key, entry = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Set()]);
        entry[1].add(i);
        let indexes = entry[0].get(literal);
        if (!indexes) entry[0].set(literal, indexes = /* @__PURE__ */ new Set());
        indexes.add(i);
      }
    } else {
      otherwise ??= {};
      const candidateTypes = getCandidateTypes(encoded2);
      for (const t of candidateTypes) (otherwise[t] ??= []).push(i);
    }
  }
  const fallbacks = {};
  const getFallback = (type) => fallbacks[type] ??= Object.freeze(otherwise?.[type] ?? emptyCandidates);
  if (onlyLiterals && literalCandidates) {
    literalCandidates.forEach(Object.freeze);
    index = (input) => literalCandidates.get(input) ?? emptyCandidates;
  } else if (bySentinel?.size === 1 && !otherwise) {
    const [key, [byValue]] = bySentinel.entries().next().value;
    const candidates = /* @__PURE__ */ new Map();
    for (const [literal, indexes] of byValue) {
      candidates.set(literal, Object.freeze(Array.from(indexes)));
    }
    const all3 = Object.freeze(types2.map((_, i) => i));
    index = (input, isConstructor) => {
      if (isObjectKeyword(input)) {
        const value3 = hasPropertySignature(input, key) ? input[key] : void 0;
        if (value3 !== void 0) return candidates.get(value3) ?? emptyCandidates;
        if (isConstructor) return all3;
      }
      return emptyCandidates;
    };
  } else if (bySentinel) {
    let commonSentinel;
    for (const entry of bySentinel) {
      if ((!commonSentinel || entry[1][0].size > commonSentinel[1][0].size) && entry[1][1].size === sentinelCandidateCount) {
        commonSentinel = entry;
      }
    }
    index = (input, isConstructor) => {
      const runtimeType = getRuntimeType(input);
      if (!isObjectKeyword(input)) return getFallback(runtimeType);
      const selected = new Set(otherwise?.[runtimeType]);
      let directKey;
      if (commonSentinel) {
        const [key, [byValue]] = commonSentinel;
        const hasKey = hasPropertySignature(input, key);
        const value3 = hasKey ? input[key] : void 0;
        if (hasKey && (!isConstructor || value3 !== void 0)) {
          const match8 = byValue.get(value3);
          if (!match8) return getFallback(runtimeType);
          for (const i of match8) selected.add(i);
          directKey = key;
        }
      }
      if (directKey === void 0) {
        for (const [key, [byValue, all3]] of bySentinel) {
          const hasKey = hasPropertySignature(input, key);
          const value3 = hasKey ? input[key] : void 0;
          if (hasKey && (!isConstructor || value3 !== void 0)) {
            const match8 = byValue.get(value3);
            if (match8) {
              for (const i of match8) selected.add(i);
            }
          } else if (isConstructor) {
            for (const i of all3) selected.add(i);
          }
        }
      }
      for (const [key, [byValue, all3]] of bySentinel) {
        if (key === directKey) continue;
        const hasKey = hasPropertySignature(input, key);
        const value3 = hasKey ? input[key] : void 0;
        if (hasKey && (!isConstructor || value3 !== void 0)) {
          const match8 = byValue.get(value3);
          for (const i of selected) {
            if (all3.has(i) && !match8?.has(i)) selected.delete(i);
          }
        }
      }
      return Array.from(selected).sort((a, b) => a - b);
    };
  } else {
    index = (input) => {
      const fallback = getFallback(getRuntimeType(input));
      return literalCandidates ? fallback.filter((i) => literalOf2[i] === void 0 || literalOf2[i] === input) : fallback;
    };
  }
  candidateIndexCache.set(types2, index);
  return index;
}
var Union = class extends ASTNodeImpl {
  _tag = "Union";
  types;
  options;
  encodingChecks;
  constructor(types2, options, annotations, checks, encoding, context3, encodingChecks) {
    super(annotations, checks, encoding, context3);
    this.types = types2;
    this.options = options;
    this.encodingChecks = encodingChecks;
  }
  /** @internal */
  getParser(compile3, compileField2) {
    const ast = this;
    const isConstructor = compileField2 !== void 0;
    const parsers = [];
    const parser = (i) => parsers[i] ??= compile3(ast.types[i]);
    let index;
    return (input, options) => {
      if (input === missing) {
        return missingExit;
      }
      const candidates = (index ??= getCandidateIndex(ast.types))(input, isConstructor);
      if (candidates.length === 0) {
        return fail7(new AnyOf(ast, [], input, options));
      }
      if (candidates.length === 1) {
        const result2 = parser(candidates[0])(input, options);
        if (result2._tag === "Success") return result2;
        return effectIsExit(result2) ? failSingleUnionCandidate(ast, result2.cause, input, options) : catchSingleUnionCandidate(ast, result2, input, options);
      }
      return parseUnionCandidates(ast, parser, candidates, input, options);
    };
  }
  /** @internal */
  recur(recur) {
    const types2 = mapOrSame(this.types, recur);
    return types2 === this.types ? this : copy(this, {
      types: types2,
      encoding: void 0
    });
  }
  /** @internal */
  flip(recur) {
    return flipChecks(this.recur(recur));
  }
  /** @internal */
  matchPart(s, options) {
    for (const type of this.types) {
      const out = type.matchPart(s, options);
      if (out !== void 0) return out;
    }
    return void 0;
  }
  /** @internal */
  getExpected(getExpected2) {
    const expected = this.annotations?.expected;
    if (typeof expected === "string") return expected;
    if (this.types.length === 0) return "never";
    const types2 = this.types.map((type) => {
      const encoded2 = toEncoded(type);
      switch (encoded2._tag) {
        case "Arrays": {
          const literals2 = encoded2.elements.filter(isLiteral);
          if (literals2.length > 0) {
            return `${formatIsMutable(encoded2.isMutable)}[ ${literals2.map((e) => getExpected2(e) + formatIsOptional(e.context?.isOptional)).join(", ")}, ... ]`;
          }
          break;
        }
        case "Objects": {
          const literals2 = encoded2.propertySignatures.filter((ps) => isLiteral(ps.type));
          if (literals2.length > 0) {
            return `{ ${literals2.map((ps) => `${formatIsMutable(ps.type.context?.isMutable)}${formatPropertyKey(ps.name)}${formatIsOptional(ps.type.context?.isOptional)}: ${getExpected2(ps.type)}`).join(", ")}, ... }`;
          }
          break;
        }
      }
      return getExpected2(encoded2);
    });
    return Array.from(new Set(types2)).join(" | ");
  }
};
function failSingleUnionCandidate(ast, cause, input, options) {
  const issue = getSchemaIssue(cause);
  if (!issue) return failCause3(cause);
  return fail5(new AnyOf(ast, [issue], input, options));
}
function catchSingleUnionCandidate(ast, result2, input, options) {
  return catchCause2(result2, (cause) => failSingleUnionCandidate(ast, cause, input, options));
}
function parseUnionCandidates(ast, parser, candidates, input, options) {
  const state = {
    ast,
    parser,
    input,
    out: void 0,
    successes: ast.options?.mode === "oneOf" ? [] : void 0,
    issues: void 0,
    options
  };
  const eff = parseUnion(state, candidates);
  if (!eff) {
    if (state.out) return state.out;
    return fail7(new AnyOf(ast, state.issues ?? [], input, options));
  }
  if (effectIsExit(eff)) return resumeUnion(eff, state);
  let first = true;
  return suspend2(() => {
    if (!first) return parseUnionCandidates(ast, parser, candidates, input, options);
    first = false;
    return resumeUnion(eff, state);
  });
}
function resumeUnion(eff, state) {
  return flatMapEager2(eff, (_) => {
    if (state.out) return isSameExit(state.out) ? succeed6(state.input) : state.out;
    return fail7(new AnyOf(state.ast, state.issues ?? [], state.input, state.options));
  });
}
var parseUnion = /* @__PURE__ */ iterateEager()({
  onItem(s, i) {
    return s.parser(i)(s.input, s.options);
  },
  step(s, i, exit3) {
    if (exit3._tag === "Failure") {
      const issue = getSchemaIssue(exit3.cause);
      if (issue === void 0) {
        return exit3;
      }
      if (s.issues) s.issues.push(issue);
      else s.issues = [issue];
    } else {
      if (s.out && s.successes) {
        s.successes.push(s.ast.types[i]);
        return fail5(new OneOf(s.ast, s.successes, s.input, s.options));
      }
      s.out = exit3;
      if (s.successes) {
        s.successes.push(s.ast.types[i]);
      } else {
        return void_2;
      }
    }
  }
});
var nonFiniteLiterals = /* @__PURE__ */ new Union([/* @__PURE__ */ new Literal("Infinity"), /* @__PURE__ */ new Literal("-Infinity"), /* @__PURE__ */ new Literal("NaN")]);
function formatIsMutable(isMutable2) {
  return isMutable2 ? "" : "readonly ";
}
function formatIsOptional(isOptional2) {
  return isOptional2 ? "?" : "";
}
function memoizeThunk(thunk) {
  let ast;
  return () => ast ??= thunk();
}
var Filter2 = class extends Class {
  _tag = "Filter";
  run;
  annotations;
  /**
   * Whether the parsing process should be aborted after this check has failed.
   */
  aborted;
  constructor(run2, annotations = void 0, aborted = false) {
    super();
    this.run = run2;
    this.annotations = annotations;
    this.aborted = aborted;
  }
  annotate(annotations) {
    return new Filter2(this.run, {
      ...this.annotations,
      ...annotations
    }, this.aborted);
  }
  abort() {
    return new Filter2(this.run, this.annotations, true);
  }
  and(other, annotations) {
    return new FilterGroup([this, other], annotations);
  }
};
var FilterGroup = class extends Class {
  _tag = "FilterGroup";
  checks;
  annotations;
  constructor(checks, annotations = void 0) {
    super();
    this.checks = checks;
    this.annotations = annotations;
  }
  annotate(annotations) {
    return new FilterGroup(this.checks, {
      ...this.annotations,
      ...annotations
    });
  }
  and(other, annotations) {
    return new FilterGroup([this, other], annotations);
  }
};
function makeFilter2(filter7, annotations, aborted = false) {
  return new Filter2((input, ast, options) => normalizeFilterOutput(ast, filter7(input, ast, options), input, options), annotations, aborted);
}
function isFinite2(annotations) {
  return makeFilter2((n) => globalThis.Number.isFinite(n), {
    expected: "a finite number",
    representation: {
      id: "effect/schema/isFinite",
      payload: null
    },
    toJsonSchema: () => ({
      type: "number"
    }),
    arbitraryConstraint: {
      number: "finite"
    },
    ...annotations
  });
}
var finite = /* @__PURE__ */ appendChecks(number2, [/* @__PURE__ */ isFinite2()]);
var numberToJson = /* @__PURE__ */ new Link(/* @__PURE__ */ new Union([finite, nonFiniteLiterals]), /* @__PURE__ */ new Transformation(/* @__PURE__ */ Number3(), /* @__PURE__ */ transform((n) => globalThis.Number.isFinite(n) ? n : globalThis.String(n))));
function isPattern(regExp, annotations) {
  const copy3 = new globalThis.RegExp(regExp);
  const payload = {
    source: copy3.source,
    flags: copy3.flags
  };
  return makeFilter2((s) => {
    copy3.lastIndex = 0;
    return copy3.test(s);
  }, {
    expected: `a string matching the RegExp ${payload.source}`,
    representation: {
      id: "effect/schema/isPattern",
      payload
    },
    // Keep the filter exportable so its JSON Schema annotations are preserved
    // when the RegExp constraint itself is omitted.
    toJsonSchema: () => [{}, true],
    arbitraryConstraint: {
      patterns: [payload]
    },
    ...annotations
  });
}
var bodyOwners = /* @__PURE__ */ new WeakMap();
function copy(ast, changes) {
  return Object.assign(Object.create(Object.getPrototypeOf(ast)), ast, changes);
}
function copyBody(ast, changes) {
  const out = copy(ast, changes);
  bodyOwners.set(out, getContextOwner(ast));
  return out;
}
function getContextOwner(ast) {
  const existing = bodyOwners.get(ast);
  if (existing !== void 0) return existing;
  if (ast.encoding === void 0) return ast;
  const owner = copy(ast, {
    encoding: void 0
  });
  bodyOwners.set(ast, owner);
  return owner;
}
function replaceEncoding(ast, encoding) {
  return ast.encoding === encoding ? ast : copyBody(ast, {
    encoding
  });
}
function replaceContext(ast, context3) {
  if (ast.context === context3) {
    return ast;
  }
  const owner = getContextOwner(ast);
  if (owner.context === context3 && owner.encoding === ast.encoding) {
    return owner;
  }
  return copyBody(ast, {
    context: context3
  });
}
function getLastEncoding(ast) {
  return ast.encoding ? getLastEncoding(ast.encoding[ast.encoding.length - 1].to) : ast;
}
function annotate(ast, annotations) {
  if (ast.checks) {
    return replaceChecks(ast, mapLast(ast.checks, (check) => check.annotate(annotations)));
  }
  return copy(ast, {
    annotations: {
      ...ast.annotations,
      ...annotations
    }
  });
}
function replaceChecks(ast, checks) {
  if (ast._tag === "Suspend" && checks) {
    throw new Error("Cannot add checks to Suspend");
  }
  if (ast.checks === checks) {
    return ast;
  }
  return copy(ast, {
    checks
  });
}
function appendChecks(ast, checks) {
  return replaceChecks(ast, combineChecks(ast.checks, checks));
}
function mapLink(link4, f) {
  const to = f(link4.to);
  return to === link4.to ? link4 : new Link(to, link4.transformation);
}
function mapLast(items, f) {
  const last = items[items.length - 1];
  const out = f(last);
  if (last === out) return items;
  const copy3 = [...items];
  copy3[copy3.length - 1] = out;
  return copy3;
}
function updateLastLink(encoding, f) {
  return mapLast(encoding, (link4) => mapLink(link4, f));
}
function applyToLastLink(f) {
  return (ast) => ast.encoding ? replaceEncoding(ast, updateLastLink(ast.encoding, f)) : ast;
}
function applyToSelfOrLastLinkEncodingIdempotent(f, options) {
  function out(ast) {
    if (ast.encoding) {
      const last = ast.encoding[ast.encoding.length - 1];
      return options?.stopAt?.(last) ? ast : replaceEncoding(ast, updateLastLink(ast.encoding, out));
    }
    return f(ast);
  }
  return memoizeIdempotent(out);
}
function appendTransformation(from, transformation, to) {
  const link4 = new Link(from, transformation);
  return replaceEncoding(to, to.encoding ? [...to.encoding, link4] : [link4]);
}
function mapOrSame(as3, f) {
  let out;
  for (let i = 0; i < as3.length; i++) {
    const a = as3[i];
    const fa = f(a);
    if (out) {
      out[i] = fa;
    } else if (fa !== a) {
      out = new Array(as3.length);
      for (let j = 0; j < i; j++) {
        out[j] = as3[j];
      }
      out[i] = fa;
    }
  }
  return out ?? as3;
}
function updateContext3(ast, optional3 = isOptional(ast), mutable2 = isMutable(ast), constructorDefault = ast.context?.constructorDefault, annotations = ast.context?.annotations) {
  return replaceContext(ast, new Context(optional3, mutable2, constructorDefault, annotations));
}
function setContextFlag(key) {
  const optional3 = key === "isOptional" ? true : void 0;
  const mutable2 = key === "isMutable" ? true : void 0;
  const set2 = memoizeIdempotent((ast) => last(ast.context?.[key] ? ast : updateContext3(ast, optional3, mutable2)));
  const last = applyToLastLink(set2);
  return set2;
}
function annotateKey(ast, annotations) {
  return updateContext3(ast, void 0, void 0, void 0, ast.context ? {
    ...ast.context.annotations,
    ...annotations
  } : annotations);
}
var optionalKey = /* @__PURE__ */ setContextFlag("isOptional");
var optional = /* @__PURE__ */ memoize((ast) => optionalKey(new Union([ast, undefined_2])));
function withConstructorDefault(ast, defaultValue) {
  return updateContext3(ast, void 0, void 0, defaultValue);
}
function decodeTo(from, to, transformation) {
  return appendTransformation(from, transformation, to);
}
function parseParameter(ast) {
  const literals2 = [];
  const parameters = [];
  function addLiteral(literal) {
    if (!literals2.includes(literal)) {
      literals2.push(literal);
    }
  }
  function go(ast2) {
    switch (ast2._tag) {
      case "Literal":
        if (isPropertyKey(ast2.literal)) {
          addLiteral(ast2.literal);
        }
        return;
      case "UniqueSymbol":
        addLiteral(ast2.symbol);
        return;
      case "Enum":
        for (const [, value3] of ast2.enums) {
          addLiteral(value3);
        }
        return;
      case "Never":
        return;
      case "Union":
        for (let i = 0; i < ast2.types.length; i++) {
          go(ast2.types[i]);
        }
        return;
      default:
        parameters.push(ast2);
    }
  }
  go(ast);
  return {
    literals: literals2,
    parameters
  };
}
function record(key, value3) {
  const {
    literals: literals2,
    parameters: indexSignatures
  } = parseParameter(key);
  return new Objects(literals2.map((literal) => new PropertySignature(literal, value3)), indexSignatures.map((parameter) => new IndexSignature(parameter, value3)));
}
function isOptional(ast) {
  return ast.context?.isOptional ?? false;
}
function isMutable(ast) {
  return ast.context?.isMutable ?? false;
}
function isStructuralCheck(check) {
  return check.annotations?.[STRUCTURAL_ANNOTATION_KEY] === true || check._tag === "FilterGroup" && check.checks.every(isStructuralCheck);
}
function extractStructuralChecks(checks) {
  function extract(check) {
    if (isStructuralCheck(check)) return [check];
    return check._tag === "FilterGroup" ? check.checks.flatMap(extract) : [];
  }
  const out = checks.flatMap(extract);
  return isArrayNonEmpty2(out) ? out : void 0;
}
function everyNode(root, predicate, proven) {
  const nodes = /* @__PURE__ */ new Set([root]);
  for (const ast of nodes) {
    if (proven?.has(ast)) continue;
    if (!predicate(ast)) return false;
    if (!isSuspend(ast) && "recur" in ast) ast.recur(visit);
  }
  if (proven) {
    for (const ast of nodes) {
      proven.add(ast);
    }
  }
  return true;
  function visit(child) {
    nodes.add(child);
    return child;
  }
}
var preservesShape = /* @__PURE__ */ new WeakSet();
function projectChecks(ast, checks) {
  const structural = isArrays(ast) || isObjects(ast) || isDeclaration(ast) && ast.typeParameters.length > 0;
  if (structural && checks.every(isStructuralCheck) || everyNode(ast, (node) => !node.encoding && !isSuspend(node), preservesShape)) {
    return checks;
  }
  if (structural) return extractStructuralChecks(checks);
}
function hasDirectionalParser(ast) {
  return isDeclaration(ast) && ast.encodingRun !== void 0 && ast.encodingRun !== ast.run;
}
function canReuse(root, edge) {
  function same(ast) {
    if (isSuspend(ast)) return ast.thunk === edge;
    return !hasDirectionalParser(ast) && !("encodingChecks" in ast && ast.checks && projectChecks(ast, ast.checks) !== ast.checks);
  }
  return everyNode(root, same);
}
var types = /* @__PURE__ */ new WeakMap();
var reversed = /* @__PURE__ */ new WeakMap();
var encoded = /* @__PURE__ */ new WeakSet();
var reprojected = /* @__PURE__ */ new WeakSet();
var flippedFrom = /* @__PURE__ */ new WeakMap();
var flippedThunks = /* @__PURE__ */ new WeakMap();
var toType = (ast) => flippedFrom.has(ast) ? toFlippedType(ast) : stripEncoding(ast);
var toFlippedType = /* @__PURE__ */ memoize((ast) => {
  const source = flippedFrom.get(ast);
  if (source && encoded.has(source)) return source;
  const out = stripEncoding(ast);
  if (source) encoded.add(out);
  return out;
});
function stripEncoding(ast) {
  const cached3 = types.get(ast);
  if (cached3) return cached3;
  const source = flippedFrom.get(ast);
  const wasProjected = source && types.get(source) === source;
  const out = source && reversed.get(source) || projectType(ast);
  if (wasProjected) reversed.set(source, out);
  types.set(ast, out);
  if (out !== ast) types.set(out, out);
  return out;
}
function projectOwner(ast, project) {
  const owner = getContextOwner(ast);
  if (owner !== ast) {
    const out = project(owner);
    return out === owner && !ast.encoding ? ast : replaceContext(out, ast.context);
  }
}
function projectType(ast) {
  const owned = projectOwner(ast, stripEncoding);
  if (owned) return owned;
  if (isSuspend(ast)) return flippedThunks.get(ast.thunk)?.project(ast) ?? ast.recur(stripEncoding);
  const type = "recur" in ast ? ast.recur(stripEncoding) : ast;
  if ("encodingChecks" in type && type.encodingChecks) {
    return copy(type, {
      encodingChecks: void 0,
      checks: combineChecks(projectChecks(ast, type.encodingChecks), type.checks)
    });
  }
  return type === ast && hasDirectionalParser(type) && flippedFrom.has(ast) ? copy(type, {}) : type;
}
var toEncoded = (ast) => toType(flip2(ast));
function flipEncoding(ast, encoding) {
  let from = replaceEncoding(ast, void 0);
  const reversed2 = encoding.map((link4) => {
    const out = new Link(flip2(from), link4.transformation.flip());
    from = link4.to;
    return out;
  }).reverse();
  const to = flip2(from);
  return replaceEncoding(to, to.encoding ? [...to.encoding, ...reversed2] : reversed2);
}
var flip2 = /* @__PURE__ */ memoize((ast) => {
  const out = flipAST(ast);
  if (out !== ast) flippedFrom.set(out, ast);
  return out;
});
function flipAST(ast) {
  if (ast.encoding) {
    return flipEncoding(ast, ast.encoding);
  }
  const owned = projectOwner(ast, flip2);
  if (owned) return owned;
  if (isSuspend(ast)) {
    const previous = flippedThunks.get(ast.thunk);
    if (previous) return copy(ast, {
      thunk: previous.source.thunk
    });
    const flipped = ast.recur(flip2);
    flippedThunks.set(flipped.thunk, {
      source: ast,
      project(node) {
        const thunk = memoizeThunk(() => reverseBody(ast.thunk(), thunk));
        return copy(node, {
          thunk
        });
      }
    });
    return flipped;
  }
  return "flip" in ast ? ast.flip(flip2) : ast;
}
function reverseBody(body, edge) {
  if (types.get(body) !== body) return stripEncoding(flip2(body));
  const existing = reversed.get(body);
  if (existing) return existing;
  if (canReuse(body, edge)) {
    reversed.set(body, body);
    return body;
  }
  const out = stripEncoding(flip2(body));
  if (reprojected.has(body) && !reversed.has(out)) reversed.set(out, body);
  reprojected.add(out);
  return out;
}
function fromConst(ast, value3) {
  const succeed9 = value3 === 0 ? sameExit : succeed8(value3);
  return (input, options) => {
    if (input === missing) return missingExit;
    if (input === value3) return succeed9;
    return fail7(new InvalidType(ast, input, options));
  };
}
var refinements = /* @__PURE__ */ new WeakMap();
function fromRefinement(ast, refinement) {
  const parser = (input, options) => {
    if (input === missing) return missingExit;
    if (refinement(input)) return sameExit;
    return fail7(new InvalidType(ast, input, options));
  };
  refinements.set(parser, refinement);
  return parser;
}
var templateNumberPrefix = /* @__PURE__ */ new globalThis.RegExp(FINITE_PATTERN, "y");
var parameterFromPropertyKey = /* @__PURE__ */ applyToSelfOrLastLinkEncodingIdempotent((ast) => {
  switch (ast._tag) {
    default:
      return ast;
    case "Number":
      return ast.toCodecStringTree();
    case "Union":
      return ast.recur(parameterFromPropertyKey);
  }
});
var isStringFiniteRegExp = /* @__PURE__ */ new globalThis.RegExp(`^${FINITE_PATTERN}$`);
var isStringNumberRegExp = /* @__PURE__ */ new globalThis.RegExp(`^(?:${FINITE_PATTERN}|Infinity|-Infinity|NaN)$`);
function isStringFinite(annotations) {
  return isPattern(isStringFiniteRegExp, {
    expected: "a string representing a finite number",
    representation: {
      id: "effect/schema/isStringFinite",
      payload: null
    },
    toJsonSchema: () => ({
      pattern: isStringFiniteRegExp.source
    }),
    ...annotations
  });
}
var finiteString = /* @__PURE__ */ appendChecks(string2, [/* @__PURE__ */ isStringFinite()]);
var finiteToString = /* @__PURE__ */ new Link(finiteString, numberFromString);
var numberToString = /* @__PURE__ */ new Link(/* @__PURE__ */ new Union([finiteString, nonFiniteLiterals]), numberFromString);
var BIGINT_PATTERN = "-?\\d+";
var isStringBigIntRegExp = /* @__PURE__ */ new globalThis.RegExp(`^${BIGINT_PATTERN}$`);
var REGEXP_PATTERN = "Symbol\\(([\\s\\S]*)\\)";
var isStringSymbolRegExp = /* @__PURE__ */ new globalThis.RegExp(`^${REGEXP_PATTERN}$`);
function collectIssues(checks, value3, issues, ast, options) {
  for (let i = 0; i < checks.length; i++) {
    const check = checks[i];
    if (check._tag === "FilterGroup") {
      issues = collectIssues(check.checks, value3, issues, ast, options);
      if (issues && (options.errors !== "all" || issues[issues.length - 1].filter.aborted)) {
        return issues;
      }
    } else {
      const issue = check.run(value3, ast, options);
      if (issue) {
        const filter7 = new Filter(check, issue, value3, options);
        if (issues) issues.push(filter7);
        else issues = [filter7];
        if (options.errors !== "all" || check.aborted) {
          return issues;
        }
      }
    }
  }
  return issues;
}
function getConstructorDescriptor(ast) {
  if (!isDeclaration(ast)) return void 0;
  const getDescriptor = ast.annotations?.[CONSTRUCTOR_ANNOTATION_KEY];
  return isFunction(getDescriptor) ? getDescriptor(ast.typeParameters) : void 0;
}
function isJsonLeaf(u) {
  return u === null || typeof u === "string" || typeof u === "boolean" || typeof u === "number" && globalThis.Number.isFinite(u);
}
function isStringTreeLeaf(u) {
  return u === void 0 || typeof u === "string";
}
function isTree(u, isLeaf) {
  const cache2 = /* @__PURE__ */ new WeakMap();
  const stack = [];
  outer: while (true) {
    if (typeof u !== "object" || u === null) {
      if (!isLeaf(u)) {
        return false;
      }
    } else {
      const value3 = u;
      const cached3 = cache2.get(value3);
      if (cached3 === false) {
        return false;
      }
      if (cached3 === void 0) {
        const isArray2 = Array.isArray(value3);
        if (!isArray2) {
          const prototype = Object.getPrototypeOf(value3);
          if (prototype !== null && prototype !== Object.prototype && Object.getPrototypeOf(prototype) !== null) {
            return false;
          }
        }
        cache2.set(value3, false);
        stack.push({
          value: value3,
          keys: isArray2 ? value3.length : Object.keys(value3),
          index: 0
        });
      }
    }
    while (stack.length > 0) {
      const frame = stack[stack.length - 1];
      const keys = frame.keys;
      if (typeof keys === "number") {
        if (frame.index < keys) {
          u = frame.value[frame.index++];
          continue outer;
        }
      } else if (frame.index < keys.length) {
        u = frame.value[keys[frame.index++]];
        continue outer;
      }
      cache2.set(frame.value, true);
      stack.pop();
    }
    return true;
  }
}
function isJson(u) {
  return isTree(u, isJsonLeaf);
}
var Json = /* @__PURE__ */ new Declaration([], () => (input, ast, options) => isJson(input) ? sameExit : fail7(new InvalidType(ast, input, options)), {
  representation: {
    id: "effect/schema/Json",
    payload: null
  },
  expected: "JSON value",
  toCodecJson: () => void 0,
  toCodecStringTree: () => unknownToStringTree
});
function isStringTree(u) {
  return isTree(u, isStringTreeLeaf);
}
var StringTree = /* @__PURE__ */ new Declaration([], () => (input, ast, options) => isStringTree(input) ? sameExit : fail7(new InvalidType(ast, input, options)), {
  expected: "StringTree",
  toCodecStringTree: () => void 0
});
var unknownToStringTree = /* @__PURE__ */ new Link(StringTree, /* @__PURE__ */ passthrough3());

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Brand.js
function nominal() {
  return Object.assign((input) => input, {
    option: (input) => some2(input),
    result: (input) => succeed2(input),
    is: (_) => true
  });
}

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/process/ChildProcessSpawner.js
var ExitCode = /* @__PURE__ */ nominal();
var ProcessId = /* @__PURE__ */ nominal();
var HandleTypeId = "~effect/process/ChildProcessSpawner/ChildProcessHandle";
var HandleProto = {
  [HandleTypeId]: HandleTypeId,
  ...BaseProto,
  toJSON() {
    return {
      _id: "ChildProcessHandle",
      pid: this.pid
    };
  }
};
var makeHandle = (params) => Object.setPrototypeOf({
  ...params
}, HandleProto);
var make18 = (spawn3) => {
  const streamString = (command, options) => spawn3(command).pipe(map5((handle) => decodeText2(options?.includeStderr === true ? handle.all : drainFork(handle.stdout, handle.stderr))), unwrap3);
  const streamLines = (command, options) => splitLines2(streamString(command, options));
  return ChildProcessSpawner.of({
    spawn: spawn3,
    // Return once the process exits, even if descendants keep the pipes open.
    exitCode: (command) => scoped2(flatMap3(spawn3(command), (handle) => raceFirst2(handle.exitCode, andThen2(runDrain2(handle.all), never2)))),
    streamString,
    streamLines,
    lines: (command, options) => runCollect(streamLines(command, options)),
    string: (command, options) => mkString(streamString(command, options))
  });
};
var ChildProcessSpawner = class extends (/* @__PURE__ */ Service()("effect/process/ChildProcessSpawner")) {
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/redacted.js
var redactedRegistry = /* @__PURE__ */ new WeakMap();
var value = (self) => {
  if (redactedRegistry.has(self)) {
    return redactedRegistry.get(self);
  } else {
    throw new Error("Unable to get redacted value" + (self.label ? ` with label: "${self.label}"` : ""));
  }
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Redacted.js
var TypeId26 = "~effect/Redacted";
var isRedacted = (u) => hasProperty2(u, TypeId26);
var make19 = (value3, options) => {
  const self = Object.create(Proto3);
  if (options?.label) {
    self.label = options.label;
  }
  redactedRegistry.set(self, value3);
  return self;
};
var Proto3 = {
  [TypeId26]: {
    _A: (_) => _
  },
  label: void 0,
  ...PipeInspectableProto,
  toJSON() {
    return this.toString();
  },
  toString() {
    return `<redacted${isString(this.label) ? ":" + this.label : ""}>`;
  },
  [symbol]() {
    return hash(redactedRegistry.get(this));
  },
  [symbol2](that) {
    return isRedacted(that) && equals(redactedRegistry.get(this), redactedRegistry.get(that));
  }
};
var value2 = value;

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/process/CommandLine.js
var CommandLineError = class extends (/* @__PURE__ */ TaggedError2("CommandLineError")) {
};
var display = (words, options) => {
  if (words.length === 0) return "";
  const format4 = options?.format ?? "posix";
  return joinWords(format4, words.map((word, i) => isRedacted(word) ? "<redacted>" : escapeControlCharacters(quoteWord(format4, word, i === 0))));
};
var template = (strings, ...expressions) => {
  const index = strings.findIndex((text) => text === void 0);
  if (index !== -1) {
    return fail2(new CommandLineError({
      reason: "InvalidEscape",
      message: `Template part ${index} contains an invalid escape sequence`
    }));
  }
  return parseTemplate(strings, expressions);
};
var unwrap4 = (item) => isRedacted(item) ? value2(item) : String(item);
var toWord = (item) => isRedacted(item) ? item : String(item);
var reservedWords = /* @__PURE__ */ new Set(["!", "{", "}", "and", "begin", "case", "coproc", "do", "done", "elif", "else", "end", "esac", "fi", "for", "foreach", "function", "if", "in", "nocorrect", "not", "or", "repeat", "select", "switch", "then", "time", "until", "while"]);
var quoteWord = (format4, value3, program) => {
  switch (format4) {
    case "posix":
      return program && reservedWords.has(value3) ? `'${value3}'` : quotePosix(value3);
    case "powershell":
      return quotePowerShell(value3);
    case "windows":
      return program && !value3.includes('"') ? quoteWindowsProgram(value3) : quoteWindowsArgument(value3);
  }
};
var joinWords = (format4, quoted) => format4 === "powershell" ? `& ${quoted.join(" ")}` : quoted.join(" ");
var posixSafe = /^[A-Za-z0-9_@+:,./-]+$/;
var quotePosix = (value3) => posixSafe.test(value3) ? value3 : `'${value3.replace(/['\\]/g, (char) => `'\\${char}'`)}'`;
var quotePowerShell = (value3) => `'${value3.replace(/['\u2018\u2019\u201A\u201B]/g, "$&$&")}'`;
var windowsNeedsQuotes = /[ \t\n\v"]/;
var quoteWindowsArgument = (value3) => {
  if (value3.length > 0 && !windowsNeedsQuotes.test(value3)) return value3;
  let out = '"';
  let backslashes = 0;
  for (const char of value3) {
    if (char === "\\") {
      backslashes++;
    } else if (char === '"') {
      out += "\\".repeat(backslashes * 2 + 1) + '"';
      backslashes = 0;
    } else {
      out += "\\".repeat(backslashes) + char;
      backslashes = 0;
    }
  }
  return out + "\\".repeat(backslashes * 2) + '"';
};
var quoteWindowsProgram = (value3) => value3.length > 0 && !/[ \t]/.test(value3) ? value3 : `"${value3}"`;
var controlCharacters = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g;
var controlEscapes = {
  "\n": "\\n",
  "\r": "\\r",
  "	": "\\t"
};
var escapeControlCharacters = (value3) => value3.replace(controlCharacters, (char) => controlEscapes[char] ?? `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`);
var operators = "|&;<>()";
var globs = "*?[";
var expansionStart = /[A-Za-z_0-9{(@*#?$!'"-]/;
var quotedExpansionStart = /[A-Za-z_0-9{(@*#?$!-]/;
var assignmentName = /^[A-Za-z_][A-Za-z0-9_]*\+?$/;
var isBlank = (char) => char === " " || char === "	" || char === "\n";
var unsupportedSyntax = (char, next, wordStart) => {
  if (operators.includes(char)) return `The operator "${char}" needs a shell`;
  if (char === "`") return "Command substitution needs a shell";
  if (char === "$" && next !== void 0 && expansionStart.test(next)) return `The expansion "$${next}" needs a shell`;
  if (globs.includes(char)) return `The glob character "${char}" needs a shell`;
  if (!wordStart) return void 0;
  if (char === "#") return "A comment needs a shell";
  if (char === "~") return "Tilde expansion needs a shell";
  if (char === "=" && next !== void 0 && !isBlank(next)) return 'A leading "=" is expanded by zsh';
  return void 0;
};
var parseTemplate = (texts, values) => {
  const words = [];
  let word = [];
  let plain = true;
  let braceDepth = 0;
  let quote = void 0;
  let quotePart = 0;
  let part = 0;
  const error = (reason, message, at = part) => fail2(new CommandLineError({
    reason,
    message: `${message} in template part ${at}`
  }));
  const endWord = () => {
    if (word.length === 0) return;
    const value3 = word.map(unwrap4).join("");
    words.push(word.length === 1 && isRedacted(word[0]) ? word[0] : word.some(isRedacted) ? make19(value3) : value3);
    word = [];
    plain = true;
    braceDepth = 0;
  };
  const scan = (text) => {
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const next = text[i + 1];
      if (quote === "'") {
        if (char === "'") quote = void 0;
        else word.push(char);
      } else if (quote === '"') {
        if (char === '"') {
          quote = void 0;
        } else if (char === "\\" && next !== void 0 && '$`"\\\n'.includes(next)) {
          if (next !== "\n") word.push(next);
          i++;
        } else if (char === "`") {
          return error("UnsupportedSyntax", "Command substitution needs a shell");
        } else if (char === "$" && next !== void 0 && quotedExpansionStart.test(next)) {
          return error("UnsupportedSyntax", `The expansion "$${next}" needs a shell`);
        } else {
          word.push(char);
        }
      } else if (isBlank(char)) {
        endWord();
      } else if (char === "\\") {
        if (next === void 0) return error("InvalidEscape", "A trailing backslash escapes nothing");
        if (next !== "\n") {
          word.push(next);
          plain = false;
        }
        i++;
      } else if (char === "'" || char === '"') {
        quote = char;
        quotePart = part;
        word.push("");
        plain = false;
      } else {
        const unsupported = unsupportedSyntax(char, next, word.length === 0);
        if (unsupported !== void 0) return error("UnsupportedSyntax", unsupported);
        if (char === "{") {
          braceDepth++;
        } else if (char === "}") {
          if (braceDepth > 0) braceDepth--;
        } else if (braceDepth > 0 && (char === "," || char === "." && next === ".")) {
          return error("UnsupportedSyntax", "Brace expansion needs a shell");
        } else if (char === "=" && words.length === 0 && plain && assignmentName.test(word.join(""))) {
          return error("UnsupportedSyntax", "A variable assignment needs a shell");
        }
        word.push(char);
      }
    }
    return void 0;
  };
  for (; part < texts.length; part++) {
    const failure = scan(texts[part]);
    if (failure !== void 0) return failure;
    if (part === values.length) break;
    const expression = values[part];
    if (Array.isArray(expression)) {
      const after = texts[part + 1][0];
      if (word.length > 0 || (after === void 0 ? part + 1 < values.length : !isBlank(after))) {
        return error("UnsupportedSyntax", "An interpolated array must be a separate argument");
      }
      for (const item of expression) words.push(toWord(item));
    } else {
      word.push(toWord(expression));
      plain = false;
    }
  }
  if (quote !== void 0) return error("UnterminatedQuote", "The quote is not closed", quotePart);
  endWord();
  return succeed2(words);
};

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/process/ChildProcess.js
var TypeId27 = "~effect/process/ChildProcess";
var Proto4 = {
  .../* @__PURE__ */ Prototype2({
    label: "Command",
    evaluate(fiber2) {
      return getUnsafe(fiber2.context, ChildProcessSpawner).spawn(this);
    }
  }),
  [TypeId27]: TypeId27
};
var makeStandardCommand = (command, args2, options) => Object.assign(Object.create(Proto4), {
  _tag: "StandardCommand",
  command,
  args: args2,
  options
});
var make20 = function make21(...args2) {
  if (isTemplateString(args2[0])) {
    const [templates, ...expressions] = args2;
    const [command2, cmdArgs2] = parseTemplate2(templates, expressions);
    return makeStandardCommand(command2, cmdArgs2, {});
  }
  if (typeof args2[0] === "object" && !Array.isArray(args2[0]) && !isTemplateString(args2[0])) {
    const options2 = args2[0];
    return function(templates, ...expressions) {
      if (options2.shell !== void 0 && options2.shell !== false) {
        return makeStandardCommand(shellScript(templates, expressions), [], options2);
      }
      const [command2, cmdArgs2] = parseTemplate2(templates, expressions);
      return makeStandardCommand(command2, cmdArgs2, options2);
    };
  }
  if (typeof args2[0] === "string" && !Array.isArray(args2[1])) {
    const [command2, options2 = {}] = args2;
    return makeStandardCommand(command2, [], options2);
  }
  const [command, cmdArgs = [], options = {}] = args2;
  return makeStandardCommand(command, cmdArgs, options);
};
var isTemplateString = (u) => Array.isArray(u) && "raw" in u && Array.isArray(u.raw);
var parseFdName = (name) => {
  const match8 = /^fd(\d+)$/.exec(name);
  if (match8 === null) return void 0;
  const fd = parseInt(match8[1], 10);
  return fd >= 3 ? fd : void 0;
};
var fdName = (fd) => `fd${fd}`;
var parseTemplate2 = (templates, expressions) => {
  const [program = "", ...args2] = getOrThrow(template(templates, ...expressions));
  if (typeof program !== "string") {
    throw new CommandLineError({
      reason: "InvalidArgument",
      message: "The program name of a command cannot be Redacted"
    });
  }
  return [program, args2];
};
var shellScript = (templates, expressions) => {
  if (expressions.length > 0) {
    throw new CommandLineError({
      reason: "UnsupportedSyntax",
      message: "A shell template cannot interpolate values; build the script with CommandLine.quote"
    });
  }
  const script = templates[0];
  if (script === void 0) {
    throw new CommandLineError({
      reason: "InvalidEscape",
      message: "Template part 0 contains an invalid escape sequence"
    });
  }
  return script;
};

// node_modules/.pnpm/@effect+platform-node-shared@4.2.1_effect@4.2.1/node_modules/@effect/platform-node-shared/dist/NodeChildProcessSpawner.js
import * as NodeChildProcess from "node:child_process";
import { PassThrough } from "node:stream";

// node_modules/.pnpm/@effect+platform-node-shared@4.2.1_effect@4.2.1/node_modules/@effect/platform-node-shared/dist/internal/nodeChildProcessSpawner.js
var buildSpawnOptions = (options, base, platform) => {
  const detached = options.detached ?? platform !== "win32";
  return {
    ...base,
    detached,
    shell: options.shell,
    windowsHide: options.windowsHide ?? !detached
  };
};

// node_modules/.pnpm/@effect+platform-node-shared@4.2.1_effect@4.2.1/node_modules/@effect/platform-node-shared/dist/internal/utils.js
var handleErrnoException = (module, method) => (err, [path]) => {
  let reason = "Unknown";
  switch (err.code) {
    case "ENOENT":
      reason = "NotFound";
      break;
    case "EACCES":
    case "EPERM":
      reason = "PermissionDenied";
      break;
    case "EEXIST":
      reason = "AlreadyExists";
      break;
    case "EISDIR":
      reason = "BadResource";
      break;
    case "ENOTDIR":
      reason = "BadResource";
      break;
    case "EBUSY":
      reason = "Busy";
      break;
    case "ENOTEMPTY":
      reason = "DirectoryNotEmpty";
      break;
    case "ELOOP":
      reason = "BadResource";
      break;
  }
  return systemError({
    _tag: reason,
    module,
    method,
    pathOrDescriptor: path,
    syscall: err.syscall,
    cause: err
  });
};

// node_modules/.pnpm/@effect+platform-node-shared@4.2.1_effect@4.2.1/node_modules/@effect/platform-node-shared/dist/NodeSink.js
import { finished } from "node:stream";

// node_modules/.pnpm/@effect+platform-node-shared@4.2.1_effect@4.2.1/node_modules/@effect/platform-node-shared/dist/internal/stream.js
var destroyStream = (stream, cleanup, onDestroyed) => {
  if (!("closed" in stream)) {
    cleanup();
    onDestroyed?.();
    return;
  }
  const onDone = () => {
    clearImmediate(immediate);
    stream.off("error", onDone);
    stream.off("close", onDone);
    onDestroyed?.();
  };
  const onClosed = () => {
    if (stream.closed) {
      onDone();
    } else {
      immediate = setImmediate(onClosed);
      if (!onDestroyed) immediate.unref();
    }
  };
  let immediate = setImmediate(onClosed);
  if (!onDestroyed) immediate.unref();
  stream.once("error", onDone);
  stream.once("close", onDone);
  cleanup();
  if (!stream.closed) {
    stream.destroy();
  }
};

// node_modules/.pnpm/@effect+platform-node-shared@4.2.1_effect@4.2.1/node_modules/@effect/platform-node-shared/dist/NodeSink.js
var fromWritable = (options) => fromChannel2(mapDone(fromWritableChannel(options), (_) => [_]));
var fromWritableChannel = (options) => fromTransform((pull) => {
  const writable = options.evaluate();
  const write2 = pullIntoWritable({
    ...options,
    writable,
    pull
  });
  return succeed6(options.endOnDone === false ? write2 : onError2(write2, (cause) => isDoneCause(cause) ? void_3 : releaseWritable(writable)));
});
var releaseWritable = (writable) => callback2((resume) => {
  const onDestroyed = () => resume(void_3);
  if (writable.closed) {
    const cleanup = finished(writable, {
      readable: false
    }, () => {
      cleanup();
      onDestroyed();
    });
  } else {
    destroyStream(writable, constVoid, onDestroyed);
  }
});
var pullIntoWritable = (options) => withFiber2((fiber2) => {
  const dispatcher = fiber2.currentDispatcher;
  const completion = makeUnsafe2();
  const failure = makeUnsafe2();
  const onError4 = (error) => doneUnsafe(failure, failSync2(() => options.onError(error)));
  let errorEmitted = false;
  const onStreamError = (error) => {
    errorEmitted = true;
    onError4(error);
  };
  options.writable.on("error", onStreamError);
  const cleanup = finished(options.writable, {
    readable: false
  }, (error) => {
    if (error) {
      onError4(error);
    } else {
      doneUnsafe(completion, void_3);
    }
  });
  return options.pull.pipe(flatMap3((chunk) => {
    let i = 0;
    return callback2((resume) => {
      let cancelled = false;
      const onFinish = () => dispatcher.scheduleTask(loop, 0);
      const loop = () => {
        options.writable.off("drain", loop);
        options.writable.off("finish", onFinish);
        for (; i < chunk.length; ) {
          if (cancelled) {
            return;
          }
          const success = options.writable.write(chunk[i++], options.encoding, (error) => {
            if (!error) return;
            if (options.writable.closed) {
              onError4(error);
            } else {
              dispatcher.scheduleTask(() => onError4(error), 0);
            }
          });
          if (!success) {
            if (!cancelled) {
              options.writable.once("drain", loop);
              options.writable.once("finish", onFinish);
            }
            return;
          }
        }
        if (!cancelled) {
          resume(void_3);
        }
      };
      loop();
      return sync2(() => {
        cancelled = true;
        options.writable.off("drain", loop);
        options.writable.off("finish", onFinish);
      });
    });
  }), forever3({
    disableYield: true
  }), options.endOnDone !== false ? catchDone((_) => {
    options.writable.end();
    return andThen2(_await(completion), done3(_));
  }) : identity, raceFirst2(_await(failure)), ensuring2(sync2(() => {
    cleanup();
    const removeErrorListener = () => {
      options.writable.off("error", onStreamError);
      options.writable.off("error", removeErrorListener);
      options.writable.off("close", removeErrorListener);
    };
    if (options.writable.errored && !options.writable.closed && !errorEmitted) {
      options.writable.once("error", removeErrorListener);
      options.writable.once("close", removeErrorListener);
    } else {
      removeErrorListener();
    }
  })));
});

// node_modules/.pnpm/@effect+platform-node-shared@4.2.1_effect@4.2.1/node_modules/@effect/platform-node-shared/dist/NodeStream.js
import { finished as finished2, Readable } from "node:stream";
import { StringDecoder } from "node:string_decoder";
var fromReadable = (options) => fromChannel3(fromReadableChannel(options));
var fromReadableChannel = (options) => fromTransform((_, scope3) => readableToPullUnsafe({
  scope: scope3,
  readable: options.evaluate(),
  onError: options.onError ?? defaultOnError,
  chunkSize: options.chunkSize,
  readSize: options.readSize,
  closeOnDone: options.closeOnDone
}));
var readableToPullUnsafe = (options) => {
  const readable = options.readable;
  const chunkSize = options.chunkSize ?? 4096;
  const closeOnDone = options.closeOnDone ?? true;
  const exit3 = options.exit ?? make9(void 0);
  const latch = options.latch ?? makeUnsafe4(false);
  function onReadable() {
    latch.openUnsafe();
  }
  readable.on("readable", onReadable);
  const cleanup = finished2(readable, {
    readable: true,
    writable: false
  }, (error) => {
    exit3.current ??= fail5(error ? options.onError(error) : Done2());
    latch.openUnsafe();
  });
  const pull = suspend2(function loop() {
    let item = options.readable.read(options.readSize);
    if (item === null) {
      if (exit3.current) {
        return exit3.current;
      }
      if (readable.readableEnded) {
        return fail7(Done2());
      }
      latch.closeUnsafe();
      return flatMap3(latch.await, loop);
    }
    const chunk = of(item);
    while (chunk.length < chunkSize) {
      item = options.readable.read(options.readSize);
      if (item === null) break;
      chunk.push(item);
    }
    return succeed6(chunk);
  });
  return as2(addFinalizer2(options.scope, sync2(() => {
    readable.off("readable", onReadable);
    if (closeOnDone) {
      destroyStream(readable, cleanup);
    } else {
      cleanup();
    }
  })), pull);
};
var defaultOnError = (error) => new UnknownError2(error);

// node_modules/.pnpm/@effect+platform-node-shared@4.2.1_effect@4.2.1/node_modules/@effect/platform-node-shared/dist/NodeChildProcessSpawner.js
var toError = (error) => error instanceof globalThis.Error ? error : new globalThis.Error(String(error));
var toPlatformError = (method, error, command) => {
  const {
    commands
  } = flattenCommand(command);
  const format4 = globalThis.process.platform === "win32" ? "windows" : "posix";
  const commandStr = commands.map((cmd) => display([cmd.command, ...cmd.args], {
    format: format4
  })).join(" | ");
  return handleErrnoException("ChildProcess", method)(error, [commandStr]);
};
var unwrap5 = (value3) => isRedacted(value3) ? value2(value3) : value3;
var findNulCharacter = (command) => {
  if (command.command.includes("\0")) return "The command contains a NUL character";
  const index = command.args.findIndex((arg) => unwrap5(arg).includes("\0"));
  if (index !== -1) return `Argument ${index + 1} contains a NUL character`;
  for (const [name, value3] of Object.entries(command.options.env ?? {})) {
    if (value3 !== void 0 && unwrap5(value3).includes("\0")) {
      return `The environment variable ${name} contains a NUL character`;
    }
  }
  return void 0;
};
var makePipeline = () => ({
  failure: makeUnsafe2(),
  feeders: []
});
var settlePipeline = (pipeline, exitStatus) => cached2(raceFirst2(_await(pipeline.failure), tap2(exitStatus, () => awaitAll(pipeline.feeders))).pipe(flatMap3((status) => isDoneUnsafe(pipeline.failure) ? _await(pipeline.failure) : succeed6(status))));
var toExitCode = (status, command) => {
  if (status._tag === "Exited") {
    return succeed6(status.code);
  }
  const error = new globalThis.Error(`Process interrupted due to receipt of signal: '${status.signal}'`);
  return fail7(toPlatformError("exitCode", error, command));
};
var processGroupGraceMillis = 1e3;
var processGroupPollIntervalMillis = 10;
var handleInputErrors = (writable) => {
  const onError4 = () => {
  };
  writable.on("error", onError4);
  writable.once("close", () => writable.off("error", onError4));
};
var hasExited = (childProcess) => childProcess.exitCode !== null || childProcess.signalCode !== null;
var ownsProcessGroup = (command) => globalThis.process.platform !== "win32" && command.options.detached !== false;
var isUnsignallableProcessGroup = (error) => error?.code === "EPERM";
var isProcessAlive = (command, childProcess) => {
  if (childProcess.lost === true) {
    return false;
  }
  if (!hasExited(childProcess)) {
    return true;
  }
  if (!ownsProcessGroup(command)) {
    return false;
  }
  try {
    globalThis.process.kill(-childProcess.pid, 0);
    return true;
  } catch (error) {
    return isUnsignallableProcessGroup(error);
  }
};
var taskkill = (childProcess, onExit4 = () => {
}) => {
  if (hasExited(childProcess)) {
    onExit4(null);
    return;
  }
  NodeChildProcess.execFile("taskkill", ["/pid", String(childProcess.pid), "/T", "/F"], {
    windowsHide: true
  }, onExit4);
};
var spawnDirect = (command, args2, options, halfOpen) => {
  const childProcess = NodeChildProcess.spawn(command, args2, options);
  for (const fd of halfOpen) {
    const stream = childProcess.stdio[fd];
    if (stream && "allowHalfOpen" in stream) stream.allowHalfOpen = true;
  }
  return childProcess;
};
var makeWith = /* @__PURE__ */ fnUntraced2(function* (prepareSpawn, supportsInheritedFds) {
  const fs = yield* FileSystem;
  const path = yield* Path;
  const resolveWorkingDirectory = fnUntraced2(function* (options) {
    if (isUndefined(options.cwd)) return void 0;
    yield* fs.access(options.cwd);
    return path.resolve(options.cwd);
  });
  const resolveEnvironment = (options) => {
    if (options.env === void 0) return void 0;
    const env = options.extendEnv === true ? {
      ...globalThis.process.env
    } : {};
    for (const [key, value3] of Object.entries(options.env)) {
      if (value3 === void 0) delete env[key];
      else env[key] = unwrap5(value3);
    }
    return env;
  };
  const inputToStdioOption = (input) => isStream(input) ? "pipe" : input;
  const outputToStdioOption = (input) => isSink(input) ? "pipe" : input;
  const resolveStdinOption = (options) => {
    const defaultConfig = {
      stream: "pipe",
      encoding: "utf-8",
      endOnDone: true
    };
    if (isUndefined(options.stdin)) {
      return defaultConfig;
    }
    if (typeof options.stdin !== "object" || isStream(options.stdin)) {
      return {
        ...defaultConfig,
        stream: options.stdin
      };
    }
    return {
      stream: options.stdin.stream,
      encoding: options.stdin.encoding ?? defaultConfig.encoding,
      endOnDone: options.stdin.endOnDone ?? defaultConfig.endOnDone
    };
  };
  const resolveOutputOption = (options, streamName) => {
    const option3 = options[streamName];
    if (isUndefined(option3)) {
      return {
        stream: "pipe"
      };
    }
    if (typeof option3 !== "object" || isSink(option3)) {
      return {
        stream: option3
      };
    }
    return {
      stream: option3.stream ?? "pipe"
    };
  };
  const resolveAdditionalFds = (options) => {
    if (isUndefined(options.additionalFds)) {
      return [];
    }
    const result2 = [];
    for (const [name, config] of Object.entries(options.additionalFds)) {
      const fd = parseFdName(name);
      if (isNotUndefined(fd)) {
        result2.push({
          fd,
          config
        });
      }
    }
    return result2.sort((a, b) => a.fd - b.fd);
  };
  const buildStdioArray = (stdinConfig, stdoutConfig, stderrConfig, additionalFds) => {
    const stdio = [inputToStdioOption(stdinConfig.stream), outputToStdioOption(stdoutConfig.stream), outputToStdioOption(stderrConfig.stream)];
    if (additionalFds.length === 0) {
      return stdio;
    }
    const maxFd = additionalFds.reduce((max3, {
      fd
    }) => Math.max(max3, fd), 2);
    for (let i = 3; i <= maxFd; i++) {
      stdio[i] = "ignore";
    }
    for (const {
      config,
      fd
    } of additionalFds) {
      stdio[fd] = typeof config === "number" ? config : "pipe";
    }
    return stdio;
  };
  const findInvalidFd = (stdio) => {
    const fd = stdio.findIndex((io) => typeof io === "number" && (!supportsInheritedFds || !(Number.isInteger(io) && io >= 0)));
    if (fd === -1) return void 0;
    if (!supportsInheritedFds) {
      return "Numeric file descriptors are unsupported by NodeChildProcessSpawner.layerProxyProcess";
    }
    return `Invalid ${["stdin", "stdout", "stderr"][fd] ?? fdName(fd)} file descriptor: ${stdio[fd]}`;
  };
  const runInputStream = (stream, sink, inputFailure) => forkScoped2(run(tapError4(stream, (error) => fail4(inputFailure, error)), sink));
  const sourceFd = (from) => from === "all" ? "all" : from === "stderr" ? 2 : parseFdName(from ?? "stdout") ?? 1;
  const isDiscarded = (forwarded, fd) => forwarded !== void 0 && (forwarded === "all" ? fd > 2 : fd !== forwarded);
  const feedUnforwardedSink = (readable, stream, sink, pipeline) => run(stream, sink).pipe(catchCause2((cause) => failCause2(pipeline.failure, cause)), ensuring2(sync2(() => readable.unpipe().resume())), forkScoped2, map5((fiber2) => {
    pipeline.feeders.push(fiber2);
  }));
  const setupAdditionalFds = fnUntraced2(function* (command, childProcess, additionalFds, pipeline, forwarded) {
    const inputFailure = pipeline.failure;
    if (additionalFds.length === 0) {
      return {
        getInputFd: () => drain,
        getOutputFd: () => empty5
      };
    }
    const inputSinks = /* @__PURE__ */ new Map();
    const outputStreams = /* @__PURE__ */ new Map();
    const setupInput = (fd, nodeStream, stream) => suspend2(() => {
      let sink = drain;
      if (nodeStream && "write" in nodeStream) {
        handleInputErrors(nodeStream);
        sink = fromWritable({
          evaluate: () => nodeStream,
          onError: (error) => toPlatformError(`fromWritable(fd${fd})`, toError(error), command)
        });
      }
      if (stream) {
        return map5(runInputStream(stream, sink, inputFailure), () => {
          inputSinks.set(fd, sink);
        });
      }
      inputSinks.set(fd, sink);
      return void_3;
    });
    const setupOutput = (fd, nodeStream, sink) => {
      const discarded = isDiscarded(forwarded, fd);
      if (discarded && !sink) {
        if (nodeStream && "read" in nodeStream) nodeStream.on("error", () => {
        }).resume();
        return void_3;
      }
      let stream = empty5;
      if (nodeStream && "read" in nodeStream) {
        const passThrough = new PassThrough();
        let error = void 0;
        passThrough.on("error", (cause) => {
          error ??= cause;
        });
        nodeStream.on("error", (cause) => passThrough.destroy(cause));
        nodeStream.pipe(passThrough);
        const onError4 = (cause) => toPlatformError(`fromReadable(fd${fd})`, toError(cause), command);
        stream = suspend4(() => error === void 0 ? fromReadable({
          evaluate: () => passThrough,
          onError: onError4
        }) : fail9(onError4(error)));
      }
      if (discarded) {
        return nodeStream && "read" in nodeStream && sink ? feedUnforwardedSink(nodeStream, stream, sink, pipeline) : void_3;
      }
      if (sink) {
        stream = transduce(stream, sink);
      }
      outputStreams.set(fd, stream);
      return void_3;
    };
    for (const {
      config,
      fd
    } of additionalFds) {
      if (typeof config === "number") {
        continue;
      }
      const nodeStream = childProcess.stdio[fd];
      switch (config.type) {
        case "input": {
          yield* setupInput(fd, nodeStream, config.stream);
          break;
        }
        case "output": {
          yield* setupOutput(fd, nodeStream, config.sink);
          break;
        }
        case "duplex": {
          yield* setupOutput(fd, nodeStream, config.sink);
          yield* setupInput(fd, nodeStream, config.stream);
          break;
        }
      }
    }
    return {
      getInputFd: (fd) => inputSinks.get(fd) ?? drain,
      getOutputFd: (fd) => outputStreams.get(fd) ?? empty5
    };
  });
  const setupChildStdin = (command, childProcess, config, inputFailure) => suspend2(() => {
    let sink = drain;
    if (isNotNull(childProcess.stdin)) {
      handleInputErrors(childProcess.stdin);
      sink = fromWritable({
        evaluate: () => childProcess.stdin,
        onError: (error) => toPlatformError("fromWritable(stdin)", toError(error), command),
        endOnDone: config.endOnDone,
        encoding: config.encoding
      });
    }
    if (isStream(config.stream)) {
      return as2(runInputStream(config.stream, sink, inputFailure), sink);
    }
    return succeed6(sink);
  });
  const setupChildOutputStreams = (command, childProcess, stdoutConfig, stderrConfig) => {
    let stdout = childProcess.stdout ? (() => {
      const passThrough = new PassThrough();
      childProcess.stdout.on("error", (error) => passThrough.destroy(error));
      childProcess.stdout.pipe(passThrough);
      return fromReadable({
        evaluate: () => passThrough,
        onError: (error) => toPlatformError("fromReadable(stdout)", toError(error), command)
      });
    })() : empty5;
    let stderr = childProcess.stderr ? (() => {
      const passThrough = new PassThrough();
      childProcess.stderr.on("error", (error) => passThrough.destroy(error));
      childProcess.stderr.pipe(passThrough);
      return fromReadable({
        evaluate: () => passThrough,
        onError: (error) => toPlatformError("fromReadable(stderr)", toError(error), command)
      });
    })() : empty5;
    if (isSink(stdoutConfig.stream)) {
      stdout = transduce(stdout, stdoutConfig.stream);
    }
    if (isSink(stderrConfig.stream)) {
      stderr = transduce(stderr, stderrConfig.stream);
    }
    const all3 = merge3(stdout, stderr);
    return {
      stdout,
      stderr,
      all: all3
    };
  };
  const spawn3 = (spawnProcess, command, spawnOptions, halfOpen) => callback2((resume) => {
    const deferred = makeUnsafe2();
    const onError4 = (error) => {
      const err = toError(error);
      if (command.args.some(isRedacted)) {
        Object.assign(err, {
          spawnargs: [command.command, ...command.args.map((arg) => isRedacted(arg) ? "<redacted>" : arg)]
        });
      }
      resume(fail7(toPlatformError("spawn", err, command)));
    };
    let handle;
    try {
      handle = spawnProcess(command.command, command.args.map(unwrap5), spawnOptions, halfOpen);
    } catch (error) {
      onError4(error);
      return;
    }
    handle.on("error", onError4);
    handle.on("exit", (...args2) => {
      doneUnsafe(deferred, succeed5(args2));
    });
    handle.on("lost", (error) => {
      doneUnsafe(deferred, fail5(toPlatformError("exitCode", error, command)));
    });
    handle.on("spawn", () => {
      resume(succeed6([handle, deferred]));
    });
    return sync2(() => {
      handle.kill("SIGTERM");
    });
  });
  const killProcessGroup = (command, childProcess, signal) => {
    if (globalThis.process.platform === "win32") {
      return callback2((resume) => {
        taskkill(childProcess, (error) => {
          if (error) {
            resume(fail7(toPlatformError("kill", toError(error), command)));
          } else {
            resume(void_3);
          }
        });
      });
    }
    return try_2({
      try: () => {
        globalThis.process.kill(-childProcess.pid, signal);
      },
      catch: (error) => toPlatformError("kill", toError(error), command)
    });
  };
  const killProcessGroupOnExit = (childProcess, signal) => {
    try {
      globalThis.process.kill(-childProcess.pid, signal);
    } catch {
    }
  };
  const killProcess = (command, childProcess, signal) => try_2({
    try: () => {
      if (!childProcess.kill(signal)) {
        throw new globalThis.Error("Failed to kill child process");
      }
    },
    catch: (error) => toPlatformError("kill", toError(error), command)
  });
  const awaitProcessExit = (command, childProcess, timeoutMillis) => callback2((resume) => {
    const deadline = Date.now() + timeoutMillis;
    let timer;
    const stop = () => {
      clearTimeout(timer);
      childProcess.removeListener("exit", poll2);
      childProcess.removeListener("lost", poll2);
    };
    const poll2 = () => {
      clearTimeout(timer);
      if (Date.now() >= deadline || !isProcessAlive(command, childProcess)) {
        stop();
        resume(void_3);
        return;
      }
      timer = setTimeout(poll2, processGroupPollIntervalMillis);
    };
    childProcess.on("exit", poll2);
    childProcess.on("lost", poll2);
    poll2();
    return sync2(stop);
  });
  const terminateProcessGroup = fnUntraced2(function* (command, childProcess, exitSignal, options) {
    const signalGroup = (signal) => globalThis.process.platform === "win32" || ownsProcessGroup(command) ? killProcessGroup(command, childProcess, signal).pipe(catch_2((error) => (
      // Only zombies remain in the exited leader's group, so nothing is left to signal.
      hasExited(childProcess) && isUnsignallableProcessGroup(error.cause) ? void_3 : killProcess(command, childProcess, signal)
    ))) : killProcess(command, childProcess, signal);
    yield* signalGroup(options?.killSignal ?? "SIGTERM");
    if (isUndefined(options?.forceKillAfter)) {
      yield* _await(exitSignal);
      yield* awaitProcessExit(command, childProcess, processGroupGraceMillis);
    } else {
      yield* awaitProcessExit(command, childProcess, toMillis(options.forceKillAfter));
      if (isProcessAlive(command, childProcess)) {
        yield* signalGroup("SIGKILL");
        yield* awaitProcessExit(command, childProcess, processGroupGraceMillis);
      }
    }
    yield* _await(exitSignal);
  });
  const getSourceStream = (handle, fd) => fd === "all" ? handle.all : fd === 1 ? handle.stdout : fd === 2 ? handle.stderr : handle.getOutputFd(fd);
  const spawnCommand = fnUntraced2(function* (cmd, forwarded, parent) {
    switch (cmd._tag) {
      case "StandardCommand": {
        if (cmd.options.shell !== void 0 && cmd.options.shell !== false && cmd.args.length > 0) {
          return yield* fail7(badArgument({
            module: "ChildProcess",
            method: "spawn",
            description: "The shell option cannot be combined with arguments; pass the whole script as the command"
          }));
        }
        const stdinConfig = resolveStdinOption(cmd.options);
        const stdoutConfig = resolveOutputOption(cmd.options, "stdout");
        const stderrConfig = resolveOutputOption(cmd.options, "stderr");
        const resolvedAdditionalFds = resolveAdditionalFds(cmd.options);
        const stdio = buildStdioArray(stdinConfig, stdoutConfig, stderrConfig, resolvedAdditionalFds);
        for (const [fd, config] of [[1, stdoutConfig], [2, stderrConfig]]) {
          if (isDiscarded(forwarded, fd) && !isSink(config.stream) && (stdio[fd] === "pipe" || stdio[fd] === "overlapped")) {
            stdio[fd] = "ignore";
          }
        }
        const invalidArgument = findNulCharacter(cmd) ?? findInvalidFd(stdio);
        if (invalidArgument !== void 0) {
          return yield* fail7(badArgument({
            module: "ChildProcess",
            method: "spawn",
            description: invalidArgument
          }));
        }
        let isReferenced = true;
        const cwd = yield* resolveWorkingDirectory(cmd.options);
        const env = resolveEnvironment(cmd.options);
        const halfOpen = resolvedAdditionalFds.flatMap(({
          config,
          fd
        }) => typeof config === "object" && config.type === "duplex" ? [fd] : []);
        const releaseProcess = fnUntraced2(function* (childProcess2, exitSignal2) {
          if (childProcess2.lost === true || !isReferenced) {
            return;
          }
          if (isDoneUnsafe(exitSignal2)) {
            const [code] = yield* orDie2(_await(exitSignal2));
            if ((code === 0 || isNull(code)) && !ownsProcessGroup(cmd)) {
              return;
            }
          }
          yield* ignore2(terminateProcessGroup(cmd, childProcess2, exitSignal2, cmd.options));
        });
        const spawnProcess = yield* prepareSpawn;
        const inputScope = makeUnsafe3();
        const [childProcess, exitSignal] = yield* acquireRelease2(spawn3(spawnProcess, cmd, buildSpawnOptions(cmd.options, {
          cwd,
          env,
          stdio
        }, process.platform), halfOpen), ([childProcess2, exitSignal2], exit3) => all2([close(inputScope, exit3), releaseProcess(childProcess2, exitSignal2)], {
          concurrency: "unbounded",
          discard: true
        }));
        const pid = ProcessId(childProcess.pid);
        if (ownsProcessGroup(cmd)) {
          childProcess.on("exit", (code) => {
            if (isReferenced && code !== 0 && isNotNull(code)) {
              killProcessGroupOnExit(childProcess, cmd.options.killSignal ?? "SIGTERM");
            }
          });
        }
        const reref = sync2(() => {
          if (!isReferenced) {
            childProcess.ref();
            isReferenced = true;
          }
        });
        const unref = sync2(() => {
          if (isReferenced) {
            childProcess.unref();
            isReferenced = false;
          }
          return reref;
        });
        const pipeline = parent ?? makePipeline();
        const inputFailure = pipeline.failure;
        const stdin = yield* provide(inputScope)(setupChildStdin(cmd, childProcess, stdinConfig, inputFailure));
        const {
          all: all3,
          stderr,
          stdout
        } = setupChildOutputStreams(cmd, childProcess, isDiscarded(forwarded, 1) ? {} : stdoutConfig, isDiscarded(forwarded, 2) ? {} : stderrConfig);
        for (const [fd, readable, stream, config] of [[1, childProcess.stdout, stdout, stdoutConfig], [2, childProcess.stderr, stderr, stderrConfig]]) {
          if (readable && isDiscarded(forwarded, fd) && isSink(config.stream)) {
            yield* provide(inputScope)(feedUnforwardedSink(readable, stream, config.stream, pipeline));
          }
        }
        const {
          getInputFd,
          getOutputFd
        } = yield* provide(inputScope)(setupAdditionalFds(cmd, childProcess, resolvedAdditionalFds, pipeline, forwarded));
        const isRunning = suspend2(() => isDoneUnsafe(exitSignal) ? as2(_await(exitSignal), false) : succeed6(true));
        const exitStatus = flatMap3(raceFirst2(_await(exitSignal), _await(inputFailure)), ([code, signal]) => {
          if (isDoneUnsafe(inputFailure)) {
            return _await(inputFailure);
          }
          if (isNotNull(code)) {
            return succeed6({
              _tag: "Exited",
              code: ExitCode(code)
            });
          }
          return succeed6({
            _tag: "Signaled",
            signal
          });
        });
        const exitCode = flatMap3(exitStatus, (status) => toExitCode(status, cmd));
        const kill = (options) => terminateProcessGroup(cmd, childProcess, exitSignal, options);
        return makeHandle({
          pid,
          exitCode,
          exitStatus,
          isRunning,
          kill,
          stdin,
          stdout,
          stderr,
          all: all3,
          getInputFd,
          getOutputFd,
          unref
        });
      }
      case "PipedCommand": {
        const {
          commands,
          pipeOptions
        } = flattenCommand(cmd);
        const [root, ...pipeline] = commands;
        const forwarded2 = pipeOptions.map((options) => sourceFd(options.from));
        const state = makePipeline();
        const handles = [yield* spawnCommand(root, forwarded2[0], state)];
        for (let i = 0; i < pipeline.length; i++) {
          const command = pipeline[i];
          const options = pipeOptions[i] ?? {};
          const stdinConfig = resolveStdinOption(command.options);
          const sourceStream = getSourceStream(handles[handles.length - 1], forwarded2[i]);
          const fd = parseFdName(options.to ?? "stdin");
          let stageOptions;
          if (isNotUndefined(fd)) {
            const fdName2 = fdName(fd);
            const existingFds = command.options.additionalFds ?? {};
            const existingFd = existingFds[fdName2];
            const fdConfig = typeof existingFd === "object" && existingFd.type === "duplex" ? {
              ...existingFd,
              stream: sourceStream
            } : {
              type: "input",
              stream: sourceStream
            };
            stageOptions = {
              ...command.options,
              additionalFds: {
                ...existingFds,
                [fdName2]: fdConfig
              }
            };
          } else {
            stageOptions = {
              ...command.options,
              stdin: {
                ...stdinConfig,
                stream: sourceStream
              }
            };
          }
          handles.push(yield* spawnCommand(make20(command.command, command.args, stageOptions), forwarded2[i + 1], state));
        }
        const handle = handles[handles.length - 1];
        const exitStatus = yield* settlePipeline(state, handle.exitStatus);
        const kill = (options) => forEach2([...handles].reverse(), (handle2) => ignore2(handle2.kill(options)), {
          discard: true
        });
        const unref = gen2(function* () {
          const rerefs = [];
          for (const handle2 of handles) {
            rerefs.push(yield* handle2.unref);
          }
          return forEach2([...rerefs].reverse(), (reref) => reref, {
            discard: true
          });
        });
        return makeHandle({
          pid: handle.pid,
          exitCode: flatMap3(exitStatus, (status) => toExitCode(status, commands[commands.length - 1])),
          exitStatus,
          isRunning: handle.isRunning,
          kill,
          stdin: handles[0].stdin,
          stdout: handle.stdout,
          stderr: handle.stderr,
          all: handle.all,
          getInputFd: handle.getInputFd,
          getOutputFd: handle.getOutputFd,
          unref
        });
      }
    }
  });
  return make18((command) => spawnCommand(command));
});
var layer = /* @__PURE__ */ effect(ChildProcessSpawner, /* @__PURE__ */ makeWith(/* @__PURE__ */ succeed6(spawnDirect), true));
var flattenCommand = (command) => {
  const commands = [];
  const pipeOptions = [];
  const flatten5 = (cmd) => {
    switch (cmd._tag) {
      case "StandardCommand": {
        commands.push(cmd);
        break;
      }
      case "PipedCommand": {
        flatten5(cmd.left);
        pipeOptions.push(cmd.options);
        flatten5(cmd.right);
        break;
      }
    }
  };
  flatten5(command);
  if (commands.length === 0) {
    throw new Error("flattenCommand produced empty commands array");
  }
  const [first, ...rest] = commands;
  const nonEmptyCommands = [first, ...rest];
  return {
    commands: nonEmptyCommands,
    pipeOptions
  };
};

// node_modules/.pnpm/@effect+platform-node-shared@4.2.1_effect@4.2.1/node_modules/@effect/platform-node-shared/dist/NodeFileSystem.js
import * as Crypto from "node:crypto";
import * as NFS from "node:fs";
import * as OS from "node:os";
import * as Path2 from "node:path";
var handleBadArgument = (method) => (err) => badArgument({
  module: "FileSystem",
  method,
  description: err.message ?? String(err)
});
var bigintToNumber = (value3, field) => {
  const number3 = Number(value3);
  if (!Number.isSafeInteger(number3)) {
    throw new RangeError(`${field} exceeds the safe integer range: ${value3}`);
  }
  return number3;
};
var bigintToNumberOption = (value3) => flatMap(fromNullishOr(value3), toNumber);
var toUint64 = (value3) => BigInt.asUintN(64, value3);
var toUint64Option = (value3) => map(fromNullishOr(value3), toUint64);
var positionToNumber = (position, method) => try_2({
  try: () => bigintToNumber(position, "position"),
  catch: handleBadArgument(method)
});
var access2 = /* @__PURE__ */ (() => {
  const nodeAccess = /* @__PURE__ */ effectify(NFS.access, /* @__PURE__ */ handleErrnoException("FileSystem", "access"), /* @__PURE__ */ handleBadArgument("access"));
  return (path, options) => {
    let mode = NFS.constants.F_OK;
    if (options?.readable) {
      mode |= NFS.constants.R_OK;
    }
    if (options?.writable) {
      mode |= NFS.constants.W_OK;
    }
    return nodeAccess(path, mode);
  };
})();
var copy2 = /* @__PURE__ */ (() => {
  const nodeCp = /* @__PURE__ */ effectify(NFS.cp, /* @__PURE__ */ handleErrnoException("FileSystem", "copy"), /* @__PURE__ */ handleBadArgument("copy"));
  return (fromPath, toPath, options) => nodeCp(fromPath, toPath, {
    force: options?.overwrite ?? false,
    preserveTimestamps: options?.preserveTimestamps ?? false,
    verbatimSymlinks: true,
    recursive: true
  });
})();
var copyFile2 = /* @__PURE__ */ (() => {
  const nodeCopyFile = /* @__PURE__ */ effectify(NFS.copyFile, /* @__PURE__ */ handleErrnoException("FileSystem", "copyFile"), /* @__PURE__ */ handleBadArgument("copyFile"));
  return (fromPath, toPath) => nodeCopyFile(fromPath, toPath);
})();
var chmod2 = /* @__PURE__ */ (() => {
  const nodeChmod = /* @__PURE__ */ effectify(NFS.chmod, /* @__PURE__ */ handleErrnoException("FileSystem", "chmod"), /* @__PURE__ */ handleBadArgument("chmod"));
  return (path, mode) => nodeChmod(path, mode);
})();
var chown2 = /* @__PURE__ */ (() => {
  const nodeChown = /* @__PURE__ */ effectify(NFS.chown, /* @__PURE__ */ handleErrnoException("FileSystem", "chown"), /* @__PURE__ */ handleBadArgument("chown"));
  return (path, uid, gid) => nodeChown(path, uid, gid);
})();
var link2 = /* @__PURE__ */ (() => {
  const nodeLink = /* @__PURE__ */ effectify(NFS.link, /* @__PURE__ */ handleErrnoException("FileSystem", "link"), /* @__PURE__ */ handleBadArgument("link"));
  return (existingPath, newPath) => nodeLink(existingPath, newPath);
})();
var makeDirectory = /* @__PURE__ */ (() => {
  const nodeMkdir = /* @__PURE__ */ effectify(NFS.mkdir, /* @__PURE__ */ handleErrnoException("FileSystem", "makeDirectory"), /* @__PURE__ */ handleBadArgument("makeDirectory"));
  return (path, options) => nodeMkdir(path, {
    recursive: options?.recursive ?? false,
    mode: options?.mode
  });
})();
var makeTempDirectoryFactory = (method) => {
  const nodeMkdtemp = effectify(NFS.mkdtemp, handleErrnoException("FileSystem", method), handleBadArgument(method));
  return (options) => suspend2(() => {
    const prefix = options?.prefix ?? "";
    const directory = typeof options?.directory === "string" ? Path2.join(options.directory, ".") : OS.tmpdir();
    return nodeMkdtemp(prefix ? Path2.join(directory, prefix) : directory + "/");
  });
};
var makeTempDirectory = /* @__PURE__ */ makeTempDirectoryFactory("makeTempDirectory");
var isEisdir = (error) => error.reason.cause?.code === "ERR_FS_EISDIR";
var removeFactory = (method) => {
  const nodeRm = effectify(NFS.rm, handleErrnoException("FileSystem", method), handleBadArgument(method));
  const nodeRmdir = effectify(NFS.rmdir, handleErrnoException("FileSystem", method), handleBadArgument(method));
  return (path, options) => {
    const force = options?.force ?? false;
    const effect2 = nodeRm(path, {
      recursive: options?.recursive ?? false,
      force
    });
    if (options?.recursive) return effect2;
    return catchIf2(effect2, isEisdir, () => {
      const rmdir2 = nodeRmdir(path);
      return force ? catchIf2(rmdir2, (error) => error.reason._tag === "NotFound", () => void_3) : rmdir2;
    });
  };
};
var remove2 = /* @__PURE__ */ removeFactory("remove");
var makeTempDirectoryScoped = /* @__PURE__ */ (() => {
  const makeDirectory2 = /* @__PURE__ */ makeTempDirectoryFactory("makeTempDirectoryScoped");
  const removeDirectory = /* @__PURE__ */ removeFactory("makeTempDirectoryScoped");
  return (options) => acquireRelease2(makeDirectory2(options), (directory) => orDie2(removeDirectory(directory, {
    recursive: true,
    force: true
  })));
})();
var openFlagBits = (flag) => {
  const {
    O_APPEND,
    O_CREAT,
    O_EXCL,
    O_RDONLY,
    O_RDWR,
    O_TRUNC,
    O_WRONLY
  } = NFS.constants;
  switch (flag) {
    case "r":
      return O_RDONLY;
    case "r+":
      return O_RDWR;
    case "w":
      return O_TRUNC | O_CREAT | O_WRONLY;
    case "wx":
      return O_TRUNC | O_CREAT | O_WRONLY | O_EXCL;
    case "w+":
      return O_TRUNC | O_CREAT | O_RDWR;
    case "wx+":
      return O_TRUNC | O_CREAT | O_RDWR | O_EXCL;
    case "a":
      return O_APPEND | O_CREAT | O_WRONLY;
    case "ax":
      return O_APPEND | O_CREAT | O_WRONLY | O_EXCL;
    case "a+":
      return O_APPEND | O_CREAT | O_RDWR;
    case "ax+":
      return O_APPEND | O_CREAT | O_RDWR | O_EXCL;
  }
};
var noFollowFlags = (method, flag) => suspend2(() => {
  const {
    O_NOFOLLOW
  } = NFS.constants;
  if (process.platform === "win32" || typeof O_NOFOLLOW !== "number" || O_NOFOLLOW === 0) {
    return fail7(badArgument({
      module: "FileSystem",
      method,
      description: "noFollow is not supported on this platform"
    }));
  }
  return succeed6(openFlagBits(flag) | O_NOFOLLOW);
});
var openFactory = (method) => {
  const nodeOpen = effectify(NFS.open, handleErrnoException("FileSystem", method), handleBadArgument(method));
  const nodeClose = effectify(NFS.close, handleErrnoException("FileSystem", method), handleBadArgument(method));
  return (path, options) => pipe(acquireRelease2(options?.noFollow === true ? flatMap3(noFollowFlags(method, options.flag ?? "r"), (flags) => nodeOpen(path, flags, options.mode)) : nodeOpen(path, options?.flag ?? "r", options?.mode), (fd) => orDie2(nodeClose(fd))), map5((fd) => makeFile(fd, options?.flag?.startsWith("a") ?? false)));
};
var open2 = /* @__PURE__ */ openFactory("open");
var isEspipe = (error) => error.reason.cause?.code === "ESPIPE";
var negativePosition = (method) => badArgument({
  module: "FileSystem",
  method,
  description: "Cannot read before the start of the file"
});
var makeFile = /* @__PURE__ */ (() => {
  const nodeReadFactory = (method) => effectify(NFS.read, handleErrnoException("FileSystem", method), handleBadArgument(method));
  const nodeRead = /* @__PURE__ */ nodeReadFactory("read");
  const nodeReadAlloc = /* @__PURE__ */ nodeReadFactory("readAlloc");
  const nodeStat = /* @__PURE__ */ effectify(NFS.fstat, /* @__PURE__ */ handleErrnoException("FileSystem", "stat"), /* @__PURE__ */ handleBadArgument("stat"));
  const nodeTruncate = /* @__PURE__ */ effectify(NFS.ftruncate, /* @__PURE__ */ handleErrnoException("FileSystem", "truncate"), /* @__PURE__ */ handleBadArgument("truncate"));
  const nodeSync = /* @__PURE__ */ effectify(NFS.fsync, /* @__PURE__ */ handleErrnoException("FileSystem", "sync"), /* @__PURE__ */ handleBadArgument("sync"));
  const nodeWriteFactory = (method) => {
    const write2 = effectify(NFS.write, handleErrnoException("FileSystem", method), handleBadArgument(method));
    return (fd, buffer2, position) => write2(fd, buffer2, 0, buffer2.length, position);
  };
  const nodeWrite = /* @__PURE__ */ nodeWriteFactory("write");
  const nodeWriteAll = /* @__PURE__ */ nodeWriteFactory("writeAll");
  class FileImpl {
    [FileTypeId];
    fd;
    append;
    position = /* @__PURE__ */ BigInt(0);
    sequential = false;
    constructor(fd, append2) {
      this[FileTypeId] = FileTypeId;
      this.fd = fd;
      this.append = append2;
    }
    get stat() {
      return flatMap3(nodeStat(this.fd, {
        bigint: true
      }), makeFileInfo);
    }
    get sync() {
      return nodeSync(this.fd);
    }
    // Runs one read or write at the cursor, then advances it. If the descriptor
    // rejects positioned I/O with ESPIPE (pipes, sockets, terminals), retry
    // sequentially and stay sequential for this handle.
    atCursor(f) {
      return suspend2(() => {
        if (this.sequential) {
          return f(null);
        }
        const position = this.position;
        return catchIf2(map5(f(position), (bytes2) => {
          this.position = position + BigInt(bytes2);
          return bytes2;
        }), isEspipe, () => {
          this.sequential = true;
          return f(null);
        });
      });
    }
    writeOnce(method, write2, buffer2) {
      return this.append ? suspend2(() => write2(this.fd, buffer2, void 0)) : this.atCursor((position) => position === null ? write2(this.fd, buffer2, void 0) : flatMap3(positionToNumber(position, method), (position2) => write2(this.fd, buffer2, position2)));
    }
    seek(offset2, from) {
      return suspend2(() => {
        const position = from === "start" ? offset2 : this.position + offset2;
        if (position < BigInt(0)) {
          return fail7(badArgument({
            module: "FileSystem",
            method: "seek",
            description: "Cannot seek before the start of the file"
          }));
        }
        this.position = position;
        return succeed6(position);
      });
    }
    read(buffer2, options) {
      return suspend2(() => {
        const explicit = options?.position;
        if (explicit === void 0) {
          return this.atCursor((position) => nodeRead(this.fd, {
            buffer: buffer2,
            position
          }));
        }
        return explicit < BigInt(0) ? fail7(negativePosition("read")) : nodeRead(this.fd, {
          buffer: buffer2,
          position: explicit
        });
      });
    }
    readAlloc(size, options) {
      return suspend2(() => {
        try {
          if (!Number.isInteger(size) || size < 0) {
            throw new RangeError("size must be a non-negative integer");
          }
          const explicit = options?.position;
          if (explicit !== void 0 && explicit < BigInt(0)) {
            return fail7(negativePosition("readAlloc"));
          }
          const buffer2 = Buffer.allocUnsafeSlow(size);
          const read3 = (position) => nodeReadAlloc(this.fd, {
            buffer: buffer2,
            position
          });
          return map5(explicit === void 0 ? this.atCursor(read3) : read3(explicit), (bytesRead) => {
            if (bytesRead === 0) {
              return none2();
            }
            if (bytesRead === size) {
              return some2(buffer2);
            }
            const dst = Buffer.allocUnsafeSlow(bytesRead);
            buffer2.copy(dst, 0, 0, bytesRead);
            return some2(dst);
          });
        } catch (cause) {
          return fail7(handleBadArgument("readAlloc")(cause));
        }
      });
    }
    truncate(length) {
      return map5(nodeTruncate(this.fd, length || void 0), () => {
        if (!this.append) {
          const len = BigInt(length ?? 0);
          if (this.position > len) {
            this.position = len;
          }
        }
      });
    }
    write(buffer2) {
      return this.writeOnce("write", nodeWrite, buffer2);
    }
    writeAllChunk(buffer2) {
      return flatMap3(this.writeOnce("writeAll", nodeWriteAll, buffer2), (bytesWritten) => {
        if (bytesWritten === 0) {
          return fail7(systemError({
            module: "FileSystem",
            method: "writeAll",
            _tag: "WriteZero",
            pathOrDescriptor: this.fd,
            description: "write returned 0 bytes written"
          }));
        }
        return bytesWritten < buffer2.length ? this.writeAllChunk(buffer2.subarray(bytesWritten)) : void_3;
      });
    }
    writeAll(buffer2) {
      return buffer2.length === 0 ? void_3 : this.writeAllChunk(buffer2);
    }
  }
  return (fd, append2) => new FileImpl(fd, append2);
})();
var makeTempFileFactory = (method) => {
  const makeDirectory2 = makeTempDirectoryFactory(method);
  return fnUntraced2(function* (options) {
    const directory = yield* makeDirectory2(options);
    const random3 = Crypto.randomBytes(6).toString("hex");
    const name = Path2.join(directory, options?.suffix ? `${random3}${options.suffix}` : random3);
    yield* writeFile2(name, new Uint8Array(0));
    return name;
  });
};
var makeTempFile = /* @__PURE__ */ makeTempFileFactory("makeTempFile");
var makeTempFileScoped = /* @__PURE__ */ (() => {
  const makeFile2 = /* @__PURE__ */ makeTempFileFactory("makeTempFileScoped");
  const removeDirectory = /* @__PURE__ */ removeFactory("makeTempFileScoped");
  return (options) => acquireRelease2(makeFile2(options), (file) => orDie2(removeDirectory(Path2.dirname(file), {
    recursive: true,
    force: true
  })));
})();
var readDirectory = (path, options) => tryPromise2({
  try: () => NFS.promises.readdir(path, options),
  catch: (err) => handleErrnoException("FileSystem", "readDirectory")(err, [path])
});
var readDirectoryEntries = (path) => tryPromise2({
  try: () => NFS.promises.readdir(path, {
    withFileTypes: true
  }),
  catch: (err) => handleErrnoException("FileSystem", "readDirectoryEntries")(err, [path])
}).pipe(map5((entries) => entries.map((entry) => ({
  name: entry.name,
  type: fileType(entry)
}))));
var readFile2 = (path) => callback2((resume, signal) => {
  try {
    NFS.readFile(path, {
      signal
    }, (err, data) => {
      if (err) {
        resume(fail7(handleErrnoException("FileSystem", "readFile")(err, [path])));
      } else {
        resume(succeed6(data));
      }
    });
  } catch (err) {
    resume(fail7(handleBadArgument("readFile")(err)));
  }
});
var readLink = /* @__PURE__ */ (() => {
  const nodeReadLink = /* @__PURE__ */ effectify(NFS.readlink, /* @__PURE__ */ handleErrnoException("FileSystem", "readLink"), /* @__PURE__ */ handleBadArgument("readLink"));
  return (path) => nodeReadLink(path);
})();
var realPath = /* @__PURE__ */ (() => {
  const nodeRealPath = /* @__PURE__ */ effectify(process.platform === "win32" ? NFS.realpath.native : NFS.realpath, /* @__PURE__ */ handleErrnoException("FileSystem", "realPath"), /* @__PURE__ */ handleBadArgument("realPath"));
  return (path) => nodeRealPath(path);
})();
var rename2 = /* @__PURE__ */ (() => {
  const nodeRename = /* @__PURE__ */ effectify(NFS.rename, /* @__PURE__ */ handleErrnoException("FileSystem", "rename"), /* @__PURE__ */ handleBadArgument("rename"));
  return (oldPath, newPath) => nodeRename(oldPath, newPath);
})();
var fileType = (stat3) => stat3.isFile() ? "File" : stat3.isDirectory() ? "Directory" : stat3.isSymbolicLink() ? "SymbolicLink" : stat3.isBlockDevice() ? "BlockDevice" : stat3.isCharacterDevice() ? "CharacterDevice" : stat3.isFIFO() ? "FIFO" : stat3.isSocket() ? "Socket" : "Unknown";
var makeFileInfo = (stat3, method = "stat") => try_2({
  try: () => ({
    type: fileType(stat3),
    mtime: fromNullishOr(stat3.mtime),
    atime: fromNullishOr(stat3.atime),
    birthtime: fromNullishOr(stat3.birthtime),
    dev: toUint64(stat3.dev),
    rdev: toUint64Option(stat3.rdev),
    ino: toUint64Option(stat3.ino),
    mode: bigintToNumber(stat3.mode, "mode"),
    nlink: toUint64Option(stat3.nlink),
    uid: bigintToNumberOption(stat3.uid),
    gid: bigintToNumberOption(stat3.gid),
    size: bytes(stat3.size),
    blksize: stat3.blksize !== void 0 ? some2(bytes(stat3.blksize)) : none2(),
    blocks: fromNullishOr(stat3.blocks)
  }),
  catch: handleBadArgument(method)
});
var statFactory = (method, nodeStatFn) => {
  const nodeStat = effectify(nodeStatFn, handleErrnoException("FileSystem", method), handleBadArgument(method));
  return (path) => flatMap3(nodeStat(path, {
    bigint: true
  }), (stat3) => makeFileInfo(stat3, method));
};
var stat2 = /* @__PURE__ */ statFactory("stat", NFS.stat);
var lstat2 = /* @__PURE__ */ statFactory("lstat", NFS.lstat);
var symlink2 = /* @__PURE__ */ (() => {
  const nodeSymlink = /* @__PURE__ */ effectify(NFS.symlink, /* @__PURE__ */ handleErrnoException("FileSystem", "symlink"), /* @__PURE__ */ handleBadArgument("symlink"));
  return (target, path) => nodeSymlink(target, path);
})();
var truncate2 = /* @__PURE__ */ (() => {
  const nodeTruncate = /* @__PURE__ */ effectify(NFS.truncate, /* @__PURE__ */ handleErrnoException("FileSystem", "truncate"), /* @__PURE__ */ handleBadArgument("truncate"));
  return (path, length) => nodeTruncate(path, length);
})();
var utimes2 = /* @__PURE__ */ (() => {
  const nodeUtimes = /* @__PURE__ */ effectify(NFS.utimes, /* @__PURE__ */ handleErrnoException("FileSystem", "utime"), /* @__PURE__ */ handleBadArgument("utime"));
  return (path, atime, mtime) => nodeUtimes(path, atime, mtime);
})();
var watchNode = (path, info, options) => callback3((queue) => acquireRelease2(sync2(() => {
  const directory = info.type === "Directory" ? path : Path2.dirname(path);
  const watcher = NFS.watch(path, {
    recursive: options?.recursive ?? false
  }, (event, path2) => {
    if (!path2) return;
    switch (event) {
      case "rename": {
        runFork2(matchEffect3(stat2(Path2.resolve(directory, path2)), {
          onSuccess: (_) => offer(queue, {
            _tag: "Create",
            path: path2
          }),
          onFailure: (_) => offer(queue, {
            _tag: "Remove",
            path: path2
          })
        }));
        return;
      }
      case "change": {
        offerUnsafe(queue, {
          _tag: "Update",
          path: path2
        });
        return;
      }
    }
  });
  watcher.on("error", (error) => {
    failCauseUnsafe(queue, fail6(systemError({
      module: "FileSystem",
      _tag: "Unknown",
      method: "watch",
      pathOrDescriptor: path,
      cause: error
    })));
  });
  watcher.on("close", () => {
    endUnsafe(queue);
  });
  return watcher;
}), (watcher) => sync2(() => watcher.close())).pipe(tap2(() => sync2(() => options?.onReady?.()))));
var watch2 = (backend, path, options) => all2([stat2(path), serviceOption2(WatchBackend)]).pipe(map5(([stat3, callerBackend]) => orElse(callerBackend, () => backend).pipe(flatMap((_) => _.register(path, stat3, options)), getOrElse(() => watchNode(path, stat3, options)))), unwrap3);
var writeFile2 = (path, data, options) => callback2((resume, signal) => {
  try {
    NFS.writeFile(path, data, {
      signal,
      flag: options?.flag,
      mode: options?.mode
    }, (err) => {
      if (err) {
        resume(fail7(handleErrnoException("FileSystem", "writeFile")(err, [path])));
      } else {
        resume(void_3);
      }
    });
  } catch (err) {
    resume(fail7(handleBadArgument("writeFile")(err)));
  }
});
var makeFileSystem = /* @__PURE__ */ map5(/* @__PURE__ */ serviceOption2(WatchBackend), (backend) => make15({
  access: access2,
  chmod: chmod2,
  chown: chown2,
  copy: copy2,
  copyFile: copyFile2,
  link: link2,
  lstat: lstat2,
  makeDirectory,
  makeTempDirectory,
  makeTempDirectoryScoped,
  makeTempFile,
  makeTempFileScoped,
  open: open2,
  readDirectory,
  readDirectoryEntries,
  readFile: readFile2,
  readLink,
  realPath,
  remove: remove2,
  rename: rename2,
  stat: stat2,
  symlink: symlink2,
  truncate: truncate2,
  utimes: utimes2,
  watch(path, options) {
    return watch2(backend, path, options);
  },
  writeFile: writeFile2
}));
var layer2 = /* @__PURE__ */ effect(FileSystem)(makeFileSystem);

// node_modules/.pnpm/@effect+platform-node@4.2.1_effect@4.2.1_redis@6.4.0/node_modules/@effect/platform-node/dist/NodeFileSystem.js
var layer3 = layer2;

// node_modules/.pnpm/@effect+platform-node-shared@4.2.1_effect@4.2.1/node_modules/@effect/platform-node-shared/dist/NodePath.js
import * as NodePath from "node:path";
import * as NodeUrl from "node:url";
var fileUrlOps = (windows) => ({
  fromFileUrl: (url) => try_2({
    try: () => NodeUrl.fileURLToPath(url, {
      windows
    }),
    catch: (cause) => new BadArgument({
      module: "Path",
      method: "fromFileUrl",
      cause
    })
  }),
  toFileUrl: (path) => try_2({
    try: () => NodeUrl.pathToFileURL(path, {
      windows
    }),
    catch: (cause) => new BadArgument({
      module: "Path",
      method: "toFileUrl",
      cause
    })
  })
});
var layerPosix = /* @__PURE__ */ succeed4(Path)(/* @__PURE__ */ make16({
  ...NodePath.posix,
  .../* @__PURE__ */ fileUrlOps(false)
}));
var layerWin32 = /* @__PURE__ */ succeed4(Path)(/* @__PURE__ */ make16({
  ...NodePath.win32,
  .../* @__PURE__ */ fileUrlOps(true)
}));
var layer4 = /* @__PURE__ */ succeed4(Path)(/* @__PURE__ */ make16({
  ...NodePath,
  .../* @__PURE__ */ fileUrlOps(void 0)
}));

// node_modules/.pnpm/@effect+platform-node@4.2.1_effect@4.2.1_redis@6.4.0/node_modules/@effect/platform-node/dist/NodePath.js
var layer5 = layer4;

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Stdio.js
var TypeId28 = "~effect/Stdio";
var Stdio = /* @__PURE__ */ Service(TypeId28);
var make22 = (options) => ({
  [TypeId28]: TypeId28,
  stdinIsTerminal: succeed6(false),
  stdoutIsTerminal: succeed6(false),
  stderrIsTerminal: succeed6(false),
  ...options
});

// node_modules/.pnpm/@effect+platform-node-shared@4.2.1_effect@4.2.1/node_modules/@effect/platform-node-shared/dist/NodeStdio.js
var pauseStdin = /* @__PURE__ */ sync2(() => {
  process.nextTick(() => {
    if (process.stdin.readableFlowing === null) {
      process.stdin.pause();
    }
  });
});
var layer6 = /* @__PURE__ */ succeed4(Stdio, /* @__PURE__ */ make22({
  args: /* @__PURE__ */ sync2(() => process.argv.slice(2)),
  stdinIsTerminal: /* @__PURE__ */ sync2(() => process.stdin.isTTY === true),
  stdoutIsTerminal: /* @__PURE__ */ sync2(() => process.stdout.isTTY === true),
  stderrIsTerminal: /* @__PURE__ */ sync2(() => process.stderr.isTTY === true),
  stdout: (options) => fromWritable({
    evaluate: () => process.stdout,
    onError: (cause) => systemError({
      module: "Stdio",
      method: "stdout",
      _tag: "Unknown",
      cause
    }),
    endOnDone: options?.endOnDone ?? false
  }),
  stderr: (options) => fromWritable({
    evaluate: () => process.stderr,
    onError: (cause) => systemError({
      module: "Stdio",
      method: "stderr",
      _tag: "Unknown",
      cause
    }),
    endOnDone: options?.endOnDone ?? false
  }),
  stdin: /* @__PURE__ */ unwrap3(/* @__PURE__ */ as2(/* @__PURE__ */ addFinalizer3(() => pauseStdin), /* @__PURE__ */ fromReadable({
    evaluate: () => process.stdin,
    onError: (cause) => systemError({
      module: "Stdio",
      method: "stdin",
      _tag: "Unknown",
      cause
    }),
    closeOnDone: false
  })))
}));

// node_modules/.pnpm/@effect+platform-node@4.2.1_effect@4.2.1_redis@6.4.0/node_modules/@effect/platform-node/dist/NodeStdio.js
var layer7 = layer6;

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/schema/interpreter.js
var flatMapTransformation = (result2, current, f) => isSameExit(result2) ? f(current) : flatMapEager2(result2, f);
function compileTransformation(transformation) {
  const apply = compileTransformationUnsafe(transformation);
  return (result2, current, options) => {
    try {
      return apply(result2, current, options);
    } catch (error) {
      return die3(error);
    }
  };
}
function compileTransformationUnsafe(transformation) {
  if (transformation._tag === "Middleware") {
    return (result2, current, options) => {
      const transformed = isSameExit(result2) ? transformation.decode(succeed8(toOption(current)), options) : transformation.decode(mapEager2(result2, toOption), options);
      return fromOptionalEffect(transformed);
    };
  }
  const getter = transformation.decode;
  switch (getter._tag) {
    case "Passthrough":
      return (result2, current) => isSameExit(result2) ? succeed8(current) : result2;
    case "Transform": {
      const transform3 = (value3) => value3 === missing ? missingExit : succeed8(getter.transform(value3));
      return (result2, current) => flatMapTransformation(result2, current, transform3);
    }
    case "TransformOptional": {
      const transform3 = (value3) => fromOptionExit(getter.transform(toOption(value3)));
      return (result2, current) => flatMapTransformation(result2, current, transform3);
    }
    case "TransformEffect":
      return (result2, current, options) => flatMapTransformation(result2, current, (value3) => value3 === missing ? missingExit : getter.transform(value3, options));
    case "TransformOptionalEffect":
      return (result2, current, options) => flatMapTransformation(result2, current, (value3) => fromOptionalEffect(getter.transform(toOption(value3), options)));
  }
}
var fromOptionalEffect = (effect2) => flatMapEager2(effect2, fromOptionExit);
var wrapEncoding = (ast, input, options, effect2) => catchCause2(effect2, (cause) => failCauseSync2(() => map4(cause, (issue) => new Encoding(ast, issue, input, options))));
function makeConstructorParser(descriptor, compile3) {
  const transform3 = compileTransformation(descriptor.link.transformation);
  let sourceParser;
  return (input, options) => {
    if (input === missing) return missingExit;
    if (descriptor.isConstructed(input)) return sameExit;
    const result2 = (sourceParser ??= compile3(descriptor.link.to))(input, options);
    return transform3(result2, input, options);
  };
}
function withDefault(ast, parser) {
  const defaultValue = ast.context.constructorDefault;
  return (input, options) => {
    if (input !== missing && input !== void 0) return parser(input, options);
    const result2 = defaultValue;
    if (effectIsExit(result2) && result2._tag === "Success") {
      const local = parser(result2[args], options);
      return isSameExit(local) ? result2 : local;
    }
    return flatMapEager2(wrapEncoding(ast, input, options, result2), (value3) => {
      const local = parser(value3, options);
      return isSameExit(local) ? succeed8(value3) : local;
    });
  };
}
function compileField(ast, compile3) {
  const parser = compile3(ast);
  return ast.context?.constructorDefault === void 0 ? parser : withDefault(ast, parser);
}
function compile2(ast, compile3, compileField2, base, specialize) {
  if (ast._tag === "Declaration") {
    for (const parameter of ast.typeParameters) compile3(parameter);
  }
  const descriptor = compileField2 ? getConstructorDescriptor(ast) : void 0;
  const parser = descriptor ? makeConstructorParser(descriptor, compile3) : base ?? ast.getParser(compile3, compileField2);
  const checks = ast.checks;
  const links = ast.encoding;
  const transformations = links?.map((link4) => compileTransformation(link4.transformation));
  const encodingChecks = ast.encodingChecks;
  if (!links && !checks && !encodingChecks) {
    return parser;
  }
  let encodingParsers;
  const parseChecks = (input, options) => {
    let result2 = parser(input, options);
    try {
      if (encodingChecks && !options.disableChecks) {
        if (effectIsExit(result2)) {
          if (result2._tag === "Success") {
            const output = isSameExit(result2) ? input : result2[args];
            if (input !== missing && output !== missing) {
              const issues = collectIssues(encodingChecks, input, void 0, ast, options);
              if (issues) {
                result2 = fail7(new Composite(ast, issues, input, options));
              }
            }
          }
        } else {
          result2 = flatMap3(result2, (value3) => {
            if (input !== missing && value3 !== missing) {
              const issues = collectIssues(encodingChecks, input, void 0, ast, options);
              if (issues) {
                return fail7(new Composite(ast, issues, input, options));
              }
            }
            return succeed6(value3);
          });
        }
      }
      if (checks && !options.disableChecks) {
        if (effectIsExit(result2)) {
          if (result2._tag === "Success") {
            const value3 = isSameExit(result2) ? input : result2[args];
            if (value3 === missing) return result2;
            const issues = collectIssues(checks, value3, void 0, ast, options);
            if (issues) {
              result2 = fail7(new Composite(ast, issues, value3, options));
            }
          }
        } else {
          result2 = flatMap3(result2, (value3) => {
            if (value3 !== missing) {
              const issues = collectIssues(checks, value3, void 0, ast, options);
              if (issues) {
                return fail7(new Composite(ast, issues, value3, options));
              }
            }
            return succeed6(value3);
          });
        }
      }
      return result2;
    } catch (error) {
      return die3(error);
    }
  };
  const parseLocal = specialize === void 0 ? parseChecks : specialize(parseChecks);
  if (!links) {
    return parseLocal;
  }
  return (input, options) => {
    const parsers = encodingParsers ??= links.map((link4) => compile3(link4.to));
    let current = input;
    let result2 = parsers[parsers.length - 1](input, options);
    for (let i = links.length - 1; i >= 0; i--) {
      result2 = transformations[i](result2, current, options);
      if (i !== 0) {
        const next = parsers[i - 1];
        if (result2._tag === "Success") {
          current = result2[args];
          result2 = next(current, options);
        } else {
          result2 = flatMapEager2(result2, (value3) => {
            const nextResult = next(value3, options);
            return isSameExit(nextResult) ? succeed8(value3) : nextResult;
          });
        }
      }
    }
    if (result2._tag === "Success") {
      const value3 = result2[args];
      const local = parseLocal(value3, options);
      return isSameExit(local) ? result2 : local;
    }
    result2 = wrapEncoding(ast, input, options, result2);
    return flatMapEager2(result2, (value3) => {
      const local = parseLocal(value3, options);
      return isSameExit(local) ? succeed8(value3) : local;
    });
  };
}

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/schema/compilerRegistry.js
var invalid3 = /* @__PURE__ */ Symbol();
var cache = /* @__PURE__ */ new WeakMap();
var compiler;
var compilerAdaptersEnabled = false;
var decodeChild = (ast) => compilerAdaptersEnabled ? lazyParser(resolve3, ast, "parser") : resolve3(ast).parser;
var makeChild = (ast) => compilerAdaptersEnabled ? lazyParser(resolve3, ast, "makeEffect") : resolve3(ast).makeEffect;
var makeField = (ast) => compileField(ast, makeChild);
var InterpretedEntry = class {
  ast;
  constructor(ast) {
    this.ast = ast;
  }
  get decodeEffect() {
    return this.cachedDecodeEffect ??= compile2(this.ast, decodeChild);
  }
  get parser() {
    return this.decodeEffect;
  }
  get makeEffect() {
    return this.cachedMakeEffect ??= compile2(this.ast, makeChild, makeField);
  }
};
var CompilerEntry = class extends InterpretedEntry {
  compiled;
  resolve;
  constructor(ast, compiled, resolve5) {
    super(ast);
    this.compiled = compiled;
    this.resolve = resolve5;
  }
  save(key, value3) {
    Object.defineProperty(this, key, {
      value: value3
    });
    return value3;
  }
  operation(key) {
    const compiled = this.compiled;
    return typeof compiled === "function" ? compiled(this.ast, this.resolve, key) : compiled?.[key];
  }
  get is() {
    return this.save("is", this.operation("is"));
  }
  get decode() {
    return this.save("decode", this.operation("decode"));
  }
  get make() {
    return this.save("make", this.operation("make"));
  }
  get compiledMakeEffect() {
    return this.save("compiledMakeEffect", this.operation("makeEffect"));
  }
  get decodeEffect() {
    return this.save("decodeEffect", this.operation("decodeEffect") ?? compile2(this.ast, (ast) => lazyParser(this.resolve, ast, "parser")));
  }
  get parser() {
    const decode2 = this.decode;
    return decode2 === void 0 ? this.decodeEffect : this.save("parser", withDecode(decode2, () => this.decodeEffect));
  }
  get makeEffect() {
    const makeEffect2 = this.compiledMakeEffect;
    if (makeEffect2 !== void 0) return this.save("makeEffect", makeEffect2);
    const child = (ast) => lazyParser(this.resolve, ast, "makeEffect");
    return this.save("makeEffect", compile2(this.ast, child, (ast) => compileField(ast, child)));
  }
};
function withDecode(fastDecode, decodeEffect2) {
  let detailed;
  return (input, options) => {
    if (input !== missing) {
      try {
        const value3 = fastDecode(input, options);
        if (value3 !== invalid3) return value3 === input ? sameExit : succeed8(value3);
      } catch (error) {
        return die3(error);
      }
    }
    return (detailed ??= decodeEffect2())(input, options);
  };
}
function lazyParser(resolve5, ast, operation) {
  const entry = resolve5(ast);
  if (entry.compiled === void 0 || Object.hasOwn(entry, operation)) {
    return entry[operation];
  }
  let parser;
  return (input, options) => (parser ??= entry[operation])(input, options);
}
function resolve3(ast) {
  const cached3 = cache.get(ast);
  if (cached3 !== void 0) return cached3;
  const entry = compiler === void 0 ? new InterpretedEntry(ast) : new CompilerEntry(ast, compiler(ast, resolve3), resolve3);
  cache.set(ast, entry);
  return entry;
}

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/SchemaParser.js
function makeEffect(schema) {
  const ast = schema.ast;
  let entry;
  return (input, options) => constructEffect(entry ??= resolve3(toType(ast)), input, constructorParseOptions(options));
}
function makeOption(schema) {
  const parser = makeEffect(schema);
  return (input, options) => exitToOption(runSyncExit2(parser(input, options)));
}
function make23(schema) {
  return makeConstructorSync(toType(schema.ast));
}
var getValue = (value3) => {
  if (value3 === missing) {
    return fail7(new InvalidValue());
  }
  return succeed6(value3);
};
function parserResult(result2, input) {
  if (isSameExit(result2)) {
    return succeed6(input);
  }
  if (!effectIsExit(result2)) {
    return flatMapEager2(result2, getValue);
  }
  return result2[args] === missing ? getValue(missing) : result2;
}
function exitToOption(exit3) {
  if (isSuccess3(exit3)) return some2(exit3.value);
  getSchemaIssueOrThrow(exit3.cause, "Option adapter can only return none for schema issues");
  return none2();
}
function runSync3(effect2, message) {
  const exit3 = runSyncExit2(effect2);
  if (isSuccess3(exit3)) {
    return exit3.value;
  }
  const issue = getSchemaIssueOrThrow(exit3.cause, message);
  throw new Error("Schema validation failed", {
    cause: issue
  });
}
var constructorDefectMessage = "Constructor adapter can only throw schema issues";
function throwConstructorDefect(error) {
  throw new Error(constructorDefectMessage, {
    cause: die2(error)
  });
}
function makeConstructorSync(ast) {
  let entry;
  return (input, options) => constructSync(entry ??= resolve3(ast), input, options);
}
function constructorParseOptions(options) {
  return options?.disableChecks ? {
    ...options.parseOptions,
    disableChecks: true
  } : options?.parseOptions ?? defaultParseOptions;
}
function constructEffect(entry, input, options) {
  return parserResult(entry.makeEffect(input, options), input);
}
function constructSync(entry, input, options) {
  const parseOptions = constructorParseOptions(options);
  const make31 = compilerAdaptersEnabled ? entry.make : void 0;
  if (make31 !== void 0 && input !== missing) {
    let output;
    try {
      output = make31(input, parseOptions);
    } catch (error) {
      throwConstructorDefect(error);
    }
    if (output !== invalid3 && output !== missing) return output;
  }
  return runSync3(constructEffect(entry, input, parseOptions), constructorDefectMessage);
}
function makeClassSync(ast, input, options, construct) {
  const entry = resolve3(ast);
  const descriptor = getConstructorDescriptor(ast);
  if (descriptor === void 0 || entry.make !== void 0 || entry.compiledMakeEffect !== void 0) {
    return constructSync(entry, input, options);
  }
  if (descriptor.isConstructed(input)) return input;
  const fields = constructSync((entry.resolve ?? resolve3)(descriptor.link.to), input, options);
  try {
    return construct(fields);
  } catch (error) {
    throwConstructorDefect(error);
  }
}

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/schema/make.js
var TypeId29 = "~effect/Schema/Schema";
var RebuildOptions = /* @__PURE__ */ Symbol();
var SchemaProto = {
  [TypeId29]: TypeId29,
  get make() {
    const value3 = make23(this);
    Object.defineProperty(this, "make", {
      value: value3,
      enumerable: true
    });
    return value3;
  },
  get makeEffect() {
    const value3 = makeEffect(this);
    Object.defineProperty(this, "makeEffect", {
      value: value3,
      enumerable: true
    });
    return value3;
  },
  get makeOption() {
    const value3 = makeOption(this);
    Object.defineProperty(this, "makeOption", {
      value: value3,
      enumerable: true
    });
    return value3;
  },
  pipe() {
    return pipeArguments(this, arguments);
  },
  annotate(annotations) {
    return this.rebuild(annotate(this.ast, annotations));
  },
  annotateKey(annotations) {
    return this.rebuild(annotateKey(this.ast, annotations));
  },
  check(...checks) {
    return this.rebuild(appendChecks(this.ast, checks));
  },
  rebuild(ast) {
    return make24(ast, this[RebuildOptions]);
  }
};
function make24(ast, options) {
  function Schema() {
  }
  const self = Object.setPrototypeOf(Schema, SchemaProto);
  if (options && (Object.hasOwn(options, "name") || Object.hasOwn(options, "length") || Object.hasOwn(options, "__proto__"))) {
    Object.defineProperties(self, Object.getOwnPropertyDescriptors({
      ...options
    }));
  } else {
    Object.assign(self, options);
  }
  self[RebuildOptions] = options;
  self.ast = ast;
  return self;
}

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Struct.js
var lambda = (f) => f;

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/schemaError.js
var SchemaErrorTypeId = "~effect/Schema/SchemaError";

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Schema.js
var TypeId30 = TypeId29;
function declareConstructor() {
  return (typeParameters, run2, annotations) => {
    return make25(new Declaration(typeParameters.map(getAST), (typeParameters2) => run2(typeParameters2.map((ast) => make25(ast))), annotations));
  };
}
function declare(is2, annotations) {
  return declareConstructor()([], () => (input, ast, options) => is2(input) ? succeed6(input) : fail7(new InvalidType(ast, input, options)), annotations);
}
var SchemaError = class extends (/* @__PURE__ */ TaggedError2("SchemaError")) {
  [SchemaErrorTypeId] = SchemaErrorTypeId;
  constructor(issue) {
    const stackTraceLimit = getStackTraceLimit();
    setStackTraceLimit(0);
    try {
      super({
        issue
      });
    } finally {
      setStackTraceLimit(stackTraceLimit);
    }
  }
  get message() {
    return defaultFormatter(this.issue);
  }
  toJSON() {
    return {
      _tag: this._tag,
      message: this.message
    };
  }
  [NodeInspectSymbol]() {
    return this.toJSON();
  }
  toString() {
    return `SchemaError(${this.message})`;
  }
};
var make25 = make24;
function isSchema(u) {
  return hasProperty2(u, TypeId30) && u[TypeId30] === TypeId30;
}
var optional2 = /* @__PURE__ */ lambda((self) => {
  const schema = UndefinedOr(self);
  return make25(optional(self.ast), {
    schema
  });
});
function Literal2(literal) {
  const out = make25(new Literal(literal), {
    literal,
    transform(to) {
      return out.pipe(decodeTo2(Literal2(to), {
        decode: transform(() => to),
        encode: transform(() => literal)
      }));
    }
  });
  return out;
}
var Unknown2 = /* @__PURE__ */ make25(unknown);
var Null2 = /* @__PURE__ */ make25(null_);
var Undefined2 = /* @__PURE__ */ make25(undefined_2);
var String6 = /* @__PURE__ */ make25(string2);
var Number5 = /* @__PURE__ */ make25(number2);
function makeStruct(ast, fields) {
  return make25(ast, {
    fields,
    mapFields(f, options) {
      const fields2 = f(this.fields);
      return makeStruct(struct(fields2, options?.unsafePreserveChecks ? this.ast.checks : void 0), fields2);
    }
  });
}
function Struct(fields) {
  return makeStruct(struct(fields, void 0), fields);
}
function Record(key, value3) {
  return make25(record(key.ast, value3.ast), {
    key,
    value: value3
  });
}
var ArraySchema = /* @__PURE__ */ lambda((schema) => make25(new Arrays(false, [], [schema.ast]), {
  value: schema
}));
function makeUnion(ast, members) {
  return make25(ast, {
    members,
    mapMembers(f, options) {
      const members2 = f(this.members);
      return makeUnion(union2(members2, this.ast.options, options?.unsafePreserveChecks ? this.ast.checks : void 0), members2);
    }
  });
}
function Union2(members, options) {
  return makeUnion(union2(members, options, void 0), members);
}
function Literals(literals2) {
  const members = literals2.map(Literal2);
  return make25(union2(members, void 0, void 0), {
    literals: literals2,
    members,
    mapMembers(f) {
      return Union2(f(this.members));
    },
    pick(literals3) {
      return Literals(literals3);
    },
    transform(to) {
      return Union2(members.map((member, index) => member.transform(to[index])));
    }
  });
}
var NullOr = /* @__PURE__ */ lambda((self) => Union2([self, Null2]));
var UndefinedOr = /* @__PURE__ */ lambda((self) => Union2([self, Undefined2]));
function decodeTo2(to, transformation) {
  return (from) => {
    return make25(decodeTo(from.ast, to.ast, transformation ? makeTransformation(transformation) : passthrough3()), {
      from,
      to
    });
  };
}
function withConstructorDefault2(defaultValue) {
  return (schema) => make25(withConstructorDefault(schema.ast, defaultValue), {
    schema
  });
}
function tag(literal) {
  return Literal2(literal).pipe(withConstructorDefault2(succeed6(literal)));
}
function TaggedStruct(value3, fields) {
  return Struct({
    _tag: tag(value3),
    ...fields
  });
}
function instanceOf(constructor, annotations) {
  return declare((u) => u instanceof constructor, annotations);
}
function link3() {
  return (encodeTo, transformation) => {
    return new Link(encodeTo.ast, makeTransformation(transformation));
  };
}
var makeFilter3 = makeFilter2;
function isBase64(annotations) {
  const pattern = "^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$";
  const regExp = /^[0-9a-zA-Z+/]*={0,2}$/;
  return makeFilter3((s) => s.length % 4 === 0 && regExp.test(s), {
    expected: "a base64 encoded string",
    representation: {
      id: "effect/schema/isBase64",
      payload: null
    },
    toJsonSchema: () => ({
      pattern
    }),
    arbitraryConstraint: {
      patterns: [{
        source: pattern,
        flags: ""
      }]
    },
    ...annotations
  });
}
function isInt(annotations) {
  return makeFilter3((n) => globalThis.Number.isSafeInteger(n), {
    expected: "an integer",
    representation: {
      id: "effect/schema/isInt",
      payload: null
    },
    toJsonSchema: () => ({
      type: "integer",
      minimum: globalThis.Number.MIN_SAFE_INTEGER,
      maximum: globalThis.Number.MAX_SAFE_INTEGER
    }),
    arbitraryConstraint: {
      number: "integer"
    },
    ...annotations
  });
}
var Int = /* @__PURE__ */ Number5.check(/* @__PURE__ */ isInt());
var getErrorOptionsKey = (options) => (options?.includeStack === true ? 1 : 0) | (options?.excludeCause === true ? 2 : 0);
var getErrorOptions = (key) => {
  switch (key) {
    case 0:
      return void 0;
    case 1:
      return {
        includeStack: true
      };
    case 2:
      return {
        excludeCause: true
      };
    case 3:
      return {
        includeStack: true,
        excludeCause: true
      };
  }
};
var defectSchemaCache = [];
function Defect(options) {
  const key = getErrorOptionsKey(options);
  const cached3 = defectSchemaCache[key];
  if (cached3 !== void 0) {
    return cached3;
  }
  const schema = Json2.pipe(decodeTo2(Unknown2, defectFromJson(getErrorOptions(key))));
  defectSchemaCache[key] = schema;
  return schema;
}
var RegExp2 = /* @__PURE__ */ instanceOf(globalThis.RegExp, {
  representation: {
    id: "effect/schema/RegExp",
    payload: null
  },
  expected: "RegExp",
  toCodecJson: () => link3()(Struct({
    source: String6,
    flags: String6
  }), transformEffect2({
    decode: (e, options) => try_2({
      try: () => new globalThis.RegExp(e.source, e.flags),
      catch: () => new InvalidValue({
        expected: "valid RegExp source and flags"
      }, e, options)
    }),
    encode: (regExp) => succeed6({
      source: regExp.source,
      flags: regExp.flags
    })
  }))
});
var URLString = /* @__PURE__ */ String6.annotate({
  expected: "a string that will be decoded as a URL"
});
var URL2 = /* @__PURE__ */ instanceOf(globalThis.URL, {
  representation: {
    id: "effect/schema/URL",
    payload: null
  },
  expected: "URL",
  toCodecJson: () => link3()(URLString, urlFromString)
});
var File = /* @__PURE__ */ instanceOf(globalThis.File, {
  representation: {
    id: "effect/schema/File",
    payload: null
  },
  expected: "File",
  toCodecJson: () => link3()(Struct({
    data: String6.check(isBase64()),
    type: String6,
    name: String6,
    lastModified: Int
  }), transformEffect2({
    decode: (e, options) => match2(decode(e.data), {
      onFailure: () => fail7(new InvalidValue({
        expected: "a valid Base64 string"
      }, e.data, options)),
      onSuccess: (bytes2) => {
        const buffer2 = new globalThis.Uint8Array(bytes2);
        return succeed6(new globalThis.File([buffer2], e.name, {
          type: e.type,
          lastModified: e.lastModified
        }));
      }
    }),
    encode: (file, options) => tryPromise2({
      try: async () => {
        const bytes2 = new globalThis.Uint8Array(await file.arrayBuffer());
        return {
          data: encode(bytes2),
          type: file.type,
          name: file.name,
          lastModified: file.lastModified
        };
      },
      catch: () => new InvalidValue({
        expected: "a readable File"
      }, file, options)
    })
  }))
});
var URLSearchParams2 = /* @__PURE__ */ instanceOf(globalThis.URLSearchParams, {
  representation: {
    id: "effect/schema/URLSearchParams",
    payload: null
  },
  expected: "URLSearchParams",
  toCodecJson: () => link3()(String6.annotate({
    expected: "a query string that will be decoded as URLSearchParams"
  }), transform2({
    decode: (e) => new globalThis.URLSearchParams(e),
    encode: (params) => params.toString()
  }))
});
var Base64String = /* @__PURE__ */ String6.annotate({
  expected: "a base64 encoded string that will be decoded as Uint8Array",
  format: "byte",
  contentEncoding: "base64"
});
var Uint8Array2 = /* @__PURE__ */ instanceOf(globalThis.Uint8Array, {
  representation: {
    id: "effect/schema/Uint8Array",
    payload: null
  },
  expected: "Uint8Array",
  toCodecJson: () => link3()(Base64String, uint8ArrayFromBase64String)
});
var arbitraryMinimumDateTimestamp = -864e13;
var arbitraryMaximumDateTimestamp = 864e13;
var arbitraryMinimumZonedDateTimeTimestamp = arbitraryMinimumDateTimestamp + 14 * 60 * 60 * 1e3;
var arbitraryMaximumZonedDateTimeTimestamp = arbitraryMaximumDateTimestamp - 14 * 60 * 60 * 1e3;
var arbitraryMinimumTimeZoneOffset = -12 * 60 * 60 * 1e3;
var arbitraryMaximumTimeZoneOffset = 14 * 60 * 60 * 1e3;
var immerable = /* @__PURE__ */ globalThis.Symbol.for("immer-draftable");
var payloadToken = {};
function makeClass(Inherited, identifier2, struct2, annotations, proto) {
  const getClassSchema = getClassSchemaFactory(struct2, identifier2, annotations);
  const ClassTypeId = getClassTypeId(identifier2);
  const out = class extends Inherited {
    constructor(...[input, options]) {
      const internalOptions = options;
      const payload = internalOptions?.["~payload"];
      const value3 = payload?.token === payloadToken ? payload.value : struct2.make(input ?? {}, options);
      super(value3, {
        ...options,
        disableChecks: true,
        "~payload": {
          token: payloadToken,
          value: value3
        }
      });
    }
    static [TypeId30] = TypeId30;
    get [ClassTypeId]() {
      return ClassTypeId;
    }
    static [immerable] = true;
    static identifier = identifier2;
    static fields = struct2.fields;
    static get ast() {
      return getClassSchema(this).ast;
    }
    static pipe() {
      return pipeArguments(this, arguments);
    }
    static rebuild(ast) {
      return getClassSchema(this).rebuild(ast);
    }
    static make(input, options) {
      return makeClassSync(toType(getClassSchema(this).ast), input ?? {}, options, (fields) => makeClassTrusted(this, fields));
    }
    static makeOption(input, options) {
      return makeOption(getClassSchema(this))(input ?? {}, options);
    }
    static makeEffect(input, options) {
      return getClassSchema(this).makeEffect(input ?? {}, options);
    }
    static annotate(annotations2) {
      return this.rebuild(annotate(this.ast, annotations2));
    }
    static annotateKey(annotations2) {
      return this.rebuild(annotateKey(this.ast, annotations2));
    }
    static check(...checks) {
      return this.rebuild(appendChecks(this.ast, checks));
    }
    static extend(identifier3) {
      return (schema, annotations2) => {
        const extension = isStruct(schema) ? schema : Struct(schema);
        const fields = {
          ...struct2.fields,
          ...extension.fields
        };
        const ast = struct(fields, struct2.ast.checks, {
          identifier: identifier3
        });
        return makeClass(this, identifier3, makeStruct(appendChecks(ast, extension.ast.checks), fields), annotations2, proto);
      };
    }
    static mapFields(f, options) {
      return struct2.mapFields(f, options);
    }
  };
  if (proto !== void 0) {
    Object.assign(out.prototype, proto(identifier2));
  }
  return out;
}
function makeClassTrusted(self, fields) {
  return new self(fields, {
    "~payload": {
      token: payloadToken,
      value: fields
    }
  });
}
function getClassTransformation(self) {
  return new Transformation(transform((input) => makeClassTrusted(self, input)), passthrough2());
}
function getClassTypeId(identifier2) {
  return `~effect/Schema/Class/${identifier2}`;
}
function getClassSchemaFactory(from, identifier2, annotations) {
  let memo;
  return (self) => {
    if (memo !== void 0) {
      return memo;
    }
    const ClassTypeId = getClassTypeId(identifier2);
    const isClassValue = (input) => input instanceof self || hasProperty2(input, ClassTypeId);
    const transformation = getClassTransformation(self);
    const to = make25(new Declaration([from.ast], () => (input, ast, options) => {
      return isClassValue(input) ? succeed6(input) : fail7(new InvalidType(ast, input, options));
    }, {
      identifier: identifier2,
      [CONSTRUCTOR_ANNOTATION_KEY]: ([from2]) => ({
        isConstructed: isClassValue,
        link: new Link(from2, transformation)
      }),
      toCodec: ([from2]) => new Link(from2.ast, transformation),
      toEquivalence: ([from2]) => from2,
      toFormatter: ([from2]) => (t) => `${self.identifier}(${from2(t)})`,
      [SENTINELS_ANNOTATION_KEY]: collectSentinels(from.ast),
      ...annotations
    }));
    return memo = decodeTo2(to, transformation)(from);
  };
}
function isStruct(schema) {
  return isSchema(schema);
}
var Error4 = (identifier2) => (schema, annotations) => {
  const struct2 = isStruct(schema) ? schema : Struct(schema);
  const self = makeClass(Error2, identifier2, struct2, annotations, (identifier3) => ({
    name: identifier3
  }));
  return self;
};
var TaggedError3 = (identifier2) => {
  return (tagValue, schema, annotations) => {
    const struct2 = isStruct(schema) ? schema.mapFields((fields) => ({
      _tag: tag(tagValue),
      ...fields
    }), {
      unsafePreserveChecks: true
    }) : TaggedStruct(tagValue, schema);
    return Error4(identifier2 ?? tagValue)(struct2, annotations);
  };
};
var Json2 = /* @__PURE__ */ make25(Json);

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Terminal.js
var TypeId31 = "~effect/Terminal";
var QuitErrorTypeId = "~effect/Terminal/QuitError";
var QuitError = class extends (/* @__PURE__ */ Error4("QuitError")({
  _tag: /* @__PURE__ */ tag("QuitError")
})) {
  /**
   * Marks this value as a terminal quit error for runtime guards.
   *
   * @since 4.0.0
   */
  [QuitErrorTypeId] = QuitErrorTypeId;
};
var Terminal = /* @__PURE__ */ Service("effect/Terminal");
var make26 = (impl) => Terminal.of({
  ...impl,
  [TypeId31]: TypeId31
});

// node_modules/.pnpm/@effect+platform-node-shared@4.2.1_effect@4.2.1/node_modules/@effect/platform-node-shared/dist/NodeTerminal.js
import * as readline from "node:readline";
var make27 = /* @__PURE__ */ fnUntraced2(function* (shouldQuit = defaultShouldQuit) {
  const lines = yield* make12();
  let inputEnded = false;
  let readlineActive = false;
  const onStdinEnd = () => {
    inputEnded = true;
    if (!readlineActive) {
      endUnsafe(lines);
    }
  };
  let stdin;
  const getStdin = () => {
    if (stdin === void 0) {
      stdin = process.stdin;
      if (stdin.readableEnded) {
        onStdinEnd();
      } else {
        stdin.once("end", onStdinEnd);
      }
    }
    return stdin;
  };
  yield* addFinalizer3(() => sync2(() => stdin?.off("end", onStdinEnd)));
  const rlRef = yield* make14({
    acquire: acquireRelease2(sync2(() => {
      const stdin2 = getStdin();
      const rl = readline.createInterface({
        input: stdin2,
        escapeCodeTimeout: 50
      });
      const onLine = (line) => offerUnsafe(lines, line);
      const onClose = () => {
        readlineActive = false;
        endUnsafe(lines);
      };
      readlineActive = true;
      readline.emitKeypressEvents(stdin2, rl);
      rl.on("line", onLine);
      rl.once("close", onClose);
      return {
        rl,
        onClose,
        onLine
      };
    }), ({
      rl,
      onClose,
      onLine
    }) => sync2(() => {
      readlineActive = false;
      rl.off("line", onLine);
      rl.off("close", onClose);
      rl.close();
      if (inputEnded) {
        endUnsafe(lines);
      }
    })),
    idleTimeToLive: "10 millis"
  });
  const setRawMode = (enabled) => sync2(() => {
    const stdin2 = getStdin();
    if (stdin2.isTTY) stdin2.setRawMode(enabled);
  });
  const rawModeRef = yield* make14({
    acquire: acquireRelease2(setRawMode(true), () => setRawMode(false)),
    idleTimeToLive: "10 millis"
  });
  const columns = sync2(() => process.stdout.columns ?? 0);
  const rows = sync2(() => process.stdout.rows ?? 0);
  const size = gen2(function* () {
    const stdout = process.stdout;
    const queue = yield* sliding(1);
    const onResize = () => offerUnsafe(queue, {
      columns: stdout.columns ?? 0,
      rows: stdout.rows ?? 0
    });
    yield* addFinalizer3(() => sync2(() => {
      stdout.off("resize", onResize);
      endUnsafe(queue);
    }));
    stdout.on("resize", onResize);
    onResize();
    return queue;
  });
  const readInput = gen2(function* () {
    const stdin2 = getStdin();
    const queue = yield* make12();
    const handleKeypress = (s, k) => {
      const userInput = {
        input: fromUndefinedOr(s),
        key: {
          name: k.name ?? "",
          ctrl: !!k.ctrl,
          meta: !!k.meta,
          shift: !!k.shift
        }
      };
      offerUnsafe(queue, userInput);
      if (shouldQuit(userInput)) {
        endUnsafe(queue);
      }
    };
    const keepAlive = setInterval(() => {
    }, 2147483647);
    const handleEnd = () => {
      clearInterval(keepAlive);
      endUnsafe(queue);
    };
    yield* addFinalizer3(() => sync2(() => {
      clearInterval(keepAlive);
      stdin2.off("keypress", handleKeypress);
      stdin2.off("end", handleEnd);
    }));
    stdin2.on("keypress", handleKeypress);
    if (inputEnded) {
      handleEnd();
    } else {
      yield* get4(rlRef);
      yield* get4(rawModeRef);
      stdin2.once("end", handleEnd);
    }
    return queue;
  });
  const readLine = suspend2(() => poll(lines).pipe(flatMap3(match({
    onNone: () => scoped2(andThen2(get4(rlRef), take2(lines))),
    onSome: succeed6
  })), mapError2(() => new QuitError({}))));
  const display2 = (prompt) => uninterruptible2(callback2((resume) => {
    process.stdout.write(prompt, (err) => isNullish(err) ? resume(void_3) : resume(fail7(badArgument({
      module: "Terminal",
      method: "display",
      description: "Failed to write prompt to stdout",
      cause: err
    }))));
  }));
  return make26({
    columns,
    rows,
    size,
    readInput,
    readLine,
    display: display2
  });
});
var layer8 = /* @__PURE__ */ effect(Terminal, /* @__PURE__ */ make27(defaultShouldQuit));
function defaultShouldQuit(input) {
  const key = input.key;
  return key.name === "escape" || key.ctrl && (key.name === "c" || key.name === "d");
}

// node_modules/.pnpm/@effect+platform-node@4.2.1_effect@4.2.1_redis@6.4.0/node_modules/@effect/platform-node/dist/NodeTerminal.js
var layer9 = layer8;

// node_modules/.pnpm/@effect+platform-node@4.2.1_effect@4.2.1_redis@6.4.0/node_modules/@effect/platform-node/dist/NodeServices.js
var layer10 = /* @__PURE__ */ provideMerge(layer, /* @__PURE__ */ mergeAll2(layer3, layer5, layer7, layer9));

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/ManagedRuntime.js
var TypeId32 = "~effect/ManagedRuntime";
var DisposingRuntimes = /* @__PURE__ */ Reference("effect/ManagedRuntime/DisposingRuntimes", {
  defaultValue: () => /* @__PURE__ */ new Set()
});
var make28 = (layer12, options) => {
  const memoMap = options?.memoMap ?? makeMemoMapUnsafe();
  const scope3 = makeUnsafe3("sequential");
  const layerScope = forkUnsafe2(scope3, "sequential");
  const fiberScope = forkUnsafe2(scope3, "parallel");
  const managedFibers = /* @__PURE__ */ new WeakSet();
  const disposingFibers = /* @__PURE__ */ new WeakSet();
  const defaultRunOptions = {
    onFiberStart(fiber2) {
      managedFibers.add(fiber2);
      if (disposingFibers.has(fiber2)) return;
      runIn(fiber2, fiberScope);
    }
  };
  const mergeRunOptions = (options2) => options2 ? {
    ...options2,
    onFiberStart: options2.onFiberStart ? (fiber2) => {
      defaultRunOptions.onFiberStart(fiber2);
      options2.onFiberStart(fiber2);
    } : defaultRunOptions.onFiberStart
  } : defaultRunOptions;
  let buildFiber;
  let disposed;
  const contextEffect = withFiber2((fiber2) => {
    if (!buildFiber) {
      buildFiber = runFork2(tap2(buildWithMemoMap(layer12, memoMap, layerScope), (context3) => sync2(() => {
        self.cachedContext = context3;
      })), {
        scheduler: fiber2.cache.scheduler,
        // Unlike requests, the build joins fiberScope even if it disposed the
        // runtime, so disposal still interrupts it.
        onFiberStart(fiber3) {
          managedFibers.add(fiber3);
          runIn(fiber3, fiberScope);
        }
      });
    }
    return flatten3(await_(buildFiber));
  });
  const self = {
    [TypeId32]: TypeId32,
    memoMap,
    scope: scope3,
    contextEffect,
    cachedContext: void 0,
    context() {
      return self.cachedContext === void 0 ? runPromise2(self.contextEffect) : Promise.resolve(self.cachedContext);
    },
    dispose() {
      return runPromise2(self.disposeEffect);
    },
    [Symbol.asyncDispose]() {
      return self.dispose();
    },
    disposeEffect: withFiber2((fiber2) => {
      if (disposed !== void 0) {
        if (fiber2.getRef(DisposingRuntimes).has(self)) return void_3;
        for (let current = fiber2; current; current = current._parent) {
          if (managedFibers.has(current)) return void_3;
        }
        return _await(disposed);
      }
      fiberEnterUninterruptibleUnsafe(fiber2);
      const done4 = disposed = makeUnsafe2();
      for (let current = fiber2; current; current = current._parent) {
        disposingFibers.add(current);
        scopeRemoveFinalizerUnsafe(fiberScope, current);
      }
      ;
      self.contextEffect = die3("ManagedRuntime disposed");
      self.cachedContext = void 0;
      return close(self.scope, void_2).pipe(provideService2(DisposingRuntimes, new Set(fiber2.getRef(DisposingRuntimes)).add(self)), ensuring2(done2(done4, void_2)));
    }),
    runFork(effect2, options2) {
      return self.cachedContext === void 0 ? runFork2(provide3(self, effect2), mergeRunOptions(options2)) : runForkWith2(self.cachedContext)(effect2, mergeRunOptions(options2));
    },
    runCallback(effect2, options2) {
      return self.cachedContext === void 0 ? runCallback2(provide3(self, effect2), mergeRunOptions(options2)) : runCallbackWith2(self.cachedContext)(effect2, mergeRunOptions(options2));
    },
    runSyncExit(effect2) {
      return self.cachedContext === void 0 ? runSyncExit2(provide3(self, effect2)) : runSyncExitWith2(self.cachedContext)(effect2);
    },
    runSync(effect2) {
      return self.cachedContext === void 0 ? runSync2(provide3(self, effect2)) : runSyncWith2(self.cachedContext)(effect2);
    },
    runPromiseExit(effect2, options2) {
      return self.cachedContext === void 0 ? runPromiseExit2(provide3(self, effect2), mergeRunOptions(options2)) : runPromiseExitWith2(self.cachedContext)(effect2, mergeRunOptions(options2));
    },
    runPromise(effect2, options2) {
      return self.cachedContext === void 0 ? runPromise2(provide3(self, effect2), mergeRunOptions(options2)) : runPromiseWith2(self.cachedContext)(effect2, mergeRunOptions(options2));
    }
  };
  return self;
};
function provide3(managed, effect2) {
  return flatMap3(managed.contextEffect, (context3) => provideContext2(effect2, context3));
}

// src/server/hostShim.ts
var Platform = Service("t3/shared/HostProcess/Platform");
var PlatformLayer = succeed4(Platform, process.platform);

// src/server/livePreviewProxy.ts
import * as http from "node:http";
import * as https from "node:https";
import * as net from "node:net";
import * as zlib from "node:zlib";
function buildBridgeScript() {
  return `<script id="__liveui_bridge__">
(() => {
  if (window.__LIVEUI_BRIDGE_INSTALLED__) return;
  window.__LIVEUI_BRIDGE_INSTALLED__ = true;

  let pickActive = true;
  let selectedEl = null;
  let hoverEl = null;
  let lastClickPoint = null;
  let lastStack = [];
  let lastStackIndex = 0;

  let dragState = null;
  let suppressNextClick = false;

  const overlayRoot = document.createElement("div");
  overlayRoot.setAttribute("data-liveui-overlay", "root");
  Object.assign(overlayRoot.style, {
    position: "fixed",
    inset: "0",
    pointerEvents: "none",
    zIndex: "2147483646",
    margin: "0",
    padding: "0",
  });

  const hoverBox = document.createElement("div");
  hoverBox.setAttribute("data-liveui-overlay", "hover");
  Object.assign(hoverBox.style, {
    position: "absolute",
    pointerEvents: "none",
    border: "1.5px dashed #6366f1",
    background: "rgba(99, 102, 241, 0.08)",
    borderRadius: "3px",
    display: "none",
    transition: "all 40ms ease-out",
  });

  const dropLine = document.createElement("div");
  dropLine.setAttribute("data-liveui-overlay", "drop");
  Object.assign(dropLine.style, {
    position: "absolute",
    pointerEvents: "none",
    background: "#6366f1",
    borderRadius: "2px",
    boxShadow: "0 0 0 2px rgba(99, 102, 241, 0.28)",
    display: "none",
  });

  const selectedBox = document.createElement("div");
  selectedBox.setAttribute("data-liveui-overlay", "selected");
  Object.assign(selectedBox.style, {
    position: "absolute",
    pointerEvents: "none",
    border: "2px solid #6366f1",
    background: "rgba(99, 102, 241, 0.10)",
    borderRadius: "3px",
    display: "none",
  });

  const actionPill = document.createElement("div");
  actionPill.setAttribute("data-liveui-overlay", "pill");
  Object.assign(actionPill.style, {
    position: "absolute",
    top: "-26px",
    left: "-2px",
    display: "inline-flex",
    alignItems: "center",
    gap: "2px",
    background: "#18181b",
    border: "1px solid rgba(99, 102, 241, 0.7)",
    color: "#ffffff",
    fontSize: "10px",
    fontWeight: "600",
    fontFamily: "ui-sans-serif, system-ui, sans-serif",
    padding: "2px 4px",
    borderRadius: "6px",
    whiteSpace: "nowrap",
    lineHeight: "14px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.35)",
    pointerEvents: "auto",
  });

  const makePillBtn = (text, title, onClick) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = text;
    btn.title = title;
    Object.assign(btn.style, {
      background: "transparent",
      border: "none",
      color: "#e4e4e7",
      cursor: "pointer",
      padding: "1px 5px",
      borderRadius: "4px",
      fontSize: "10px",
      fontWeight: "600",
      lineHeight: "14px",
    });
    btn.addEventListener("mouseenter", () => {
      btn.style.background = "rgba(99, 102, 241, 0.35)";
      btn.style.color = "#ffffff";
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.background = "transparent";
      btn.style.color = "#e4e4e7";
    });
    btn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      onClick();
    });
    return btn;
  };

  const selectedBadge = document.createElement("span");
  Object.assign(selectedBadge.style, {
    color: "#a5b4fc",
    padding: "1px 4px",
    fontSize: "10px",
    fontWeight: "600",
  });

  const parentBtn = makePillBtn("\u2191", "Select Parent (Esc)", () => navigateSelection("parent"));
  const movePrevBtn = makePillBtn("\u2190", "Move Left / Up (Alt+\u2190)", () => reorderSelected("up"));
  const moveNextBtn = makePillBtn("\u2192", "Move Right / Down (Alt+\u2192)", () => reorderSelected("down"));

  actionPill.appendChild(selectedBadge);
  actionPill.appendChild(parentBtn);
  actionPill.appendChild(movePrevBtn);
  actionPill.appendChild(moveNextBtn);
  selectedBox.appendChild(actionPill);

  const ensureOverlays = () => {
    const host = document.documentElement || document.body;
    if (!host) return;
    if (!overlayRoot.parentNode) host.appendChild(overlayRoot);
    if (!hoverBox.parentNode) overlayRoot.appendChild(hoverBox);
    if (!dropLine.parentNode) overlayRoot.appendChild(dropLine);
    if (!selectedBox.parentNode) overlayRoot.appendChild(selectedBox);
  };

  const isOverlayNode = (el) => {
    return !el || (el.closest && el.closest("[data-liveui-overlay]"));
  };

  const isHorizontalParent = (el) => {
    const parent = el?.parentElement;
    if (!parent) return false;
    const cs = getComputedStyle(parent);
    if (cs.display.includes("flex") && !cs.flexDirection.startsWith("column")) {
      return true;
    }
    if (cs.display.includes("grid")) {
      const cols = cs.gridTemplateColumns.trim().split(/\\s+/).filter(Boolean);
      if (cols.length > 1) return true;
    }
    return false;
  };

  const positionBox = (box, el) => {
    if (!el || !el.isConnected) {
      box.style.display = "none";
      return;
    }
    ensureOverlays();
    const r = el.getBoundingClientRect();
    if (r.width <= 0 && r.height <= 0) {
      box.style.display = "none";
      return;
    }
    const rootRect = overlayRoot.getBoundingClientRect();
    const scaleX = rootRect.width > 0 ? (overlayRoot.clientWidth || rootRect.width) / rootRect.width : 1;
    const scaleY = rootRect.height > 0 ? (overlayRoot.clientHeight || rootRect.height) / rootRect.height : 1;
    const topPx = (r.top - rootRect.top) * scaleY;
    box.style.display = "block";
    box.style.left = (r.left - rootRect.left) * scaleX + "px";
    box.style.top = topPx + "px";
    box.style.width = r.width * scaleX + "px";
    box.style.height = r.height * scaleY + "px";
    if (box === selectedBox) {
      actionPill.style.top = topPx < 30 ? r.height * scaleY + 4 + "px" : "-26px";
    }
  };

  const positionDropLine = (targetEl, before, horizontal) => {
    ensureOverlays();
    const r = targetEl.getBoundingClientRect();
    const rootRect = overlayRoot.getBoundingClientRect();
    const scaleX = rootRect.width > 0 ? (overlayRoot.clientWidth || rootRect.width) / rootRect.width : 1;
    const scaleY = rootRect.height > 0 ? (overlayRoot.clientHeight || rootRect.height) / rootRect.height : 1;
    dropLine.style.display = "block";
    if (horizontal) {
      const x = before ? r.left : r.right;
      dropLine.style.left = (x - rootRect.left) * scaleX - 1 + "px";
      dropLine.style.top = (r.top - rootRect.top) * scaleY + "px";
      dropLine.style.width = "3px";
      dropLine.style.height = r.height * scaleY + "px";
    } else {
      const y = before ? r.top : r.bottom;
      dropLine.style.left = (r.left - rootRect.left) * scaleX + "px";
      dropLine.style.top = (y - rootRect.top) * scaleY - 1 + "px";
      dropLine.style.width = r.width * scaleX + "px";
      dropLine.style.height = "3px";
    }
  };

  const uniqueSelector = (node) => {
    if (!node || node.nodeType !== 1) return "body";
    if (node.id) return "#" + CSS.escape(node.id);
    const parts = [];
    let cur = node;
    while (cur && cur.nodeType === 1 && cur !== document.body && parts.length < 6) {
      const t = cur.tagName.toLowerCase();
      const sibs = cur.parentElement
        ? Array.from(cur.parentElement.children).filter((c) => c.tagName === cur.tagName)
        : [];
      const idx = sibs.length > 1 ? ":nth-of-type(" + (sibs.indexOf(cur) + 1) + ")" : "";
      parts.unshift(t + idx);
      cur = cur.parentElement;
    }
    return parts.join(" > ") || node.tagName.toLowerCase();
  };

  const parseSrcAttr = (raw) => {
    if (!raw) return null;
    const trimmed = String(raw).trim();
    const last = trimmed.lastIndexOf(":");
    if (last <= 0) return null;
    const prev = trimmed.lastIndexOf(":", last - 1);
    if (prev <= 0) return null;
    const file = trimmed.slice(0, prev);
    const line = parseInt(trimmed.slice(prev + 1, last), 10);
    const col = parseInt(trimmed.slice(last + 1), 10);
    if (!file || !Number.isFinite(line) || line < 1) return null;
    return { file, line, col: Number.isFinite(col) && col >= 1 ? col : 1 };
  };

  const serializeElement = (el) => {
    if (!el || el.nodeType !== 1) return null;
    const tagName = el.tagName.toLowerCase();
    let source = null;
    let componentName = null;
    let curEl = el;
    while (curEl && curEl.nodeType === 1 && !source) {
      source = parseSrcAttr(
        curEl.getAttribute("data-feega-src") ||
          curEl.getAttribute("data-source") ||
          curEl.getAttribute("data-loc")
      );
      if (!source) curEl = curEl.parentElement;
    }
    const fiberKey = Object.keys(el).find(
      (k) => k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$")
    );
    if (fiberKey) {
      let fiber = el[fiberKey];
      let steps = 0;
      while (fiber && steps < 25) {
        if (!componentName && typeof fiber.type === "function") {
          componentName = fiber.type.displayName || fiber.type.name || null;
        }
        if (!source && fiber._debugSource && fiber._debugSource.fileName) {
          source = {
            file: fiber._debugSource.fileName,
            line: fiber._debugSource.lineNumber || 1,
            col: fiber._debugSource.columnNumber || 1,
          };
        }
        fiber = fiber.return;
        steps++;
      }
    }
    const cs = getComputedStyle(el);
    const label = componentName
      ? componentName + " (" + tagName + ")"
      : el.id
        ? tagName + "#" + el.id
        : tagName;
    const directText = Array.from(el.childNodes)
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent || "")
      .join("")
      .trim();
    const breadcrumbNodes = [];
    let bc = el;
    while (bc && bc.nodeType === 1 && bc !== document.documentElement && breadcrumbNodes.length < 7) {
      const bTag = bc.tagName.toLowerCase();
      const bId = bc.id ? "#" + bc.id : "";
      const bCls =
        typeof bc.className === "string"
          ? bc.className.trim().split(/\\s+/).filter(Boolean)[0] || ""
          : "";
      breadcrumbNodes.unshift({
        label: bId ? bTag + bId : bCls ? bTag + "." + bCls.slice(0, 18) : bTag,
        selector: uniqueSelector(bc),
      });
      if (bc === document.body) break;
      bc = bc.parentElement;
    }
    const parentHorizontal = isHorizontalParent(el);
    const findSimilarSiblings = (node) => {
      const parent = node.parentElement;
      if (!parent) return [node];
      const tag = node.tagName.toLowerCase();
      const firstCls =
        typeof node.className === "string"
          ? node.className.trim().split(/\\s+/).filter(Boolean)[0] || ""
          : "";
      return Array.from(parent.children).filter((child) => {
        if (isOverlayNode(child) || child.tagName.toLowerCase() !== tag) return false;
        if (!firstCls) return true;
        return typeof child.className === "string" && child.className.split(/\\s+/).includes(firstCls);
      });
    };
    const similarCount = findSimilarSiblings(el).length;
    return {
      selector: uniqueSelector(el),
      tagName,
      label,
      componentName,
      source,
      parentHorizontal,
      similarCount,
      breadcrumbNodes,
      className: typeof el.className === "string" ? el.className : "",
      textContent: (directText || el.textContent || "").trim().slice(0, 160) || null,
      computedStyles: {
        display: cs.display,
        flexDirection: cs.flexDirection,
        flexWrap: cs.flexWrap,
        alignItems: cs.alignItems,
        justifyContent: cs.justifyContent,
        gap: cs.gap,
        fontFamily: cs.fontFamily,
        fontSize: cs.fontSize,
        fontWeight: cs.fontWeight,
        lineHeight: cs.lineHeight,
        letterSpacing: cs.letterSpacing,
        textAlign: cs.textAlign,
        color: cs.color,
        backgroundColor: cs.backgroundColor,
        padding: cs.padding,
        margin: cs.margin,
        borderRadius: cs.borderRadius,
        borderWidth: cs.borderWidth,
        borderStyle: cs.borderStyle,
        borderColor: cs.borderColor,
        opacity: cs.opacity,
        width: cs.width,
        height: cs.height,
        position: cs.position,
      },
    };
  };

  const collectLayers = () => {
    const nodes = [];
    const kindForTag = (tag) => {
      if (tag === "nav") return "nav";
      if (tag === "header" || tag === "section" || tag === "main" || tag === "article") return "section";
      if (tag === "footer") return "footer";
      if (/^h[1-6]$/.test(tag)) return "heading";
      if (tag === "button") return "button";
      if (tag === "a") return "link";
      if (tag === "img" || tag === "picture") return "image";
      if (tag === "svg") return "icon";
      if (tag === "input" || tag === "textarea" || tag === "select") return "input";
      if (tag === "p" || tag === "span" || tag === "label") return "text";
      return "container";
    };
    const walk = (el, depth) => {
      if (!el || depth > 6 || nodes.length >= 200) return;
      if (isOverlayNode(el)) return;
      const tag = el.tagName ? el.tagName.toLowerCase() : "";
      if (!tag || tag === "script" || tag === "style" || tag === "noscript" || tag === "link" || tag === "meta") return;
      const rect = el.getBoundingClientRect();
      if (el !== document.body && rect.width > 0 && rect.height > 0) {
        const id = el.id ? "#" + el.id : "";
        const cls =
          typeof el.className === "string"
            ? el.className.trim().split(/\\s+/).filter(Boolean).slice(0, 2).join(".")
            : "";
        const label = id ? tag + id : cls ? tag + "." + cls : tag;
        const textPreview = (el.textContent || "").trim().replace(/\\s+/g, " ").slice(0, 48) || null;
        nodes.push({
          id: "layer-" + nodes.length,
          tag,
          label,
          kind: kindForTag(tag),
          selector: uniqueSelector(el),
          textPreview,
          depth: Math.max(0, depth - 1),
          children: [],
        });
      }
      for (const child of Array.from(el.children || [])) {
        walk(child, depth + 1);
      }
    };
    if (document.body) walk(document.body, 0);
    return nodes;
  };

  const selectElement = (el) => {
    if (!el || isOverlayNode(el)) return;
    ensureOverlays();
    selectedEl = el;
    const serialized = serializeElement(el);
    const horizontal = Boolean(serialized?.parentHorizontal);
    selectedBadge.textContent = serialized?.label || el.tagName.toLowerCase();
    movePrevBtn.textContent = horizontal ? "\u2190" : "\u2191";
    movePrevBtn.title = horizontal ? "Swap Left (Alt+\u2190)" : "Move Up (Alt+\u2191)";
    moveNextBtn.textContent = horizontal ? "\u2192" : "\u2193";
    moveNextBtn.title = horizontal ? "Swap Right (Alt+\u2192)" : "Move Down (Alt+\u2193)";
    parentBtn.style.display = el.parentElement && el.parentElement !== document.documentElement ? "inline-block" : "none";
    movePrevBtn.style.display = el.previousElementSibling ? "inline-block" : "none";
    moveNextBtn.style.display = el.nextElementSibling ? "inline-block" : "none";
    positionBox(selectedBox, el);
    window.parent.postMessage({ type: "liveui:selected", element: serialized }, "*");
  };

  function navigateSelection(dir) {
    if (!selectedEl) return;
    let next = null;
    if (dir === "parent") {
      if (selectedEl.parentElement && selectedEl.parentElement !== document.documentElement && selectedEl.parentElement !== document.body) {
        next = selectedEl.parentElement;
      }
    } else if (dir === "child") {
      next = Array.from(selectedEl.children || []).find((c) => !isOverlayNode(c) && c.getBoundingClientRect().height > 0) || null;
    } else if (dir === "prev") {
      next = selectedEl.previousElementSibling;
    } else if (dir === "next") {
      next = selectedEl.nextElementSibling;
    }
    if (next) {
      next.scrollIntoView({ block: "nearest", behavior: "smooth" });
      selectElement(next);
    }
  }

  function reorderSelected(direction) {
    if (!selectedEl || !selectedEl.parentElement) return;
    const parent = selectedEl.parentElement;
    if (direction === "up" && selectedEl.previousElementSibling) {
      parent.insertBefore(selectedEl, selectedEl.previousElementSibling);
    } else if (direction === "down" && selectedEl.nextElementSibling) {
      parent.insertBefore(selectedEl.nextElementSibling, selectedEl);
    } else {
      return;
    }
    positionBox(selectedBox, selectedEl);
    const serialized = serializeElement(selectedEl);
    window.parent.postMessage({ type: "liveui:selected", element: serialized }, "*");
    window.parent.postMessage({ type: "liveui:reorder-request", direction, element: serialized }, "*");
    window.parent.postMessage({ type: "liveui:layers", layers: collectLayers() }, "*");
  }

  const findDropTarget = (x, y, draggingEl) => {
    const stack = document.elementsFromPoint(x, y).filter((el) => {
      if (isOverlayNode(el) || el === document.documentElement || el === document.body) return false;
      if (el === draggingEl || draggingEl.contains(el)) return false;
      return true;
    });
    const sibling = stack.find((el) => el.parentElement === draggingEl.parentElement);
    const target = sibling || stack[0];
    if (!target || !target.parentElement) return null;
    const r = target.getBoundingClientRect();
    const horizontal = isHorizontalParent(target);
    const before = horizontal ? x < r.left + r.width / 2 : y < r.top + r.height / 2;
    return { target, before, horizontal };
  };

  document.addEventListener(
    "mousedown",
    (e) => {
      if (!pickActive || e.button !== 0 || isOverlayNode(e.target)) return;
      const target = document.elementFromPoint(e.clientX, e.clientY);
      if (!target || isOverlayNode(target) || target === document.documentElement || target === document.body) return;
      dragState = {
        el: selectedEl && selectedEl.contains(target) && selectedEl !== document.body ? selectedEl : target,
        startX: e.clientX,
        startY: e.clientY,
        active: false,
        drop: null,
      };
    },
    true
  );

  document.addEventListener(
    "mousemove",
    (e) => {
      if (!pickActive) {
        hoverBox.style.display = "none";
        dropLine.style.display = "none";
        return;
      }
      ensureOverlays();
      if (dragState) {
        const dist = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
        if (dist > 6) {
          dragState.active = true;
          hoverBox.style.display = "none";
          const drop = findDropTarget(e.clientX, e.clientY, dragState.el);
          dragState.drop = drop;
          if (drop) {
            positionDropLine(drop.target, drop.before, drop.horizontal);
          } else {
            dropLine.style.display = "none";
          }
          return;
        }
      }
      const target = document.elementFromPoint(e.clientX, e.clientY);
      if (!target || isOverlayNode(target) || target === document.documentElement) {
        hoverBox.style.display = "none";
        return;
      }
      hoverEl = target;
      positionBox(hoverBox, target);
    },
    true
  );

  document.addEventListener(
    "mouseup",
    (e) => {
      if (!dragState) return;
      const state = dragState;
      dragState = null;
      dropLine.style.display = "none";
      if (!state.active || !state.drop) return;
      suppressNextClick = true;
      const { target, before } = state.drop;
      if (target.parentElement && state.el !== target) {
        target.parentElement.insertBefore(state.el, before ? target : target.nextElementSibling);
        selectElement(state.el);
        window.parent.postMessage({ type: "liveui:layers", layers: collectLayers() }, "*");
      }
    },
    true
  );

  document.addEventListener(
    "click",
    (e) => {
      if (suppressNextClick) {
        suppressNextClick = false;
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (!pickActive || isOverlayNode(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      const stack = document
        .elementsFromPoint(e.clientX, e.clientY)
        .filter((el) => !isOverlayNode(el) && el !== document.documentElement && el !== document.body);
      if (stack.length === 0) return;
      const sameSpot =
        lastClickPoint &&
        Math.hypot(e.clientX - lastClickPoint.x, e.clientY - lastClickPoint.y) <= 4 &&
        lastStack.length > 1;
      if (sameSpot && (e.altKey || stack[0] === selectedEl)) {
        lastStackIndex = (lastStackIndex + 1) % lastStack.length;
        selectElement(lastStack[lastStackIndex]);
        return;
      }
      lastClickPoint = { x: e.clientX, y: e.clientY };
      lastStack = stack;
      lastStackIndex = e.altKey && stack.length > 1 ? 1 : 0;
      selectElement(stack[lastStackIndex]);
    },
    true
  );

  window.addEventListener("keydown", (e) => {
    if (!pickActive || !selectedEl) return;
    const tag = document.activeElement?.tagName?.toLowerCase();
    if (tag === "input" || tag === "textarea" || document.activeElement?.isContentEditable) return;
    if (e.key === "Escape" || ((e.metaKey || e.ctrlKey) && e.key === "ArrowUp")) {
      e.preventDefault();
      navigateSelection("parent");
    } else if ((e.metaKey || e.ctrlKey) && e.key === "ArrowDown") {
      e.preventDefault();
      navigateSelection("child");
    } else if (e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowUp")) {
      e.preventDefault();
      reorderSelected("up");
    } else if (e.altKey && (e.key === "ArrowRight" || e.key === "ArrowDown")) {
      e.preventDefault();
      reorderSelected("down");
    } else if (!e.altKey && !e.metaKey && !e.ctrlKey && e.key === "ArrowLeft") {
      e.preventDefault();
      navigateSelection("prev");
    } else if (!e.altKey && !e.metaKey && !e.ctrlKey && e.key === "ArrowRight") {
      e.preventDefault();
      navigateSelection("next");
    }
  });

  window.addEventListener(
    "scroll",
    () => {
      if (selectedEl) positionBox(selectedBox, selectedEl);
      if (hoverEl && pickActive) positionBox(hoverBox, hoverEl);
    },
    true
  );

  window.addEventListener("resize", () => {
    if (selectedEl) positionBox(selectedBox, selectedEl);
  });

  window.addEventListener("message", (event) => {
    const msg = event.data;
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "liveui:set-mode") {
      pickActive = Boolean(msg.pickActive);
      if (!pickActive) {
        hoverBox.style.display = "none";
        dropLine.style.display = "none";
      }
    } else if (msg.type === "liveui:navigate" && msg.direction) {
      navigateSelection(msg.direction);
    } else if (msg.type === "liveui:hover-selector") {
      const el = msg.selector ? document.querySelector(msg.selector) : null;
      if (el) positionBox(hoverBox, el);
      else hoverBox.style.display = "none";
    } else if (msg.type === "liveui:get-layers") {
      window.parent.postMessage({ type: "liveui:layers", layers: collectLayers() }, "*");
    } else if (msg.type === "liveui:run-checks") {
      const issues = [];
      const vw = window.innerWidth || document.documentElement.clientWidth || 1280;
      const isHidden = (el) => {
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return true;
        if (el.classList?.contains("sr-only")) return true;
        const r = el.getBoundingClientRect();
        return r.width <= 1 && r.height <= 1;
      };
      const addIssue = (kind, message, el) => {
        if (issues.length >= 20) return;
        const tag = el.tagName.toLowerCase();
        const label = el.id ? tag + "#" + el.id : tag;
        issues.push({ id: "chk-" + issues.length, kind, message, label, selector: uniqueSelector(el) });
      };
      for (const el of Array.from(document.querySelectorAll("body *"))) {
        if (issues.length >= 20) break;
        if (isOverlayNode(el) || isHidden(el)) continue;
        const r = el.getBoundingClientRect();
        const tag = el.tagName.toLowerCase();
        if (r.right > vw + 4 && r.width < vw * 1.5 && el.children.length === 0) {
          addIssue("overflow", "Overflows right edge (" + Math.round(r.right - vw) + "px)", el);
        }
        if (tag === "img" && el.complete && el.naturalWidth === 0) {
          addIssue("image", "Broken image failed to load", el);
        }
        if ((tag === "button" || tag === "a") && (r.width < 32 || r.height < 28)) {
          addIssue("tap-target", "Small tap target (" + Math.round(r.width) + "x" + Math.round(r.height) + "px)", el);
        }
        const cs = getComputedStyle(el);
        if (cs.overflowX === "hidden" && el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 4 && el.children.length === 0) {
          addIssue("clipped", "Text clipped horizontally", el);
        }
      }
      window.parent.postMessage({ type: "liveui:checks-result", issues }, "*");
    } else if (msg.type === "liveui:select-selector" && msg.selector) {
      const el = document.querySelector(msg.selector);
      if (el) {
        el.scrollIntoView({ block: "center", behavior: "smooth" });
        selectElement(el);
      }
    } else if (msg.type === "liveui:apply-dom" && msg.selector) {
      const el = document.querySelector(msg.selector);
      if (!el) return;
      if (msg.css && typeof msg.css === "object") {
        let targets = [el];
        if (msg.applyToSimilar && el.parentElement) {
          const tag = el.tagName.toLowerCase();
          const firstCls =
            typeof el.className === "string"
              ? el.className.trim().split(/\\s+/).filter(Boolean)[0] || ""
              : "";
          targets = Array.from(el.parentElement.children).filter((child) => {
            if (isOverlayNode(child) || child.tagName.toLowerCase() !== tag) return false;
            if (!firstCls) return true;
            return typeof child.className === "string" && child.className.split(/\\s+/).includes(firstCls);
          });
        }
        for (const target of targets) {
          for (const [k, v] of Object.entries(msg.css)) {
            target.style[k] = v;
          }
        }
      }
      if (typeof msg.text === "string") {
        el.textContent = msg.text;
      }
      if (msg.reorder === "up" && el.previousElementSibling && el.parentElement) {
        el.parentElement.insertBefore(el, el.previousElementSibling);
      } else if (msg.reorder === "down" && el.nextElementSibling && el.parentElement) {
        el.parentElement.insertBefore(el.nextElementSibling, el);
      }
      positionBox(selectedBox, el);
      window.parent.postMessage({ type: "liveui:selected", element: serializeElement(el) }, "*");
    }
  });

  const notifyReady = () => {
    ensureOverlays();
    window.parent.postMessage({ type: "liveui:ready", layers: collectLayers() }, "*");
  };
  if (document.readyState === "complete" || document.readyState === "interactive") {
    setTimeout(notifyReady, 150);
  } else {
    window.addEventListener("DOMContentLoaded", () => setTimeout(notifyReady, 150), { once: true });
  }
  window.addEventListener("load", () => {
    setTimeout(() => {
      window.parent.postMessage({ type: "liveui:layers", layers: collectLayers() }, "*");
    }, 150);
  });
  let mutationTimer = null;
  const observer = new MutationObserver(() => {
    if (mutationTimer) clearTimeout(mutationTimer);
    mutationTimer = setTimeout(() => {
      window.parent.postMessage({ type: "liveui:layers", layers: collectLayers() }, "*");
    }, 400);
  });
  if (document.documentElement) {
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
})();
</script>`;
}
function injectBridgeIntoHtml(html) {
  const script = buildBridgeScript();
  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, `${script}</body>`);
  }
  return `${html}${script}`;
}
async function waitForTargetReady(target, maxWaitMs = 1500) {
  const deadline = Date.now() + maxWaitMs;
  const clientModule = target.protocol === "https:" ? https : http;
  const targetPort = target.port ? Number.parseInt(target.port, 10) : target.protocol === "https:" ? 443 : 80;
  while (Date.now() < deadline) {
    const ok = await new Promise((resolve5) => {
      const req = clientModule.request(
        {
          hostname: target.hostname,
          port: targetPort,
          path: target.pathname || "/",
          method: "HEAD",
          timeout: 350
        },
        (res) => {
          res.resume();
          resolve5(true);
        }
      );
      req.on("error", () => resolve5(false));
      req.on("timeout", () => {
        req.destroy();
        resolve5(false);
      });
      req.end();
    });
    if (ok) return;
    await new Promise((r) => setTimeout(r, 150));
  }
}
function buildPlaygroundHtml() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>LiveUI Playground</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif;
      background: #fafafa;
      color: #111827;
      line-height: 1.5;
    }
    .nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      max-width: 1040px;
      margin: 0 auto;
      padding: 20px 28px;
      border-bottom: 1px solid #e5e7eb;
    }
    .brand { font-weight: 700; font-size: 16px; letter-spacing: -0.02em; }
    .nav-links { display: flex; gap: 22px; font-size: 14px; color: #4b5563; }
    .nav-cta {
      background: #111827;
      color: #ffffff;
      border: none;
      padding: 8px 14px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .hero {
      max-width: 1040px;
      margin: 0 auto;
      padding: 64px 28px 48px;
      text-align: center;
    }
    .pill {
      display: inline-block;
      padding: 5px 12px;
      border-radius: 999px;
      background: #eef2ff;
      color: #4338ca;
      font-size: 12px;
      font-weight: 600;
      margin-bottom: 18px;
    }
    .hero h1 {
      margin: 0 auto 16px;
      max-width: 680px;
      font-size: 44px;
      line-height: 1.1;
      letter-spacing: -0.03em;
      font-weight: 700;
    }
    .hero p {
      margin: 0 auto 28px;
      max-width: 540px;
      font-size: 16px;
      color: #4b5563;
    }
    .actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
    .btn-primary {
      background: #4f46e5;
      color: #ffffff;
      border: none;
      padding: 11px 20px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-secondary {
      background: #ffffff;
      color: #111827;
      border: 1px solid #d1d5db;
      padding: 11px 20px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
    .grid {
      max-width: 1040px;
      margin: 0 auto;
      padding: 20px 28px 56px;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 18px;
    }
    .card {
      background: #ffffff;
      border: 1px solid #e5e7eb;
      border-radius: 14px;
      padding: 22px;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
    }
    .card-tag {
      display: inline-block;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #4f46e5;
      margin-bottom: 8px;
    }
    .card h3 { margin: 0 0 8px; font-size: 17px; letter-spacing: -0.01em; }
    .card p { margin: 0; font-size: 14px; color: #6b7280; }
    .banner {
      max-width: 984px;
      margin: 0 auto 56px;
      padding: 28px 32px;
      border-radius: 16px;
      background: #111827;
      color: #f9fafb;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
    }
    .banner h2 { margin: 0 0 6px; font-size: 20px; }
    .banner p { margin: 0; font-size: 14px; color: #9ca3af; }
    .banner button {
      background: #ffffff;
      color: #111827;
      border: none;
      padding: 10px 18px;
      border-radius: 10px;
      font-weight: 600;
      font-size: 13px;
      cursor: pointer;
      white-space: nowrap;
    }
    @media (max-width: 720px) {
      .grid { grid-template-columns: 1fr; }
      .hero h1 { font-size: 32px; }
      .banner { flex-direction: column; align-items: flex-start; }
    }
  </style>
</head>
<body>
  <header class="nav">
    <div class="brand">Malleable Studio</div>
    <nav class="nav-links">
      <span>Principles</span>
      <span>Prototypes</span>
      <span>Playground</span>
    </nav>
    <button class="nav-cta" type="button">Try Live Edit</button>
  </header>

  <main>
    <section class="hero">
      <div class="pill">LiveUI Built-in Playground \xB7 Safe Demo Canvas</div>
      <h1>Shape your tools directly on the screen.</h1>
      <p>Click any heading, card, or button here to inspect styles, drag blocks to reorder, or test new LiveUI features you build \u2014 without touching your real codebase.</p>
      <div class="actions">
        <button class="btn-primary" type="button">Inspect This Button</button>
        <button class="btn-secondary" type="button">Secondary Action</button>
      </div>
    </section>

    <section class="grid">
      <article class="card">
        <span class="card-tag">01 \xB7 Gentle Slope</span>
        <h3>Direct Manipulation</h3>
        <p>Drag padding, adjust typography, and tweak colors with instant visual feedback instead of guessing in text.</p>
      </article>
      <article class="card">
        <span class="card-tag">02 \xB7 Tools, Not Apps</span>
        <h3>Composable Surfaces</h3>
        <p>Mix your own inspector controls, rulers, and checks directly into the workspace you already use.</p>
      </article>
      <article class="card">
        <span class="card-tag">03 \xB7 Safe Sandbox</span>
        <h3>Zero Risk Experiments</h3>
        <p>Customize LiveUI itself from the Side Chat and test your new controls right here before using them on production apps.</p>
      </article>
    </section>

    <section class="banner">
      <div>
        <h2>Ready to customize LiveUI?</h2>
        <p>Click Customize in the top-right pill to add new controls to this inspector live.</p>
      </div>
      <button type="button">Get Started</button>
    </section>
  </main>
</body>
</html>`;
}
var LivePreviewProxy = class {
  proxiesByOrigin = /* @__PURE__ */ new Map();
  playgroundServer = null;
  async ensurePlaygroundUrl() {
    if (this.playgroundServer) {
      return `http://127.0.0.1:${this.playgroundServer.port}/`;
    }
    const html = injectBridgeIntoHtml(buildPlaygroundHtml());
    const server = http.createServer((_req, res) => {
      const buf = Buffer.from(html, "utf8");
      res.writeHead(200, {
        "content-type": "text/html; charset=utf-8",
        "content-length": String(buf.length),
        "cache-control": "no-store"
      });
      res.end(buf);
    });
    const port = await new Promise((resolve5, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", () => {
        const addr = server.address();
        resolve5(typeof addr === "object" && addr ? addr.port : 0);
      });
    });
    this.playgroundServer = { server, port };
    return `http://127.0.0.1:${port}/`;
  }
  async ensureProxyFor(rawTargetUrl) {
    const parsed = new URL(rawTargetUrl);
    const originKey = parsed.origin.toLowerCase();
    const suffix = `${parsed.pathname === "/" ? "" : parsed.pathname}${parsed.search}${parsed.hash}`;
    const existing = this.proxiesByOrigin.get(originKey);
    if (existing) {
      await waitForTargetReady(parsed, 600);
      return `http://127.0.0.1:${existing.port}${suffix}`;
    }
    const targetOrigin = new URL(parsed.origin);
    const targetPort = targetOrigin.port ? Number.parseInt(targetOrigin.port, 10) : targetOrigin.protocol === "https:" ? 443 : 80;
    const clientModule = targetOrigin.protocol === "https:" ? https : http;
    const server = http.createServer((req, res) => {
      const headers = {
        ...req.headers,
        host: targetOrigin.host
      };
      delete headers["accept-encoding"];
      const proxyReq = clientModule.request(
        {
          hostname: targetOrigin.hostname,
          port: targetPort,
          path: req.url || "/",
          method: req.method,
          headers
        },
        (proxyRes) => {
          const outHeaders = { ...proxyRes.headers };
          delete outHeaders["x-frame-options"];
          delete outHeaders["content-security-policy"];
          delete outHeaders["content-security-policy-report-only"];
          const contentType = String(proxyRes.headers["content-type"] ?? "");
          if (!contentType.includes("text/html")) {
            res.writeHead(proxyRes.statusCode ?? 200, outHeaders);
            proxyRes.pipe(res);
            return;
          }
          const chunks = [];
          proxyRes.on("data", (chunk) => chunks.push(chunk));
          proxyRes.on("end", () => {
            const raw = Buffer.concat(chunks);
            const encoding = String(proxyRes.headers["content-encoding"] ?? "").toLowerCase();
            let decoded = raw;
            try {
              if (encoding === "gzip") decoded = zlib.gunzipSync(raw);
              else if (encoding === "deflate") decoded = zlib.inflateSync(raw);
              else if (encoding === "br") decoded = zlib.brotliDecompressSync(raw);
            } catch {
              decoded = raw;
            }
            const injected = injectBridgeIntoHtml(decoded.toString("utf8"));
            const outBuf = Buffer.from(injected, "utf8");
            delete outHeaders["content-encoding"];
            outHeaders["content-length"] = String(outBuf.length);
            res.writeHead(proxyRes.statusCode ?? 200, outHeaders);
            res.end(outBuf);
          });
        }
      );
      proxyReq.on("error", (err) => {
        if (!res.headersSent) {
          res.writeHead(502, { "content-type": "text/plain" });
        }
        res.end(`LiveUI proxy error: ${err.message}`);
      });
      req.pipe(proxyReq);
    });
    server.on("upgrade", (req, socket, head2) => {
      const upstream = net.connect(targetPort, targetOrigin.hostname, () => {
        const reqHeaders = Object.entries(req.headers).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v ?? ""}`).join("\r\n");
        upstream.write(`${req.method ?? "GET"} ${req.url ?? "/"} HTTP/1.1\r
${reqHeaders}\r
\r
`);
        if (head2.length > 0) upstream.write(head2);
        socket.pipe(upstream);
        upstream.pipe(socket);
      });
      upstream.on("error", () => socket.destroy());
      socket.on("error", () => upstream.destroy());
    });
    const port = await new Promise((resolve5, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", () => {
        const addr = server.address();
        resolve5(typeof addr === "object" && addr ? addr.port : 0);
      });
    });
    this.proxiesByOrigin.set(originKey, { server, port, targetOrigin });
    await waitForTargetReady(parsed, 1500);
    return `http://127.0.0.1:${port}${suffix}`;
  }
  close() {
    for (const entry of this.proxiesByOrigin.values()) {
      entry.server.close();
    }
    this.proxiesByOrigin.clear();
    if (this.playgroundServer) {
      this.playgroundServer.server.close();
      this.playgroundServer = null;
    }
  }
};

// src/core/live-edit/tailwind-property.ts
var NOT_BORDER_COLOUR = /^border-(\d|\[\d|\[length|x-|y-|t-|r-|b-|l-|s-|e-|solid|dashed|dotted|double|none|hidden|collapse|separate|spacing)/;
var NOT_OUTLINE_COLOUR = /^outline-(\d|\[\d|\[length|none|dashed|dotted|double|offset)/;
var prefixed = (prefix) => ({
  make: (v) => `${prefix}-[${v}]`,
  owns: (t) => t.replace(/^-/, "").startsWith(`${prefix}-`)
});
var keyword = (prefix) => ({
  make: (v) => `${prefix}-${v}`,
  owns: (t) => t.startsWith(`${prefix}-`)
});
var bare = (...names) => ({ make: (v) => v, owns: (t) => names.includes(t) });
var SPACING_STEPS = [
  0,
  0.5,
  1,
  1.5,
  2,
  2.5,
  3,
  3.5,
  4,
  5,
  6,
  7,
  8,
  9,
  10,
  11,
  12,
  14,
  16,
  20,
  24,
  28,
  32,
  36,
  40,
  44,
  48,
  52,
  56,
  60,
  64,
  72,
  80,
  96
];
var PX_PER_STEP = 4;
var PX_PER_REM = 16;
var LENGTH = /^(-?[\d.]+)(px|rem|%)?$/;
var FRACTIONS = {
  "50%": "1/2",
  "100%": "full",
  "25%": "1/4",
  "75%": "3/4"
};
var Z_STEPS = ["0", "10", "20", "30", "40", "50"];
function offsetClass(prefix, value3) {
  const arbitrary3 = value3.startsWith("-") ? `-${prefix}-[${value3.slice(1)}]` : `${prefix}-[${value3}]`;
  if (value3 === "auto") {
    return `${prefix}-auto`;
  }
  const m = LENGTH.exec(value3);
  if (!m) {
    return arbitrary3;
  }
  const num = m[1] ?? "";
  const negative = num.startsWith("-");
  const sign = negative ? "-" : "";
  const amount = Math.abs(Number(num));
  if (m[2] === "%") {
    const fraction = FRACTIONS[`${amount}%`];
    return fraction && (!negative || fraction !== "full") ? `${sign}${prefix}-${fraction}` : arbitrary3;
  }
  const px = m[2] === "rem" ? amount * PX_PER_REM : amount;
  if (px === 1) {
    return `${sign}${prefix}-px`;
  }
  const step2 = px / PX_PER_STEP;
  return SPACING_STEPS.includes(step2) && !(negative && step2 === 0) ? `${sign}${prefix}-${step2}` : arbitrary3;
}
function zClass(value3) {
  if (value3 === "auto") {
    return "z-auto";
  }
  const negative = value3.startsWith("-");
  const digits = negative ? value3.slice(1) : value3;
  return Z_STEPS.includes(digits) ? `${negative ? "-" : ""}z-${digits}` : `z-[${value3}]`;
}
var REM_STEPS = {
  20: "xs",
  24: "sm",
  28: "md",
  32: "lg",
  36: "xl",
  42: "2xl",
  48: "3xl",
  56: "4xl",
  64: "5xl",
  72: "6xl",
  80: "7xl"
};
var MAX_WIDTH_SCALE = {
  ...Object.fromEntries(
    Object.entries(REM_STEPS).map(([rem, name]) => [`${Number(rem) * PX_PER_REM}px`, name])
  ),
  "65ch": "prose",
  "640px": "screen-sm",
  "1536px": "screen-2xl"
};
var CONTENT = {
  "100%": "full",
  "fit-content": "fit",
  "min-content": "min",
  "max-content": "max"
};
var NO_LIMIT = { none: "none" };
var HEIGHT_VIEWPORT = {
  "100vh": "screen",
  "100dvh": "dvh",
  "100svh": "svh",
  "100lvh": "lvh"
};
var SPACING_SCALE = Object.fromEntries([
  ...SPACING_STEPS.filter((step2) => step2 > 0 && step2 !== 0.5).map((step2) => [
    `${step2 * PX_PER_STEP}px`,
    String(step2)
  ]),
  ["1px", "px"]
]);
var ZERO = { "0px": "0" };
var SIZE_SCALES = {
  w: { ...CONTENT, auto: "auto", "100vw": "screen", ...ZERO },
  h: { ...CONTENT, auto: "auto", ...HEIGHT_VIEWPORT, ...ZERO },
  "min-w": { ...CONTENT, ...ZERO },
  "max-w": { ...CONTENT, ...NO_LIMIT, ...MAX_WIDTH_SCALE, ...ZERO },
  "min-h": { ...CONTENT, ...HEIGHT_VIEWPORT, ...ZERO },
  "max-h": { ...CONTENT, ...NO_LIMIT, ...HEIGHT_VIEWPORT, ...SPACING_SCALE, ...ZERO }
};
var LENGTH_TEXT = /^(-?[\d.]+)(px|rem)?$/;
function pxKey(value3) {
  const m = LENGTH_TEXT.exec(value3);
  if (!m) {
    return value3;
  }
  return `${Number(m[1]) * (m[2] === "rem" ? PX_PER_REM : 1)}px`;
}
var sized = (prefix) => ({
  make: (v) => {
    const name = SIZE_SCALES[prefix]?.[pxKey(v)];
    return name ? `${prefix}-${name}` : `${prefix}-[${v}]`;
  },
  owns: prefixed(prefix).owns
});
var offset = (prefix) => ({
  make: (v) => offsetClass(prefix, v),
  owns: prefixed(prefix).owns
});
var POSITIONS = ["static", "relative", "absolute", "fixed", "sticky"];
var OVERFLOW_KEYWORDS = ["auto", "hidden", "clip", "visible", "scroll"];
var BORDER_STYLES = ["solid", "dashed", "dotted", "double", "hidden", "none"];
var GRID_REPEAT_1FR = /^repeat\(\s*(\d+)\s*,\s*minmax\(\s*0\s*,\s*1fr\s*\)\s*\)$/;
function gridTrackUtility(prefix) {
  const base = prefixed(prefix);
  return {
    make: (v) => {
      const normalized = v.replace(/_/g, " ").trim();
      if (normalized === "none") {
        return `${prefix}-none`;
      }
      const match8 = GRID_REPEAT_1FR.exec(normalized);
      if (match8) {
        const count = Number(match8[1]);
        if (Number.isInteger(count) && count >= 1 && count <= 12) {
          return `${prefix}-${count}`;
        }
      }
      return base.make(v);
    },
    owns: base.owns
  };
}
var UTILITIES = {
  cursor: keyword("cursor"),
  position: bare(...POSITIONS),
  overflow: {
    make: (v) => OVERFLOW_KEYWORDS.includes(v) ? `overflow-${v}` : `[overflow:${v}]`,
    owns: (t) => OVERFLOW_KEYWORDS.some((k) => t === `overflow-${k}`)
  },
  "overflow-x": keyword("overflow-x"),
  "overflow-y": keyword("overflow-y"),
  "object-fit": keyword("object"),
  "mix-blend-mode": keyword("mix-blend"),
  "background-clip": keyword("bg-clip"),
  "background-image": { make: (v) => `bg-[${v}]`, owns: (t) => t.startsWith("bg-[url(") },
  width: sized("w"),
  height: sized("h"),
  "min-width": sized("min-w"),
  "max-width": sized("max-w"),
  "min-height": sized("min-h"),
  "max-height": sized("max-h"),
  top: offset("top"),
  right: offset("right"),
  bottom: offset("bottom"),
  left: offset("left"),
  "z-index": { make: zClass, owns: prefixed("z").owns },
  order: prefixed("order"),
  "grid-template-columns": gridTrackUtility("grid-cols"),
  "grid-template-rows": gridTrackUtility("grid-rows"),
  "row-gap": prefixed("gap-y"),
  "column-gap": prefixed("gap-x"),
  "border-style": {
    make: (v) => BORDER_STYLES.includes(v) ? `border-${v}` : `[border-style:${v}]`,
    owns: (t) => BORDER_STYLES.some((style) => t === `border-${style}`)
  },
  "border-color": {
    make: (v) => `border-[${v}]`,
    owns: (t) => t.startsWith("border-") && !NOT_BORDER_COLOUR.test(t)
  },
  "outline-color": {
    make: (v) => `outline-[${v}]`,
    owns: (t) => t.startsWith("outline-") && !NOT_OUTLINE_COLOUR.test(t)
  }
};
var spaced2 = (value3) => value3.replace(/\s+/g, "_");
var arbitrary = (property, value3) => `[${property}:${spaced2(value3)}]`;
function tailwindToken(property, value3) {
  const utility = UTILITIES[property];
  if (!value3) {
    return "";
  }
  return utility ? utility.make(spaced2(value3)) : arbitrary(property, value3);
}
var ownsStandardUtility = (property, token) => UTILITIES[property]?.owns(token) ?? false;

// src/core/live-edit/live-fields.ts
var TEXT_SIZE = /^text-(xs|sm|base|lg|[2-9]?xl|\[[\d.]+(px|rem|em)\])$/;
var TEXT_NOT_COLOUR = /^text-(left|right|center|justify|start|end|wrap|nowrap|balance|pretty|ellipsis|clip)$/;
var BG_NOT_COLOUR = /^bg-(\[url|gradient|linear|radial|conic|none|clip|fixed|local|scroll|cover|contain|auto|center|top|bottom|left|right|no-repeat|repeat|origin|blend)/;
var WEIGHT = /^font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black|\[\d+\])$/;
var RADIUS_SIDE = /^rounded-(t|r|b|l|s|e|tl|tr|bl|br|ss|se|es|ee)(-|$)/;
var SIDES_OF = {
  ["" /* All */]: "xytrblse",
  ["x" /* X */]: "xlrse",
  ["y" /* Y */]: "ytb",
  ["t" /* Top */]: "t",
  ["r" /* Right */]: "r",
  ["b" /* Bottom */]: "b",
  ["l" /* Left */]: "l"
};
var spacing = (letter) => ({
  make: (value3, side) => value3.startsWith("-") ? `-${letter}${side}-${value3.slice(1)}` : `${letter}${side}-${value3}`,
  owns: (token, side) => {
    const [, kind] = token.replace(/^-/, "").match(new RegExp(`^${letter}([a-z]?)-`)) ?? [];
    return kind !== void 0 && (kind === "" ? side === "" /* All */ : SIDES_OF[side].includes(kind));
  }
});
var CLASS_RULE = {
  ["color" /* Color */]: {
    make: (v) => `text-${v}`,
    owns: (t) => t.startsWith("text-") && !TEXT_SIZE.test(t) && !TEXT_NOT_COLOUR.test(t)
  },
  ["fill" /* Fill */]: {
    make: (v) => `bg-${v}`,
    owns: (t) => t.startsWith("bg-") && !BG_NOT_COLOUR.test(t)
  },
  ["fontSize" /* FontSize */]: { make: (v) => `text-${v}`, owns: (t) => TEXT_SIZE.test(t) },
  ["fontWeight" /* FontWeight */]: { make: (v) => `font-${v}`, owns: (t) => WEIGHT.test(t) },
  ["padding" /* Padding */]: spacing("p"),
  ["margin" /* Margin */]: spacing("m"),
  ["gap" /* Gap */]: {
    make: (v, side) => `gap${side ? `-${side}` : ""}-${v}`,
    owns: (t, side) => t.startsWith(`gap${side ? `-${side}` : ""}-`) && (side !== "" /* All */ || !/^gap-[xy]-/.test(t))
  },
  ["radius" /* Radius */]: {
    make: (v) => v ? `rounded-${v}` : "rounded",
    owns: (t) => (t === "rounded" || t.startsWith("rounded-")) && !RADIUS_SIDE.test(t)
  }
};
var ARBITRARY_PROPERTY = /^\[([a-z-]+):/;
var startsWith = (...prefixes) => (t) => prefixes.some((p) => t.startsWith(p));
var oneOf = (...names) => (t) => names.includes(t);
var CLASS_FAMILY = {
  ["opacity" /* Opacity */]: startsWith("opacity-"),
  ["rotate" /* Rotate */]: startsWith("rotate-", "-rotate-"),
  ["translate-x" /* TranslateX */]: startsWith("translate-x-", "-translate-x-"),
  ["translate-y" /* TranslateY */]: startsWith("translate-y-", "-translate-y-"),
  ["width" /* Width */]: startsWith("w-"),
  ["height" /* Height */]: startsWith("h-"),
  ["scale" /* Scale */]: (t) => /^-?scale-(\d|\[)/.test(t),
  ["flip-x" /* FlipX */]: startsWith("scale-x-", "-scale-x-"),
  ["flip-y" /* FlipY */]: startsWith("scale-y-", "-scale-y-"),
  ["hidden" /* Hidden */]: oneOf("hidden", "invisible", "visible"),
  ["blend" /* Blend */]: startsWith("mix-blend-"),
  ["font-family" /* FontFamily */]: (t) => /^font-(sans|serif|mono|\[['"])/.test(t),
  ["tracking" /* Tracking */]: startsWith("tracking-"),
  ["leading" /* Leading */]: startsWith("leading-"),
  ["text-align" /* TextAlign */]: oneOf(
    "text-left",
    "text-center",
    "text-right",
    "text-justify",
    "text-start",
    "text-end"
  ),
  ["case" /* Case */]: oneOf("uppercase", "lowercase", "capitalize", "normal-case"),
  ["italic" /* Italic */]: oneOf("italic", "not-italic"),
  ["decoration" /* Decoration */]: oneOf("underline", "line-through", "overline", "no-underline"),
  ["clamp" /* Clamp */]: (t) => t === "truncate" || t.startsWith("line-clamp-"),
  ["direction" /* Direction */]: oneOf("flex-row", "flex-col", "flex-row-reverse", "flex-col-reverse"),
  ["items" /* Items */]: startsWith("items-"),
  ["justify" /* Justify */]: (t) => t.startsWith("justify-") && !t.startsWith("justify-items-") && !t.startsWith("justify-self-"),
  ["wrap" /* Wrap */]: oneOf("flex-wrap", "flex-nowrap", "flex-wrap-reverse"),
  ["shadow" /* Shadow */]: (t) => t === "shadow" || t.startsWith("shadow-"),
  ["filter" /* Filter */]: (t) => t === "blur" || t.startsWith("blur-") || t.startsWith("[filter:"),
  ["backdrop" /* Backdrop */]: startsWith("backdrop-"),
  ["display" /* Display */]: oneOf(
    "block",
    "inline-block",
    "inline",
    "flex",
    "inline-flex",
    "grid",
    "inline-grid",
    "contents",
    "flow-root",
    "hidden"
  ),
  ["border" /* Border */]: (t) => t === "border" || /^border-(\d|\[\d)/.test(t) || t.startsWith("[border")
};
var BASE_VARIANT = "";
var MIN_WIDTH_PX = {
  [BASE_VARIANT]: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536
};
function variantEnd(token) {
  let depth = 0;
  let end2 = -1;
  for (let i = 0; i < token.length; i++) {
    depth += token[i] === "[" ? 1 : token[i] === "]" ? -1 : 0;
    end2 = token[i] === ":" && depth === 0 ? i : end2;
  }
  return end2;
}
var variantOf = (token) => token.slice(0, Math.max(0, variantEnd(token)));
var utilityOf = (token) => token.slice(variantEnd(token) + 1);
var appliesAt = (token, viewport) => (MIN_WIDTH_PX[variantOf(token)] ?? Infinity) <= viewport;
function activeIndex(parts, owns, viewport) {
  let best = -1;
  parts.forEach((token, at) => {
    if (!token.trim() || !appliesAt(token, viewport) || !owns(utilityOf(token))) {
      return;
    }
    const bestToken = best >= 0 ? parts[best] : void 0;
    if (bestToken === void 0 || (MIN_WIDTH_PX[variantOf(token)] ?? 0) > (MIN_WIDTH_PX[variantOf(bestToken)] ?? 0)) {
      best = at;
    }
  });
  return best;
}
var ARBITRARY_FAMILY = "arbitrary:";
var arbitraryFamily = (property) => `${ARBITRARY_FAMILY}${property}`;
var ownerOf = (family) => {
  if (family.startsWith(ARBITRARY_FAMILY)) {
    const property = family.slice(ARBITRARY_FAMILY.length);
    return (token) => token.match(ARBITRARY_PROPERTY)?.[1] === property || ownsStandardUtility(property, token);
  }
  return CLASS_FAMILY[family] ?? null;
};
function familyRule(family) {
  const owns = ownerOf(family);
  return owns ? { make: (value3) => value3, owns: (token) => owns(token) } : null;
}

// src/core/live-edit/element-state.ts
var STATE_FACTS = {
  ["default" /* Default */]: { label: "Default", pseudo: "", variant: "", applies: "anywhere" /* Anywhere */ },
  ["hover" /* Hover */]: {
    label: "Hover",
    pseudo: ":hover",
    variant: "hover",
    applies: "anywhere" /* Anywhere */
  },
  ["focus" /* Focus */]: {
    label: "Focus",
    pseudo: ":focus",
    variant: "focus",
    applies: "anywhere" /* Anywhere */
  },
  ["focus-visible" /* FocusVisible */]: {
    label: "Focus visible",
    pseudo: ":focus-visible",
    variant: "focus-visible",
    applies: "anywhere" /* Anywhere */
  },
  ["active" /* Active */]: {
    label: "Active",
    pseudo: ":active",
    variant: "active",
    applies: "anywhere" /* Anywhere */
  },
  ["disabled" /* Disabled */]: {
    label: "Disabled",
    pseudo: ":disabled",
    variant: "disabled",
    applies: "form-controls" /* FormControls */
  }
};
var variantOfState = (state = "default" /* Default */) => STATE_FACTS[state].variant;

// src/core/live-edit/computed-class.ts
var BRACE_ATTR = /\s(?:class|className)=\{/;
var BOUND_ATTR = /\s(?::class|v-bind:class)=(["'])/;
var INTERPOLATED_ATTR = /\sclass=(["'])([^"'{}]*)\{/;
var QUOTES = ['"', "'", "`"];
var OPENERS = "([";
var BEFORE_STANDALONE = ["", "(", "[", ","];
var AFTER_STANDALONE = ["", ",", ")", "]"];
var MAX_DEPTH = 1;
var INTERPOLATION = "${";
var EXPRESSION_OPEN = "{";
var EXPRESSION_CLOSE = "}";
var hasInterpolatedClass = (open3) => /\s(?:class|className)=(?:\{|"[^"]*\{|'[^']*\{)/.test(open3);
function closingOf(text, from) {
  let depth = 0;
  for (let i = from; i < text.length; i++) {
    const ch = text[i];
    if (QUOTES.includes(ch)) {
      const end2 = literalEnd(text, i);
      if (end2 < 0) {
        return -1;
      }
      i = end2;
      continue;
    }
    depth += ch === EXPRESSION_OPEN ? 1 : ch === EXPRESSION_CLOSE ? -1 : 0;
    if (depth < 0) {
      return i;
    }
  }
  return -1;
}
function literalEnd(text, start) {
  const quote = text[start];
  for (let i = start + 1; i < text.length; i++) {
    if (text[i] === "\\") {
      i++;
      continue;
    }
    if (quote === "`" && text.startsWith(INTERPOLATION, i)) {
      const end2 = closingOf(text, i + INTERPOLATION.length);
      if (end2 < 0) {
        return -1;
      }
      i = end2;
      continue;
    }
    if (text[i] === quote) {
      return i;
    }
  }
  return -1;
}
var around = (text, index, step2) => {
  for (let i = index; i >= 0 && i < text.length; i += step2) {
    if (!/\s/.test(text[i])) {
      return text[i];
    }
  }
  return "";
};
function slotOf(expr, base, start, end2) {
  const quote = expr[start];
  const cut = quote === "`" ? expr.indexOf(INTERPOLATION, start) : -1;
  const staticEnd = cut > start && cut < end2 ? cut : end2;
  const interpolated = staticEnd !== end2;
  const staticText = expr.slice(start + 1, staticEnd);
  if (interpolated && !/\s$/.test(staticText)) {
    return null;
  }
  return { start: base + start + 1, end: base + staticEnd, quotes: [quote], interpolated };
}
function literalIn(expr, base) {
  const openers = [];
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (QUOTES.includes(ch)) {
      const end2 = literalEnd(expr, i);
      if (end2 < 0) {
        return null;
      }
      const alone = BEFORE_STANDALONE.includes(around(expr, i - 1, -1)) && AFTER_STANDALONE.includes(around(expr, end2 + 1, 1));
      const reachable2 = openers.length <= MAX_DEPTH && openers.every((opener) => OPENERS.includes(opener));
      const slot = alone && reachable2 ? slotOf(expr, base, i, end2) : null;
      if (slot) {
        return slot;
      }
      i = end2;
      continue;
    }
    if ("([{".includes(ch)) {
      openers.push(ch);
    }
    if (")]}".includes(ch)) {
      openers.pop();
    }
  }
  return null;
}
function classSlot(open3) {
  const braced = BRACE_ATTR.exec(open3);
  if (braced) {
    const from = braced.index + braced[0].length;
    const end2 = closingOf(open3, from);
    return end2 < 0 ? null : withAttrQuote(literalIn(open3.slice(from, end2), from), "");
  }
  const interpolated = INTERPOLATED_ATTR.exec(open3);
  if (interpolated && /\s$/.test(interpolated[2])) {
    const start = interpolated.index + interpolated[0].indexOf(interpolated[1]) + 1;
    return {
      start,
      end: start + interpolated[2].length,
      quotes: [interpolated[1]],
      interpolated: true
    };
  }
  const bound = BOUND_ATTR.exec(open3);
  if (bound) {
    const from = bound.index + bound[0].length;
    const end2 = open3.indexOf(bound[1], from);
    return end2 < 0 ? null : withAttrQuote(literalIn(open3.slice(from, end2), from), bound[1]);
  }
  return null;
}
function withAttrQuote(slot, attrQuote) {
  return slot && attrQuote ? { ...slot, quotes: [...slot.quotes, attrQuote] } : slot;
}
var safeIn = (text, slot) => !slot.quotes.some((q) => text.includes(q)) && !text.includes("\\") && !text.includes(INTERPOLATION);

// src/core/live-edit/css-tokens.ts
import { dirname as dirname2, join as join4, normalize as normalize3 } from "node:path/posix";
var PAGE_SHEET = "page:";
var fromPage = (file) => file.startsWith(PAGE_SHEET);
var LIGHT = "Light";
var DARK = "Dark";
var ACCENT = "Accent";
var ACCENT_MARK = `${ACCENT}:`;
var SHADCN_CONFIG = "components.json";
var MAX_SHEETS = 24;
var MAX_SHEET_BYTES = 512 * 1024;
var CANDIDATE_SHEETS = [
  "src/app.css",
  "src/app/globals.css",
  "app/globals.css",
  "src/styles/globals.css",
  "styles/globals.css",
  "src/index.css",
  "src/globals.css",
  "src/global.css",
  "src/styles.css",
  "src/styles/global.css",
  "src/styles/app.css",
  "src/assets/main.css",
  "app/app.css",
  "assets/css/main.css"
];
var IMPORT = /@import\s+(?:url\(\s*)?["']([^"']+)["']/g;
var RELATIVE = /^\.{1,2}\//;
var PACKAGE_PATH = /^((?:@[\w.-]+\/)?[\w.-]+)\/(.+)$/;
var ROOT_MANIFEST = "package.json";
var PNPM_WORKSPACE = "pnpm-workspace.yaml";
var PNPM_ENTRY = /^\s*-\s*["']?([^"'#\s]+)["']?/;
var CSS_FILE = /\.css$/;
var MAX_SOURCE_DEPTH = 12;
var DEPENDENCIES = "node_modules";
var VAR_ONLY = /^var\(\s*(--[\w.-]+)\s*(?:,[^)]*)?\)$/;
var CUSTOM_PROPERTY = /^--[\w.-]+$/;
var BOUND_PROPERTIES = /* @__PURE__ */ new Set([
  "color",
  "background",
  "background-color",
  "border-color",
  "gap",
  "padding",
  "border-radius",
  "border-width",
  "font-family"
]);
var TYPE_PROPERTIES = /* @__PURE__ */ new Set([
  "font-size",
  "font-weight",
  "line-height",
  "letter-spacing",
  "box-shadow"
]);
var STATEFUL_SELECTOR = /:/;
var title = (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
var MODE_SELECTORS = [
  [/^(?::root|html|:host)$/, () => LIGHT],
  [/^(?::root|html)?\.light$/, () => LIGHT],
  [/^(?::root|html)?\.dark$/, () => DARK],
  [
    /^(?::root|html)?\[data-(?:theme|mode|mui-color-scheme|color-scheme)=["']?([\w-]+)["']?\]$/,
    (m) => title(m[1])
  ],
  [/^(?::root|html)?\[data-accent=["']?([\w-]+)["']?\]$/, (m) => `${ACCENT_MARK}${title(m[1])}`]
];
var MODE_SELECTOR = { [LIGHT]: ":root", [DARK]: ".dark" };
var SCHEME_MEDIA = /^@media\s*\(\s*prefers-color-scheme\s*:\s*(light|dark)\s*\)$/i;
var WIDTH_MEDIA = /^@media\b.*\b(min|max)-width\b/i;
var RESPONSIVE = "is a responsive value: variables have modes, not breakpoints";
var THEME_AT = /^@theme\b/;
var TRANSPARENT_AT = /^@(layer|supports)\b/;
function modeOfSelector(selector) {
  const modes = selector.split(",").map((part) => {
    const s = part.trim();
    const hit = MODE_SELECTORS.map(([re, of2]) => {
      const m = re.exec(s);
      return m ? of2(m) : null;
    }).find(Boolean);
    return hit ?? null;
  });
  return modes.every((m) => m && m === modes[0]) ? modes[0] : null;
}
function blockOf(prelude) {
  const scheme = SCHEME_MEDIA.exec(prelude);
  if (scheme) {
    return { frame: "scheme" /* Scheme */, label: prelude, mode: title(scheme[1]) };
  }
  if (THEME_AT.test(prelude)) {
    return { frame: "theme" /* Theme */, label: prelude, mode: LIGHT };
  }
  if (TRANSPARENT_AT.test(prelude)) {
    return { frame: "transparent" /* Transparent */, label: prelude, mode: null };
  }
  if (prelude.startsWith("@")) {
    return { frame: "other" /* Other */, label: prelude, mode: null };
  }
  return { frame: "rule" /* Rule */, label: prelude, mode: modeOfSelector(prelude) };
}
function blanked(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
}
function lineStarts(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "\n") {
      starts.push(i + 1);
    }
  }
  return starts;
}
function atOf(starts, file, offset2) {
  let line = 0;
  while (line + 1 < starts.length && starts[line + 1] <= offset2) {
    line++;
  }
  return { file, line: line + 1, column: offset2 - starts[line] };
}
function contextOf(stack) {
  const rule = stack.findLast((b) => b.frame === "rule" /* Rule */) ?? null;
  const theme = stack.some((b) => b.frame === "theme" /* Theme */);
  const scheme = stack.findLast((b) => b.frame === "scheme" /* Scheme */);
  const outside2 = stack.find((b) => b.frame === "other" /* Other */) ?? null;
  const own = theme ? LIGHT : rule?.mode ?? null;
  const mode = own && scheme && own === LIGHT ? scheme.mode : own;
  return { mode, outside: outside2, rule };
}
function declare2(out, stack, text, start, end2, place) {
  const chunk = text.slice(start, end2);
  const colon = chunk.indexOf(":");
  if (colon < 0) {
    return;
  }
  const lead = chunk.length - chunk.trimStart().length;
  const name = chunk.slice(0, colon).trim();
  const raw = chunk.slice(colon + 1).trim();
  const context3 = contextOf(stack);
  if (!CUSTOM_PROPERTY.test(name)) {
    const token = VAR_ONLY.exec(raw)?.[1];
    const plain = context3.rule && !context3.rule.mode && !context3.outside;
    if (token && plain && BOUND_PROPERTIES.has(name)) {
      out.rules.push({ selector: context3.rule.label, property: name, token });
    }
    if (!token && plain && !raw.includes("var(") && TYPE_PROPERTIES.has(name) && !STATEFUL_SELECTOR.test(context3.rule.label) && !fromPage(place(start).file)) {
      out.typed.push({
        selector: context3.rule.label,
        property: name,
        raw,
        at: place(start + lead)
      });
    }
    return;
  }
  if (context3.outside || !context3.mode) {
    const where = [context3.outside?.label, context3.rule?.label].filter(Boolean).join(" ");
    const why = context3.outside && WIDTH_MEDIA.test(context3.outside.label) ? RESPONSIVE : "is not a theme";
    out.skipped.push(`${name} under ${where} ${why}`);
    return;
  }
  out.declared.push({ name, raw, mode: context3.mode, at: place(start + lead) });
}
function closed(out, stack, firstDeclared, at) {
  const context3 = contextOf(stack);
  const own = out.declared.slice(firstDeclared).some((d) => d.at.file === at.file);
  if (own && context3.mode && !context3.outside) {
    out.blocks.push({ mode: context3.mode, close: at });
  }
}
function parseOne(sheet, out) {
  const text = blanked(sheet.text);
  const starts = lineStarts(text);
  const place = (offset2) => atOf(starts, sheet.path, offset2);
  const stack = [];
  const declaredIn2 = [];
  let from = 0;
  let quote = "";
  let parens = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      quote = ch === quote ? "" : quote;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    parens += ch === "(" ? 1 : ch === ")" ? -1 : 0;
    if (parens > 0) {
      continue;
    }
    if (ch === "{") {
      stack.push(blockOf(text.slice(from, i).trim()));
      declaredIn2.push(out.declared.length);
      from = i + 1;
    } else if (ch === ";" || ch === "}") {
      if (stack.length) {
        declare2(out, stack, text, from, i, place);
      }
      if (ch === "}") {
        closed(out, stack, declaredIn2.pop() ?? out.declared.length, place(i));
        stack.pop();
      }
      from = i + 1;
    }
  }
}
function parseSheets(sheets) {
  const out = { declared: [], rules: [], skipped: [], blocks: [], typed: [] };
  sheets.forEach((sheet) => parseOne(sheet, out));
  const inFiles = new Set(out.declared.filter((d) => !fromPage(d.at.file)).map((d) => d.name));
  return {
    ...out,
    declared: out.declared.filter((d) => !fromPage(d.at.file) || !inFiles.has(d.name))
  };
}
async function shadcnSheet(read3) {
  const raw = await read3(SHADCN_CONFIG).catch(() => null);
  if (!raw) {
    return null;
  }
  try {
    const css = JSON.parse(raw).tailwind?.css;
    return typeof css === "string" && css ? normalize3(css).replace(/^\.\//, "") : null;
  } catch {
    return null;
  }
}
async function manifestAt(read3, path) {
  const raw = await read3(path).catch(() => null);
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
async function workspaceDirs(read3) {
  const root = await manifestAt(read3, ROOT_MANIFEST);
  const declared = Array.isArray(root?.workspaces) ? root.workspaces : root?.workspaces?.packages ?? [];
  const pnpm = (await read3(PNPM_WORKSPACE).catch(() => null) ?? "").split("\n").flatMap((line) => PNPM_ENTRY.exec(line)?.[1] ?? []);
  const globs2 = [...Array.isArray(declared) ? declared : [], ...pnpm].filter(
    (g) => typeof g === "string"
  );
  return [...new Set(globs2.map((g) => g.replace(/\/\*{1,2}$/, "").replace(/^\.\//, "")))];
}
function exported(manifest, rest) {
  const target = manifest.exports?.[`./${rest}`];
  const picked = typeof target === "string" ? target : ["style", "import", "default"].map((k) => target?.[k]).find((v) => typeof v === "string");
  return typeof picked === "string" ? picked : rest;
}
function packageResolver(read3) {
  let dirs = null;
  return async (spec) => {
    const m = PACKAGE_PATH.exec(spec);
    if (!m) {
      return null;
    }
    const [, name, rest] = m;
    const leaf = name.split("/").pop();
    dirs ??= workspaceDirs(read3);
    for (const dir of await dirs) {
      const home = dir.endsWith(`/${leaf}`) || dir === leaf ? dir : `${dir}/${leaf}`;
      const manifest = await manifestAt(read3, `${home}/${ROOT_MANIFEST}`);
      if (manifest?.name === name) {
        return normalize3(join4(home, exported(manifest, rest)));
      }
    }
    return null;
  };
}
async function importsOf(sheet, resolve5) {
  const specs = [...sheet.text.matchAll(IMPORT)].map((m) => m[1]);
  const paths = await Promise.all(
    specs.map(
      (spec) => RELATIVE.test(spec) ? normalize3(join4(dirname2(sheet.path), spec)) : resolve5(spec)
    )
  );
  return paths.filter((p) => Boolean(p) && CSS_FILE.test(p));
}
var insideRepo = (path) => !path.startsWith("..") && !path.startsWith("/");
async function sourceOf(read3, at) {
  const bare2 = (at ?? "").split(/[?#]/)[0].replace(/^\/@fs\//, "/");
  const parts = bare2.split("/").filter(Boolean);
  if (!CSS_FILE.test(bare2) || parts.includes(DEPENDENCIES)) {
    return null;
  }
  for (let i = Math.max(0, parts.length - MAX_SOURCE_DEPTH); i < parts.length; i++) {
    const path = parts.slice(i).join("/");
    if (await read3(path).catch(() => null) !== null) {
      return path;
    }
  }
  return null;
}
async function readSheets(read3, loaded = []) {
  const declaredSheet = await shadcnSheet(read3);
  const found2 = await Promise.all(loaded.map((l) => sourceOf(read3, l.at)));
  const queue = [
    ...declaredSheet ? [declaredSheet] : CANDIDATE_SHEETS,
    ...found2.filter((p) => Boolean(p))
  ];
  const resolve5 = packageResolver(read3);
  const seen2 = /* @__PURE__ */ new Set();
  const sheets = [];
  while (queue.length && sheets.length < MAX_SHEETS) {
    const path = queue.shift();
    if (seen2.has(path) || !insideRepo(path)) {
      continue;
    }
    seen2.add(path);
    const text = await read3(path).catch(() => null);
    if (text === null || text.length > MAX_SHEET_BYTES) {
      continue;
    }
    const sheet = { path, text };
    sheets.push(sheet);
    queue.unshift(...(await importsOf(sheet, resolve5)).filter((p) => !seen2.has(p)));
  }
  const onPage = loaded.flatMap(
    (l, i) => found2[i] || !l.text || l.text.length > MAX_SHEET_BYTES ? [] : [{ path: `${PAGE_SHEET}${l.at ?? `inline ${i + 1}`}`, text: l.text }]
  );
  return [...sheets, ...onPage].slice(0, MAX_SHEETS);
}

// src/core/live-edit/token-colour.ts
var NUMBER = String.raw`-?\d*\.?\d+(?:e-?\d+)?`;
var HEX = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
var FUNCTION = /^(rgba?|hsla?|oklch)\(\s*([^)]*)\)$/i;
var BARE_HSL = new RegExp(`^(${NUMBER})(?:deg)?\\s+(${NUMBER})%\\s+(${NUMBER})%$`);
var PART = new RegExp(`^(${NUMBER})(%|deg)?$`);
var BYTE = 255;
var PERCENT = 100;
var DEGREES = 360;
var HUE_STEP = 30;
var HUE_TURN = 12;
var OPAQUE = 1;
var NAMED = {
  white: { r: BYTE, g: BYTE, b: BYTE, a: OPAQUE },
  black: { r: 0, g: 0, b: 0, a: OPAQUE },
  transparent: { r: 0, g: 0, b: 0, a: 0 }
};
var clamp2 = (n, max3) => Math.min(max3, Math.max(0, n));
var byte = (n) => Math.round(clamp2(n, BYTE));
var hex2 = (n) => byte(n).toString(16).padStart(2, "0");
var hexOf = (c) => `#${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}${c.a < OPAQUE ? hex2(c.a * BYTE) : ""}`;
function fromHex(raw) {
  const digits = raw.slice(1);
  const full = digits.length <= 4 ? [...digits].map((d) => d + d).join("") : digits;
  const at = (i) => parseInt(full.slice(i * 2, i * 2 + 2), 16);
  return { r: at(0), g: at(1), b: at(2), a: full.length === 8 ? at(3) / BYTE : OPAQUE };
}
function partsOf(body) {
  const [main, slash] = body.split("/");
  const pieces = main.split(/[\s,]+/).filter(Boolean);
  const alphaRaw = slash?.trim() ?? (pieces.length === 4 ? pieces.pop() : void 0);
  const parts = pieces.map((p) => PART.exec(p)).map((m) => m ? { value: Number(m[1]), unit: m[2] ?? "" } : null);
  if (parts.length !== 3 || parts.some((p) => !p)) {
    return null;
  }
  const alphaPart = alphaRaw === void 0 ? null : PART.exec(alphaRaw);
  if (alphaRaw !== void 0 && !alphaPart) {
    return null;
  }
  const alpha = alphaPart ? Number(alphaPart[1]) / (alphaPart[2] === "%" ? PERCENT : 1) : OPAQUE;
  return { parts, alpha };
}
function fromHsl(h, s, l, a) {
  const light = l / PERCENT;
  const reach = s / PERCENT * Math.min(light, 1 - light);
  const channel2 = (n) => {
    const k = (n + h / HUE_STEP) % HUE_TURN;
    return (light - reach * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * BYTE;
  };
  return { r: channel2(0), g: channel2(8), b: channel2(4), a };
}
var toGamma = (v) => v <= 31308e-7 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
function fromOklch(lightness, chroma, hue, a) {
  const rad = hue * Math.PI / (DEGREES / 2);
  const [L, A, B] = [lightness, chroma * Math.cos(rad), chroma * Math.sin(rad)];
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
  ];
  const [r, g, b] = linear.map((v) => toGamma(clamp2(v, 1)) * BYTE);
  return { r, g, b, a };
}
var FUNCTIONS = {
  rgb: (p, a) => ({
    format: "rgb" /* Rgb */,
    rgba: {
      r: p[0].unit === "%" ? p[0].value * BYTE / PERCENT : p[0].value,
      g: p[1].unit === "%" ? p[1].value * BYTE / PERCENT : p[1].value,
      b: p[2].unit === "%" ? p[2].value * BYTE / PERCENT : p[2].value,
      a
    }
  }),
  hsl: (p, a) => ({
    format: "hsl" /* Hsl */,
    rgba: fromHsl(p[0].value, p[1].value, p[2].value, a)
  }),
  oklch: (p, a) => ({
    format: "oklch" /* Oklch */,
    rgba: fromOklch(
      p[0].unit === "%" ? p[0].value / PERCENT : p[0].value,
      p[1].value,
      p[2].value,
      a
    )
  })
};
function read2(raw) {
  const text = raw.trim().toLowerCase();
  if (HEX.test(text)) {
    return { format: "hex" /* Hex */, rgba: fromHex(text) };
  }
  if (NAMED[text]) {
    return { format: "named" /* Named */, rgba: NAMED[text] };
  }
  const bare2 = BARE_HSL.exec(text);
  if (bare2) {
    return {
      format: "bare-hsl" /* BareHsl */,
      rgba: fromHsl(Number(bare2[1]), Number(bare2[2]), Number(bare2[3]), OPAQUE)
    };
  }
  const fn3 = FUNCTION.exec(text);
  const parsed = fn3 ? partsOf(fn3[2]) : null;
  return fn3 && parsed ? FUNCTIONS[fn3[1].replace(/a$/, "")](parsed.parts, parsed.alpha) : null;
}
var colourOf = (raw) => {
  const got = read2(raw);
  return got ? hexOf(got.rgba) : null;
};

// src/core/live-edit/live-tokens.ts
var DEFAULT_SPACING_REM = 0.25;
var DEFAULT_REM_PX = 16;
var FULL_RADIUS_PX = 9999;
var DEFAULT_SIZES_REM = [
  [0.75, "xs"],
  [0.875, "sm"],
  [1, "base"],
  [1.125, "lg"],
  [1.25, "xl"],
  [1.5, "2xl"],
  [1.875, "3xl"],
  [2.25, "4xl"],
  [3, "5xl"],
  [3.75, "6xl"],
  [4.5, "7xl"],
  [6, "8xl"],
  [8, "9xl"]
];
var DEFAULT_RADII_REM = [
  [0, "none"],
  [0.125, "xs"],
  [0.25, "sm"],
  [0.375, "md"],
  [0.5, "lg"],
  [0.75, "xl"],
  [1, "2xl"],
  [1.5, "3xl"],
  [2, "4xl"]
];
var WEIGHTS = {
  "100": "thin",
  "200": "extralight",
  "300": "light",
  "400": "normal",
  "500": "medium",
  "600": "semibold",
  "700": "bold",
  "800": "extrabold",
  "900": "black"
};
var pxOf = (raw, remPx = DEFAULT_REM_PX) => {
  const m = raw.trim().match(/^(-?[\d.]+)(px|rem)?$/);
  return m ? Number(m[1]) * (m[2] === "rem" ? remPx : 1) : null;
};
var named = (declared, prefix, remPx) => declared.flatMap((d) => {
  const px = d.name.startsWith(prefix) ? pxOf(d.raw, remPx) : null;
  return px === null ? [] : [[px, d.name.slice(prefix.length)]];
});
var scaleOf = (inRem, inPx, remPx) => new Map(
  [...inRem.map(([rem, name]) => [rem * remPx, name]), ...inPx].map(
    ([px, name]) => [Math.round(px), name]
  )
);
async function liveTheme(read3, remPx = DEFAULT_REM_PX) {
  const { declared } = parseSheets(await readSheets(read3));
  const colours = new Map(
    declared.flatMap((d) => {
      const hex = d.name.startsWith("--color-") ? colourOf(d.raw) : null;
      return hex ? [[hex, d.name.slice("--color-".length)]] : [];
    })
  );
  return {
    colours,
    radii: scaleOf(DEFAULT_RADII_REM, named(declared, "--radius-", remPx), remPx),
    sizes: scaleOf(DEFAULT_SIZES_REM, named(declared, "--text-", remPx), remPx),
    spacingPx: pxOf(declared.find((d) => d.name === "--spacing")?.raw ?? "", remPx) ?? DEFAULT_SPACING_REM * remPx
  };
}
var KEEPS_UNIT = /(rem|em|%|vw|vh)$/;
var arbitrary2 = (value3) => `[${value3.replace(/\s+/g, "_")}]`;
var pxToken = (raw) => {
  const px = pxOf(raw);
  return px === null || KEEPS_UNIT.test(raw.trim()) ? arbitrary2(raw.trim()) : arbitrary2(`${px}px`);
};
var CLEAR_HEX = "#00000000";
var CLEAR_TOKEN = "transparent";
function colourToken(raw, theme) {
  const hex = colourOf(raw);
  if (hex === CLEAR_HEX) {
    return CLEAR_TOKEN;
  }
  return hex ? theme.colours.get(hex) ?? arbitrary2(hex) : arbitrary2(raw);
}
function spaceToken(raw, theme) {
  const px = pxOf(raw);
  if (px === null) {
    return arbitrary2(raw);
  }
  const steps = px / theme.spacingPx;
  return Number.isInteger(steps) ? String(steps) : pxToken(raw);
}
function scaleToken(raw, scale) {
  const px = pxOf(raw);
  return px === null ? arbitrary2(raw) : scale.get(Math.round(px)) ?? pxToken(raw);
}
var TOKEN_OF = {
  ["color" /* Color */]: colourToken,
  ["fill" /* Fill */]: colourToken,
  ["fontSize" /* FontSize */]: (raw, theme) => scaleToken(raw, theme.sizes),
  ["fontWeight" /* FontWeight */]: (raw) => WEIGHTS[raw.trim()] ?? arbitrary2(raw),
  ["padding" /* Padding */]: spaceToken,
  ["margin" /* Margin */]: spaceToken,
  ["gap" /* Gap */]: spaceToken,
  ["radius" /* Radius */]: (raw, theme) => pxOf(raw) !== null && pxOf(raw) >= FULL_RADIUS_PX ? "full" : scaleToken(raw, theme.radii)
};
var tokenFor = (prop, raw, theme) => TOKEN_OF[prop](raw, theme);

// src/core/live-edit/class-patch.ts
var EMPTY_ARBITRARY = /\[(?:[\w-]+:)?\]/;
var CLASS_ATTR = /(\s(?:class|className)=)("([^"{}]*)"|\{)/;
function offsetOf(text, at) {
  const lines = text.split("\n");
  if (at.line < 1 || at.line > lines.length) {
    return -1;
  }
  return lines.slice(0, at.line - 1).reduce((sum2, l) => sum2 + l.length + 1, 0) + at.col - 1;
}
function openTagEnd(text, start) {
  let quote = "";
  let depth = 0;
  for (let i = start + 1; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      quote = ch === quote ? "" : quote;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
      continue;
    }
    depth += ch === "{" ? 1 : ch === "}" ? -1 : 0;
    if (ch === ">" && depth === 0) {
      return i;
    }
  }
  return -1;
}
var joined = (...variants) => variants.filter(Boolean).join(":");
function swapped(cls, rule, made, side, viewport, state, breakpoint) {
  const parts = cls.split(/(\s+)/);
  const variant = joined(breakpoint, variantOfState(state));
  if (variant || breakpoint !== void 0) {
    return inVariant(parts, rule, made, side, variant);
  }
  const at = activeIndex(parts, (utility) => rule.owns(utility, side), viewport);
  if (at < 0) {
    return [cls.trimEnd(), made].filter(Boolean).join(" ");
  }
  const active = variantOf(parts[at]);
  const conflicting = parts.map(
    (part, i) => i !== at && part.trim() && variantOf(part) === active && rule.owns(utilityOf(part), side) ? i : -1
  ).filter((i) => i >= 0);
  parts[at] = made && active ? `${active}:${made}` : made;
  conflicting.forEach((i) => parts[i] = "");
  return parts.join("").replace(/\s{2,}/g, " ").trim();
}
function inVariant(parts, rule, made, side, variant) {
  const owned = parts.map(
    (part, i) => part.trim() && variantOf(part) === variant && rule.owns(utilityOf(part), side) ? i : -1
  ).filter((i) => i >= 0);
  const [first, ...rest] = owned;
  const token = made && variant ? `${variant}:${made}` : made;
  if (first === void 0) {
    return [parts.join("").trim(), token].filter(Boolean).join(" ");
  }
  parts[first] = token;
  rest.forEach((i) => parts[i] = "");
  return parts.join("").replace(/\s{2,}/g, " ").trim();
}
function added(open3, closing2, attr, made, variant) {
  const token = variant && made ? `${variant}:${made}` : made;
  return token ? `${open3.slice(0, closing2).trimEnd()} ${attr}="${token}"${open3.slice(closing2)}` : open3;
}
var label = (at) => `${at.file}:${at.line}`;
async function classPatch(read3, at, change, rule) {
  if (EMPTY_ARBITRARY.test(change.value)) {
    return { files: [], skipped: [] };
  }
  const text = await read3(at.file);
  const start = text === null ? -1 : offsetOf(text, at);
  const end2 = start < 0 || text[start] !== "<" ? -1 : openTagEnd(text, start);
  if (end2 < 0) {
    return { files: [], skipped: [`${label(at)}: the element is not where the page says`] };
  }
  const source = text;
  const open3 = source.slice(start, end2 + 1);
  const found2 = open3.match(CLASS_ATTR);
  const literal = found2 !== null && found2[3] !== void 0;
  const slot = literal ? null : classSlot(open3);
  if (!literal && !slot && hasInterpolatedClass(open3)) {
    return { files: [], skipped: [`${label(at)}: class is not a literal, not written`] };
  }
  const side = change.side ?? "" /* All */;
  const state = change.state ?? "default" /* Default */;
  const reset = change.value === "" && state !== "default" /* Default */;
  const made = reset ? "" : rule.make(change.value, side);
  if (slot) {
    const current = open3.slice(slot.start, slot.end);
    const rewritten2 = swapped(
      current,
      rule,
      made,
      side,
      change.viewport ?? 0,
      state,
      change.variant
    );
    const text2 = slot.interpolated && rewritten2 ? `${rewritten2} ` : rewritten2;
    if (!safeIn(text2, slot)) {
      return { files: [], skipped: [`${label(at)}: class is not a literal, not written`] };
    }
    const after2 = source.slice(0, start + slot.start) + text2 + source.slice(start + slot.end);
    return after2 === source ? { files: [], skipped: [] } : { files: [{ path: at.file, before: source, after: after2 }], skipped: [] };
  }
  const closing2 = open3.endsWith("/>") ? open3.length - 2 : open3.length - 1;
  const attr = /\.(t|j)sx$/.test(at.file) ? "className" : "class";
  const next = found2 ? open3.replace(
    CLASS_ATTR,
    `$1"${swapped(found2[3] ?? "", rule, made, side, change.viewport ?? 0, state, change.variant)}"`
  ) : added(open3, closing2, attr, made, joined(change.variant, variantOfState(state)));
  const after = source.slice(0, start) + next + source.slice(end2 + 1);
  return { files: after === source ? [] : [{ path: at.file, before: source, after }], skipped: [] };
}
function stylePatch(read3, at, change) {
  if (change.prop === "class" /* Class */) {
    const rule2 = familyRule(change.family ?? "");
    return rule2 ? classPatch(read3, at, change, rule2) : Promise.resolve({
      files: [],
      skipped: [`${label(at)}: unknown class family ${change.family}`]
    });
  }
  const rule = CLASS_RULE[change.prop] ?? (change.family ? familyRule(change.family) : void 0);
  if (!rule) {
    return Promise.resolve({
      files: [],
      skipped: [`${label(at)}: unsupported style property ${change.prop}`]
    });
  }
  return classPatch(read3, at, change, rule);
}
async function removeClassToken(read3, at, token) {
  const trimmed2 = token.trim();
  if (!trimmed2) {
    return { files: [], skipped: [] };
  }
  return classPatch(
    read3,
    at,
    { prop: "class" /* Class */, value: "" },
    { make: () => "", owns: (t) => t === trimmed2 }
  );
}
var CLEAN_COLOUR_NAMED = {
  "#ffffff": "white",
  "#000000": "black",
  "#00000000": "transparent"
};
var SPACE_LENGTH = /^(-?[\d.]+)(px|rem)?$/;
var BORDER_WIDTH_PX = /^(\d+(?:\.\d+)?)px$/;
var BORDER_WIDTH_SCALE = {
  "0": "border-0",
  "0px": "border-0",
  "1px": "border",
  "2px": "border-2",
  "4px": "border-4",
  "8px": "border-8"
};
var FONT_WEIGHT_ALIASES = {
  normal: "400",
  bold: "700"
};
var TEXT_ALIGN_VALUES = /* @__PURE__ */ new Set(["left", "center", "right", "justify", "start", "end"]);
var TEXT_CASE_MAP = {
  uppercase: "uppercase",
  lowercase: "lowercase",
  capitalize: "capitalize",
  none: "normal-case"
};
var FONT_STYLE_MAP = {
  italic: "italic",
  normal: "not-italic"
};
var TEXT_DECORATION_MAP = {
  underline: "underline",
  "line-through": "line-through",
  overline: "overline",
  none: "no-underline"
};
var DISPLAY_MAP = {
  block: "block",
  "inline-block": "inline-block",
  inline: "inline",
  flex: "flex",
  "inline-flex": "inline-flex",
  grid: "grid",
  "inline-grid": "inline-grid",
  contents: "contents",
  "flow-root": "flow-root",
  none: "hidden"
};
var FLEX_DIRECTION_MAP = {
  row: "flex-row",
  column: "flex-col",
  "row-reverse": "flex-row-reverse",
  "column-reverse": "flex-col-reverse"
};
var ALIGN_ITEMS_MAP = {
  "flex-start": "items-start",
  start: "items-start",
  "flex-end": "items-end",
  end: "items-end",
  center: "items-center",
  baseline: "items-baseline",
  stretch: "items-stretch"
};
var JUSTIFY_CONTENT_MAP = {
  "flex-start": "justify-start",
  start: "justify-start",
  "flex-end": "justify-end",
  end: "justify-end",
  center: "justify-center",
  "space-between": "justify-between",
  "space-around": "justify-around",
  "space-evenly": "justify-evenly",
  stretch: "justify-stretch"
};
var FLEX_WRAP_MAP = {
  wrap: "flex-wrap",
  nowrap: "flex-nowrap",
  "wrap-reverse": "flex-wrap-reverse"
};
var SHADOW_PRESET_MAP = {
  none: "shadow-none",
  "0 1px 2px rgba(0, 0, 0, 0.08)": "shadow-sm",
  "0 4px 12px rgba(0, 0, 0, 0.14)": "shadow-md",
  "0 12px 28px rgba(0, 0, 0, 0.22)": "shadow-lg"
};
var LINE_HEIGHT_MAP = {
  "1": "leading-none",
  "1.25": "leading-tight",
  "1.375": "leading-snug",
  "1.5": "leading-normal",
  "1.625": "leading-relaxed",
  "2": "leading-loose"
};
var LETTER_SPACING_MAP = {
  "-0.05em": "tracking-tighter",
  "-0.025em": "tracking-tight",
  "-0.02em": "tracking-tight",
  "0": "tracking-normal",
  "0em": "tracking-normal",
  "0px": "tracking-normal",
  normal: "tracking-normal",
  "0.02em": "tracking-wide",
  "0.025em": "tracking-wide",
  "0.05em": "tracking-wider",
  "0.06em": "tracking-wider",
  "0.1em": "tracking-widest"
};
var LINE_HEIGHT_VALUE = /^[\d.]+(?:px|rem|em|%)?$/;
var LETTER_SPACING_VALUE = /^-?[\d.]+(?:px|rem|em)$/;
function tailwindFontFamilyToken(raw) {
  const lower = raw.trim().toLowerCase();
  if (!lower) return "";
  const first = lower.split(",")[0]?.trim().replace(/^['"]|['"]$/g, "") ?? "";
  if (first === "system-ui" || first === "-apple-system" || first === "sans-serif" || first === "ui-sans-serif") {
    return "font-sans";
  }
  if (first === "georgia" || first === "serif" || first === "ui-serif" || first === "times new roman") {
    return "font-serif";
  }
  if (first === "ui-monospace" || first === "monospace" || first === "jetbrains mono" || first === "fira code" || first === "sfmono-regular") {
    return "font-mono";
  }
  const origFirst = raw.trim().split(",")[0]?.trim().replace(/^['"]|['"]$/g, "") ?? "";
  if (!origFirst || /[[\]{}'"]/.test(origFirst)) return null;
  return `font-['${origFirst.replace(/\s+/g, "_")}']`;
}
var DIRECT_TAILWIND_PROPS = /* @__PURE__ */ new Set([
  "cursor",
  "position",
  "overflow",
  "overflow-x",
  "overflow-y",
  "object-fit",
  "mix-blend-mode",
  "background-clip",
  "min-width",
  "max-width",
  "min-height",
  "max-height",
  "top",
  "right",
  "bottom",
  "left",
  "z-index",
  "order",
  "grid-template-columns",
  "grid-template-rows",
  "border-style"
]);
var SPACING_SIDE_MAP = {
  "padding-top": { prop: "padding" /* Padding */, side: "t" /* Top */ },
  "padding-right": { prop: "padding" /* Padding */, side: "r" /* Right */ },
  "padding-bottom": { prop: "padding" /* Padding */, side: "b" /* Bottom */ },
  "padding-left": { prop: "padding" /* Padding */, side: "l" /* Left */ },
  "padding-inline": { prop: "padding" /* Padding */, side: "x" /* X */ },
  "padding-block": { prop: "padding" /* Padding */, side: "y" /* Y */ },
  "margin-top": { prop: "margin" /* Margin */, side: "t" /* Top */ },
  "margin-right": { prop: "margin" /* Margin */, side: "r" /* Right */ },
  "margin-bottom": { prop: "margin" /* Margin */, side: "b" /* Bottom */ },
  "margin-left": { prop: "margin" /* Margin */, side: "l" /* Left */ },
  "margin-inline": { prop: "margin" /* Margin */, side: "x" /* X */ },
  "margin-block": { prop: "margin" /* Margin */, side: "y" /* Y */ }
};
function tailwindColourToken(raw, theme) {
  const trimmed2 = raw.trim().toLowerCase();
  if (trimmed2 === "currentcolor") return "current";
  const hex = colourOf(raw);
  if (!hex) return null;
  if (hex === "#00000000") return "transparent";
  const themed = theme.colours.get(hex);
  if (themed) return themed;
  if (CLEAN_COLOUR_NAMED[hex]) return CLEAN_COLOUR_NAMED[hex];
  return `[${hex}]`;
}
function tailwindSpacingToken(raw, theme, allowAuto = false) {
  const trimmed2 = raw.trim().toLowerCase();
  if (allowAuto && trimmed2 === "auto") return "auto";
  const match8 = SPACE_LENGTH.exec(trimmed2);
  if (!match8) return null;
  const rawNum = Number(match8[1]);
  if (!Number.isFinite(rawNum)) return null;
  const negative = rawNum < 0;
  const absNum = Math.abs(rawNum);
  const unit = match8[2];
  const px = unit === "rem" ? absNum * (theme.spacingPx * 4) : absNum;
  const sign = negative && px > 0 ? "-" : "";
  if (px === 0) return "0";
  if (px === 1 && theme.spacingPx === 4) return `${sign}px`;
  const step2 = px / theme.spacingPx;
  if (theme.spacingPx === 4 && SPACING_STEPS.includes(step2)) {
    return `${sign}${step2}`;
  }
  if (Number.isInteger(step2)) {
    return `${sign}${step2}`;
  }
  return `${sign}[${absNum}${unit ?? "px"}]`;
}
function tailwindOpacityToken(raw) {
  const trimmed2 = raw.trim();
  let pct;
  if (trimmed2.endsWith("%")) {
    const n = Number(trimmed2.slice(0, -1));
    if (!Number.isFinite(n) || n < 0 || n > 100) return null;
    pct = Math.round(n);
  } else {
    const n = Number(trimmed2);
    if (!Number.isFinite(n) || n < 0 || n > 1) return null;
    pct = Math.round(n * 100);
  }
  return pct % 5 === 0 ? `opacity-${pct}` : `opacity-[${Number((pct / 100).toFixed(2))}]`;
}
function cssPropertyToLiveChanges(rawProp, rawValue, theme) {
  const prop = rawProp.trim().toLowerCase();
  const value3 = rawValue.trim();
  if (!value3) {
    if (prop === "font-family") {
      return [{ prop: "class" /* Class */, family: "font-family" /* FontFamily */, value: "" }];
    }
    if (prop === "line-height") {
      return [{ prop: "class" /* Class */, family: "leading" /* Leading */, value: "" }];
    }
    if (prop === "letter-spacing") {
      return [{ prop: "class" /* Class */, family: "tracking" /* Tracking */, value: "" }];
    }
    if (prop === "display") {
      return [{ prop: "class" /* Class */, family: "hidden" /* Hidden */, value: "" }];
    }
    if (prop === "box-shadow") {
      return [{ prop: "class" /* Class */, family: "shadow" /* Shadow */, value: "" }];
    }
    if (prop === "position" || prop === "overflow") {
      return [{ prop: "class" /* Class */, family: arbitraryFamily(prop), value: "" }];
    }
    return null;
  }
  if (prop === "padding" || prop === "margin") {
    const liveProp = prop === "padding" ? "padding" /* Padding */ : "margin" /* Margin */;
    const allowAuto = prop === "margin";
    const parts = value3.split(/\s+/).filter(Boolean);
    if (parts.length === 1) {
      const tok = tailwindSpacingToken(parts[0], theme, allowAuto);
      return tok ? [{ prop: liveProp, side: "" /* All */, value: tok }] : null;
    }
    if (parts.length === 2) {
      const yTok = tailwindSpacingToken(parts[0], theme, allowAuto);
      const xTok = tailwindSpacingToken(parts[1], theme, allowAuto);
      return yTok && xTok ? [
        { prop: liveProp, side: "y" /* Y */, value: yTok },
        { prop: liveProp, side: "x" /* X */, value: xTok }
      ] : null;
    }
    if (parts.length === 4) {
      const sides = ["t" /* Top */, "r" /* Right */, "b" /* Bottom */, "l" /* Left */];
      const tokens = parts.map((p) => tailwindSpacingToken(p, theme, allowAuto));
      if (tokens.some((t) => t === null)) return null;
      return sides.map((side, i) => ({ prop: liveProp, side, value: tokens[i] }));
    }
    return null;
  }
  const sideSpacing = SPACING_SIDE_MAP[prop];
  if (sideSpacing) {
    const tok = tailwindSpacingToken(value3, theme, sideSpacing.prop === "margin" /* Margin */);
    return tok ? [{ prop: sideSpacing.prop, side: sideSpacing.side, value: tok }] : null;
  }
  if (prop === "gap") {
    const parts = value3.split(/\s+/).filter(Boolean);
    if (parts.length === 1) {
      const tok = tailwindSpacingToken(parts[0], theme);
      return tok ? [{ prop: "gap" /* Gap */, side: "" /* All */, value: tok }] : null;
    }
    if (parts.length === 2) {
      const yTok = tailwindSpacingToken(parts[0], theme);
      const xTok = tailwindSpacingToken(parts[1], theme);
      return yTok && xTok ? [
        { prop: "gap" /* Gap */, side: "y" /* Y */, value: yTok },
        { prop: "gap" /* Gap */, side: "x" /* X */, value: xTok }
      ] : null;
    }
    return null;
  }
  if (prop === "row-gap" || prop === "column-gap") {
    const tok = tailwindSpacingToken(value3, theme);
    return tok ? [{ prop: "gap" /* Gap */, side: prop === "row-gap" ? "y" /* Y */ : "x" /* X */, value: tok }] : null;
  }
  if (prop === "font-size") {
    return [{ prop: "fontSize" /* FontSize */, value: tokenFor("fontSize" /* FontSize */, value3, theme) }];
  }
  if (prop === "font-weight") {
    const normalized = FONT_WEIGHT_ALIASES[value3.toLowerCase()] ?? value3;
    return [{ prop: "fontWeight" /* FontWeight */, value: tokenFor("fontWeight" /* FontWeight */, normalized, theme) }];
  }
  if (prop === "font-family") {
    const tok = tailwindFontFamilyToken(value3);
    return tok !== null ? [{ prop: "class" /* Class */, family: "font-family" /* FontFamily */, value: tok }] : null;
  }
  if (prop === "line-height") {
    const lower = value3.toLowerCase();
    const mapped = LINE_HEIGHT_MAP[lower];
    if (mapped) {
      return [{ prop: "class" /* Class */, family: "leading" /* Leading */, value: mapped }];
    }
    return LINE_HEIGHT_VALUE.test(lower) ? [{ prop: "class" /* Class */, family: "leading" /* Leading */, value: `leading-[${lower}]` }] : null;
  }
  if (prop === "letter-spacing") {
    const lower = value3.toLowerCase();
    const mapped = LETTER_SPACING_MAP[lower];
    if (mapped) {
      return [{ prop: "class" /* Class */, family: "tracking" /* Tracking */, value: mapped }];
    }
    return LETTER_SPACING_VALUE.test(lower) ? [{ prop: "class" /* Class */, family: "tracking" /* Tracking */, value: `tracking-[${lower}]` }] : null;
  }
  if (prop === "color") {
    const tok = tailwindColourToken(value3, theme);
    return tok ? [{ prop: "color" /* Color */, value: tok }] : null;
  }
  if (prop === "background-color") {
    const tok = tailwindColourToken(value3, theme);
    return tok ? [{ prop: "fill" /* Fill */, value: tok }] : null;
  }
  if (prop === "border-radius") {
    return [{ prop: "radius" /* Radius */, value: tokenFor("radius" /* Radius */, value3, theme) }];
  }
  if (prop === "opacity") {
    const tok = tailwindOpacityToken(value3);
    return tok ? [{ prop: "class" /* Class */, family: "opacity" /* Opacity */, value: tok }] : null;
  }
  if (prop === "text-align") {
    const lower = value3.toLowerCase();
    return TEXT_ALIGN_VALUES.has(lower) ? [{ prop: "class" /* Class */, family: "text-align" /* TextAlign */, value: `text-${lower}` }] : null;
  }
  if (prop === "text-transform") {
    const tok = TEXT_CASE_MAP[value3.toLowerCase()];
    return tok ? [{ prop: "class" /* Class */, family: "case" /* Case */, value: tok }] : null;
  }
  if (prop === "font-style") {
    const tok = FONT_STYLE_MAP[value3.toLowerCase()];
    return tok ? [{ prop: "class" /* Class */, family: "italic" /* Italic */, value: tok }] : null;
  }
  if (prop === "text-decoration" || prop === "text-decoration-line") {
    const tok = TEXT_DECORATION_MAP[value3.toLowerCase()];
    return tok ? [{ prop: "class" /* Class */, family: "decoration" /* Decoration */, value: tok }] : null;
  }
  if (prop === "display") {
    const tok = DISPLAY_MAP[value3.toLowerCase()];
    return tok ? [{ prop: "class" /* Class */, family: "display" /* Display */, value: tok }] : null;
  }
  if (prop === "flex-direction") {
    const tok = FLEX_DIRECTION_MAP[value3.toLowerCase()];
    return tok ? [{ prop: "class" /* Class */, family: "direction" /* Direction */, value: tok }] : null;
  }
  if (prop === "align-items") {
    const tok = ALIGN_ITEMS_MAP[value3.toLowerCase()];
    return tok ? [{ prop: "class" /* Class */, family: "items" /* Items */, value: tok }] : null;
  }
  if (prop === "justify-content") {
    const tok = JUSTIFY_CONTENT_MAP[value3.toLowerCase()];
    return tok ? [{ prop: "class" /* Class */, family: "justify" /* Justify */, value: tok }] : null;
  }
  if (prop === "flex-wrap") {
    const tok = FLEX_WRAP_MAP[value3.toLowerCase()];
    return tok ? [{ prop: "class" /* Class */, family: "wrap" /* Wrap */, value: tok }] : null;
  }
  if (prop === "width" || prop === "height") {
    const tok = tailwindToken(prop, value3);
    return tok ? [
      {
        prop: "class" /* Class */,
        family: prop === "width" ? "width" /* Width */ : "height" /* Height */,
        value: tok
      }
    ] : null;
  }
  if (prop === "border-width") {
    const lower = value3.toLowerCase();
    const scaled = BORDER_WIDTH_SCALE[lower];
    if (scaled) {
      return [{ prop: "class" /* Class */, family: "border" /* Border */, value: scaled }];
    }
    const pxMatch = BORDER_WIDTH_PX.exec(lower);
    return pxMatch ? [{ prop: "class" /* Class */, family: "border" /* Border */, value: `border-[${lower}]` }] : null;
  }
  if (prop === "border-color" || prop === "outline-color") {
    const tok = tailwindColourToken(value3, theme);
    if (!tok) return null;
    const prefix = prop === "border-color" ? "border" : "outline";
    return [{ prop: "class" /* Class */, family: arbitraryFamily(prop), value: `${prefix}-${tok}` }];
  }
  if (prop === "box-shadow") {
    const normalized = value3.replace(/\s+/g, " ");
    const preset = SHADOW_PRESET_MAP[normalized.toLowerCase()];
    if (preset) {
      return [{ prop: "class" /* Class */, family: "shadow" /* Shadow */, value: preset }];
    }
    return null;
  }
  if (DIRECT_TAILWIND_PROPS.has(prop)) {
    const tok = tailwindToken(prop, value3);
    if (!tok || tok.startsWith("[")) return null;
    return [{ prop: "class" /* Class */, family: arbitraryFamily(prop), value: tok }];
  }
  return null;
}
function cssToTailwindChanges(css, theme) {
  const normalizedCss = {};
  const sourcePropMap = {};
  for (const [rawKey, val] of Object.entries(css)) {
    const key = rawKey.trim().toLowerCase();
    normalizedCss[key] = val;
    sourcePropMap[key] = [rawKey];
  }
  const collapsedPairs = [
    ["padding-left", "padding-right", "padding-inline"],
    ["padding-top", "padding-bottom", "padding-block"],
    ["margin-left", "margin-right", "margin-inline"],
    ["margin-top", "margin-bottom", "margin-block"]
  ];
  for (const [a, b, axis] of collapsedPairs) {
    if (normalizedCss[a] !== void 0 && normalizedCss[b] !== void 0 && normalizedCss[a] === normalizedCss[b] && normalizedCss[axis] === void 0) {
      normalizedCss[axis] = normalizedCss[a];
      sourcePropMap[axis] = [...sourcePropMap[a] ?? [a], ...sourcePropMap[b] ?? [b]];
      delete normalizedCss[a];
      delete normalizedCss[b];
    }
  }
  const entries = [];
  const remainingCss = {};
  for (const [prop, value3] of Object.entries(normalizedCss)) {
    const sourceProps = sourcePropMap[prop] ?? [prop];
    const changes = cssPropertyToLiveChanges(prop, value3, theme);
    if (changes && changes.length > 0) {
      entries.push({ prop, sourceProps, rawValue: value3, changes });
    } else {
      for (const sp of sourceProps) {
        remainingCss[sp] = value3;
      }
    }
  }
  return { entries, remainingCss };
}
async function stylePatchCss(read3, at, css, options) {
  const original = await read3(at.file);
  if (original === null) {
    return {
      files: [],
      skipped: [`${label(at)}: the element is not where the page says`],
      patchedProps: [],
      remainingCss: { ...css }
    };
  }
  const theme = options?.theme ?? await liveTheme(read3);
  const plan = cssToTailwindChanges(css, theme);
  const remainingCss = { ...plan.remainingCss };
  const patchedProps = [];
  const skipped = [];
  let current = original;
  for (const entry of plan.entries) {
    let working = current;
    let entryFailed = false;
    for (const change of entry.changes) {
      const stepRead = async (file) => file === at.file ? working : read3(file);
      const res = await stylePatch(stepRead, at, change);
      if (res.skipped.length > 0) {
        skipped.push(...res.skipped);
        entryFailed = true;
        break;
      }
      if (res.files.length > 0) {
        working = res.files[0].after;
      }
    }
    if (entryFailed) {
      for (const sp of entry.sourceProps) {
        remainingCss[sp] = entry.rawValue;
      }
    } else {
      current = working;
      patchedProps.push(...entry.sourceProps);
    }
  }
  return {
    files: current === original ? [] : [{ path: at.file, before: original, after: current }],
    skipped,
    patchedProps,
    remainingCss
  };
}

// src/core/live-edit/data-source.ts
var FIRST_NAME = /^\{\s*(?:[#:@][a-z]+\s+)?([A-Za-z_$][\w$]*)/;
var MODULE_EXTENSIONS = [
  "",
  ".ts",
  ".js",
  ".svelte.ts",
  ".svelte.js",
  "/index.ts",
  "/index.js"
];
var CONSTANT_NAME = /^\{\{?\s*([A-Za-z_$][\w$]*)\s*\}?\}$/;
var MEMBER_NAME = /^\{\{?\s*([A-Za-z_$][\w$]*)\.([A-Za-z_$][\w$]*)\s*\}?\}$/;
var objectDeclaration = (name) => new RegExp(`\\b(?:const|let|var)\\s+${name}\\s*(?::[^=]+)?=\\s*\\{`);
var entryLiteral = (key) => new RegExp(`(?:^|[,{\\s])${key}\\s*:\\s*(['"\`])((?:\\\\.|(?!\\1)[^\\\\])*)\\1`);
var literalDeclaration = (name) => new RegExp(
  `\\b(?:const|let|var)\\s+${name}\\s*(?::[^=]+)?=\\s*(['"\`])((?:\\\\.|(?!\\1)[^\\\\])*)\\1\\s*(?:as const)?\\s*[;\\n]`
);
var declaration = (name) => new RegExp(`\\b(?:const|let|var|function)\\s+(${name})\\b`);
var importOf = (name) => new RegExp(`import\\s*\\{[^}]*\\b${name}\\b[^}]*\\}\\s*from\\s*['"](\\.{1,2}/[^'"]+)['"]`);
var dirOf = (file) => file.slice(0, file.lastIndexOf("/") + 1);
var nameOf = (file) => file.slice(file.lastIndexOf("/") + 1);
function joined2(dir, relative) {
  const parts = dir.split("/").filter(Boolean);
  for (const piece of relative.split("/")) {
    if (piece === "..") {
      parts.pop();
      continue;
    }
    if (piece !== ".") {
      parts.push(piece);
    }
  }
  return parts.join("/");
}
function declaredIn(text, file, name) {
  const found2 = declaration(name).exec(text);
  if (!found2) {
    return null;
  }
  const offset2 = found2.index + found2[0].length - name.length;
  const lines = text.slice(0, offset2).split("\n");
  return { file, line: lines.length, col: lines[lines.length - 1].length + 1 };
}
async function importedFrom(read3, file, text, name) {
  const from = text.match(importOf(name));
  if (!from) {
    return null;
  }
  const base = joined2(dirOf(file), from[1]);
  for (const extension of MODULE_EXTENSIONS) {
    const target = base + extension;
    const body = await read3(target);
    if (body !== null) {
      return declaredIn(body, target, name);
    }
  }
  return null;
}
async function dataSource(read3, file, text, expression) {
  const name = expression.match(FIRST_NAME)?.[1];
  if (!name) {
    return null;
  }
  const at = declaredIn(text, file, name) ?? await importedFrom(read3, file, text, name);
  return at ? { name, at } : null;
}
var dataReason = (data) => `This text comes from data: \`${data.name}\` (${nameOf(data.at.file)}:${data.at.line}).`;
function literalIn2(text, path, name) {
  const found2 = literalDeclaration(name).exec(text);
  if (!found2 || found2[1] === "`" && found2[2].includes("${")) {
    return null;
  }
  const start = found2.index + found2[0].indexOf(found2[1]) + 1;
  return { path, text, start, end: start + found2[2].length, quote: found2[1], value: found2[2] };
}
function closing(text, open3) {
  let depth = 0;
  for (let i = open3; i < text.length; i++) {
    depth += text[i] === "{" ? 1 : text[i] === "}" ? -1 : 0;
    if (depth === 0) {
      return i;
    }
  }
  return -1;
}
function entryIn(text, path, name, key) {
  const head2 = objectDeclaration(name).exec(text);
  if (!head2) {
    return null;
  }
  const open3 = head2.index + head2[0].length - 1;
  const body = text.slice(open3, closing(text, open3) + 1);
  const found2 = entryLiteral(key).exec(body);
  if (!found2 || found2[1] === "`" && found2[2].includes("${")) {
    return null;
  }
  const start = open3 + found2.index + found2[0].lastIndexOf(found2[1], found2[0].length - found2[2].length - 2) + 1;
  return { path, text, start, end: start + found2[2].length, quote: found2[1], value: found2[2] };
}
async function resolved(read3, file, text, name, find) {
  const own = find(text, file);
  if (own) {
    return own;
  }
  const from = text.match(importOf(name));
  if (!from) {
    return null;
  }
  const base = joined2(dirOf(file), from[1]);
  for (const extension of MODULE_EXTENSIONS) {
    const body = await read3(base + extension);
    if (body !== null) {
      return find(body, base + extension);
    }
  }
  return null;
}
async function stringLiteral(read3, file, text, expression) {
  const member = expression.match(MEMBER_NAME);
  if (member && !member[1].includes("$")) {
    return resolved(
      read3,
      file,
      text,
      member[1],
      (body, path) => entryIn(body, path, member[1], member[2])
    );
  }
  const name = expression.match(CONSTANT_NAME)?.[1];
  if (!name || name.includes("$")) {
    return null;
  }
  const own = literalIn2(text, file, name);
  if (own) {
    return own;
  }
  const from = text.match(importOf(name));
  if (!from) {
    return null;
  }
  const base = joined2(dirOf(file), from[1]);
  for (const extension of MODULE_EXTENSIONS) {
    const body = await read3(base + extension);
    if (body !== null) {
      return literalIn2(body, base + extension, name);
    }
  }
  return null;
}

// src/core/live-edit/move-node.ts
var Place = {
  Before: "before",
  After: "after",
  Inside: "inside"
};
var TAG_AT = /^<([a-zA-Z][\w.:-]*)/;
var TAG = /<(\/?)([a-zA-Z][\w.:-]*)/g;
var HIDDEN_BLOCK = /<(script|style)\b[\s\S]*?<\/\1>/g;
var EACH_OPEN = /\{#each\b/g;
var EACH_CLOSE = /\{\/each\}/g;
var MAP_CALL = /\.map\(/g;
var hiddenOut = (text) => text.replace(HIDDEN_BLOCK, (block) => block.replace(/[^\n]/g, " "));
function spanOf(text, start) {
  const name = text.slice(start).match(TAG_AT)?.[1];
  const openEnd = name ? openTagEnd(text, start) : -1;
  if (!name || openEnd < 0) {
    return null;
  }
  if (text[openEnd - 1] === "/") {
    return { start, end: openEnd + 1 };
  }
  const same = new RegExp(`<(/?)${name.replace(/[.]/g, "\\.")}(?=[\\s/>])`, "g");
  same.lastIndex = openEnd + 1;
  let depth = 1;
  for (let m = same.exec(text); m; m = same.exec(text)) {
    const tagEnd = openTagEnd(text, m.index);
    const selfClosing = !m[1] && text[tagEnd - 1] === "/";
    depth += m[1] ? -1 : selfClosing ? 0 : 1;
    if (depth === 0) {
      return { start, end: tagEnd + 1 };
    }
  }
  return null;
}
function parentOf(text, start) {
  const stack = [];
  TAG.lastIndex = 0;
  for (let m = TAG.exec(text); m && m.index < start; m = TAG.exec(text)) {
    if (m[1]) {
      stack.pop();
      continue;
    }
    const end2 = openTagEnd(text, m.index);
    if (end2 > 0 && text[end2 - 1] !== "/") {
      stack.push(m.index);
    }
  }
  return stack.at(-1) ?? -1;
}
var unclosedMap = (between2) => [...between2.matchAll(MAP_CALL)].some((call) => {
  const rest = between2.slice(call.index + call[0].length);
  return [...rest].reduce((depth, ch) => depth + (ch === "(" ? 1 : ch === ")" ? -1 : 0), 1) > 0;
});
function repeated(text, parent, start) {
  const between2 = text.slice(parent, start);
  const opened = (between2.match(EACH_OPEN)?.length ?? 0) - (between2.match(EACH_CLOSE)?.length ?? 0);
  if (opened > 0) {
    return "the element is rendered by an {#each} block: reorder the data instead, or use CSS order";
  }
  return unclosedMap(between2) ? "the element is rendered by .map(): reorder the data instead, or use CSS order" : null;
}
function lineSpan(text, span) {
  const lineStart = text.lastIndexOf("\n", span.start - 1) + 1;
  const lineEnd = text.indexOf("\n", span.end);
  const whole = !text.slice(lineStart, span.start).trim() && !text.slice(span.end, lineEnd < 0 ? text.length : lineEnd).trim();
  return whole ? { start: lineStart, end: lineEnd < 0 ? text.length : lineEnd + 1 } : span;
}
function findEnclosingExpression(text, parent, span) {
  const rangeStart = parent >= 0 ? openTagEnd(text, parent) + 1 : 0;
  const braceStack = [];
  let quote = null;
  for (let i = rangeStart; i < span.start; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === "\\") {
        i++;
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === "'" || ch === '"' || ch === "`") {
      quote = ch;
    } else if (ch === "{") {
      braceStack.push(i);
    } else if (ch === "}") {
      braceStack.pop();
    }
  }
  const exprStart = braceStack[0];
  if (exprStart === void 0) return null;
  let depth = 0;
  quote = null;
  for (let i = exprStart; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === "\\") {
        i++;
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === "'" || ch === '"' || ch === "`") {
      quote = ch;
    } else if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) {
        return { exprStart, exprEnd: i };
      }
    }
  }
  return null;
}
function resolveMovableSpan(text, parent, span) {
  const expr = findEnclosingExpression(text, parent, span);
  if (!expr) {
    return { ok: true, span };
  }
  let before = text.slice(expr.exprStart + 1, span.start).trim();
  let after = text.slice(span.end, expr.exprEnd).trim();
  while (before.endsWith("(") && after.startsWith(")")) {
    before = before.slice(0, -1).trim();
    after = after.slice(1).trim();
  }
  if (after === "" && /(?:&&|\|\||\?\?)$/.test(before)) {
    return { ok: true, span: { start: expr.exprStart, end: expr.exprEnd + 1 } };
  }
  return {
    ok: false,
    reason: "Element is inside a conditional expression: style freely here, or ask AI to change structure"
  };
}
async function moveNode(read3, from, to, place) {
  const source = await read3(from.file);
  if (source === null || from.file !== to.file) {
    return { ok: false, reason: "both elements must be in the same file" };
  }
  const text = hiddenOut(source);
  const rawMoving = spanOf(text, offsetOf(text, from));
  const rawTarget = spanOf(text, offsetOf(text, to));
  if (!rawMoving || !rawTarget) {
    return { ok: false, reason: `${from.file}: the elements are not where the page says` };
  }
  const parent = parentOf(text, rawMoving.start);
  if (parent !== parentOf(text, rawTarget.start)) {
    return { ok: false, reason: "only siblings in the same parent can be reordered" };
  }
  const why = repeated(text, parent, rawMoving.start) ?? repeated(text, parent, rawTarget.start);
  if (why) {
    return { ok: false, reason: why, at: from };
  }
  const moving = resolveMovableSpan(text, parent, rawMoving);
  if (!moving.ok) {
    return { ok: false, reason: moving.reason, at: from };
  }
  const target = resolveMovableSpan(text, parent, rawTarget);
  if (!target.ok) {
    return { ok: false, reason: target.reason, at: to };
  }
  const cut = lineSpan(source, moving.span);
  const piece = source.slice(cut.start, cut.end);
  const without = source.slice(0, cut.start) + source.slice(cut.end);
  const shift = (offset2) => offset2 > cut.start ? offset2 - (cut.end - cut.start) : offset2;
  const anchor = lineSpan(source, target.span);
  const insertAt = shift(place === Place.Before ? anchor.start : anchor.end);
  const after = without.slice(0, insertAt) + piece + without.slice(insertAt);
  return { ok: true, change: { path: from.file, before: source, after } };
}
function collectDirectSiblings(text, parent) {
  const rangeStart = parent >= 0 ? openTagEnd(text, parent) + 1 : 0;
  const parentSpan = parent >= 0 ? spanOf(text, parent) : null;
  const rangeEnd = parentSpan ? parentSpan.end : text.length;
  const siblings = [];
  const scan = new RegExp(TAG.source, "g");
  scan.lastIndex = rangeStart;
  for (let m = scan.exec(text); m && m.index < rangeEnd; m = scan.exec(text)) {
    if (m[1]) continue;
    const child = spanOf(text, m.index);
    if (!child) continue;
    if (parentOf(text, child.start) === parent) {
      siblings.push(child);
      scan.lastIndex = child.end;
    }
  }
  return siblings;
}
async function reorderSibling(read3, at, direction) {
  const source = await read3(at.file);
  if (source === null) {
    return { ok: false, reason: `${at.file}: cannot read the file` };
  }
  const text = hiddenOut(source);
  const rawMoving = spanOf(text, offsetOf(text, at));
  if (!rawMoving) {
    return { ok: false, reason: `${at.file}: the element is not where the page says` };
  }
  const parent = parentOf(text, rawMoving.start);
  const why = repeated(text, parent, rawMoving.start);
  if (why) {
    return { ok: false, reason: why, at };
  }
  const siblings = collectDirectSiblings(text, parent);
  const idx = siblings.findIndex((s) => s.start === rawMoving.start);
  const targetIdx = direction === "up" ? idx - 1 : idx + 1;
  const rawTarget = targetIdx >= 0 && targetIdx < siblings.length ? siblings[targetIdx] : void 0;
  if (idx < 0 || !rawTarget) {
    return {
      ok: false,
      reason: direction === "up" ? "Element is already first among siblings" : "Element is already last among siblings"
    };
  }
  const targetWhy = repeated(text, parent, rawTarget.start);
  if (targetWhy) {
    return { ok: false, reason: targetWhy, at };
  }
  const moving = resolveMovableSpan(text, parent, rawMoving);
  if (!moving.ok) {
    return { ok: false, reason: moving.reason, at };
  }
  const target = resolveMovableSpan(text, parent, rawTarget);
  if (!target.ok) {
    return { ok: false, reason: target.reason, at };
  }
  const cut = lineSpan(source, moving.span);
  const piece = source.slice(cut.start, cut.end);
  const without = source.slice(0, cut.start) + source.slice(cut.end);
  const shift = (offset2) => offset2 > cut.start ? offset2 - (cut.end - cut.start) : offset2;
  const anchor = lineSpan(source, target.span);
  const insertAt = shift(direction === "up" ? anchor.start : anchor.end);
  const after = without.slice(0, insertAt) + piece + without.slice(insertAt);
  return { ok: true, change: { path: at.file, before: source, after } };
}
async function reorderSiblingToIndex(read3, at, toIndex, fromIndex) {
  const source = await read3(at.file);
  if (source === null) {
    return { ok: false, reason: `${at.file}: cannot read the file` };
  }
  const text = hiddenOut(source);
  const rawMoving = spanOf(text, offsetOf(text, at));
  if (!rawMoving) {
    return { ok: false, reason: `${at.file}: the element is not where the page says` };
  }
  const parent = parentOf(text, rawMoving.start);
  const why = repeated(text, parent, rawMoving.start);
  if (why) {
    return { ok: false, reason: why, at };
  }
  const siblings = collectDirectSiblings(text, parent);
  const idx = siblings.findIndex((s) => s.start === rawMoving.start);
  if (idx < 0) {
    return { ok: false, reason: `${at.file}: could not locate sibling list` };
  }
  const resolvedToIdx = fromIndex !== void 0 && idx !== fromIndex ? idx + (toIndex - fromIndex) : toIndex;
  if (resolvedToIdx < 0 || resolvedToIdx >= siblings.length) {
    const parentSpan = parent >= 0 ? spanOf(text, parent) : null;
    const parentBody = parent >= 0 && parentSpan ? text.slice(openTagEnd(text, parent) + 1, parentSpan.end) : "";
    if (MAP_CALL.test(parentBody) || EACH_OPEN.test(parentBody)) {
      return {
        ok: false,
        reason: "the element is rendered by .map(): reorder the data instead, or use CSS order",
        at
      };
    }
    return { ok: false, reason: "Target sibling index is out of range" };
  }
  if (resolvedToIdx === idx) {
    return { ok: false, reason: "Element is already at that position" };
  }
  const rawTarget = siblings[resolvedToIdx];
  const targetWhy = repeated(text, parent, rawTarget.start);
  if (targetWhy) {
    return { ok: false, reason: targetWhy, at };
  }
  const moving = resolveMovableSpan(text, parent, rawMoving);
  if (!moving.ok) {
    return { ok: false, reason: moving.reason, at };
  }
  const target = resolveMovableSpan(text, parent, rawTarget);
  if (!target.ok) {
    return { ok: false, reason: target.reason, at };
  }
  const cut = lineSpan(source, moving.span);
  const piece = source.slice(cut.start, cut.end);
  const without = source.slice(0, cut.start) + source.slice(cut.end);
  const shift = (offset2) => offset2 > cut.start ? offset2 - (cut.end - cut.start) : offset2;
  const anchor = lineSpan(source, target.span);
  const insertAt = shift(resolvedToIdx < idx ? anchor.start : anchor.end);
  const after = without.slice(0, insertAt) + piece + without.slice(insertAt);
  return { ok: true, change: { path: at.file, before: source, after } };
}
function indentMultiline(raw, indent) {
  return raw.trim().split("\n").map((line) => `${indent}${line}`).join("\n");
}
async function insertSnippetAt(read3, at, snippet, place = Place.After) {
  const source = await read3(at.file);
  if (source === null) {
    return { ok: false, reason: `${at.file}: cannot read the file` };
  }
  const text = hiddenOut(source);
  const rawTarget = spanOf(text, offsetOf(text, at));
  if (!rawTarget) {
    return { ok: false, reason: `${at.file}: target element is not where the page says` };
  }
  const parent = parentOf(text, rawTarget.start);
  const why = parent >= 0 ? repeated(text, parent, rawTarget.start) : null;
  if (why) {
    return { ok: false, reason: why, at };
  }
  const lineStart = source.lastIndexOf("\n", rawTarget.start - 1) + 1;
  const baseIndent = source.slice(lineStart, rawTarget.start).match(/^[ \t]*/)?.[0] ?? "";
  if (place === Place.Inside) {
    const openEnd = openTagEnd(text, rawTarget.start);
    const selfClosing = openEnd >= 0 && text[openEnd - 1] === "/";
    if (openEnd >= 0 && !selfClosing) {
      const closeIdx = text.lastIndexOf("</", rawTarget.end - 1);
      if (closeIdx > openEnd) {
        const childIndent = `${baseIndent}  `;
        const formatted2 = indentMultiline(snippet, childIndent);
        const closeLineStart = source.lastIndexOf("\n", closeIdx - 1) + 1;
        const insertAt = source.slice(closeLineStart, closeIdx).trim() === "" ? closeLineStart : closeIdx;
        const piece2 = insertAt === closeLineStart ? `${formatted2}
` : `
${formatted2}
${baseIndent}`;
        const after2 = source.slice(0, insertAt) + piece2 + source.slice(insertAt);
        return { ok: true, change: { path: at.file, before: source, after: after2 } };
      }
    }
  }
  const target = parent >= 0 ? resolveMovableSpan(text, parent, rawTarget) : { ok: true, span: rawTarget };
  if (!target.ok) {
    return { ok: false, reason: target.reason, at };
  }
  const anchor = lineSpan(source, target.span);
  const formatted = indentMultiline(snippet, baseIndent);
  if (place === Place.Before) {
    const piece2 = `${formatted}
`;
    const after2 = source.slice(0, anchor.start) + piece2 + source.slice(anchor.start);
    return { ok: true, change: { path: at.file, before: source, after: after2 } };
  }
  const endsWithNewline = anchor.end > 0 && source[anchor.end - 1] === "\n";
  const piece = endsWithNewline ? `${formatted}
` : `
${formatted}`;
  const after = source.slice(0, anchor.end) + piece + source.slice(anchor.end);
  return { ok: true, change: { path: at.file, before: source, after } };
}

// src/core/live-edit/loop-array.ts
var OPENERS2 = "([{";
var CLOSERS = ")]}";
var QUOTES2 = "\"'`";
var PLAIN_NAME = /^[A-Za-z_$][\w$]*$/;
var V_FOR = /\sv-for="\s*\(?\s*([^"]*?)\s*\)?\s+(?:in|of)\s+([^"]+?)\s*"/;
var EACH = /\{#each\s+|\{\/each\}/g;
var AS = /\s+as\s+/g;
var EACH_KEY = /^\s*(?:,\s*[A-Za-z_$][\w$]*)?\s*\(([^)]*)\)/;
var MAP = /\.map\(/g;
var MAP_PARAMETER = /^\s*\(?\s*/;
var IDENTIFIER = /^[A-Za-z_$][\w$]*/;
var COMMENT = /\/\/[^\n]*|\/\*[\s\S]*?\*\//g;
var EXPRESSION_CHARACTER = /[\w$.?!]/;
var WRAPPERS = "(?:(?:\\$state(?:\\.raw)?|ref|shallowRef|reactive)\\()?";
var ALIASES = { "$lib/": "src/lib/", "@/": "src/", "~/": "src/" };
var NO_LOOP = "the element is not rendered by a loop in this file: move it in the markup";
var NESTED_LOOPS = "the element sits in nested loops: edit the data source by hand";
var EXPRESSION_REFUSALS = [
  { applies: /^$/, reason: () => "the loop runs over an expression, not a plain array" },
  {
    applies: /\(/,
    reason: (expression) => `the loop runs over \`${expression}\`, a function call or chain, not an array literal`
  },
  {
    applies: /./,
    reason: (expression) => `the loop reads \`${expression}\`, a property, not an array literal`
  }
];
var notDeclared = (name) => `\`${name}\` is not an array literal in this file or in a file it imports (props, fetched data or a store): change the order in the data source`;
var notLiteral = (name) => `\`${name}\` is built by an expression, not an array literal: change the order in the data source`;
var spreads = (name) => `\`${name}\` spreads other arrays: change the source arrays instead`;
var escaped = (name) => name.replace(/\$/g, "\\$&");
function patternAt(text, from) {
  if (!"{[".includes(text[from] ?? "")) {
    return text.slice(from).match(IDENTIFIER)?.[0] ?? "";
  }
  let depth = 0;
  for (let i = from; i < text.length; i++) {
    depth += OPENERS2.includes(text[i]) ? 1 : CLOSERS.includes(text[i]) ? -1 : 0;
    if (depth === 0) {
      return text.slice(from, i + 1);
    }
  }
  return "";
}
function eachHeads(text, until) {
  const open3 = [];
  EACH.lastIndex = 0;
  for (let m = EACH.exec(text); m && m.index < until; m = EACH.exec(text)) {
    if (m[0] === "{/each}") {
      open3.pop();
      continue;
    }
    AS.lastIndex = EACH.lastIndex;
    const as3 = AS.exec(text);
    if (as3) {
      const item = patternAt(text, AS.lastIndex);
      const key = text.slice(AS.lastIndex + item.length).match(EACH_KEY)?.[1];
      open3.push({
        at: m.index,
        expression: text.slice(EACH.lastIndex, as3.index).trim(),
        item,
        key: key?.trim()
      });
    }
  }
  return open3;
}
function expressionBefore(text, end2) {
  let i = end2 - 1;
  while (i >= 0) {
    if (text[i] === ")") {
      let depth = 0;
      for (; i >= 0; i--) {
        depth += text[i] === ")" ? 1 : text[i] === "(" ? -1 : 0;
        if (depth === 0) {
          break;
        }
      }
      i--;
      continue;
    }
    if (!EXPRESSION_CHARACTER.test(text[i])) {
      break;
    }
    i--;
  }
  return text.slice(i + 1, end2).trim();
}
function staysOpen(rest) {
  let depth = 1;
  for (const ch of rest) {
    depth += ch === "(" ? 1 : ch === ")" ? -1 : 0;
    if (depth === 0) {
      return false;
    }
  }
  return true;
}
function mapHeads(text, until) {
  const before = text.slice(0, until);
  const heads = [];
  for (const call of before.matchAll(MAP)) {
    const rest = before.slice(call.index + call[0].length);
    if (staysOpen(rest)) {
      heads.push({
        at: call.index,
        expression: expressionBefore(text, call.index),
        item: patternAt(rest, rest.match(MAP_PARAMETER)[0].length)
      });
    }
  }
  return heads;
}
function vueHeads(text, start) {
  const heads = [];
  for (let at = start; at >= 0; at = parentOf(text, at)) {
    const found2 = text.slice(at, openTagEnd(text, at) + 1).match(V_FOR);
    if (found2) {
      heads.push({ at, expression: found2[2], item: patternAt(found2[1], 0) });
    }
  }
  return heads;
}
var loopsAt = (text, start) => [...vueHeads(text, start), ...eachHeads(text, start), ...mapHeads(text, start)].sort(
  (a, b) => a.at - b.at
);
function piecesOf(source, open3) {
  const closer = CLOSERS[OPENERS2.indexOf(source[open3])];
  const pieces = [];
  let depth = 0;
  let quote = "";
  let from = open3 + 1;
  for (let i = open3 + 1; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      quote = ch === quote && source[i - 1] !== "\\" ? "" : quote;
      continue;
    }
    if (QUOTES2.includes(ch)) {
      quote = ch;
      continue;
    }
    if (ch === "/" && (source[i + 1] === "/" || source[i + 1] === "*")) {
      const end2 = source[i + 1] === "/" ? source.indexOf("\n", i) : source.indexOf("*/", i + 2) + 1;
      i = end2 <= 0 ? source.length : end2;
      continue;
    }
    depth += OPENERS2.includes(ch) ? 1 : 0;
    const last = depth === 0 && ch === closer;
    depth -= CLOSERS.includes(ch) && !last ? 1 : 0;
    if (ch === "," && depth === 0 || last) {
      pieces.push({ start: from, end: i });
      from = i + 1;
    }
    if (last) {
      return pieces.map((p) => trimmed(source, p)).filter((p) => source.slice(p.start, p.end).replace(COMMENT, "").trim());
    }
  }
  return null;
}
function trimmed(source, piece) {
  const text = source.slice(piece.start, piece.end);
  const lead = text.length - text.trimStart().length;
  return { start: piece.start + lead, end: piece.start + lead + text.trim().length };
}
function located(text, file, offset2) {
  const lines = text.slice(0, offset2).split("\n");
  return { file, line: lines.length, col: lines[lines.length - 1].length + 1 };
}
function literalArray(file, text, name) {
  const declared = new RegExp(
    `\\b(?:const|let|var)\\s+${escaped(name)}(?![\\w$])\\s*(?::[^=]+?)?=\\s*(${WRAPPERS}\\[)?`
  ).exec(text);
  if (!declared) {
    return null;
  }
  const at = located(text, file, declared.index);
  if (!declared[1]) {
    return { reason: notLiteral(name), at };
  }
  const open3 = declared.index + declared[0].length - 1;
  const pieces = piecesOf(text, open3);
  if (!pieces) {
    return { reason: notLiteral(name), at };
  }
  if (pieces.some((p) => text.slice(p.start, p.end).startsWith("..."))) {
    return { reason: spreads(name), at };
  }
  return { path: file, text, open: open3, close: text.indexOf("]", pieces.at(-1)?.end ?? open3), pieces };
}
function moduleBase(file, specifier) {
  if (specifier.startsWith(".")) {
    return joined2(dirOf(file), specifier);
  }
  const alias = Object.keys(ALIASES).find((prefix) => specifier.startsWith(prefix));
  if (!alias) {
    return null;
  }
  const root = file.startsWith("src/") ? "" : file.slice(0, file.indexOf("/src/") + 1);
  return root + ALIASES[alias] + specifier.slice(alias.length);
}
async function importedArray(read3, file, text, name) {
  const from = text.match(
    new RegExp(
      `import\\s+(?:type\\s+)?\\{[^}]*\\b${escaped(name)}\\b[^}]*\\}\\s*from\\s*['"]([^'"]+)['"]`
    )
  );
  const base = from && moduleBase(file, from[1]);
  if (!base) {
    return null;
  }
  for (const extension of MODULE_EXTENSIONS) {
    const body = await read3(base + extension);
    if (body !== null) {
      return literalArray(base + extension, body, name);
    }
  }
  return null;
}
async function arrayOf(read3, file, text, name) {
  const found2 = literalArray(file, text, name) ?? await importedArray(read3, file, text, name);
  return found2 ?? { reason: notDeclared(name) };
}
async function loopArray(read3, at) {
  const source = await read3(at.file);
  if (source === null) {
    return { reason: `${at.file}: cannot read the file` };
  }
  const heads = loopsAt(hiddenOut(source), offsetOf(source, at));
  if (heads.length !== 1) {
    return { reason: heads.length ? NESTED_LOOPS : NO_LOOP, at };
  }
  const head2 = heads[0];
  if (!PLAIN_NAME.test(head2.expression)) {
    return {
      reason: EXPRESSION_REFUSALS.find((r) => r.applies.test(head2.expression)).reason(
        head2.expression
      ),
      at
    };
  }
  const array2 = await arrayOf(read3, at.file, source, head2.expression);
  return "reason" in array2 ? array2 : { array: array2, head: head2 };
}

// src/core/live-edit/loop-field.ts
var WRAPPER = /^\{\{?|\}?\}$/g;
var DISPLAY_TRANSFORMS = /(?:\.(?:toLowerCase|toUpperCase|trim)\(\))+$/;
var MEMBER = /^([A-Za-z_$][\w$]*)\.([A-Za-z_$][\w$]*)$/;
var PLAIN_NAME2 = /^[A-Za-z_$][\w$]*$/;
var STRING_LITERAL = /^(['"`])((?:\\.|(?!\1)[^\\])*)\1(?:\s+as\s+const)?$/;
var PROPERTY = /^(?:(['"])([^'"]+)\1|([A-Za-z_$][\w$]*))\s*(:)?\s*/;
var BINDING = /^(?:(['"])([^'"]+)\1|([A-Za-z_$][\w$]*))\s*(?::\s*([A-Za-z_$][\w$]*))?$/;
var WHOLE_ENTRY = "";
var SHOWN_LENGTH = 40;
var NO_POSITION = "no position of the item given";
var OUTSIDE = "the item is outside the array";
var NOT_OBJECT = "the entry is not an object literal: edit it in the data source";
var VALUE_REFUSALS = [
  {
    applies: PLAIN_NAME2,
    reason: (field, value3) => `\`${field}\` of this item is the constant \`${value3}\`, not a string literal: edit it where it is declared`
  },
  {
    applies: /./,
    reason: (field, value3) => `\`${field}\` of this item is \`${value3.slice(0, SHOWN_LENGTH)}\`, an expression, not a string literal`
  }
];
var shown = (field) => field || "the entry";
function bindingsOf(item) {
  const bindings = /* @__PURE__ */ new Map();
  if (item.startsWith("{")) {
    for (const part of item.slice(1, -1).split(",")) {
      const found2 = part.trim().match(BINDING);
      if (found2) {
        bindings.set(found2[4] ?? found2[3] ?? found2[2], found2[3] ?? found2[2]);
      }
    }
  }
  return bindings;
}
function fieldOf(head2, expression) {
  if (expression === head2.item) {
    return WHOLE_ENTRY;
  }
  const member = expression.match(MEMBER);
  if (member && member[1] === head2.item) {
    return member[2];
  }
  return bindingsOf(head2.item).get(expression) ?? null;
}
function propertyIn(array2, entry, field) {
  const props = array2.text[entry.start] === "{" ? piecesOf(array2.text, entry.start) : null;
  if (!props) {
    return { reason: NOT_OBJECT };
  }
  const found2 = props.find((p) => {
    const named2 = array2.text.slice(p.start, p.end).match(PROPERTY);
    return (named2?.[2] ?? named2?.[3]) === field;
  });
  return found2 ?? { reason: `the entry has no \`${field}\`` };
}
function valueSpan(array2, entry, field) {
  if (field === WHOLE_ENTRY) {
    return entry;
  }
  const prop = propertyIn(array2, entry, field);
  if ("reason" in prop) {
    return prop;
  }
  const head2 = array2.text.slice(prop.start, prop.end).match(PROPERTY);
  if (!head2[4]) {
    return { reason: `\`${field}\` of this item is a shorthand reference, not a string literal` };
  }
  return { start: prop.start + head2[0].length, end: prop.end };
}
function literalAt(array2, span, field) {
  const value3 = array2.text.slice(span.start, span.end).trim();
  const found2 = value3.match(STRING_LITERAL);
  if (!found2 || found2[1] === "`" && found2[2].includes("${")) {
    return {
      reason: VALUE_REFUSALS.find((r) => r.applies.test(value3)).reason(shown(field), value3)
    };
  }
  const start = span.start + array2.text.slice(span.start).indexOf(found2[1]) + 1;
  return {
    path: array2.path,
    text: array2.text,
    start,
    end: start + found2[2].length,
    quote: found2[1],
    value: found2[2]
  };
}
async function loopLiteral(read3, at, instance, raw) {
  const source = await read3(at.file);
  if (source === null) {
    return null;
  }
  const expression = raw.replace(WRAPPER, "").trim().replace(DISPLAY_TRANSFORMS, "");
  const heads = loopsAt(hiddenOut(source), offsetOf(source, at));
  const field = heads.length === 1 ? fieldOf(heads[0], expression) : null;
  if (field === null) {
    return null;
  }
  if (instance === void 0) {
    return { reason: NO_POSITION, at };
  }
  const found2 = await loopArray(read3, at);
  if ("reason" in found2) {
    return found2;
  }
  const entry = found2.array.pieces[instance];
  if (!entry) {
    return { reason: OUTSIDE, at };
  }
  const span = valueSpan(found2.array, entry, field);
  return "reason" in span ? span : literalAt(found2.array, span, field);
}

// src/core/live-edit/literal-text.ts
var Kind = {
  Text: "text",
  Expression: "expression",
  Tag: "tag"
};
var TAG_NAME = /^<([a-zA-Z][\w.-]*)/;
var WRAPPED = /^\s*(\{\{[^{}]*\}\}|\{[^{}]*\})\s*$/;
var PIECE = /\{\{[\s\S]*?\}\}|\{[^{}]*\}|<[^>]*>/g;
var ANY_EXPRESSION = /\{[^}]*\}/;
var MARKUP_CHARACTER = /[<{}]/;
var JSX_FILE = /\.(t|j)sx$/;
var LINE_BREAK = "\0";
var LINE_BREAK_MARKUP = "<br />";
var SPACE = " ";
var UNMATCHED = "the text does not match the source";
var collapse = (text) => text.replace(/\s+/g, SPACE);
var marked = (value3) => value3.replace(/\n/g, LINE_BREAK);
function atOffset(text, offset2, file) {
  const before = text.slice(0, offset2).split("\n");
  return { file, line: before.length, col: (before[before.length - 1]?.length ?? 0) + 1 };
}
function jsxText(raw) {
  const lines = raw.split("\n");
  if (lines.length === 1) {
    return raw;
  }
  const trimmed2 = lines.map(
    (line, i) => i === 0 ? line.trimEnd() : i === lines.length - 1 ? line.trimStart() : line.trim()
  );
  return trimmed2.filter(Boolean).join(SPACE);
}
function piecesOf2(inner) {
  const pieces = [];
  let last = 0;
  for (const found2 of inner.matchAll(PIECE)) {
    if (found2.index > last) {
      pieces.push({ kind: Kind.Text, raw: inner.slice(last, found2.index), start: last });
    }
    pieces.push({
      kind: found2[0].startsWith("<") ? Kind.Tag : Kind.Expression,
      raw: found2[0],
      start: found2.index
    });
    last = found2.index + found2[0].length;
  }
  if (last < inner.length) {
    pieces.push({ kind: Kind.Text, raw: inner.slice(last), start: last });
  }
  return pieces;
}
function escapedLiteral(value3, quote) {
  const safe = value3.replace(/\\/g, "\\\\").split(quote).join(`\\${quote}`).replace(/\u0000/g, "\\n");
  return quote === "`" ? safe.replace(/\$\{/g, "\\${") : safe;
}
var literalChange = (literal, value3) => ({
  path: literal.path,
  before: literal.text,
  after: literal.text.slice(0, literal.start) + escapedLiteral(value3, literal.quote) + literal.text.slice(literal.end)
});
function rawText(raw, dom) {
  const lead = raw.match(/^\s*/)[0] || (dom.startsWith(SPACE) ? SPACE : "");
  const trail = raw.match(/\s*$/)[0] || (dom.endsWith(SPACE) ? SPACE : "");
  return lead + dom.trim().split(LINE_BREAK).join(LINE_BREAK_MARKUP) + trail;
}
var literalOf = async (read3, at, text, expression, instance) => await stringLiteral(read3, at.file, text, expression) ?? await loopLiteral(read3, at, instance, expression);
async function refusedExpression(read3, text, file, expression, offset2) {
  const data = await dataSource(read3, file, text, expression);
  if (data) {
    return { ok: false, reason: dataReason(data), at: data.at };
  }
  return {
    ok: false,
    reason: `This text comes from \`${expression}\`.`,
    at: atOffset(text, offset2, file)
  };
}
function editOf(doms, was, value3) {
  const current = doms.join("");
  const next = collapse(marked(value3));
  if (current !== collapse(was)) {
    return null;
  }
  let prefix = 0;
  while (prefix < current.length && prefix < next.length && current[prefix] === next[prefix]) {
    prefix++;
  }
  let suffix = 0;
  while (suffix < current.length - prefix && suffix < next.length - prefix && current[current.length - 1 - suffix] === next[next.length - 1 - suffix]) {
    suffix++;
  }
  const removed = current.length - suffix - prefix;
  const inserted = next.slice(prefix, next.length - suffix);
  if (!removed && !inserted) {
    return "none";
  }
  let offset2 = 0;
  for (let piece = 0; piece < doms.length; piece++) {
    const dom = doms[piece];
    const end2 = offset2 + dom.length;
    if (dom.length && offset2 <= prefix && prefix + removed <= end2) {
      const local = prefix - offset2;
      return { piece, replaced: dom.slice(0, local) + inserted + dom.slice(local + removed) };
    }
    offset2 = end2;
  }
  return null;
}
async function segmentText(read3, text, at, pieces, innerStart, was, value3, instance) {
  const found2 = await Promise.all(
    pieces.map(
      (p) => p.kind === Kind.Expression ? literalOf(read3, at, text, p.raw, instance) : null
    )
  );
  const refused = found2.find((l) => l && "reason" in l);
  if (refused && "reason" in refused) {
    return { ok: false, ...refused };
  }
  const literals2 = found2;
  const unresolved = pieces.findIndex((p, i) => p.kind === Kind.Expression && !literals2[i]);
  if (unresolved >= 0) {
    const unresolvedPiece = pieces[unresolved];
    return refusedExpression(
      read3,
      text,
      at.file,
      unresolvedPiece.raw,
      innerStart + unresolvedPiece.start
    );
  }
  if (pieces.some((p) => p.kind === Kind.Text && /[{}]/.test(p.raw))) {
    return { ok: false, reason: `${at.file}:${at.line}: ${UNMATCHED}` };
  }
  const jsx = JSX_FILE.test(at.file);
  const doms = pieces.map((p, i) => {
    if (p.kind === Kind.Tag) {
      return "";
    }
    return collapse(p.kind === Kind.Expression ? literals2[i].value : jsx ? jsxText(p.raw) : p.raw);
  });
  const edit = editOf(doms, was, value3);
  if (edit === "none") {
    return { ok: true, changes: [] };
  }
  if (!edit) {
    return {
      ok: false,
      reason: `${at.file}:${at.line}: ${UNMATCHED}, or the change spans several parts`
    };
  }
  const piece = pieces[edit.piece];
  if (piece.kind === Kind.Expression) {
    return { ok: true, changes: [literalChange(literals2[edit.piece], edit.replaced)] };
  }
  const from = innerStart + piece.start;
  const after = text.slice(0, from) + rawText(piece.raw, edit.replaced) + text.slice(from + piece.raw.length);
  return { ok: true, changes: [{ path: at.file, before: text, after }] };
}
async function literalText(read3, at, value3, was, instance) {
  const source = await read3(at.file);
  const start = source === null ? -1 : offsetOf(source, at);
  const end2 = start < 0 || source[start] !== "<" ? -1 : openTagEnd(source, start);
  const tag2 = end2 < 0 ? null : source.slice(start).match(TAG_NAME)?.[1];
  const close3 = tag2 ? source.indexOf(`</${tag2}>`, end2) : -1;
  if (close3 < 0) {
    return { ok: false, reason: `${at.file}:${at.line}: the element is not where the page says` };
  }
  if (MARKUP_CHARACTER.test(value3)) {
    return {
      ok: false,
      reason: "The text has characters that would be read as markup: not written."
    };
  }
  const text = source;
  const inner = text.slice(end2 + 1, close3);
  const wrapped = inner.match(WRAPPED);
  if (wrapped) {
    const literal = await literalOf(read3, at, text, wrapped[1], instance);
    if (literal && "reason" in literal) {
      return { ok: false, ...literal };
    }
    if (literal) {
      return { ok: true, changes: [literalChange(literal, marked(value3.trim()))] };
    }
    return refusedExpression(read3, text, at.file, wrapped[1], end2 + 1 + inner.indexOf(wrapped[1]));
  }
  const pieces = piecesOf2(inner);
  if (pieces.length > 1 || pieces[0]?.kind !== Kind.Text) {
    if (was === void 0) {
      const expression = inner.match(ANY_EXPRESSION);
      return expression ? refusedExpression(read3, text, at.file, expression[0], end2 + 1 + expression.index) : {
        ok: false,
        reason: `${at.file}:${at.line}: the text is mixed with markup, not written`
      };
    }
    return segmentText(read3, text, at, pieces, end2 + 1, was, value3, instance);
  }
  const lead = inner.match(/^\s*/)[0];
  const trail = inner.match(/\s*$/)[0];
  const written = value3.split("\n").join(LINE_BREAK_MARKUP);
  const after = text.slice(0, end2 + 1) + lead + written + trail + text.slice(close3);
  return { ok: true, changes: [{ path: at.file, before: text, after }] };
}

// src/core/live-edit/image-src.ts
var DYNAMIC_IMAGE_REASON = "Image source is dynamic in code; updated in preview only. Ask AI to change dynamic image sources.";
var SRC_ATTR_RE = /(\ssrc=)(?:"([^"]*)"|'([^']*)'|\{\s*(?:"([^"]*)"|'([^']*)')\s*\}|\{([^}]*)\})/;
function escapeDoubleQuotedAttr(value3) {
  return value3.replace(/"/g, "&quot;");
}
function escapeSingleQuotedAttr(value3) {
  return value3.replace(/'/g, "&#39;");
}
function escapeJsString(value3, quote) {
  const escapedBackslashes = value3.replace(/\\/g, "\\\\");
  return quote === "'" ? escapedBackslashes.replace(/'/g, "\\'") : escapedBackslashes.replace(/"/g, '\\"');
}
async function patchImageSrc(read3, at, imageSrc) {
  const source = await read3(at.file);
  if (source === null) {
    return { ok: false, reason: `${at.file} does not exist` };
  }
  const start = offsetOf(source, at);
  const end2 = openTagEnd(source, start);
  if (end2 < 0) {
    return { ok: false, reason: `${at.file}:${at.line}: no element opens here` };
  }
  const tag2 = source.slice(start, end2);
  const tagNameMatch = /^<\s*([A-Za-z][A-Za-z0-9._-]*)/.exec(tag2);
  if (!tagNameMatch) {
    return { ok: false, reason: `${at.file}:${at.line}: could not read opening tag` };
  }
  const match8 = SRC_ATTR_RE.exec(tag2);
  let nextTag;
  if (!match8) {
    const tagName = tagNameMatch[1].toLowerCase();
    if (tagName !== "img" && tagName !== "image" && tagName !== "source") {
      return { ok: false, reason: DYNAMIC_IMAGE_REASON };
    }
    const insertAt = tag2.endsWith("/>") ? tag2.length - 2 : tag2.length - 1;
    nextTag = `${tag2.slice(0, insertAt)} src="${escapeDoubleQuotedAttr(imageSrc)}"${tag2.slice(insertAt)}`;
  } else {
    const [full, prefix, dbl, sgl, jsxDbl, jsxSgl, jsxExpr] = match8;
    if (jsxExpr !== void 0) {
      return { ok: false, reason: DYNAMIC_IMAGE_REASON };
    }
    let replacement;
    if (dbl !== void 0) {
      replacement = `${prefix}"${escapeDoubleQuotedAttr(imageSrc)}"`;
    } else if (sgl !== void 0) {
      replacement = `${prefix}'${escapeSingleQuotedAttr(imageSrc)}'`;
    } else if (jsxDbl !== void 0) {
      replacement = `${prefix}{"${escapeJsString(imageSrc, '"')}"}`;
    } else if (jsxSgl !== void 0) {
      replacement = `${prefix}{'${escapeJsString(imageSrc, "'")}'}`;
    } else {
      return { ok: false, reason: DYNAMIC_IMAGE_REASON };
    }
    const matchStart = match8.index;
    nextTag = `${tag2.slice(0, matchStart)}${replacement}${tag2.slice(matchStart + full.length)}`;
  }
  if (nextTag === tag2) {
    return { ok: true, change: { path: at.file, before: source, after: source } };
  }
  const change = {
    path: at.file,
    before: source,
    after: `${source.slice(0, start)}${nextTag}${source.slice(end2)}`
  };
  return { ok: true, change };
}

// src/core/live-edit/element-range.ts
var TAG_NAME2 = /^<([a-zA-Z][\w.:-]*)/;
function elementRange(text, start) {
  const tag2 = text.slice(start).match(TAG_NAME2)?.[1];
  const openEnd = tag2 ? openTagEnd(text, start) : -1;
  if (!tag2 || openEnd < 0) {
    return null;
  }
  if (text[openEnd - 1] === "/") {
    return { tag: tag2, start, openEnd, end: openEnd + 1, closeStart: openEnd + 1 };
  }
  const nesting = new RegExp(`<${tag2}(?=[\\s/>])|</${tag2}>`, "g");
  nesting.lastIndex = openEnd + 1;
  let depth = 1;
  for (let found2 = nesting.exec(text); found2; found2 = nesting.exec(text)) {
    depth += found2[0].startsWith("</") ? -1 : 1;
    if (depth === 0) {
      return { tag: tag2, start, openEnd, end: found2.index + found2[0].length, closeStart: found2.index };
    }
  }
  return null;
}

// src/core/live-edit/move-into.ts
var INDENT_UNIT = "  ";
var CLASS_ATTR2 = /\s(?:class|className)="([^"{}]+)"/;
var STYLE_BLOCK = /<style\b[\s\S]*?<\/style>/g;
var SIBLING_SHEETS = [".module.css", ".css"];
var escaped2 = (token) => token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
var indentOf = (line) => line.match(/^[ \t]*/)[0];
function reindented(piece, indent) {
  const lines = piece.replace(/\n$/, "").split("\n");
  const first = lines.find((l) => l.trim()) ?? "";
  const strip = indentOf(first).length;
  return lines.map((l) => l.trim() ? indent + l.slice(Math.min(strip, indentOf(l).length)) : l).join("\n");
}
async function stylesOf(read3, file, source) {
  const base = file.replace(/\.[^./]+$/, "");
  const sheets = await Promise.all(SIBLING_SHEETS.map((ext) => read3(base + ext)));
  return [
    ...source.match(STYLE_BLOCK) ?? [],
    ...sheets.filter((s) => s !== null)
  ].join("\n");
}
function scopedTo(styles, classes) {
  for (const token of classes.split(/\s+/).filter(Boolean)) {
    const rule = new RegExp(
      `\\.${escaped2(token)}(?![\\w-])(?:\\s*[>+~]\\s*|\\s+)[.#a-zA-Z\\[*][^{,]*\\{`
    ).exec(styles);
    if (rule) {
      return `.${token} has a rule scoped to it (${rule[0].replace(/\s*\{$/, "").trim()}): check the moved element's styles`;
    }
  }
  return null;
}
async function warning(read3, file, source, text, parent) {
  if (parent < 0) {
    return void 0;
  }
  const open3 = text.slice(parent, openTagEnd(text, parent) + 1);
  const classes = open3.match(CLASS_ATTR2)?.[1];
  return classes ? scopedTo(await stylesOf(read3, file, source), classes) ?? void 0 : void 0;
}
function placed(source, close3, piece) {
  const lineStart = source.lastIndexOf("\n", close3 - 1) + 1;
  const head2 = source.slice(lineStart, close3);
  if (!head2.trim()) {
    return { at: lineStart, text: reindented(piece, head2 + INDENT_UNIT) + "\n" };
  }
  const own = indentOf(source.slice(source.lastIndexOf("\n", close3 - 1) + 1));
  return { at: close3, text: "\n" + reindented(piece, own + INDENT_UNIT) + "\n" + own };
}
async function moveInto(read3, from, to) {
  const source = await read3(from.file);
  if (source === null || from.file !== to.file) {
    return { ok: false, reason: "both elements must be in the same file" };
  }
  const text = hiddenOut(source);
  const rawMoving = spanOf(text, offsetOf(text, from));
  const target = elementRange(text, offsetOf(text, to));
  if (!rawMoving || !target) {
    return { ok: false, reason: `${from.file}: the elements are not where the page says` };
  }
  if (target.start >= rawMoving.start && target.end <= rawMoving.end) {
    return { ok: false, reason: "an element cannot move into itself" };
  }
  if (target.closeStart === target.openEnd + 1 && target.end === target.closeStart) {
    return { ok: false, reason: "the target has no room for children" };
  }
  const parent = parentOf(text, rawMoving.start);
  const why = repeated(text, parent, rawMoving.start) ?? repeated(text, parentOf(text, target.start), target.start);
  if (why) {
    return { ok: false, reason: why, at: from };
  }
  const resolvedMoving = resolveMovableSpan(text, parent, rawMoving);
  if (!resolvedMoving.ok) {
    return { ok: false, reason: resolvedMoving.reason, at: from };
  }
  const cut = lineSpan(source, resolvedMoving.span);
  const without = source.slice(0, cut.start) + source.slice(cut.end);
  const shift = (offset2) => offset2 > cut.start ? offset2 - (cut.end - cut.start) : offset2;
  const spot = placed(without, shift(target.closeStart), source.slice(cut.start, cut.end));
  const after = without.slice(0, spot.at) + spot.text + without.slice(spot.at);
  return {
    ok: true,
    changes: [{ path: from.file, before: source, after }],
    note: await warning(read3, from.file, source, text, parent)
  };
}
async function moveAcross(read3, from, to, place) {
  if (place === Place.Inside) {
    return moveInto(read3, from, to);
  }
  const source = await read3(from.file);
  if (source === null || from.file !== to.file) {
    return { ok: false, reason: "both elements must be in the same file" };
  }
  const text = hiddenOut(source);
  const rawMoving = spanOf(text, offsetOf(text, from));
  const rawTarget = spanOf(text, offsetOf(text, to));
  if (!rawMoving || !rawTarget) {
    return { ok: false, reason: `${from.file}: the elements are not where the page says` };
  }
  if (rawTarget.start === rawMoving.start && rawTarget.end === rawMoving.end) {
    return {
      ok: false,
      reason: "Repeated component or same element: drag-and-drop cannot reorder instances from the same JSX tag. Ask AI to change structure."
    };
  }
  if (rawTarget.start >= rawMoving.start && rawTarget.end <= rawMoving.end) {
    return { ok: false, reason: "an element cannot move relative to itself" };
  }
  const fromParent = parentOf(text, rawMoving.start);
  const toParent = parentOf(text, rawTarget.start);
  if (fromParent === toParent) {
    const moved = await moveNode(read3, from, to, place);
    return moved.ok ? { ok: true, changes: [moved.change] } : moved;
  }
  const why = repeated(text, fromParent, rawMoving.start) ?? repeated(text, toParent, rawTarget.start);
  if (why) {
    return { ok: false, reason: why, at: from };
  }
  const moving = resolveMovableSpan(text, fromParent, rawMoving);
  if (!moving.ok) {
    return { ok: false, reason: moving.reason, at: from };
  }
  const target = resolveMovableSpan(text, toParent, rawTarget);
  if (!target.ok) {
    return { ok: false, reason: target.reason, at: to };
  }
  const cut = lineSpan(source, moving.span);
  const piece = source.slice(cut.start, cut.end);
  const without = source.slice(0, cut.start) + source.slice(cut.end);
  const shift = (offset2) => offset2 > cut.start ? offset2 - (cut.end - cut.start) : offset2;
  const anchor = lineSpan(source, target.span);
  const anchorLineStart = source.lastIndexOf("\n", target.span.start - 1) + 1;
  const targetIndent = indentOf(source.slice(anchorLineStart));
  const isWholeLine = anchor.start === anchorLineStart && !source.slice(anchorLineStart, target.span.start).trim();
  let after;
  if (isWholeLine) {
    const formatted = reindented(piece, targetIndent);
    if (place === Place.Before) {
      const insertAt = shift(anchor.start);
      after = without.slice(0, insertAt) + formatted + "\n" + without.slice(insertAt);
    } else {
      const insertAt = shift(anchor.end);
      const prefix = insertAt > 0 && without[insertAt - 1] !== "\n" ? "\n" : "";
      after = without.slice(0, insertAt) + prefix + formatted + "\n" + without.slice(insertAt);
    }
  } else {
    const insertAt = shift(place === Place.Before ? target.span.start : target.span.end);
    after = without.slice(0, insertAt) + piece.trim() + without.slice(insertAt);
  }
  return {
    ok: true,
    changes: [{ path: from.file, before: source, after }],
    note: await warning(read3, from.file, source, text, fromParent)
  };
}

// src/core/live-edit/structure.ts
async function found(read3, at) {
  const source = await read3(at.file);
  if (source === null) {
    return { reason: `${at.file}: cannot read the file` };
  }
  const text = hiddenOut(source);
  const span = spanOf(text, offsetOf(text, at));
  if (!span) {
    return { reason: `${at.file}: the element is not where the page says` };
  }
  const why = repeated(text, parentOf(text, span.start), span.start);
  if (why) {
    return { reason: why, at };
  }
  return { source, whole: lineSpan(source, span) };
}
async function rewritten(read3, at, rewrite) {
  const out = await found(read3, at);
  if ("reason" in out) {
    return { ok: false, ...out };
  }
  return {
    ok: true,
    change: { path: at.file, before: out.source, after: rewrite(out.source, out.whole) }
  };
}
function copied(source, whole) {
  const piece = source.slice(whole.start, whole.end);
  const glue = piece.endsWith("\n") ? "" : "\n";
  return source.slice(0, whole.end) + glue + piece + source.slice(whole.end);
}
var deleteNode = (read3, at) => rewritten(read3, at, (source, whole) => source.slice(0, whole.start) + source.slice(whole.end));
var duplicateNode = (read3, at) => rewritten(read3, at, copied);
var LOOP_ITEM_OPS = {
  ["duplicate" /* Duplicate */]: "duplicate" /* Duplicate */,
  ["delete" /* Delete */]: "delete" /* Delete */
};

// src/core/live-edit/insert-presets.ts
var DEFAULT_PLACEHOLDER_SVG = "data:image/svg+xml;utf8," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6366f1" stop-opacity="0.22"/><stop offset="100%" stop-color="#ec4899" stop-opacity="0.18"/></linearGradient></defs><rect width="640" height="400" rx="16" fill="url(#g)"/><circle cx="230" cy="155" r="36" fill="#6366f1" fill-opacity="0.38"/><path d="M120 320 L250 205 L350 285 L440 190 L535 320 Z" fill="#6366f1" fill-opacity="0.3"/></svg>'
);
function escapeAttr(raw) {
  return raw.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function escapeText(raw) {
  return raw.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function resolveImageSrc(raw) {
  const trimmed2 = raw?.trim();
  return trimmed2 && trimmed2.length > 0 ? trimmed2 : DEFAULT_PLACEHOLDER_SVG;
}
function buildInsertSnippet(kind, format4, options = {}) {
  const headingText = escapeText(options.text?.trim() || "New Heading");
  const bodyText = escapeText(options.text?.trim() || "Add supporting copy here.");
  const badgeText = escapeText(options.text?.trim() || "New Badge");
  const buttonText = escapeText(options.text?.trim() || "Button");
  const imageSrc = escapeAttr(resolveImageSrc(options.imageSrc));
  if (format4 === "jsx") {
    switch (kind) {
      case "section":
        return `<section style={{ padding: "32px 24px", borderRadius: "12px", border: "1px solid rgba(128,128,128,0.22)", display: "flex", flexDirection: "column", gap: "12px" }}><h2>Section Title</h2><p>Edit layout and copy visually.</p></section>`;
      case "stack":
        return `<div style={{ display: "flex", flexDirection: "column", gap: "12px", padding: "16px", borderRadius: "10px", border: "1px dashed rgba(128,128,128,0.35)" }}><div>Item 1</div><div>Item 2</div></div>`;
      case "grid":
        return `<div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "16px", padding: "16px" }}><div style={{ padding: "16px", borderRadius: "10px", border: "1px solid rgba(128,128,128,0.22)" }}>Column 1</div><div style={{ padding: "16px", borderRadius: "10px", border: "1px solid rgba(128,128,128,0.22)" }}>Column 2</div><div style={{ padding: "16px", borderRadius: "10px", border: "1px solid rgba(128,128,128,0.22)" }}>Column 3</div></div>`;
      case "heading":
        return `<h2 style={{ fontSize: "32px", fontWeight: 700, lineHeight: 1.15, margin: 0 }}>${headingText}</h2>`;
      case "paragraph":
        return `<p style={{ fontSize: "15px", lineHeight: 1.6, margin: 0 }}>${bodyText}</p>`;
      case "badge":
        return `<span style={{ display: "inline-flex", alignItems: "center", padding: "4px 10px", borderRadius: "9999px", fontSize: "12px", fontWeight: 600, background: "rgba(99,102,241,0.16)", color: "#6366f1" }}>${badgeText}</span>`;
      case "button":
        return `<button type="button" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "10px 18px", borderRadius: "8px", fontSize: "14px", fontWeight: 600, background: "#18181b", color: "#ffffff", border: "none", cursor: "pointer" }}>${buttonText}</button>`;
      case "card":
        return `<div style={{ padding: "20px", borderRadius: "14px", border: "1px solid rgba(128,128,128,0.22)", display: "flex", flexDirection: "column", gap: "8px" }}><h3 style={{ margin: 0, fontSize: "18px", fontWeight: 600 }}>Card Title</h3><p style={{ margin: 0, fontSize: "14px", opacity: 0.8 }}>Card description text.</p></div>`;
      case "input":
        return `<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}><label style={{ fontSize: "13px", fontWeight: 500 }}>Label</label><input type="text" placeholder="Enter value..." style={{ height: "36px", padding: "0 12px", borderRadius: "8px", border: "1px solid rgba(128,128,128,0.3)" }} /></div>`;
      case "shape":
      case "shape-rect":
        return `<div style={{ width: "160px", height: "120px", borderRadius: "12px", background: "rgba(148, 163, 184, 0.24)", border: "1px solid rgba(148, 163, 184, 0.45)" }} />`;
      case "shape-circle":
        return `<div style={{ width: "120px", height: "120px", borderRadius: "9999px", background: "rgba(99, 102, 241, 0.22)", border: "1px solid rgba(99, 102, 241, 0.48)" }} />`;
      case "shape-pill":
        return `<div style={{ width: "180px", height: "48px", borderRadius: "9999px", background: "rgba(148, 163, 184, 0.22)", border: "1px solid rgba(148, 163, 184, 0.45)" }} />`;
      case "shape-line":
        return `<div style={{ width: "200px", height: "2px", borderRadius: "9999px", background: "rgba(148, 163, 184, 0.65)" }} />`;
      case "image":
        return `<img src="${imageSrc}" alt="Inserted image" style={{ width: "320px", height: "auto", borderRadius: "12px", objectFit: "cover", display: "block" }} />`;
      default:
        return `<div style={{ padding: "16px", borderRadius: "10px", border: "1px solid rgba(128,128,128,0.22)" }}>${bodyText}</div>`;
    }
  }
  switch (kind) {
    case "section":
      return `<section style="padding: 32px 24px; border-radius: 12px; border: 1px solid rgba(128,128,128,0.22); display: flex; flex-direction: column; gap: 12px;"><h2>Section Title</h2><p>Edit layout and copy visually.</p></section>`;
    case "stack":
      return `<div style="display: flex; flex-direction: column; gap: 12px; padding: 16px; border-radius: 10px; border: 1px dashed rgba(128,128,128,0.35);"><div>Item 1</div><div>Item 2</div></div>`;
    case "grid":
      return `<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; padding: 16px;"><div style="padding: 16px; border-radius: 10px; border: 1px solid rgba(128,128,128,0.22);">Column 1</div><div style="padding: 16px; border-radius: 10px; border: 1px solid rgba(128,128,128,0.22);">Column 2</div><div style="padding: 16px; border-radius: 10px; border: 1px solid rgba(128,128,128,0.22);">Column 3</div></div>`;
    case "heading":
      return `<h2 style="font-size: 32px; font-weight: 700; line-height: 1.15; margin: 0;">${headingText}</h2>`;
    case "paragraph":
      return `<p style="font-size: 15px; line-height: 1.6; margin: 0;">${bodyText}</p>`;
    case "badge":
      return `<span style="display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 9999px; font-size: 12px; font-weight: 600; background: rgba(99,102,241,0.16); color: #6366f1;">${badgeText}</span>`;
    case "button":
      return `<button type="button" style="display: inline-flex; align-items: center; justify-content: center; padding: 10px 18px; border-radius: 8px; font-size: 14px; font-weight: 600; background: #18181b; color: #ffffff; border: none; cursor: pointer;">${buttonText}</button>`;
    case "card":
      return `<div style="padding: 20px; border-radius: 14px; border: 1px solid rgba(128,128,128,0.22); display: flex; flex-direction: column; gap: 8px;"><h3 style="margin: 0; font-size: 18px; font-weight: 600;">Card Title</h3><p style="margin: 0; font-size: 14px; opacity: 0.8;">Card description text.</p></div>`;
    case "input":
      return `<div style="display: flex; flex-direction: column; gap: 6px;"><label style="font-size: 13px; font-weight: 500;">Label</label><input type="text" placeholder="Enter value..." style="height: 36px; padding: 0 12px; border-radius: 8px; border: 1px solid rgba(128,128,128,0.3);" /></div>`;
    case "shape":
    case "shape-rect":
      return `<div style="width: 160px; height: 120px; border-radius: 12px; background: rgba(148, 163, 184, 0.24); border: 1px solid rgba(148, 163, 184, 0.45);"></div>`;
    case "shape-circle":
      return `<div style="width: 120px; height: 120px; border-radius: 9999px; background: rgba(99, 102, 241, 0.22); border: 1px solid rgba(99, 102, 241, 0.48);"></div>`;
    case "shape-pill":
      return `<div style="width: 180px; height: 48px; border-radius: 9999px; background: rgba(148, 163, 184, 0.22); border: 1px solid rgba(148, 163, 184, 0.45);"></div>`;
    case "shape-line":
      return `<div style="width: 200px; height: 2px; border-radius: 9999px; background: rgba(148, 163, 184, 0.65);"></div>`;
    case "image":
      return `<img src="${imageSrc}" alt="Inserted image" style="width: 320px; height: auto; border-radius: 12px; object-fit: cover; display: block;" />`;
    default:
      return `<div style="padding: 16px; border-radius: 10px; border: 1px solid rgba(128,128,128,0.22);">${bodyText}</div>`;
  }
}

// src/core/live-edit/style-attr.ts
var STYLE_LITERAL = /(\sstyle=)"([^"{}]*)"/;
var JSX_STYLE_LITERAL = /(\sstyle=)\{\{([^{}]*)\}\}/;
var JSX_ENTRY = /^\s*([A-Za-z]+|['"]--[\w-]+['"]):\s*(?:'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"|(-?\d+(?:\.\d+)?))\s*$/;
var CUSTOM = /^--/;
var QUOTED = /^(['"])(.*)\1$/;
var STYLE_ANY = /\sstyle=/;
var JSX_FILE2 = /\.(t|j)sx$/;
var REMOVED = "";
var camel = (name) => CUSTOM.test(name) ? `'${name}'` : name.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
function declarations(text) {
  const pairs = text.split(";").map((d) => d.split(":").map((p) => p.trim())).filter(([name, value3]) => name && value3);
  return new Map(pairs.map(([name, ...value3]) => [name, value3.join(":")]));
}
var cssText = (all3) => [...all3].map(([name, value3]) => `${name}: ${value3}`).join("; ");
var escapeJsxSingleQuoted = (value3) => value3.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
var unescapeJsxQuoted = (value3) => value3.replace(/\\(.)/g, "$1");
var jsxStyle = (css) => `{{ ${Object.entries(css).map(([name, value3]) => `${camel(name)}: '${escapeJsxSingleQuoted(value3)}'`).join(", ")} }}`;
var kebab = (name) => QUOTED.test(name) ? name.slice(1, -1) : name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
function splitJsxStyleEntries(text) {
  const parts = [];
  let quote = null;
  let escaped3 = false;
  let parenDepth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quote !== null) {
      if (escaped3) {
        escaped3 = false;
      } else if (ch === "\\") {
        escaped3 = true;
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
    } else if (ch === "(") {
      parenDepth += 1;
    } else if (ch === ")" && parenDepth > 0) {
      parenDepth -= 1;
    } else if (ch === "," && parenDepth === 0) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts;
}
function jsxDeclarations(text) {
  const entries = splitJsxStyleEntries(text).filter((e) => e.trim()).map((e) => e.match(JSX_ENTRY));
  if (entries.some((e) => !e)) {
    return null;
  }
  return new Map(
    entries.map((e) => {
      const quoted = e[2] ?? e[3];
      const value3 = quoted !== void 0 ? unescapeJsxQuoted(quoted) : e[4] ?? "";
      return [kebab(e[1]), value3];
    })
  );
}
function restyled(open3, file, css) {
  const literal = open3.match(STYLE_LITERAL);
  if (literal) {
    const all3 = declarations(literal[2]);
    Object.entries(css).forEach(
      ([name, value3]) => value3 === REMOVED ? all3.delete(name) : all3.set(name, value3)
    );
    return all3.size ? open3.replace(STYLE_LITERAL, `$1"${cssText(all3)}"`) : open3.replace(STYLE_LITERAL, "");
  }
  const jsx = open3.match(JSX_STYLE_LITERAL);
  const jsxAll = jsx ? jsxDeclarations(jsx[2]) : null;
  if (jsx && jsxAll) {
    Object.entries(css).forEach(
      ([name, value3]) => value3 === REMOVED ? jsxAll.delete(name) : jsxAll.set(name, value3)
    );
    return jsxAll.size ? open3.replace(JSX_STYLE_LITERAL, `$1${jsxStyle(Object.fromEntries(jsxAll))}`) : open3.replace(JSX_STYLE_LITERAL, "");
  }
  if (STYLE_ANY.test(open3)) {
    return null;
  }
  const added2 = Object.fromEntries(Object.entries(css).filter(([, value3]) => value3 !== REMOVED));
  if (!Object.keys(added2).length) {
    return open3;
  }
  css = added2;
  const closing2 = open3.endsWith("/>") ? open3.length - 2 : open3.length - 1;
  const attr = JSX_FILE2.test(file) ? `style=${jsxStyle(css)}` : `style="${cssText(new Map(Object.entries(css)))}"`;
  return `${open3.slice(0, closing2).trimEnd()} ${attr}${open3.slice(closing2)}`;
}
async function styleAttr(read3, at, css) {
  const text = await read3(at.file);
  const start = text === null ? -1 : offsetOf(text, at);
  const end2 = start < 0 || text[start] !== "<" ? -1 : openTagEnd(text, start);
  if (end2 < 0) {
    return { ok: false, reason: `${at.file}:${at.line}: the element is not where the page says` };
  }
  const source = text;
  const next = restyled(source.slice(start, end2 + 1), at.file, css);
  if (next === null) {
    return { ok: false, reason: `${at.file}:${at.line}: style is an expression, not written`, at };
  }
  const after = source.slice(0, start) + next + source.slice(end2 + 1);
  return { ok: true, change: { path: at.file, before: source, after } };
}

// src/server/sandboxDesignSourceMap.ts
var VLQ_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
var VLQ_LOOKUP = new Int8Array(128).fill(-1);
for (let i = 0; i < VLQ_CHARS.length; i += 1) {
  VLQ_LOOKUP[VLQ_CHARS.charCodeAt(i)] = i;
}
function decodeVlqValue(mappings, index) {
  let result2 = 0;
  let shift = 0;
  let pos = index;
  while (pos < mappings.length) {
    const code = mappings.charCodeAt(pos);
    const digit = code < 128 ? VLQ_LOOKUP[code] : -1;
    if (digit < 0) return null;
    pos += 1;
    const continuation = (digit & 32) !== 0;
    result2 += (digit & 31) << shift;
    shift += 5;
    if (!continuation) {
      const negative = (result2 & 1) === 1;
      const magnitude = result2 >> 1;
      return { value: negative ? -magnitude : magnitude, next: pos };
    }
  }
  return null;
}
function decodeSourceMapPosition(map10, generatedLine1, generatedCol1) {
  if (typeof map10.mappings !== "string" || !map10.mappings || !Number.isFinite(generatedLine1) || generatedLine1 < 1) {
    return null;
  }
  const targetLine0 = Math.floor(generatedLine1) - 1;
  const targetCol0 = Math.max(0, Math.floor(generatedCol1 || 1) - 1);
  const mappings = map10.mappings;
  const sources = map10.sources ?? [];
  const sourceRoot = typeof map10.sourceRoot === "string" ? map10.sourceRoot : "";
  let line = 0;
  let pos = 0;
  let genCol = 0;
  let sourceIdx = 0;
  let origLine = 0;
  let origCol = 0;
  let bestSegment = null;
  let firstOnLine = null;
  while (pos < mappings.length && line <= targetLine0) {
    const ch = mappings.charCodeAt(pos);
    if (ch === 59) {
      if (line === targetLine0) break;
      line += 1;
      genCol = 0;
      pos += 1;
      continue;
    }
    if (ch === 44) {
      pos += 1;
      continue;
    }
    const dGenCol = decodeVlqValue(mappings, pos);
    if (!dGenCol) break;
    genCol += dGenCol.value;
    pos = dGenCol.next;
    if (pos >= mappings.length || mappings.charCodeAt(pos) === 44 || mappings.charCodeAt(pos) === 59) {
      continue;
    }
    const dSource = decodeVlqValue(mappings, pos);
    if (!dSource) break;
    sourceIdx += dSource.value;
    pos = dSource.next;
    const dOrigLine = decodeVlqValue(mappings, pos);
    if (!dOrigLine) break;
    origLine += dOrigLine.value;
    pos = dOrigLine.next;
    const dOrigCol = decodeVlqValue(mappings, pos);
    if (!dOrigCol) break;
    origCol += dOrigCol.value;
    pos = dOrigCol.next;
    if (pos < mappings.length && mappings.charCodeAt(pos) !== 44 && mappings.charCodeAt(pos) !== 59) {
      const dName = decodeVlqValue(mappings, pos);
      if (!dName) break;
      pos = dName.next;
    }
    if (line === targetLine0) {
      const seg = { genCol, sourceIdx, origLine, origCol };
      if (!firstOnLine) firstOnLine = seg;
      if (genCol <= targetCol0) {
        bestSegment = seg;
      } else if (bestSegment) {
        break;
      }
    }
  }
  const chosen = bestSegment ?? firstOnLine;
  if (!chosen || chosen.origLine < 0) return null;
  const rawSource = sources[chosen.sourceIdx] ?? null;
  const file = rawSource && sourceRoot ? `${sourceRoot.replace(/\/+$/, "")}/${rawSource.replace(/^\/+/, "")}` : rawSource;
  return {
    file,
    line: chosen.origLine + 1,
    col: Math.max(1, chosen.origCol + 1)
  };
}
function extractSourceMapUrl(code) {
  const matches = code.matchAll(
    /\/\/[#@]\s*sourceMappingURL=([^\s]+)|\/\*[#@]\s*sourceMappingURL=([^\s*]+)\s*\*\//g
  );
  let last = null;
  for (const match8 of matches) {
    last = (match8[1] ?? match8[2] ?? "").trim() || last;
  }
  return last;
}
function isLoopbackUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]" || host.endsWith(".localhost");
  } catch {
    return false;
  }
}
var SOURCE_MAP_CACHE_TTL_MS = 5e3;
var SOURCE_MAP_CACHE_MAX_ENTRIES = 40;
var sourceMapCache = /* @__PURE__ */ new Map();
function parseDataSourceMap(url) {
  const commaIdx = url.indexOf(",");
  if (commaIdx < 0) return null;
  const header = url.slice(0, commaIdx).toLowerCase();
  const payload = url.slice(commaIdx + 1);
  try {
    const jsonText = header.includes(";base64") ? Buffer.from(payload, "base64").toString("utf8") : decodeURIComponent(payload);
    const parsed = JSON.parse(jsonText);
    return parsed && typeof parsed.mappings === "string" ? parsed : null;
  } catch {
    return null;
  }
}
async function fetchModuleSourceMap(moduleUrl) {
  const now3 = Date.now();
  const cached3 = sourceMapCache.get(moduleUrl);
  if (cached3 && cached3.expiresAt > now3) {
    return cached3.map;
  }
  let resolvedMap = null;
  try {
    const response = await fetch(moduleUrl, {
      signal: AbortSignal.timeout(1500),
      headers: { Accept: "*/*" }
    });
    if (response.ok) {
      const code = await response.text();
      const mapUrl = extractSourceMapUrl(code);
      if (mapUrl) {
        if (mapUrl.startsWith("data:")) {
          resolvedMap = parseDataSourceMap(mapUrl);
        } else {
          const fullMapUrl = new URL(mapUrl, moduleUrl).toString();
          if (isLoopbackUrl(fullMapUrl)) {
            const mapRes = await fetch(fullMapUrl, {
              signal: AbortSignal.timeout(1500),
              headers: { Accept: "application/json,*/*" }
            });
            if (mapRes.ok) {
              const parsed = await mapRes.json();
              if (parsed && typeof parsed.mappings === "string") {
                resolvedMap = parsed;
              }
            }
          }
        }
      }
    }
  } catch {
    resolvedMap = null;
  }
  if (sourceMapCache.size >= SOURCE_MAP_CACHE_MAX_ENTRIES) {
    const firstKey = sourceMapCache.keys().next().value;
    if (firstKey !== void 0) sourceMapCache.delete(firstKey);
  }
  sourceMapCache.set(moduleUrl, {
    expiresAt: now3 + SOURCE_MAP_CACHE_TTL_MS,
    map: resolvedMap
  });
  return resolvedMap;
}
async function resolveViaDevServerSourceMap(previewUrl, reportedFile, generatedLine, generatedCol) {
  if (!previewUrl || !isLoopbackUrl(previewUrl)) return null;
  let moduleUrl;
  if (/^https?:\/\//i.test(reportedFile)) {
    if (!isLoopbackUrl(reportedFile)) return null;
    moduleUrl = reportedFile;
  } else {
    const normalized = reportedFile.replace(/\\/g, "/").replace(/^\/+/, "");
    if (!normalized) return null;
    try {
      const origin = new URL(previewUrl).origin;
      moduleUrl = new URL(`/${normalized}`, origin).toString();
    } catch {
      return null;
    }
  }
  const map10 = await fetchModuleSourceMap(moduleUrl);
  if (!map10) return null;
  return decodeSourceMapPosition(map10, generatedLine, generatedCol);
}

// src/server/sandboxDesignApply.ts
var ALLOWED_SOURCE_EXTENSIONS = /* @__PURE__ */ new Set([
  ".tsx",
  ".ts",
  ".jsx",
  ".js",
  ".mjs",
  ".cjs",
  ".html",
  ".svelte",
  ".vue",
  ".astro",
  ".css",
  ".scss",
  ".mdx"
]);
var SandboxDesignApplyError = class extends TaggedError3()(
  "SandboxDesignApplyError",
  {
    message: String6,
    cause: optional2(Defect())
  }
) {
};
var LiveAtSchema = Struct({
  file: String6,
  line: Number5,
  col: Number5
});
var LiveTargetSchema = Struct({
  componentName: optional2(NullOr(String6)),
  tagName: String6,
  className: optional2(NullOr(String6)),
  alt: optional2(NullOr(String6)),
  textPreview: optional2(NullOr(String6)),
  selector: optional2(NullOr(String6))
});
var SandboxDesignApplyRequestSchema = Union2([
  Struct({
    kind: Literal2("style"),
    workspaceRoot: String6,
    previewUrl: optional2(String6),
    at: optional2(LiveAtSchema),
    target: optional2(LiveTargetSchema),
    css: optional2(Record(String6, String6)),
    change: optional2(
      Struct({
        prop: String6,
        family: optional2(String6),
        value: String6,
        side: optional2(String6),
        was: optional2(String6),
        viewport: optional2(Number5),
        state: optional2(String6),
        variant: optional2(String6)
      })
    )
  }),
  Struct({
    kind: Literal2("text"),
    workspaceRoot: String6,
    previewUrl: optional2(String6),
    at: optional2(LiveAtSchema),
    target: optional2(LiveTargetSchema),
    value: String6,
    was: optional2(String6),
    instance: optional2(Number5)
  }),
  Struct({
    kind: Literal2("move"),
    workspaceRoot: String6,
    previewUrl: optional2(String6),
    from: optional2(LiveAtSchema),
    fromTarget: optional2(LiveTargetSchema),
    to: optional2(LiveAtSchema),
    toTarget: optional2(LiveTargetSchema),
    place: Literals(["before", "after", "inside"])
  }),
  Struct({
    kind: Literal2("reorder-sibling"),
    workspaceRoot: String6,
    previewUrl: optional2(String6),
    at: optional2(LiveAtSchema),
    target: optional2(LiveTargetSchema),
    direction: optional2(Literals(["up", "down"])),
    fromIndex: optional2(Number5),
    toIndex: optional2(Number5)
  }),
  Struct({
    kind: Literal2("insert"),
    workspaceRoot: String6,
    previewUrl: optional2(String6),
    at: optional2(LiveAtSchema),
    target: optional2(LiveTargetSchema),
    elementKind: String6,
    place: optional2(Literals(["before", "after", "inside"])),
    text: optional2(String6),
    imageSrc: optional2(String6)
  }),
  Struct({
    kind: Literal2("duplicate"),
    workspaceRoot: String6,
    previewUrl: optional2(String6),
    at: optional2(LiveAtSchema),
    target: optional2(LiveTargetSchema)
  }),
  Struct({
    kind: Literal2("delete"),
    workspaceRoot: String6,
    previewUrl: optional2(String6),
    at: optional2(LiveAtSchema),
    target: optional2(LiveTargetSchema)
  }),
  Struct({
    kind: Literal2("remove-class"),
    workspaceRoot: String6,
    previewUrl: optional2(String6),
    at: optional2(LiveAtSchema),
    target: optional2(LiveTargetSchema),
    className: String6
  }),
  Struct({
    kind: Literal2("image"),
    workspaceRoot: String6,
    previewUrl: optional2(String6),
    at: optional2(LiveAtSchema),
    target: optional2(LiveTargetSchema),
    imageSrc: String6
  }),
  Struct({
    kind: Literal2("restore"),
    workspaceRoot: String6,
    files: ArraySchema(
      Struct({
        path: String6,
        content: String6
      })
    )
  })
]);
function isWithinRoot(pathSvc, realRoot, realCandidate, platform) {
  const normRoot = platform === "win32" ? realRoot.toLowerCase() : realRoot;
  const normCandidate = platform === "win32" ? realCandidate.toLowerCase() : realCandidate;
  const rootPrefix = normRoot.endsWith(pathSvc.sep) ? normRoot : `${normRoot}${pathSvc.sep}`;
  return normCandidate === normRoot || normCandidate.startsWith(rootPrefix);
}
var resolveWorkspaceRoot = fnUntraced2(function* (workspaceRoot) {
  const fs = yield* FileSystem;
  const pathSvc = yield* Path;
  if (!workspaceRoot || workspaceRoot.includes("\0") || !pathSvc.isAbsolute(workspaceRoot)) {
    return yield* new SandboxDesignApplyError({ message: "Invalid workspaceRoot" });
  }
  const info = yield* fs.stat(workspaceRoot).pipe(
    mapError2(
      (cause) => new SandboxDesignApplyError({ message: "workspaceRoot not found", cause })
    )
  );
  if (info.type !== "Directory") {
    return yield* new SandboxDesignApplyError({ message: "workspaceRoot is not a directory" });
  }
  return yield* fs.realPath(workspaceRoot).pipe(
    mapError2(
      (cause) => new SandboxDesignApplyError({ message: "Could not resolve workspaceRoot", cause })
    )
  );
});
var resolveContainedSourceFile = fnUntraced2(function* (realRoot, file) {
  const fs = yield* FileSystem;
  const pathSvc = yield* Path;
  const platform = yield* Platform;
  if (!file || file.includes("\0")) {
    return yield* new SandboxDesignApplyError({ message: "Invalid source file path" });
  }
  const candidate = pathSvc.resolve(realRoot, file);
  const ext = pathSvc.extname(candidate).toLowerCase();
  if (!ALLOWED_SOURCE_EXTENSIONS.has(ext)) {
    return yield* new SandboxDesignApplyError({
      message: `Unsupported source file extension: ${ext || "(none)"}`
    });
  }
  const realCandidate = yield* fs.realPath(candidate).pipe(
    mapError2(
      (cause) => new SandboxDesignApplyError({ message: "Source file not found", cause })
    )
  );
  if (!isWithinRoot(pathSvc, realRoot, realCandidate, platform)) {
    return yield* new SandboxDesignApplyError({ message: "Source file escapes workspace root" });
  }
  return realCandidate;
});
var writeChanges = fnUntraced2(function* (realRoot, changes) {
  const fs = yield* FileSystem;
  const written = [];
  const snapshots = [];
  for (const change of changes) {
    if (change.encoding === "base64") {
      return yield* new SandboxDesignApplyError({
        message: "Binary file writes are not supported"
      });
    }
    const targetPath = yield* resolveContainedSourceFile(realRoot, change.path);
    yield* fs.writeFileString(targetPath, change.after).pipe(
      mapError2(
        (cause) => new SandboxDesignApplyError({ message: "Failed to write source file", cause })
      )
    );
    written.push(targetPath);
    snapshots.push({ path: targetPath, before: change.before, after: change.after });
  }
  return { written, snapshots };
});
var SKIP_SCAN_DIRS = /* @__PURE__ */ new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  ".next",
  "android",
  "ios",
  "coverage",
  ".t3",
  "out",
  ".turbo"
]);
function escapeRegExp(value3) {
  return value3.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function normalizeMatchText(value3) {
  return value3.replace(/\s+/g, " ").replace(/[’‘]/g, "'").replace(/[“”]/g, '"').trim();
}
function offsetToLiveAt(text, offset2, file) {
  const before = text.slice(0, Math.max(0, offset2)).split("\n");
  return {
    file,
    line: before.length,
    col: (before[before.length - 1]?.length ?? 0) + 1
  };
}
var WORKSPACE_FILE_CACHE_TTL_MS = 15e3;
var workspaceFileCache = /* @__PURE__ */ new Map();
var walkWorkspaceFiles = fnUntraced2(function* (realRoot, extensions, maxFiles = 500) {
  const cacheKey = `${realRoot}|${[...extensions].sort().join(",")}|${maxFiles}`;
  const now3 = yield* currentTimeMillis2;
  const cached3 = workspaceFileCache.get(cacheKey);
  if (cached3 && cached3.expiresAt > now3) {
    return cached3.files;
  }
  const fs = yield* FileSystem;
  const pathSvc = yield* Path;
  const results2 = [];
  const queue = [realRoot];
  while (queue.length > 0 && results2.length < maxFiles) {
    const dir = queue.shift();
    const entries = yield* fs.readDirectory(dir).pipe(orElseSucceed2(() => []));
    const ordered = dir === realRoot ? [...entries].sort((a, b) => a === "src" ? -1 : b === "src" ? 1 : a.localeCompare(b)) : entries;
    for (const entry of ordered) {
      if (results2.length >= maxFiles) break;
      if (entry.startsWith(".") || SKIP_SCAN_DIRS.has(entry)) continue;
      const fullPath = pathSvc.join(dir, entry);
      const stat3 = yield* fs.stat(fullPath).pipe(orElseSucceed2(() => null));
      if (!stat3) continue;
      if (stat3.type === "Directory") {
        queue.push(fullPath);
      } else if (stat3.type === "File") {
        const ext = pathSvc.extname(entry).toLowerCase();
        if (extensions.has(ext)) {
          results2.push(pathSvc.relative(realRoot, fullPath).replace(/\\/g, "/"));
        }
      }
    }
  }
  workspaceFileCache.set(cacheKey, {
    expiresAt: now3 + WORKSPACE_FILE_CACHE_TTL_MS,
    files: results2
  });
  return results2;
});
function textMatchesNeedle(rawWithTags, needlePrefix) {
  const spaced3 = normalizeMatchText(rawWithTags.replace(/<[^>]*>/g, " "));
  if (spaced3.includes(needlePrefix)) return true;
  const compactNeedle = needlePrefix.replace(/\s+/g, "");
  if (compactNeedle.length >= 6) {
    const compactRaw = normalizeMatchText(rawWithTags.replace(/<[^>]*>/g, "")).replace(/\s+/g, "");
    if (compactRaw.includes(compactNeedle)) return true;
  }
  return false;
}
function sourceContainsNeedle(source, propName, needlePrefix) {
  const pattern = new RegExp(
    `\\b${escapeRegExp(propName)}\\b\\s*[:=]\\s*(?:(['"\`])([\\s\\S]{3,800}?)\\1|(?:\\(\\s*)?<>([\\s\\S]{3,500}?)</>)`,
    "g"
  );
  for (const m of source.matchAll(pattern)) {
    const raw = m[2] ?? m[3] ?? "";
    if (textMatchesNeedle(raw, needlePrefix)) {
      return true;
    }
  }
  return false;
}
function hasTopLevelComma(openTag) {
  let quote = "";
  let depth = 0;
  for (let i = 1; i < openTag.length - 1; i += 1) {
    const ch = openTag[i];
    if (quote) {
      if (ch === "\\" && i + 1 < openTag.length) {
        i += 1;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
    } else if (ch === "{" || ch === "(" || ch === "[") {
      depth += 1;
    } else if ((ch === "}" || ch === ")" || ch === "]") && depth > 0) {
      depth -= 1;
    } else if (ch === "," && depth === 0) {
      return true;
    }
  }
  return false;
}
function matchAttrValueNeedle(openTag, source, attrNames, needle, needlePrefix) {
  if (needlePrefix.length < 2) return false;
  const namesGroup = attrNames.map(escapeRegExp).join("|");
  const attrPattern = new RegExp(
    `\\b(?:${namesGroup})=(?:(['"])((?:\\\\.|(?!\\1)[^\\\\\\r\\n])*?)\\1|\\{\\s*(['"\`])((?:\\\\.|(?!\\3)[^\\\\\\r\\n])*?)\\3\\s*\\}|\\{([A-Za-z_$][\\w$.]*)\\})`,
    "g"
  );
  for (const match8 of openTag.matchAll(attrPattern)) {
    const literal = match8[2] ?? match8[4];
    if (literal !== void 0) {
      const norm = normalizeMatchText(literal);
      if (norm.length >= 2 && (norm.includes(needlePrefix) || norm.length >= 4 && needle.includes(norm.slice(0, 32)))) {
        return true;
      }
      continue;
    }
    const expr = match8[5];
    const propName = expr?.split(".").pop();
    if (propName && needlePrefix.length >= 3 && sourceContainsNeedle(source, propName, needlePrefix)) {
      return true;
    }
  }
  return false;
}
var JSX_EXTENSIONS = /* @__PURE__ */ new Set([".tsx", ".jsx", ".vue", ".svelte"]);
var TEXT_FALLBACK_EXTENSIONS = /* @__PURE__ */ new Set([".tsx", ".jsx", ".ts", ".js", ".vue", ".svelte"]);
var CSS_EXTENSIONS = /* @__PURE__ */ new Set([".css"]);
var TAILWIND_PACKAGES = [
  "tailwindcss",
  "@tailwindcss/vite",
  "@tailwindcss/postcss",
  "@tailwindcss/cli",
  "@tailwindcss/webpack",
  "tailwind-merge"
];
var TAILWIND_CONFIG_FILES = [
  "tailwind.config.ts",
  "tailwind.config.js",
  "tailwind.config.mjs",
  "tailwind.config.cjs"
];
var TAILWIND_CSS_DIRECTIVE_RE = /@import\s+(?:url\(\s*)?["']tailwindcss["']|@tailwind\s+(?:base|components|utilities)\b/;
var tailwindWorkspaceCache = /* @__PURE__ */ new Map();
function packageJsonHasTailwind(raw) {
  try {
    const parsed = JSON.parse(raw);
    const allDeps = {
      ...parsed.dependencies,
      ...parsed.devDependencies,
      ...parsed.peerDependencies
    };
    return TAILWIND_PACKAGES.some((pkg) => Object.prototype.hasOwnProperty.call(allDeps, pkg));
  } catch {
    return false;
  }
}
var isTailwindWorkspace = fnUntraced2(function* (realRoot, targetRelFile) {
  const fs = yield* FileSystem;
  const pathSvc = yield* Path;
  const platform = yield* Platform;
  const targetDir = targetRelFile ? pathSvc.dirname(pathSvc.resolve(realRoot, targetRelFile)) : realRoot;
  const cacheKey = `${realRoot}|${targetDir}`;
  const now3 = yield* currentTimeMillis2;
  const cached3 = tailwindWorkspaceCache.get(cacheKey);
  if (cached3 && cached3.expiresAt > now3) {
    return cached3.isTailwind;
  }
  const dirsToCheck = [];
  let cursor = isWithinRoot(pathSvc, realRoot, targetDir, platform) ? targetDir : realRoot;
  while (isWithinRoot(pathSvc, realRoot, cursor, platform)) {
    dirsToCheck.push(cursor);
    if (normalizePathForCompare(cursor, platform) === normalizePathForCompare(realRoot, platform)) {
      break;
    }
    const parent = pathSvc.dirname(cursor);
    if (parent === cursor) break;
    cursor = parent;
  }
  let detected = false;
  for (const dir of dirsToCheck) {
    for (const cfg of TAILWIND_CONFIG_FILES) {
      const exists = yield* fs.exists(pathSvc.join(dir, cfg)).pipe(orElseSucceed2(() => false));
      if (exists) {
        detected = true;
        break;
      }
    }
    if (detected) break;
    const pkgRaw = yield* fs.readFileString(pathSvc.join(dir, "package.json")).pipe(orElseSucceed2(() => ""));
    if (pkgRaw && packageJsonHasTailwind(pkgRaw)) {
      detected = true;
      break;
    }
  }
  if (!detected) {
    for (const sheet of PREFERRED_GLOBAL_SHEETS) {
      const candidate = pathSvc.resolve(realRoot, sheet);
      const cssRaw = yield* fs.readFileString(candidate).pipe(orElseSucceed2(() => ""));
      if (cssRaw && TAILWIND_CSS_DIRECTIVE_RE.test(cssRaw)) {
        detected = true;
        break;
      }
    }
  }
  tailwindWorkspaceCache.set(cacheKey, {
    expiresAt: now3 + WORKSPACE_FILE_CACHE_TTL_MS,
    isTailwind: detected
  });
  return detected;
});
function normalizePathForCompare(value3, platform) {
  const normalized = value3.replaceAll("\\", "/").replace(/\/+$/, "");
  return platform === "win32" ? normalized.toLowerCase() : normalized;
}
var resolveTargetInWorkspace = fnUntraced2(function* (realRoot, target, preferredFile) {
  const fs = yield* FileSystem;
  const pathSvc = yield* Path;
  const tagName = target.tagName.trim();
  if (!tagName) return null;
  const files = yield* walkWorkspaceFiles(realRoot, JSX_EXTENSIONS);
  const compName = target.componentName?.trim() || "";
  const normalizedPreferred = preferredFile?.replace(/\\/g, "/") || "";
  const sortedFiles = compName || normalizedPreferred ? [...files].sort((a, b) => {
    const aPref = normalizedPreferred && a === normalizedPreferred ? 0 : 1;
    const bPref = normalizedPreferred && b === normalizedPreferred ? 0 : 1;
    if (aPref !== bPref) return aPref - bPref;
    if (!compName) return 0;
    const aHit = a.toLowerCase().includes(compName.toLowerCase()) ? 0 : 1;
    const bHit = b.toLowerCase().includes(compName.toLowerCase()) ? 0 : 1;
    return aHit - bHit;
  }) : files;
  const selectorSegments = (target.selector ?? "").split(">").map((s) => s.trim()).filter(Boolean);
  const lastSeg = selectorSegments.at(-1) ?? "";
  const parentSeg = selectorSegments.length >= 2 ? selectorSegments.at(-2) ?? "" : "";
  const parentId = parentSeg.match(/#([\w-]+)/)?.[1] ?? "";
  const parentTag = parentSeg.match(/^([a-zA-Z][\w-]*)/)?.[1]?.toLowerCase() ?? "";
  const parentClasses = [...parentSeg.matchAll(/\.([\w-]+)/g)].map((m) => m[1]).filter((tok) => tok.length >= 2 && isSemanticClassToken(tok));
  const targetId = lastSeg.match(/#([\w-]+)/)?.[1] ?? "";
  const nthMatch = lastSeg.match(/:nth-of-type\((\d+)\)/);
  const nthIndex = nthMatch ? Number.parseInt(nthMatch[1], 10) : 0;
  const classTokens = (target.className ?? "").split(/\s+/).filter((c) => c.length >= 2);
  const needle = normalizeMatchText(target.textPreview ?? "").slice(0, 80);
  const needlePrefix = needle.slice(0, 36);
  const altNeedle = normalizeMatchText(target.alt ?? "").slice(0, 80);
  const altPrefix = altNeedle.slice(0, 36);
  const tagPattern = new RegExp(
    `<(${escapeRegExp(tagName)}|[A-Z][A-Za-z0-9_]*(?:\\.[A-Z][A-Za-z0-9_]*)*)(?=[\\s/>])`,
    "g"
  );
  let bestScore = 0;
  let bestFile = "";
  let bestSource = "";
  let bestMatches = [];
  for (const relPath of sortedFiles) {
    const fullPath = pathSvc.resolve(realRoot, relPath);
    const source = yield* fs.readFileString(fullPath).pipe(orElseSucceed2(() => ""));
    if (!source) continue;
    let fileBonus = normalizedPreferred && relPath === normalizedPreferred ? 40 : 0;
    if (compName) {
      const stem = relPath.split("/").pop()?.replace(/\.[^.]+$/, "") ?? "";
      if (stem.toLowerCase() === compName.toLowerCase()) fileBonus += 30;
      else if (new RegExp(`\\b(?:function|const|class)\\s+${escapeRegExp(compName)}\\b`).test(source)) {
        fileBonus += 25;
      }
    }
    const candidates = [];
    for (const match8 of source.matchAll(tagPattern)) {
      const matchedTag = match8[1];
      const isCustom = /^[A-Z]/.test(matchedTag);
      const start = match8.index;
      if (start > 0 && /[A-Za-z0-9_$]/.test(source[start - 1])) continue;
      const tagEnd = openTagEnd(source, start);
      if (tagEnd < 0) continue;
      const openTag = source.slice(start, tagEnd + 1);
      if (isCustom && hasTopLevelComma(openTag)) continue;
      const isSelfClosing = openTag.endsWith("/>");
      const closeIdx = isSelfClosing ? -1 : source.indexOf(`</${matchedTag}>`, tagEnd + 1);
      if (isCustom && !isSelfClosing && closeIdx < 0 && !openTag.includes("=")) continue;
      const innerSnippet = isSelfClosing ? "" : source.slice(tagEnd + 1, closeIdx >= 0 ? Math.min(closeIdx, tagEnd + 400) : tagEnd + 400);
      let identifierScore = 0;
      if (targetId && new RegExp(`\\bid=(?:"${escapeRegExp(targetId)}"|'${escapeRegExp(targetId)}')`).test(
        openTag
      )) {
        identifierScore += 80;
      }
      let matchedClasses = 0;
      for (const tok of classTokens) {
        if (new RegExp(`(?:^|[\\s"'\`{])${escapeRegExp(tok)}(?:$|[\\s"'\`}])`).test(openTag)) {
          matchedClasses += 1;
          identifierScore += matchedClasses === 1 ? 100 : 10;
          if (tok.length >= 10) identifierScore += 5;
        }
      }
      if (altPrefix.length >= 2 && matchAttrValueNeedle(openTag, source, ["alt"], altNeedle, altPrefix)) {
        identifierScore += 85;
      } else if (tagName === "img" && needlePrefix.length >= 3 && matchAttrValueNeedle(openTag, source, ["alt"], needle, needlePrefix)) {
        identifierScore += 80;
      }
      if (needlePrefix.length >= 3) {
        let matchedText = false;
        if (innerSnippet) {
          const plainInner = normalizeMatchText(innerSnippet.replace(/<[^>]*>/g, " "));
          if (plainInner.length >= 3 && (textMatchesNeedle(innerSnippet, needlePrefix) || plainInner.length >= 6 && needle.includes(plainInner.slice(0, 32)))) {
            identifierScore += 65;
            matchedText = true;
          } else {
            for (const expr of innerSnippet.matchAll(/\{([A-Za-z_$][\w$.]*)\}/g)) {
              const propName = expr[1].split(".").pop();
              if (propName && sourceContainsNeedle(source, propName, needlePrefix)) {
                identifierScore += 110;
                matchedText = true;
                break;
              }
            }
          }
        }
        if (!matchedText && isCustom && matchAttrValueNeedle(
          openTag,
          source,
          ["label", "title", "text", "caption", "placeholder", "aria-label"],
          needle,
          needlePrefix
        )) {
          identifierScore += 60;
        }
      }
      if (identifierScore <= 0) continue;
      let score = fileBonus + identifierScore;
      if (isCustom && compName) {
        if (matchedTag === compName) {
          score += 55;
        } else if (matchedTag.endsWith(`.${compName}`)) {
          score += 45;
        }
      } else if (!isCustom && matchedTag === tagName) {
        score += 20;
      }
      if (classTokens.length === 0 && /\b(?:class|className)\s*=/.test(openTag)) {
        score -= 30;
      }
      if (parentId || parentClasses.length > 0 || parentTag) {
        const ancestorWindow = source.slice(Math.max(0, start - 600), start);
        if (parentId && new RegExp(`\\bid=(?:"${escapeRegExp(parentId)}"|'${escapeRegExp(parentId)}')`).test(
          ancestorWindow
        )) {
          score += 50;
        }
        if (parentClasses.some((tok) => ancestorWindow.includes(tok))) {
          score += 45;
        } else if (parentTag && new RegExp(`<${escapeRegExp(parentTag)}(?=[\\s>])`, "i").test(ancestorWindow)) {
          score += 15;
        }
      }
      candidates.push({ start, score, matchedTag });
    }
    if (candidates.length === 0) continue;
    const localMax = Math.max(...candidates.map((c) => c.score));
    if (localMax > bestScore) {
      bestScore = localMax;
      bestFile = relPath;
      bestSource = source;
      bestMatches = candidates.filter((c) => c.score >= localMax - 5).sort((a, b) => b.score - a.score);
    }
  }
  if (bestMatches.length === 0 || !bestFile) return null;
  if (bestMatches.length > 1 && nthIndex < 1 && bestMatches[0].score === bestMatches[1].score) {
    return null;
  }
  const picked = bestMatches.length > 1 && nthIndex >= 1 ? bestMatches[Math.min(nthIndex - 1, bestMatches.length - 1)] : bestMatches[0];
  return {
    at: offsetToLiveAt(bestSource, picked.start, bestFile),
    tagName: picked.matchedTag,
    isCustomComponent: /^[A-Z]/.test(picked.matchedTag),
    fileSource: bestSource,
    offset: picked.start
  };
});
function isInsideMapCallback(source, targetOffset) {
  const limit = Math.min(source.length, Math.max(0, targetOffset));
  const parenStack = [];
  let i = 0;
  while (i < limit) {
    const ch = source[i];
    if (ch === "'" || ch === '"' || ch === "`") {
      const quote = ch;
      i += 1;
      while (i < limit) {
        if (source[i] === "\\") {
          i += 2;
          continue;
        }
        if (source[i] === quote) {
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }
    if (ch === "/" && source[i + 1] === "/") {
      i += 2;
      while (i < limit && source[i] !== "\n") i += 1;
      continue;
    }
    if (ch === "/" && source[i + 1] === "*") {
      i += 2;
      while (i < limit && !(source[i] === "*" && source[i + 1] === "/")) i += 1;
      i += 2;
      continue;
    }
    if (ch === "(") {
      const before = source.slice(Math.max(0, i - 24), i);
      const isMapCall = /\.\s*(?:map|flatMap)\s*$/.test(before);
      parenStack.push(isMapCall);
      i += 1;
      continue;
    }
    if (ch === ")") {
      parenStack.pop();
      i += 1;
      continue;
    }
    i += 1;
  }
  return parenStack.some(Boolean);
}
function readBalanced(source, openIndex, openChar, closeChar) {
  if (source[openIndex] !== openChar) return null;
  let depth = 0;
  let quote = "";
  for (let i = openIndex; i < source.length; i += 1) {
    const ch = source[i];
    if (quote) {
      if (ch === "\\") {
        i += 1;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === "'" || ch === '"' || ch === "`") {
      quote = ch;
    } else if (ch === openChar) {
      depth += 1;
    } else if (ch === closeChar) {
      depth -= 1;
      if (depth === 0) {
        return source.slice(openIndex, i + 1);
      }
    }
  }
  return null;
}
function checkComponentSignatureAcceptsProp(source, componentName, propName) {
  const simpleName = componentName.split(".").pop() ?? componentName;
  const escapedName = escapeRegExp(simpleName);
  const patterns = [
    new RegExp(`\\bfunction\\s+${escapedName}\\s*(?:<[^>]*>)?\\s*\\(`),
    new RegExp(
      `\\bconst\\s+${escapedName}\\s*(?::[^=]+)?=\\s*(?:(?:React\\.)?(?:memo|forwardRef)\\s*(?:<[^>]*>)?\\s*\\(\\s*)*(?:function(?:\\s+[A-Za-z_$][\\w$]*)?\\s*)?(?:<[^>]*>)?\\s*\\(`
    )
  ];
  for (const pattern of patterns) {
    const match8 = source.match(pattern);
    if (!match8 || match8.index === void 0) continue;
    const parenIdx = match8.index + match8[0].length - 1;
    const paramsBlock = readBalanced(source, parenIdx, "(", ")");
    if (!paramsBlock) continue;
    const inner = paramsBlock.slice(1, -1).trim();
    if (!inner) return false;
    if (inner.startsWith("{")) {
      const destructured = readBalanced(inner, 0, "{", "}");
      if (!destructured) return true;
      if (/\.\.\.\s*[A-Za-z_$][\w$]*/.test(destructured)) return true;
      return new RegExp(`\\b${escapeRegExp(propName)}\\b`).test(destructured);
    }
    const firstParamMatch = inner.match(/^([A-Za-z_$][\w$]*)/);
    if (!firstParamMatch?.[1]) return true;
    const paramName = firstParamMatch[1];
    const bodyWindow = source.slice(
      parenIdx + paramsBlock.length,
      parenIdx + paramsBlock.length + 2500
    );
    const escapedParam = escapeRegExp(paramName);
    if (new RegExp(`\\.\\.\\.\\s*${escapedParam}\\b`).test(bodyWindow) || new RegExp(`\\b${escapedParam}\\s*\\??\\.\\s*${escapeRegExp(propName)}\\b`).test(
      bodyWindow
    ) || new RegExp(`\\b${escapedParam}\\s*\\[\\s*['"]${escapeRegExp(propName)}['"]\\s*\\]`).test(
      bodyWindow
    )) {
      return true;
    }
    const destructFromParam = bodyWindow.match(
      new RegExp(`\\{([\\s\\S]{0,400}?)\\}\\s*=\\s*${escapedParam}\\b`)
    );
    if (destructFromParam?.[1]) {
      const fields = destructFromParam[1];
      if (/\.\.\.\s*[A-Za-z_$][\w$]*/.test(fields)) return true;
      if (new RegExp(`\\b${escapeRegExp(propName)}\\b`).test(fields)) return true;
    }
    return false;
  }
  return null;
}
var IMPORT_RESOLUTION_CANDIDATES = [
  "",
  ".tsx",
  ".ts",
  ".jsx",
  ".js",
  "/index.tsx",
  "/index.ts",
  "/index.jsx",
  "/index.js"
];
var componentAcceptsProp = fnUntraced2(function* (realRoot, usageFile, usageSource, componentName, propName) {
  const inlineResult = checkComponentSignatureAcceptsProp(usageSource, componentName, propName);
  if (inlineResult !== null) return inlineResult;
  const fs = yield* FileSystem;
  const pathSvc = yield* Path;
  const rootName = componentName.split(".")[0];
  const escapedRoot = escapeRegExp(rootName);
  const importPattern = new RegExp(
    `import\\s+(?:${escapedRoot}\\b(?:\\s*,\\s*\\{[^}]*\\})?|\\{[^}]*\\b(?:(?:[A-Za-z_$][\\w$]*\\s+as\\s+)?${escapedRoot})\\b[^}]*\\})\\s+from\\s+['"]([^'"]+)['"]`
  );
  const importMatch = usageSource.match(importPattern);
  const spec = importMatch?.[1];
  if (!spec) return true;
  const isRelative = spec.startsWith("./") || spec.startsWith("../");
  const isAlias = spec.startsWith("@/") || spec.startsWith("~/");
  if (!isRelative && !isAlias) return true;
  const usageDir = pathSvc.dirname(usageFile);
  const basePath = isAlias ? `src/${spec.slice(2)}` : pathSvc.join(usageDir, spec).replace(/\\/g, "/");
  for (const suffix of IMPORT_RESOLUTION_CANDIDATES) {
    const candidateRel = `${basePath}${suffix}`;
    const resolved2 = yield* resolveContainedSourceFile(realRoot, candidateRel).pipe(
      orElseSucceed2(() => "")
    );
    if (!resolved2) continue;
    const defSource = yield* fs.readFileString(resolved2).pipe(orElseSucceed2(() => ""));
    if (!defSource) continue;
    const defResult = checkComponentSignatureAcceptsProp(defSource, componentName, propName);
    if (defResult !== null) return defResult;
  }
  return true;
});
var UTILITY_CLASS_RE = /^(?:flex|inline-flex|grid|inline-grid|block|inline-block|inline|hidden|contents|relative|absolute|fixed|sticky|static|container|mx-auto|my-auto|sr-only|not-sr-only|truncate|(?:min-|max-)?(?:w|h|size)-|(?:p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|space-[xy]|inset|top|right|bottom|left|z|order|col|row|flex|grow|shrink|basis|items|justify|self|content|place|text|font|leading|tracking|bg|border|rounded|shadow|ring|outline|opacity|transition|duration|ease|animate|scale|rotate|translate|cursor|select|pointer-events|overflow|whitespace|break|align)(?:$|-))/i;
var UNSAFE_SELECTOR_RE = /[{};@\r\n]|\/\*|\*\//;
function isSemanticClassToken(token) {
  const clean = token.replace(/\\(.)/g, "$1").trim();
  if (clean.length < 2) return false;
  if (clean.includes(":")) return false;
  return !UTILITY_CLASS_RE.test(clean);
}
function buildSafeCssFallbackSelector(target) {
  if (!target) return null;
  const rawSelector = target.selector?.trim() ?? "";
  if (rawSelector && rawSelector.length <= 240 && !UNSAFE_SELECTOR_RE.test(rawSelector)) {
    const hasId = /#[A-Za-z_-][\w\\-]*/.test(rawSelector);
    if (hasId) return rawSelector;
    const classMatches = [...rawSelector.matchAll(/\.([A-Za-z_-][\w\\-]*)/g)].map((m) => m[1]);
    const hasSemanticClass = classMatches.some(isSemanticClassToken);
    if (hasSemanticClass) return rawSelector;
  }
  const classTokens = (target.className ?? "").split(/\s+/).filter(Boolean);
  const semantic = classTokens.find(isSemanticClassToken);
  if (semantic && !UNSAFE_SELECTOR_RE.test(semantic)) {
    const tag2 = target.tagName.trim().toLowerCase();
    const safeTag = /^[a-z][a-z0-9-]*$/.test(tag2) ? tag2 : "";
    return safeTag ? `${safeTag}.${semantic}` : `.${semantic}`;
  }
  return null;
}
var PREFERRED_GLOBAL_SHEETS = [
  "src/index.css",
  "src/app.css",
  "src/App.css",
  "src/styles.css",
  "src/style.css",
  "src/global.css",
  "src/styles/global.css",
  "src/styles/globals.css",
  "src/styles/app.css",
  "src/assets/main.css",
  "app/globals.css",
  "src/app/globals.css",
  "styles/globals.css",
  "app/app.css"
];
var ENTRY_FILES = [
  "src/main.tsx",
  "src/main.ts",
  "src/main.jsx",
  "src/main.js",
  "src/App.tsx",
  "src/App.jsx",
  "app/layout.tsx",
  "app/layout.jsx",
  "src/app/layout.tsx",
  "src/app/layout.jsx"
];
var CSS_IMPORT_RE = /import\s+['"]([^'"]+\.css)['"]/g;
function resolveImportedRelPath(fromFile, spec) {
  if (spec.endsWith(".module.css")) return null;
  if (spec.startsWith("@/") || spec.startsWith("~/")) {
    return `src/${spec.slice(2)}`;
  }
  if (!spec.startsWith("./") && !spec.startsWith("../")) {
    return null;
  }
  const parts = fromFile.replace(/\\/g, "/").split("/").slice(0, -1);
  for (const piece of spec.split("/")) {
    if (piece === "..") {
      if (parts.length === 0) return null;
      parts.pop();
    } else if (piece !== "." && piece !== "") {
      parts.push(piece);
    }
  }
  return parts.join("/");
}
var resolveFallbackStylesheet = fnUntraced2(function* (realRoot, preferredSourceFile) {
  const fs = yield* FileSystem;
  const tryExistingSheet = fnUntraced2(function* (relPath) {
    if (!relPath || relPath.endsWith(".module.css")) return null;
    const resolved2 = yield* resolveContainedSourceFile(realRoot, relPath).pipe(
      orElseSucceed2(() => "")
    );
    if (!resolved2) return null;
    return relPath.replace(/\\/g, "/");
  });
  if (preferredSourceFile) {
    const sourcePath = yield* resolveContainedSourceFile(realRoot, preferredSourceFile).pipe(
      orElseSucceed2(() => "")
    );
    if (sourcePath) {
      const source = yield* fs.readFileString(sourcePath).pipe(orElseSucceed2(() => ""));
      for (const match8 of source.matchAll(CSS_IMPORT_RE)) {
        const rel = resolveImportedRelPath(preferredSourceFile, match8[1]);
        if (!rel) continue;
        const found2 = yield* tryExistingSheet(rel);
        if (found2) return found2;
      }
    }
  }
  for (const candidate of PREFERRED_GLOBAL_SHEETS) {
    const found2 = yield* tryExistingSheet(candidate);
    if (found2) return found2;
  }
  for (const entry of ENTRY_FILES) {
    const entryPath = yield* resolveContainedSourceFile(realRoot, entry).pipe(
      orElseSucceed2(() => "")
    );
    if (!entryPath) continue;
    const entrySource = yield* fs.readFileString(entryPath).pipe(orElseSucceed2(() => ""));
    for (const match8 of entrySource.matchAll(CSS_IMPORT_RE)) {
      const rel = resolveImportedRelPath(entry, match8[1]);
      if (!rel) continue;
      const found2 = yield* tryExistingSheet(rel);
      if (found2) return found2;
    }
  }
  const allCss = yield* walkWorkspaceFiles(realRoot, CSS_EXTENSIONS);
  const nonModuleCss = allCss.filter((f) => !f.endsWith(".module.css"));
  if (nonModuleCss.length === 0) return null;
  const ranked = [...nonModuleCss].sort((a, b) => {
    const score = (p) => {
      const base = p.split("/").pop()?.toLowerCase() ?? "";
      if (base === "index.css" || base === "globals.css" || base === "global.css") return 0;
      if (base === "app.css" || base === "styles.css" || base === "style.css" || base === "main.css") {
        return 1;
      }
      return 2;
    };
    const diff = score(a) - score(b);
    return diff !== 0 ? diff : a.length - b.length;
  });
  return ranked[0] ?? null;
});
function parseCssDeclarations(block) {
  const decls = /* @__PURE__ */ new Map();
  for (const part of block.split(";")) {
    const colon = part.indexOf(":");
    if (colon <= 0) continue;
    const prop = part.slice(0, colon).trim();
    const val = part.slice(colon + 1).trim();
    if (prop && val) decls.set(prop, val);
  }
  return decls;
}
function formatCssRule(selector, decls, indent = "") {
  const lines = [...decls].map(([prop, value3]) => `${indent}  ${prop}: ${value3};`);
  return `${indent}${selector} {
${lines.join("\n")}
${indent}}`;
}
function upsertCssRule(body, selector, css) {
  const rulePattern = new RegExp(`(^|\\n)([ \\t]*)${escapeRegExp(selector)}\\s*\\{([^}]*)\\}`, "g");
  const matches = [...body.matchAll(rulePattern)];
  const topLevel = matches.filter((m) => {
    let depth = 0;
    for (let i = 0; i < m.index; i += 1) {
      if (body[i] === "{") depth += 1;
      else if (body[i] === "}" && depth > 0) depth -= 1;
    }
    return depth === 0;
  }).pop();
  const decls = topLevel ? parseCssDeclarations(topLevel[3]) : /* @__PURE__ */ new Map();
  for (const [prop, value3] of Object.entries(css)) {
    if (value3 === "") decls.delete(prop);
    else decls.set(prop, value3);
  }
  if (topLevel) {
    if (decls.size === 0) {
      return body.slice(0, topLevel.index) + body.slice(topLevel.index + topLevel[0].length).replace(/^\n(?=\s*\n)/, "");
    }
    const replacement = formatCssRule(selector, decls, topLevel[2]);
    return body.slice(0, topLevel.index) + topLevel[1] + replacement + body.slice(topLevel.index + topLevel[0].length);
  }
  if (decls.size === 0) return body;
  const head2 = body.trimEnd();
  return `${head2}${head2 ? "\n\n" : ""}${formatCssRule(selector, decls)}
`;
}
var applyCssFallback = fnUntraced2(function* (realRoot, target, css, preferredSourceFile, fallbackReason) {
  if (!css || Object.keys(css).length === 0) {
    return {
      ok: false,
      status: "skipped",
      reason: `Applied live in preview. ${fallbackReason} (no CSS properties to fall back).`
    };
  }
  const selector = buildSafeCssFallbackSelector(target);
  if (!selector) {
    return {
      ok: false,
      status: "unmatched",
      reason: `Applied live in preview. ${fallbackReason} and no specific CSS selector is available.`
    };
  }
  const sheetRelPath = yield* resolveFallbackStylesheet(realRoot, preferredSourceFile);
  if (!sheetRelPath) {
    return {
      ok: false,
      status: "skipped",
      reason: `Applied live in preview. ${fallbackReason} and no project stylesheet was found for CSS fallback.`
    };
  }
  const fs = yield* FileSystem;
  const fullSheetPath = yield* resolveContainedSourceFile(realRoot, sheetRelPath);
  const before = yield* fs.readFileString(fullSheetPath).pipe(
    mapError2(
      (cause) => new SandboxDesignApplyError({ message: "Failed to read stylesheet", cause })
    )
  );
  const after = upsertCssRule(before, selector, css);
  if (after === before) {
    return {
      ok: true,
      status: "css-fallback",
      mode: "css-fallback",
      written: [],
      snapshots: [],
      resolvedAt: { file: sheetRelPath, line: 1, col: 1 },
      selector,
      fallbackReason
    };
  }
  const { written, snapshots } = yield* writeChanges(realRoot, [
    { path: sheetRelPath, before, after }
  ]);
  const ruleIdx = after.lastIndexOf(selector);
  const resolvedAt = ruleIdx >= 0 ? offsetToLiveAt(after, ruleIdx, sheetRelPath) : { file: sheetRelPath, line: 1, col: 1 };
  return {
    ok: true,
    status: "css-fallback",
    mode: "css-fallback",
    written,
    snapshots,
    resolvedAt,
    selector,
    fallbackReason
  };
});
function escapeForQuote(value3, quote) {
  const safe = value3.replace(/\\/g, "\\\\").split(quote).join(`\\${quote}`).replace(/\r/g, "\\r").replace(/\n/g, "\\n");
  return quote === "`" ? safe.replace(/\$\{/g, "\\${") : safe;
}
var replaceTextLiteralFallback = fnUntraced2(function* (realRoot, preferredFile, target, was, nextValue) {
  const fs = yield* FileSystem;
  const wasNorm = normalizeMatchText(was);
  if (wasNorm.length < 3) return null;
  const wasPrefix = wasNorm.slice(0, 48);
  const allFiles = yield* walkWorkspaceFiles(realRoot, TEXT_FALLBACK_EXTENSIONS);
  const compName = target?.componentName?.trim().toLowerCase() ?? "";
  const ordered = Array.from(
    /* @__PURE__ */ new Set([
      ...preferredFile ? [preferredFile] : [],
      ...compName ? allFiles.filter((f) => f.toLowerCase().includes(compName)) : [],
      ...allFiles
    ])
  );
  const stringPattern = /(['"`])((?:\\.|(?!\1)[^\\\r\n])*?)\1/g;
  const jsxTextPattern = />([^<>{}]+)</g;
  for (const relPath of ordered) {
    const fullPath = yield* resolveContainedSourceFile(realRoot, relPath).pipe(
      orElseSucceed2(() => "")
    );
    if (!fullPath) continue;
    const source = yield* fs.readFileString(fullPath).pipe(orElseSucceed2(() => ""));
    if (!source) continue;
    for (const match8 of source.matchAll(stringPattern)) {
      const quote = match8[1];
      const body = match8[2];
      if (body.length < 3) continue;
      const bodyNorm = normalizeMatchText(body);
      const exact = bodyNorm === wasNorm;
      const prefix = wasNorm.length >= 16 && bodyNorm.length >= 16 && (bodyNorm.startsWith(wasPrefix) || wasNorm.startsWith(bodyNorm.slice(0, 48)));
      if (!exact && !prefix) continue;
      const start = match8.index + 1;
      const end2 = start + body.length;
      const after = source.slice(0, start) + escapeForQuote(nextValue, quote) + source.slice(end2);
      const { written, snapshots } = yield* writeChanges(realRoot, [
        { path: relPath, before: source, after }
      ]);
      return {
        ok: true,
        status: "saved",
        mode: "text-fallback",
        written,
        snapshots,
        resolvedAt: offsetToLiveAt(after, match8.index, relPath)
      };
    }
    for (const match8 of source.matchAll(jsxTextPattern)) {
      const raw = match8[1];
      if (!raw.trim()) continue;
      if (normalizeMatchText(raw) !== wasNorm) continue;
      const lead = raw.match(/^\s*/)?.[0] ?? "";
      const trail = raw.match(/\s*$/)?.[0] ?? "";
      const start = match8.index + 1;
      const end2 = start + raw.length;
      const after = source.slice(0, start) + lead + nextValue + trail + source.slice(end2);
      const { written, snapshots } = yield* writeChanges(realRoot, [
        { path: relPath, before: source, after }
      ]);
      return {
        ok: true,
        status: "saved",
        mode: "text-fallback",
        written,
        snapshots,
        resolvedAt: offsetToLiveAt(after, match8.index, relPath)
      };
    }
  }
  return null;
});
function normalizeExplicitAtFile(rawFile) {
  let file = rawFile.trim();
  if (/^https?:\/\//i.test(file)) {
    try {
      const url = new URL(file);
      file = decodeURIComponent(url.pathname).replace(/^\/+/, "");
    } catch {
      return file;
    }
  } else if (file.startsWith("file:///")) {
    try {
      file = decodeURIComponent(file.slice("file://".length));
    } catch {
      file = file.slice("file://".length);
    }
    if (/^\/[A-Za-z]:\//.test(file)) {
      file = file.slice(1);
    }
  }
  if (file.startsWith("/@fs/")) {
    file = file.slice("/@fs/".length);
  }
  const queryIdx = file.indexOf("?");
  if (queryIdx >= 0) file = file.slice(0, queryIdx);
  return file;
}
function findTagOnLine(lines, lineNumber1, targetCol0, expectedTagLower) {
  const lineText = lines[lineNumber1 - 1];
  if (!lineText) return -1;
  const lineStart = lines.slice(0, lineNumber1 - 1).reduce((sum2, l) => sum2 + l.length + 1, 0);
  let bestOffset = -1;
  let bestDist = Number.POSITIVE_INFINITY;
  for (let idx = lineText.indexOf("<"); idx >= 0; idx = lineText.indexOf("<", idx + 1)) {
    const nextCh = lineText[idx + 1];
    if (!nextCh || !/[A-Za-z]/.test(nextCh)) continue;
    if (expectedTagLower) {
      const tagMatch = lineText.slice(idx).match(/^<([A-Za-z][A-Za-z0-9_.-]*)/);
      const tag2 = tagMatch?.[1];
      if (!tag2) continue;
      const isCustom = /^[A-Z]/.test(tag2);
      if (!isCustom && tag2.toLowerCase() !== expectedTagLower) continue;
    }
    const dist = Math.abs(idx - targetCol0);
    if (dist < bestDist) {
      bestDist = dist;
      bestOffset = lineStart + idx;
    }
  }
  return bestOffset;
}
function inspectTagAtLocation(source, at, options) {
  const expectedTagLower = options?.expectedTagName?.trim().toLowerCase() || void 0;
  const initial = offsetOf(source, at);
  let start = initial;
  const initialMatchesTag = start >= 0 && source[start] === "<" && (!expectedTagLower || (() => {
    const m = source.slice(start, start + 64).match(/^<([A-Za-z][A-Za-z0-9_.-]*)/);
    const tag2 = m?.[1];
    if (!tag2) return false;
    if (tag2.toLowerCase() === expectedTagLower) return true;
    if (/^[A-Z]/.test(tag2)) {
      const lines = source.split("\n");
      const exactOnLine = findTagOnLine(
        lines,
        at.line,
        Math.max(0, at.col - 1),
        expectedTagLower
      );
      return exactOnLine < 0;
    }
    return false;
  })());
  if (!initialMatchesTag) {
    const lines = source.split("\n");
    const targetCol = Math.max(0, at.col - 1);
    let bestOffset = findTagOnLine(lines, at.line, targetCol, expectedTagLower);
    if (bestOffset < 0 && options?.searchNearbyLines && expectedTagLower) {
      for (const delta of [1, -1, 2, -2, 3, -3]) {
        const candidateLine = at.line + delta;
        if (candidateLine < 1 || candidateLine > lines.length) continue;
        bestOffset = findTagOnLine(lines, candidateLine, targetCol, expectedTagLower);
        if (bestOffset >= 0) break;
      }
    }
    if (bestOffset < 0 && !expectedTagLower) {
      bestOffset = findTagOnLine(lines, at.line, targetCol);
    }
    if (bestOffset < 0) return null;
    start = bestOffset;
  }
  const end2 = openTagEnd(source, start);
  if (end2 < 0) return null;
  const openTag = source.slice(start, end2 + 1);
  const tagMatch = openTag.match(/^<([A-Za-z][A-Za-z0-9_.-]*)/);
  if (!tagMatch?.[1]) return null;
  const adjustedAt = start === initial ? at : offsetToLiveAt(source, start, at.file);
  return {
    at: adjustedAt,
    offset: start,
    tagName: tagMatch[1],
    isCustomComponent: /^[A-Z]/.test(tagMatch[1])
  };
}
function inspectedMatchesTarget(fileSource, inspected, target) {
  if (!target) return true;
  if (target.tagName && !inspected.isCustomComponent && inspected.tagName.toLowerCase() !== target.tagName.trim().toLowerCase()) {
    return false;
  }
  const tagEnd = openTagEnd(fileSource, inspected.offset);
  if (tagEnd < 0) return false;
  const openTag = fileSource.slice(inspected.offset, tagEnd + 1);
  if (inspected.isCustomComponent && openTag.endsWith("/>") && target.tagName && /^[a-z]/.test(target.tagName.trim()) && target.textPreview && normalizeMatchText(target.textPreview).length >= 3 && target.componentName !== inspected.tagName) {
    return false;
  }
  if (!openTag.endsWith("/>") && target.textPreview) {
    const needle = normalizeMatchText(target.textPreview).slice(0, 36);
    if (needle.length >= 4) {
      const closeIdx = fileSource.indexOf(`</${inspected.tagName}>`, tagEnd + 1);
      if (closeIdx >= 0 && closeIdx - tagEnd <= 400) {
        const inner = fileSource.slice(tagEnd + 1, closeIdx);
        const hasDynamicExpr = /\{[^}]+\}/.test(inner);
        if (!hasDynamicExpr && inner.trim().length >= 3 && !textMatchesNeedle(inner, needle)) {
          return false;
        }
      }
    }
  }
  return true;
}
var UNRESOLVED_SOURCE_REASON = "Applied live in preview. Could not match a static JSX element on disk.";
var applySandboxDesignEdit = fnUntraced2(function* (payload) {
  const fs = yield* FileSystem;
  const pathSvc = yield* Path;
  const realRoot = yield* resolveWorkspaceRoot(payload.workspaceRoot);
  const services = yield* context2();
  const runWithServices = runPromiseWith2(services);
  const read3 = (file) => runWithServices(
    gen2(function* () {
      const targetPath = yield* resolveContainedSourceFile(realRoot, file).pipe(
        catchIf2(
          (err) => err.message === "Source file not found" || err.message.startsWith("Unsupported source file extension"),
          () => succeed6("")
        )
      );
      if (!targetPath) return null;
      return yield* fs.readFileString(targetPath).pipe(orElseSucceed2(() => null));
    })
  );
  const resolveExplicitOrWorkspaceTarget = fnUntraced2(function* (explicitAt, target, previewUrl, preferredFileHint) {
    let preferredFile = preferredFileHint;
    if (explicitAt) {
      const normalizedFile = normalizeExplicitAtFile(explicitAt.file);
      const isNodeModules = /(?:^|[\\/])node_modules(?:[\\/]|$)/.test(normalizedFile);
      if (!isNodeModules) {
        const candidateFile = !target || !normalizedFile.startsWith("/") ? normalizedFile : normalizedFile.replace(/^\/+/, "");
        let resolvedPath = yield* resolveContainedSourceFile(realRoot, candidateFile).pipe(
          catch_2((err) => {
            if (!target) return fail7(err);
            return succeed6("");
          })
        );
        if (!resolvedPath && target) {
          const suffix = candidateFile.replace(/\\/g, "/").replace(/^\/+/, "");
          if (suffix && !pathSvc.isAbsolute(candidateFile) && !/^[A-Za-z]:\//.test(suffix)) {
            const workspaceFiles = yield* walkWorkspaceFiles(realRoot, TEXT_FALLBACK_EXTENSIONS);
            const suffixMatch = workspaceFiles.find(
              (rel) => rel === suffix || rel.endsWith(`/${suffix}`)
            );
            if (suffixMatch) {
              resolvedPath = yield* resolveContainedSourceFile(realRoot, suffixMatch).pipe(
                orElseSucceed2(() => "")
              );
            }
          }
        }
        if (!resolvedPath) {
          return { kind: "mismatch", reportedFile: normalizedFile };
        }
        const relFile = pathSvc.relative(realRoot, resolvedPath).replace(/\\/g, "/");
        preferredFile = relFile;
        const fileSource = yield* fs.readFileString(resolvedPath).pipe(orElseSucceed2(() => ""));
        let inspected = inspectTagAtLocation(
          fileSource,
          {
            file: relFile,
            line: explicitAt.line,
            col: explicitAt.col
          },
          target?.tagName ? { expectedTagName: target.tagName } : void 0
        );
        if ((!inspected || !inspectedMatchesTarget(fileSource, inspected, target)) && previewUrl) {
          const mapped = yield* tryPromise2({
            try: () => resolveViaDevServerSourceMap(
              previewUrl,
              explicitAt.file,
              explicitAt.line,
              explicitAt.col
            ),
            catch: () => null
          }).pipe(orElseSucceed2(() => null));
          if (mapped) {
            inspected = inspectTagAtLocation(
              fileSource,
              {
                file: relFile,
                line: mapped.line,
                col: mapped.col
              },
              {
                ...target?.tagName ? { expectedTagName: target.tagName } : {},
                searchNearbyLines: true
              }
            );
          }
        }
        if (inspected && inspectedMatchesTarget(fileSource, inspected, target)) {
          if (!inspected.isCustomComponent && target?.componentName && target.className) {
            const tagEnd = openTagEnd(fileSource, inspected.offset);
            const openTag = tagEnd >= 0 ? fileSource.slice(inspected.offset, tagEnd + 1) : "";
            const semanticClasses = target.className.split(/\s+/).filter((tok) => tok.length >= 2 && isSemanticClassToken(tok));
            const openTagHasClass = semanticClasses.some((tok) => openTag.includes(tok));
            if (semanticClasses.length > 0 && !openTagHasClass) {
              const callsite = yield* resolveTargetInWorkspace(realRoot, target, preferredFile);
              if (callsite && callsite.isCustomComponent) {
                return { kind: "resolved", target: callsite };
              }
            }
          }
          return {
            kind: "resolved",
            target: {
              at: inspected.at,
              tagName: inspected.tagName,
              isCustomComponent: inspected.isCustomComponent,
              fileSource,
              offset: inspected.offset
            }
          };
        }
        if (!target) {
          return {
            kind: "resolved",
            target: {
              at: { file: relFile, line: explicitAt.line, col: explicitAt.col },
              tagName: "",
              isCustomComponent: false,
              fileSource,
              offset: Math.max(0, offsetOf(fileSource, explicitAt))
            }
          };
        }
      }
    }
    if (!target) return null;
    const matched = yield* resolveTargetInWorkspace(realRoot, target, preferredFile);
    return matched ? { kind: "resolved", target: matched } : null;
  });
  const formatWorkspaceMismatchReason = (reportedFile) => `Applied live in preview only. Source file "${reportedFile}" was not found in workspace "${realRoot}". Open the matching project to save changes to disk.`;
  if (payload.kind === "style") {
    const resolution = yield* resolveExplicitOrWorkspaceTarget(
      payload.at,
      payload.target,
      payload.previewUrl
    );
    if (resolution?.kind === "mismatch") {
      return {
        ok: false,
        status: "unmatched",
        reason: formatWorkspaceMismatchReason(resolution.reportedFile)
      };
    }
    const resolved2 = resolution?.target ?? null;
    if (!resolved2) {
      if (payload.css && Object.keys(payload.css).length > 0) {
        return yield* applyCssFallback(
          realRoot,
          payload.target,
          payload.css,
          null,
          "Could not match a static JSX element on disk"
        );
      }
      return { ok: false, status: "unmatched", reason: UNRESOLVED_SOURCE_REASON };
    }
    const tailwindProject = yield* isTailwindWorkspace(realRoot, resolved2.at.file);
    const hasCssPayload = Boolean(payload.css && Object.keys(payload.css).length > 0);
    let unsafeJsxReason = null;
    if (resolved2.fileSource && isInsideMapCallback(resolved2.fileSource, resolved2.offset)) {
      unsafeJsxReason = "Element is rendered inside a .map() loop";
    } else if (resolved2.isCustomComponent && resolved2.fileSource) {
      if (hasCssPayload && tailwindProject) {
        const forwardsClassName = yield* componentAcceptsProp(
          realRoot,
          resolved2.at.file,
          resolved2.fileSource,
          resolved2.tagName,
          "className"
        );
        const forwardsStyle = yield* componentAcceptsProp(
          realRoot,
          resolved2.at.file,
          resolved2.fileSource,
          resolved2.tagName,
          "style"
        );
        if (!forwardsClassName && !forwardsStyle) {
          unsafeJsxReason = `<${resolved2.tagName}> does not forward className or style`;
        }
      } else {
        const propToCheck = hasCssPayload ? "style" : "className";
        const forwards = yield* componentAcceptsProp(
          realRoot,
          resolved2.at.file,
          resolved2.fileSource,
          resolved2.tagName,
          propToCheck
        );
        if (!forwards) {
          unsafeJsxReason = `<${resolved2.tagName}> does not forward ${propToCheck}`;
        }
      }
    }
    if (unsafeJsxReason) {
      return yield* applyCssFallback(
        realRoot,
        payload.target,
        payload.css,
        resolved2.at.file,
        unsafeJsxReason
      );
    }
    if (payload.css && Object.keys(payload.css).length > 0) {
      const css = { ...payload.css };
      if (tailwindProject) {
        const acceptsClassName = !resolved2.isCustomComponent || !resolved2.fileSource || (yield* componentAcceptsProp(
          realRoot,
          resolved2.at.file,
          resolved2.fileSource,
          resolved2.tagName,
          "className"
        ));
        if (acceptsClassName) {
          const originalSource = resolved2.fileSource || (yield* promise2(() => read3(resolved2.at.file))) || "";
          const openTagSnippet = (() => {
            const start = offsetOf(originalSource, resolved2.at);
            const end2 = start >= 0 ? openTagEnd(originalSource, start) : -1;
            return end2 >= 0 ? originalSource.slice(start, end2 + 1) : "";
          })();
          const tailwindCss = { ...css };
          let preserveLayoutHide = false;
          if (tailwindCss.display === "none" && /\b(?:flex|inline-flex|grid|inline-grid|inline-block|inline|contents|flow-root)\b/.test(
            openTagSnippet
          )) {
            delete tailwindCss.display;
            preserveLayoutHide = true;
          }
          const twResult = yield* tryPromise2({
            try: () => stylePatchCss(read3, resolved2.at, tailwindCss),
            catch: (cause) => new SandboxDesignApplyError({
              message: cause instanceof Error ? cause.message : String(cause),
              cause
            })
          });
          if (preserveLayoutHide) {
            twResult.remainingCss.display = "none";
          }
          if (twResult.patchedProps.length > 0) {
            let currentAfter = twResult.files[0]?.after ?? originalSource;
            const clearInline = {};
            for (const patchedProp of twResult.patchedProps) {
              clearInline[patchedProp] = "";
            }
            const remainingKeys = Object.keys(twResult.remainingCss);
            const hasStyleLiteral = /\sstyle=/.test(
              (() => {
                const start = offsetOf(currentAfter, resolved2.at);
                const end2 = start >= 0 ? openTagEnd(currentAfter, start) : -1;
                return end2 >= 0 ? currentAfter.slice(start, end2 + 1) : "";
              })()
            );
            if (hasStyleLiteral || remainingKeys.length > 0) {
              const acceptsStyle = !resolved2.isCustomComponent || !resolved2.fileSource || (yield* componentAcceptsProp(
                realRoot,
                resolved2.at.file,
                resolved2.fileSource,
                resolved2.tagName,
                "style"
              ));
              const inlineUpdates = {
                ...hasStyleLiteral ? clearInline : {},
                ...acceptsStyle ? twResult.remainingCss : {}
              };
              if (Object.keys(inlineUpdates).length > 0) {
                const memRead = async (file) => file === resolved2.at.file ? currentAfter : read3(file);
                const inlineRes = yield* tryPromise2({
                  try: () => styleAttr(memRead, resolved2.at, inlineUpdates),
                  catch: (cause) => new SandboxDesignApplyError({
                    message: cause instanceof Error ? cause.message : String(cause),
                    cause
                  })
                });
                if (inlineRes.ok) {
                  currentAfter = inlineRes.change.after;
                }
              }
            }
            if (currentAfter === originalSource) {
              return {
                ok: true,
                status: "saved",
                mode: "jsx",
                written: [],
                snapshots: [],
                resolvedAt: resolved2.at
              };
            }
            const { written: written4, snapshots: snapshots4 } = yield* writeChanges(realRoot, [
              { path: resolved2.at.file, before: originalSource, after: currentAfter }
            ]);
            return {
              ok: true,
              status: "saved",
              mode: "jsx",
              written: written4,
              snapshots: snapshots4,
              resolvedAt: resolved2.at
            };
          }
        }
      }
      if (resolved2.isCustomComponent && resolved2.fileSource) {
        const acceptsStyle = yield* componentAcceptsProp(
          realRoot,
          resolved2.at.file,
          resolved2.fileSource,
          resolved2.tagName,
          "style"
        );
        if (!acceptsStyle) {
          return yield* applyCssFallback(
            realRoot,
            payload.target,
            payload.css,
            resolved2.at.file,
            `<${resolved2.tagName}> does not forward style`
          );
        }
      }
      const result4 = yield* tryPromise2({
        try: () => styleAttr(read3, resolved2.at, css),
        catch: (cause) => new SandboxDesignApplyError({
          message: cause instanceof Error ? cause.message : String(cause),
          cause
        })
      });
      if (!result4.ok) {
        return yield* applyCssFallback(
          realRoot,
          payload.target,
          payload.css,
          resolved2.at.file,
          result4.reason
        );
      }
      const { written: written3, snapshots: snapshots3 } = yield* writeChanges(realRoot, [result4.change]);
      return {
        ok: true,
        status: "saved",
        mode: "jsx",
        written: written3,
        snapshots: snapshots3,
        resolvedAt: resolved2.at
      };
    }
    if (!payload.change) {
      return { ok: false, status: "skipped", reason: "Missing style change." };
    }
    const change = payload.change;
    const result3 = yield* tryPromise2({
      try: () => stylePatch(read3, resolved2.at, change),
      catch: (cause) => new SandboxDesignApplyError({
        message: cause instanceof Error ? cause.message : String(cause),
        cause
      })
    });
    if (result3.files.length === 0) {
      if (change.prop && change.prop !== "class" && change.value.trim().length > 0) {
        if (tailwindProject) {
          const twFallback = yield* tryPromise2({
            try: () => stylePatchCss(read3, resolved2.at, { [change.prop]: change.value }),
            catch: (cause) => new SandboxDesignApplyError({
              message: cause instanceof Error ? cause.message : String(cause),
              cause
            })
          });
          if (twFallback.files.length > 0) {
            const { written: written3, snapshots: snapshots3 } = yield* writeChanges(realRoot, twFallback.files);
            return {
              ok: true,
              status: "saved",
              mode: "jsx",
              written: written3,
              snapshots: snapshots3,
              resolvedAt: resolved2.at
            };
          }
        }
        const inlineFallback = yield* tryPromise2({
          try: () => styleAttr(read3, resolved2.at, { [change.prop]: change.value }),
          catch: (cause) => new SandboxDesignApplyError({
            message: cause instanceof Error ? cause.message : String(cause),
            cause
          })
        });
        if (inlineFallback.ok) {
          const { written: written3, snapshots: snapshots3 } = yield* writeChanges(realRoot, [inlineFallback.change]);
          return {
            ok: true,
            status: "saved",
            mode: "jsx",
            written: written3,
            snapshots: snapshots3,
            resolvedAt: resolved2.at
          };
        }
      }
      return {
        ok: false,
        status: "skipped",
        reason: result3.skipped[0] ?? "No matching element or style change."
      };
    }
    const { written: written2, snapshots: snapshots2 } = yield* writeChanges(realRoot, result3.files);
    return {
      ok: true,
      status: "saved",
      mode: "jsx",
      written: written2,
      snapshots: snapshots2,
      resolvedAt: resolved2.at
    };
  }
  if (payload.kind === "text") {
    const resolution = yield* resolveExplicitOrWorkspaceTarget(
      payload.at,
      payload.target,
      payload.previewUrl
    );
    if (resolution?.kind === "mismatch") {
      return {
        ok: false,
        status: "unmatched",
        reason: formatWorkspaceMismatchReason(resolution.reportedFile)
      };
    }
    const resolved2 = resolution?.target ?? null;
    if (resolved2) {
      const result3 = yield* tryPromise2({
        try: () => literalText(read3, resolved2.at, payload.value, payload.was, payload.instance),
        catch: (cause) => new SandboxDesignApplyError({
          message: cause instanceof Error ? cause.message : String(cause),
          cause
        })
      });
      if (result3.ok) {
        const { written: written2, snapshots: snapshots2 } = yield* writeChanges(realRoot, result3.changes);
        return {
          ok: true,
          status: "saved",
          mode: "jsx",
          written: written2,
          snapshots: snapshots2,
          resolvedAt: resolved2.at
        };
      }
    }
    if (payload.was) {
      const fallback = yield* replaceTextLiteralFallback(
        realRoot,
        resolved2?.at.file ?? null,
        payload.target,
        payload.was,
        payload.value
      );
      if (fallback) {
        return fallback;
      }
    }
    return { ok: false, status: "unmatched", reason: UNRESOLVED_SOURCE_REASON };
  }
  if (payload.kind === "image") {
    const resolution = yield* resolveExplicitOrWorkspaceTarget(
      payload.at,
      payload.target,
      payload.previewUrl
    );
    if (resolution?.kind === "mismatch") {
      return {
        ok: false,
        status: "unmatched",
        reason: formatWorkspaceMismatchReason(resolution.reportedFile)
      };
    }
    const resolved2 = resolution?.target ?? null;
    if (!resolved2) {
      return { ok: false, status: "unmatched", reason: UNRESOLVED_SOURCE_REASON };
    }
    const result3 = yield* tryPromise2({
      try: () => patchImageSrc(read3, resolved2.at, payload.imageSrc),
      catch: (cause) => new SandboxDesignApplyError({
        message: cause instanceof Error ? cause.message : String(cause),
        cause
      })
    });
    if (!result3.ok) {
      return { ok: false, status: "skipped", reason: result3.reason };
    }
    const { written: written2, snapshots: snapshots2 } = yield* writeChanges(realRoot, [result3.change]);
    return {
      ok: true,
      status: "saved",
      mode: "jsx",
      written: written2,
      snapshots: snapshots2,
      resolvedAt: resolved2.at
    };
  }
  if (payload.kind === "insert") {
    const resolution = yield* resolveExplicitOrWorkspaceTarget(
      payload.at,
      payload.target,
      payload.previewUrl
    );
    if (resolution?.kind === "mismatch") {
      return {
        ok: false,
        status: "unmatched",
        reason: formatWorkspaceMismatchReason(resolution.reportedFile)
      };
    }
    const resolved2 = resolution?.target ?? null;
    if (!resolved2) {
      return { ok: false, status: "unmatched", reason: UNRESOLVED_SOURCE_REASON };
    }
    const ext = pathSvc.extname(resolved2.at.file).toLowerCase();
    const snippetFormat = ext === ".html" || ext === ".svelte" || ext === ".vue" || ext === ".astro" ? "html" : "jsx";
    const snippet = buildInsertSnippet(payload.elementKind, snippetFormat, {
      text: payload.text,
      imageSrc: payload.imageSrc
    });
    const result3 = yield* tryPromise2({
      try: () => insertSnippetAt(read3, resolved2.at, snippet, payload.place ?? "after"),
      catch: (cause) => new SandboxDesignApplyError({
        message: cause instanceof Error ? cause.message : String(cause),
        cause
      })
    });
    if (!result3.ok) {
      return { ok: false, status: "skipped", reason: result3.reason };
    }
    const { written: written2, snapshots: snapshots2 } = yield* writeChanges(realRoot, [result3.change]);
    return {
      ok: true,
      status: "saved",
      mode: "jsx",
      written: written2,
      snapshots: snapshots2,
      resolvedAt: resolved2.at
    };
  }
  if (payload.kind === "duplicate" || payload.kind === "delete") {
    const resolution = yield* resolveExplicitOrWorkspaceTarget(
      payload.at,
      payload.target,
      payload.previewUrl
    );
    if (resolution?.kind === "mismatch") {
      return {
        ok: false,
        status: "unmatched",
        reason: formatWorkspaceMismatchReason(resolution.reportedFile)
      };
    }
    const resolved2 = resolution?.target ?? null;
    if (!resolved2) {
      return { ok: false, status: "unmatched", reason: UNRESOLVED_SOURCE_REASON };
    }
    const DYNAMIC_LIST_REASON = "Dynamic list item: style freely here, or ask AI to change structure";
    if (resolved2.fileSource && isInsideMapCallback(resolved2.fileSource, resolved2.offset)) {
      return {
        ok: false,
        status: "skipped",
        reason: DYNAMIC_LIST_REASON
      };
    }
    const result3 = yield* tryPromise2({
      try: () => payload.kind === "duplicate" ? duplicateNode(read3, resolved2.at) : deleteNode(read3, resolved2.at),
      catch: (cause) => new SandboxDesignApplyError({
        message: cause instanceof Error ? cause.message : String(cause),
        cause
      })
    });
    if (!result3.ok) {
      const isDynamic = result3.reason.includes(".map()") || result3.reason.includes("{#each}");
      return {
        ok: false,
        status: "skipped",
        reason: isDynamic ? DYNAMIC_LIST_REASON : result3.reason
      };
    }
    const { written: written2, snapshots: snapshots2 } = yield* writeChanges(realRoot, [result3.change]);
    return {
      ok: true,
      status: "saved",
      mode: "jsx",
      written: written2,
      snapshots: snapshots2,
      resolvedAt: resolved2.at
    };
  }
  if (payload.kind === "remove-class") {
    const resolution = yield* resolveExplicitOrWorkspaceTarget(
      payload.at,
      payload.target,
      payload.previewUrl
    );
    if (resolution?.kind === "mismatch") {
      return {
        ok: false,
        status: "unmatched",
        reason: formatWorkspaceMismatchReason(resolution.reportedFile)
      };
    }
    const resolved2 = resolution?.target ?? null;
    if (!resolved2) {
      return { ok: false, status: "unmatched", reason: UNRESOLVED_SOURCE_REASON };
    }
    const result3 = yield* tryPromise2({
      try: () => removeClassToken(read3, resolved2.at, payload.className),
      catch: (cause) => new SandboxDesignApplyError({
        message: cause instanceof Error ? cause.message : String(cause),
        cause
      })
    });
    if (result3.files.length === 0) {
      return {
        ok: false,
        status: "skipped",
        reason: result3.skipped[0] ?? `Class "${payload.className}" was not found on this element.`
      };
    }
    const { written: written2, snapshots: snapshots2 } = yield* writeChanges(realRoot, result3.files);
    return {
      ok: true,
      status: "saved",
      mode: "jsx",
      written: written2,
      snapshots: snapshots2,
      resolvedAt: resolved2.at
    };
  }
  if (payload.kind === "restore") {
    const changes = [];
    for (const file of payload.files) {
      const targetPath = yield* resolveContainedSourceFile(realRoot, file.path);
      const before = yield* fs.readFileString(targetPath).pipe(
        mapError2(
          (cause) => new SandboxDesignApplyError({ message: "Failed to read source file", cause })
        )
      );
      changes.push({ path: targetPath, before, after: file.content });
    }
    const { written: written2, snapshots: snapshots2 } = yield* writeChanges(realRoot, changes);
    return {
      ok: true,
      status: "saved",
      mode: "restore",
      written: written2,
      snapshots: snapshots2,
      resolvedAt: void 0
    };
  }
  if (payload.kind === "reorder-sibling") {
    const resolution = yield* resolveExplicitOrWorkspaceTarget(
      payload.at,
      payload.target,
      payload.previewUrl
    );
    if (resolution?.kind === "mismatch") {
      return {
        ok: false,
        status: "unmatched",
        reason: formatWorkspaceMismatchReason(resolution.reportedFile)
      };
    }
    const resolved2 = resolution?.target ?? null;
    if (!resolved2) {
      return { ok: false, status: "unmatched", reason: UNRESOLVED_SOURCE_REASON };
    }
    const DYNAMIC_LIST_REASON = "Dynamic list item: style freely here, or ask AI to change structure";
    if (resolved2.fileSource && isInsideMapCallback(resolved2.fileSource, resolved2.offset)) {
      return {
        ok: false,
        status: "skipped",
        reason: DYNAMIC_LIST_REASON
      };
    }
    const result3 = yield* tryPromise2({
      try: async () => {
        if (typeof payload.toIndex === "number" && Number.isInteger(payload.toIndex)) {
          return await reorderSiblingToIndex(read3, resolved2.at, payload.toIndex, payload.fromIndex);
        }
        if (payload.direction) {
          return await reorderSibling(read3, resolved2.at, payload.direction);
        }
        return { ok: false, reason: "Missing reorder target." };
      },
      catch: (cause) => new SandboxDesignApplyError({
        message: cause instanceof Error ? cause.message : String(cause),
        cause
      })
    });
    if (!result3.ok) {
      const isDynamic = result3.reason.includes(".map()") || result3.reason.includes("{#each}");
      return {
        ok: false,
        status: "skipped",
        reason: isDynamic ? DYNAMIC_LIST_REASON : result3.reason
      };
    }
    const { written: written2, snapshots: snapshots2 } = yield* writeChanges(realRoot, [result3.change]);
    return {
      ok: true,
      status: "saved",
      mode: "jsx",
      written: written2,
      snapshots: snapshots2,
      resolvedAt: resolved2.at
    };
  }
  const fromResolution = yield* resolveExplicitOrWorkspaceTarget(
    payload.from,
    payload.fromTarget,
    payload.previewUrl
  );
  if (fromResolution?.kind === "mismatch") {
    return {
      ok: false,
      status: "unmatched",
      reason: formatWorkspaceMismatchReason(fromResolution.reportedFile)
    };
  }
  const fromResolved = fromResolution?.target ?? null;
  if (!fromResolved) {
    return { ok: false, status: "unmatched", reason: UNRESOLVED_SOURCE_REASON };
  }
  const toResolution = yield* resolveExplicitOrWorkspaceTarget(
    payload.to,
    payload.toTarget,
    payload.previewUrl,
    fromResolved.at.file
  );
  if (toResolution?.kind === "mismatch") {
    return {
      ok: false,
      status: "unmatched",
      reason: formatWorkspaceMismatchReason(toResolution.reportedFile)
    };
  }
  const toResolved = toResolution?.target ?? null;
  if (!toResolved) {
    return { ok: false, status: "unmatched", reason: UNRESOLVED_SOURCE_REASON };
  }
  const DYNAMIC_MOVE_REASON = "Dynamic list item: style freely here, or ask AI to change structure";
  if (fromResolved.fileSource && isInsideMapCallback(fromResolved.fileSource, fromResolved.offset)) {
    return {
      ok: false,
      status: "skipped",
      reason: DYNAMIC_MOVE_REASON
    };
  }
  const result2 = yield* tryPromise2({
    try: () => moveAcross(read3, fromResolved.at, toResolved.at, payload.place),
    catch: (cause) => new SandboxDesignApplyError({
      message: cause instanceof Error ? cause.message : String(cause),
      cause
    })
  });
  if (!result2.ok) {
    const isDynamic = result2.reason.includes(".map()") || result2.reason.includes("{#each}");
    return {
      ok: false,
      status: "skipped",
      reason: isDynamic ? DYNAMIC_MOVE_REASON : result2.reason
    };
  }
  const { written, snapshots } = yield* writeChanges(realRoot, result2.changes);
  return {
    ok: true,
    status: "saved",
    mode: "jsx",
    written,
    snapshots,
    resolvedAt: fromResolved.at
  };
});
var MAX_DIFF_CHARS = 32768;
var readSandboxDesignDiff = fnUntraced2(function* (workspaceRoot) {
  const realRoot = yield* resolveWorkspaceRoot(workspaceRoot);
  const spawner = yield* ChildProcessSpawner;
  const rawDiff = yield* spawner.string(
    make20("git", ["diff", "--no-color", "--unified=2"], {
      cwd: realRoot,
      stdin: "ignore"
    }),
    { includeStderr: false }
  ).pipe(orElseSucceed2(() => ""));
  const diff = rawDiff.length > MAX_DIFF_CHARS ? `${rawDiff.slice(0, MAX_DIFF_CHARS)}
... (diff truncated)` : rawDiff;
  return { ok: true, diff };
});

// src/server/SandboxDesignService.ts
import * as NodeCrypto from "node:crypto";
import * as NodeFS from "node:fs";
import * as NodeOS from "node:os";

// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Ref.js
var TypeId33 = "~effect/Ref";
var RefProto = {
  [TypeId33]: {
    _A: identity
  },
  ...PipeInspectableProto,
  toJSON() {
    return {
      _id: "Ref",
      ref: this.ref
    };
  }
};
var makeUnsafe7 = (value3) => {
  const self = Object.create(RefProto);
  self.ref = make9(value3);
  return self;
};
var make29 = (value3) => sync2(() => makeUnsafe7(value3));
var get5 = (self) => sync2(() => self.ref.current);
var modify = /* @__PURE__ */ dual(2, (self, f) => sync2(() => {
  const [b, a] = f(self.ref.current);
  self.ref.current = a;
  return b;
}));

// src/server/SandboxDesignPreviewServer.ts
import * as NodeChildProcess2 from "node:child_process";
import * as NodeFs from "node:fs";
import * as NodeHttp from "node:http";
import * as NodeNet from "node:net";
import * as NodePath2 from "node:path";
var ANSI_PATTERN = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*[A-Za-z]`, "g");
var LOCAL_URL_PATTERN = /https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\]):(\d{2,5})(?:\/[^\s"'<>]*)?/i;
function stripAnsi(value3) {
  return value3.replace(ANSI_PATTERN, "");
}
function extractLocalPreviewUrl(outputChunk) {
  const clean = stripAnsi(outputChunk);
  const match8 = LOCAL_URL_PATTERN.exec(clean);
  if (!match8?.[0]) return null;
  try {
    const parsed = new URL(match8[0]);
    const host = parsed.hostname === "[::1]" || parsed.hostname === "127.0.0.1" ? "localhost" : parsed.hostname;
    return `${parsed.protocol}//${host}:${parsed.port}`;
  } catch {
    return null;
  }
}
function detectPackageManagerFromFiles(fileNames) {
  if (fileNames.has("pnpm-lock.yaml")) return "pnpm";
  if (fileNames.has("bun.lock") || fileNames.has("bun.lockb")) return "bun";
  if (fileNames.has("yarn.lock")) return "yarn";
  return "npm";
}
function splitShellWords(command) {
  const tokens = [];
  let current = "";
  let quote = null;
  for (let i = 0; i < command.length; i += 1) {
    const ch = command[i] ?? "";
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else {
        current += ch;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (/\s/.test(ch)) {
      if (current) {
        tokens.push(current);
        current = "";
      }
      continue;
    }
    current += ch;
  }
  if (current) tokens.push(current);
  return tokens;
}
function portFlagsForScript(scriptBody, port) {
  const lower = scriptBody.toLowerCase();
  if (/(?:^|\s)(?:--port(?:=|\s|$)|-p(?:\s|$))/.test(lower)) {
    return [];
  }
  if (/\bnext\b/.test(lower)) {
    return ["-p", String(port)];
  }
  if (/\b(vite|astro|nuxt|react-router|remix|svelte-kit|parcel)\b/.test(lower)) {
    return ["--port", String(port)];
  }
  return [];
}
function buildDevCommandFromPackageJson(input) {
  const custom = input.customCommand?.trim();
  if (custom) {
    const parts = splitShellWords(custom);
    const [bin2, ...rest] = parts;
    if (!bin2) return null;
    const flags2 = portFlagsForScript(custom, input.port);
    return {
      bin: bin2,
      args: [...rest, ...flags2],
      displayCommand: custom,
      scriptBody: custom
    };
  }
  let parsed = null;
  try {
    parsed = JSON.parse(input.packageJsonRaw);
  } catch {
    return null;
  }
  const scripts = parsed?.scripts;
  if (!scripts || typeof scripts !== "object") return null;
  const preferred = ["dev", "start:dev", "develop", "dev:web", "start", "preview"];
  let chosenName = null;
  let chosenBody = null;
  for (const name of preferred) {
    const candidate = scripts[name];
    if (typeof candidate === "string" && candidate.trim()) {
      chosenName = name;
      chosenBody = candidate.trim();
      break;
    }
  }
  if (!chosenName) {
    for (const [name, candidate] of Object.entries(scripts)) {
      if (name.startsWith("dev:") && typeof candidate === "string" && candidate.trim()) {
        chosenName = name;
        chosenBody = candidate.trim();
        break;
      }
    }
  }
  if (!chosenName || !chosenBody) return null;
  const flags = portFlagsForScript(chosenBody, input.port);
  const bin = input.packageManager;
  const baseArgs = bin === "yarn" ? [chosenName] : ["run", chosenName];
  const args2 = flags.length === 0 ? baseArgs : bin === "npm" ? [...baseArgs, "--", ...flags] : [...baseArgs, ...flags];
  return {
    bin,
    args: args2,
    displayCommand: `${bin} ${baseArgs.join(" ")}`,
    scriptBody: chosenBody
  };
}
function isTcpPortAvailable(port) {
  return new Promise((resolve5) => {
    const server = NodeNet.createServer();
    server.unref();
    server.once("error", () => resolve5(false));
    server.listen({ port, host: "127.0.0.1" }, () => {
      server.close(() => resolve5(true));
    });
  });
}
async function findAvailablePreviewPort(reservedPorts, startPort = 5173, endPort = 5299) {
  for (let port = startPort; port <= endPort; port += 1) {
    if (reservedPorts.has(port)) continue;
    if (await isTcpPortAvailable(port)) {
      return port;
    }
  }
  return startPort;
}
var PROBE_TIMEOUT_MS = 2500;
async function probeSingleHttpUrl(url, signal) {
  const response = await fetch(url, { method: "GET", signal });
  if (response.status < 100) {
    throw new Error(`Unexpected status ${response.status}`);
  }
}
async function probeHttpServerReady(url) {
  const urls = [url];
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "localhost") {
      parsed.hostname = "127.0.0.1";
      urls.push(parsed.toString());
    }
  } catch {
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
  try {
    await Promise.any(urls.map((candidate) => probeSingleHttpUrl(candidate, controller.signal)));
    controller.abort();
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
function spawnPreviewDevProcess(input) {
  const isWindows = input.platform === "win32";
  const child = NodeChildProcess2.spawn(input.bin, [...input.args], {
    cwd: input.workspaceRoot,
    env: {
      ...process.env,
      PORT: String(input.port),
      BROWSER: "none",
      FORCE_COLOR: "0"
    },
    detached: !isWindows,
    shell: isWindows,
    stdio: ["ignore", "pipe", "pipe"]
  });
  child.stdout?.on("data", (buf) => input.onOutput(buf.toString("utf8")));
  child.stderr?.on("data", (buf) => input.onOutput(buf.toString("utf8")));
  child.on("exit", (code) => input.onExit(code));
  child.on("error", (err) => {
    input.onOutput(err.message);
    input.onExit(1);
  });
  const stop = () => {
    if (child.killed || child.exitCode !== null) return;
    if (isWindows && child.pid) {
      try {
        const killer = NodeChildProcess2.spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
          stdio: "ignore",
          windowsHide: true
        });
        killer.on("error", () => {
        });
        killer.unref();
        return;
      } catch {
      }
    }
    if (!isWindows && child.pid) {
      try {
        process.kill(-child.pid, "SIGTERM");
        return;
      } catch {
      }
    }
    try {
      child.kill("SIGTERM");
    } catch {
    }
  };
  return { child, stop };
}
var STATIC_MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff"
};
async function startStaticSiteServer(rootDir, port) {
  const resolvedRoot = NodePath2.resolve(rootDir);
  const server = NodeHttp.createServer((req, res) => {
    const rawPath = (req.url ?? "/").split("?")[0] ?? "/";
    const decoded = decodeURIComponent(rawPath);
    const rel = decoded === "/" ? "index.html" : decoded.replace(/^\/+/, "");
    let filePath = NodePath2.resolve(resolvedRoot, rel);
    if (!filePath.startsWith(resolvedRoot)) {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }
    if (NodeFs.existsSync(filePath) && NodeFs.statSync(filePath).isDirectory()) {
      filePath = NodePath2.join(filePath, "index.html");
    }
    if (!NodeFs.existsSync(filePath)) {
      const fallback = NodePath2.join(resolvedRoot, "index.html");
      if (NodeFs.existsSync(fallback) && !NodePath2.extname(rel)) {
        filePath = fallback;
      } else {
        res.writeHead(404);
        res.end("Not Found");
        return;
      }
    }
    const ext = NodePath2.extname(filePath).toLowerCase();
    res.writeHead(200, { "content-type": STATIC_MIME_TYPES[ext] ?? "application/octet-stream" });
    NodeFs.createReadStream(filePath).pipe(res);
  });
  await new Promise((resolve5, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => resolve5());
  });
  return {
    url: `http://127.0.0.1:${port}`,
    stop: () => {
      server.close();
    }
  };
}

// src/server/SandboxDesignService.ts
var SandboxDesignWorkspaceLockError = class extends TaggedError3()(
  "SandboxDesignWorkspaceLockError",
  {
    message: String6
  }
) {
};
var SandboxDesignArtboardError = class extends TaggedError3()(
  "SandboxDesignArtboardError",
  {
    operation: String6,
    reason: String6,
    cause: optional2(Defect())
  }
) {
  get message() {
    return `Artboard ${this.operation} failed: ${this.reason}`;
  }
};
var ARTBOARD_PRESETS = {
  "1:1": { width: 1080, height: 1080, label: "1:1 Square" },
  "4:5": { width: 1080, height: 1350, label: "4:5 Poster" },
  "16:9": { width: 1920, height: 1080, label: "16:9 Slide" },
  og: { width: 1200, height: 630, label: "OG 1200\xD7630" },
  a4: { width: 794, height: 1123, label: "A4 Print" },
  desktop: { width: 1440, height: 900, label: "Desktop 1440\xD7900" },
  tablet: { width: 768, height: 1024, label: "Tablet 768\xD71024" },
  mobile: { width: 390, height: 844, label: "Mobile 390\xD7844" }
};
var MAX_ACTIVE_MANAGED_SERVERS = 1;
var IDLE_MANAGED_PREVIEW_SERVER_TTL_MS = 10 * 6e4;
var MANAGED_PREVIEW_REAP_INTERVAL = minutes(1);
function sanitizeArtboardSlug(raw) {
  const cleaned = raw.trim().toLowerCase().replace(/[^a-z0-9-_]+/g, "-").replace(/-+/g, "-").replace(/^-+|-+$/g, "");
  return cleaned || "untitled";
}
function escapeHtmlText(value3) {
  return value3.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function parseArtboardMeta(content, fileName, format4) {
  const baseSlug = fileName.replace(/\.(?:html|svg)$/i, "");
  const fallbackTitle = baseSlug.replace(/[-_]+/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
  if (format4 === "svg") {
    const widthMatch2 = /<svg[^>]*\bwidth=["']?(\d+(?:\.\d+)?)/i.exec(content);
    const heightMatch2 = /<svg[^>]*\bheight=["']?(\d+(?:\.\d+)?)/i.exec(content);
    const viewBoxMatch = /<svg[^>]*\bviewBox=["'][\d.\s-]+[\s,]+[\d.\s-]+[\s,]+(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)/i.exec(
      content
    );
    const titleMatch2 = /<title[^>]*>([^<]+)<\/title>/i.exec(content);
    const width2 = Math.round(Number(widthMatch2?.[1] ?? viewBoxMatch?.[1] ?? 1080)) || 1080;
    const height = Math.round(Number(heightMatch2?.[1] ?? viewBoxMatch?.[2] ?? 1080)) || 1080;
    return {
      title: titleMatch2?.[1]?.trim() || fallbackTitle,
      preset: "custom",
      width: width2,
      height
    };
  }
  const widthMatch = /data-artboard-width=["'](\d+)["']/i.exec(content);
  const heightMatch = /data-artboard-height=["'](\d+)["']/i.exec(content);
  const presetMatch = /data-artboard-preset=["']([^"']+)["']/i.exec(content);
  const titleMatch = /<title[^>]*>([^<]+)<\/title>/i.exec(content);
  return {
    title: titleMatch?.[1]?.trim() || fallbackTitle,
    preset: presetMatch?.[1]?.trim() || "4:5",
    width: Number(widthMatch?.[1]) || 1080,
    height: Number(heightMatch?.[1]) || 1350
  };
}
function buildStarterArtboardHtml(input) {
  const safeTitle = escapeHtmlText(input.title);
  const safePreset = escapeHtmlText(input.preset);
  if (input.preset === "desktop" || input.preset === "tablet" || input.preset === "mobile") {
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      min-height: 100%;
      background: #ffffff;
      color: #111827;
      font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    [data-sandbox-hidden="true"] {
      display: none !important;
    }
  </style>
</head>
<body>
  <main
    data-sandbox-artboard="true"
    data-artboard-kind="prototype"
    data-artboard-preset="${safePreset}"
    data-artboard-width="${input.width}"
    data-artboard-height="${input.height}"
    style="min-height:100vh;width:100%;"
  >
    <section data-sandbox-block="hero" style="max-width:960px;margin:0 auto;padding:72px 24px;">
      <p style="margin:0 0 12px;font-size:13px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:#6366f1;">UI Prototype</p>
      <h1 style="margin:0 0 16px;font-size:44px;line-height:1.1;letter-spacing:-0.03em;">${safeTitle}</h1>
      <p style="margin:0 0 28px;font-size:17px;line-height:1.6;color:#4b5563;max-width:560px;">Double-click any text to edit inline, insert blocks from the left sidebar, or prompt the agent below.</p>
      <div style="display:flex;gap:12px;flex-wrap:wrap;">
        <a href="#get-started" style="display:inline-flex;align-items:center;padding:10px 18px;border-radius:8px;background:#111827;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;">Get Started</a>
        <a href="#learn-more" style="display:inline-flex;align-items:center;padding:10px 18px;border-radius:8px;border:1px solid #d1d5db;color:#111827;font-size:14px;font-weight:600;text-decoration:none;">Learn More</a>
      </div>
    </section>
  </main>
</body>
</html>
`;
  }
  const bodyContent = input.initialImageSrc ? `    <img
      src="${escapeHtmlText(input.initialImageSrc)}"
      alt="${safeTitle}"
      style="position:relative;display:block;width:100%;height:100%;object-fit:contain;"
    />` : `    <div data-sandbox-artboard-canvas="true" style="position:relative;width:100%;height:100%;box-sizing:border-box;"></div>`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle}</title>
  <style>
    html, body {
      margin: 0;
      padding: 0;
      min-height: 100%;
      background: #141416;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    [data-sandbox-hidden="true"] {
      display: none !important;
    }
  </style>
</head>
<body>
  <main
    data-sandbox-artboard="true"
    data-artboard-preset="${safePreset}"
    data-artboard-width="${input.width}"
    data-artboard-height="${input.height}"
    style="position:relative;width:${input.width}px;height:${input.height}px;overflow:hidden;background:#ffffff;box-shadow:0 20px 60px rgba(0,0,0,0.12);box-sizing:border-box;"
  >
${bodyContent}
  </main>
</body>
</html>
`;
}
function stripArtboardRuntimeArtifacts(html) {
  return html.replace(/<script\b[^>]*\bdata-sandbox-artboard-(?:reload|fit)\b[^>]*>[\s\S]*?<\/script>/gi, "").replace(/\n{3,}/g, "\n\n");
}
function injectArtboardLiveReload(html, eventsUrl) {
  const fitSnippet = `<script data-sandbox-artboard-fit>(function(){function f(){var e=document.querySelector('[data-sandbox-artboard="true"]');if(!e)return;var w=Number(e.getAttribute('data-artboard-width'))||e.offsetWidth||1080;var h=Number(e.getAttribute('data-artboard-height'))||e.offsetHeight||1350;var vw=window.innerWidth||document.documentElement.clientWidth||w;var vh=window.innerHeight||document.documentElement.clientHeight||h;var p=Math.min(48,Math.max(16,Math.round(Math.min(vw,vh)*0.05)));var s=Math.min(1,(vw-p)/w,(vh-p)/h);if(!(s>0&&Number.isFinite(s)))s=1;e.style.transformOrigin='center center';e.style.transform=s<1?'scale('+s.toFixed(4)+')':'';e.style.flexShrink='0';e.setAttribute('data-artboard-scale',s.toFixed(4));if(document.body){document.body.style.overflow='hidden';document.body.style.height='100vh';document.body.style.minHeight='100vh';}}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',f);else f();window.addEventListener('resize',f);window.__sandboxArtboardFit=f;if(typeof ResizeObserver!=='undefined'&&document.documentElement){new ResizeObserver(f).observe(document.documentElement);}})();</script>`;
  const reloadSnippet = `<script data-sandbox-artboard-reload>(function(){try{var es=new EventSource(${JSON.stringify(eventsUrl)});es.addEventListener("reload",function(){window.location.reload();});}catch(e){}})();</script>`;
  const snippet = `${fitSnippet}${reloadSnippet}`;
  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, `${snippet}</body>`);
  }
  return `${html}
${snippet}`;
}
var DEFAULT_STATE = (updatedAt) => ({
  version: 0,
  mode: "code",
  dragMode: "blocks",
  viewport: "fill",
  previewUrl: null,
  tabId: null,
  workspaceRoot: null,
  selectedElement: null,
  lastOutcome: null,
  updatedAt
});
function normalizePathForCompare2(value3, platform) {
  const normalized = value3.replaceAll("\\", "/").replace(/\/+$/, "");
  return platform === "win32" ? normalized.toLowerCase() : normalized;
}
function isInsideDirectory(candidate, parent, platform) {
  const normCandidate = normalizePathForCompare2(candidate, platform);
  const normParent = normalizePathForCompare2(parent, platform);
  if (!normParent) return false;
  return normCandidate === normParent || normCandidate.startsWith(`${normParent}/`);
}
function isAppBundlePath(workspaceRoot, input) {
  const norm = normalizePathForCompare2(workspaceRoot, input.platform);
  const lower = norm.toLowerCase();
  if (lower.includes(".asar") || lower.includes(".app/contents/resources")) {
    return true;
  }
  if (input.resourcesPath && isInsideDirectory(workspaceRoot, input.resourcesPath, input.platform)) {
    return true;
  }
  if (input.execPath) {
    const execLower = normalizePathForCompare2(input.execPath, input.platform).toLowerCase();
    const isInstalledDesktopBinary = execLower.includes("/programs/sandbox/") || execLower.includes("/programs/t3code/") || execLower.includes(".app/contents/macos/");
    if (isInstalledDesktopBinary) {
      const execNorm = normalizePathForCompare2(input.execPath, input.platform);
      const execDir = execNorm.slice(0, execNorm.lastIndexOf("/"));
      if (execDir && isInsideDirectory(workspaceRoot, execDir, input.platform)) {
        return true;
      }
    }
  }
  return false;
}
var SandboxDesignService = class extends Service()("t3/preview/SandboxDesignService") {
};
var make30 = gen2(function* () {
  const path = yield* Path;
  const fs = yield* FileSystem;
  const platform = yield* Platform;
  const statesRef = yield* make29(/* @__PURE__ */ new Map());
  const pubsub = yield* unbounded();
  const previewServers = /* @__PURE__ */ new Map();
  const artboardAccessToken = NodeCrypto.randomBytes(24).toString("hex");
  const recentArtboardSelfSaves = /* @__PURE__ */ new Map();
  let nextLaunchToken = 1;
  yield* addFinalizer3(
    () => sync2(() => {
      for (const entry of previewServers.values()) {
        entry.process?.stop();
      }
      previewServers.clear();
    })
  );
  const nowIso = map5(now2, formatIso2);
  const nowMillis = currentTimeMillis2;
  const getState2 = fn2("SandboxDesignService.getState")(function* (threadId) {
    const existing = (yield* get5(statesRef)).get(threadId);
    if (existing) return existing;
    return DEFAULT_STATE(yield* nowIso);
  });
  const updateState = fn2("SandboxDesignService.updateState")(function* (threadId, patch) {
    const updatedAt = yield* nowIso;
    const next = yield* modify(statesRef, (map10) => {
      const current = map10.get(threadId) ?? DEFAULT_STATE(updatedAt);
      const updated = {
        version: current.version + 1,
        mode: patch.mode ?? current.mode,
        dragMode: patch.dragMode ?? current.dragMode,
        viewport: patch.viewport ?? current.viewport,
        previewUrl: patch.previewUrl !== void 0 ? patch.previewUrl : current.previewUrl,
        tabId: patch.tabId !== void 0 ? patch.tabId : current.tabId,
        workspaceRoot: patch.workspaceRoot !== void 0 ? patch.workspaceRoot : current.workspaceRoot,
        selectedElement: patch.selectedElement !== void 0 ? patch.selectedElement : current.selectedElement,
        lastOutcome: patch.lastOutcome !== void 0 ? patch.lastOutcome : current.lastOutcome,
        updatedAt
      };
      const nextMap = new Map(map10);
      nextMap.set(threadId, updated);
      return [updated, nextMap];
    });
    yield* publish(pubsub, { threadId, state: next });
    if (next.workspaceRoot) {
      const serverEntry = previewServers.get(normalizePathForCompare2(next.workspaceRoot, platform));
      if (serverEntry) {
        serverEntry.lastActivityAt = yield* nowMillis;
      }
    }
    return next;
  });
  const recordOutcome = fn2("SandboxDesignService.recordOutcome")(function* (threadId, outcome) {
    const updatedAt = yield* nowIso;
    return yield* updateState(threadId, {
      lastOutcome: {
        ...outcome,
        updatedAt
      }
    });
  });
  const subscribe2 = (threadId) => fromPubSub(pubsub).pipe(
    filter6((event) => event.threadId === threadId),
    map7((event) => event.state)
  );
  const assertWorkspaceAllowed = fn2("SandboxDesignService.assertWorkspaceAllowed")(
    function* (workspaceRoot) {
      const trimmed2 = workspaceRoot.trim();
      if (!trimmed2 || trimmed2.includes("\0") || !path.isAbsolute(trimmed2)) {
        return yield* new SandboxDesignWorkspaceLockError({
          message: "Active thread has no valid absolute workspaceRoot for Design Mode writes."
        });
      }
      const resourcesPath = process.resourcesPath;
      const execPath = process.execPath;
      if (isAppBundlePath(trimmed2, { platform, resourcesPath, execPath })) {
        return yield* new SandboxDesignWorkspaceLockError({
          message: "Refused to write into the installed app bundle. sandbox_design_* tools may only write inside the active thread's workspaceRoot."
        });
      }
      return trimmed2;
    }
  );
  const idlePreviewSnapshot = (workspaceRoot) => ({
    status: "idle",
    workspaceRoot,
    url: null,
    port: null,
    command: null,
    error: null
  });
  const stopEntry = (normKey) => {
    const existing = previewServers.get(normKey);
    if (!existing) return;
    existing.launchToken += 1;
    existing.process?.stop();
    previewServers.delete(normKey);
  };
  const evictOtherActiveServers = (keepKey) => {
    const activeEntries = [];
    for (const [entryKey, entry] of previewServers.entries()) {
      if (entryKey === keepKey) continue;
      if (entry.snapshot.status === "running" || entry.snapshot.status === "starting") {
        activeEntries.push([entryKey, entry]);
      }
    }
    if (activeEntries.length < MAX_ACTIVE_MANAGED_SERVERS) return;
    activeEntries.sort((a, b) => a[1].lastActivityAt - b[1].lastActivityAt);
    const excess = activeEntries.length + 1 - MAX_ACTIVE_MANAGED_SERVERS;
    for (const [staleKey] of activeEntries.slice(0, Math.max(0, excess))) {
      stopEntry(staleKey);
    }
  };
  const reapIdlePreviewServers = fn2("SandboxDesignService.reapIdlePreviewServers")(
    function* () {
      if (previewServers.size === 0) return;
      const now3 = yield* nowMillis;
      const states = yield* get5(statesRef);
      const activeDesignRoots = /* @__PURE__ */ new Set();
      for (const session of states.values()) {
        if (session.mode === "design" && session.workspaceRoot) {
          activeDesignRoots.add(normalizePathForCompare2(session.workspaceRoot, platform));
        }
      }
      for (const [key, entry] of previewServers.entries()) {
        if (entry.snapshot.status !== "running" && entry.snapshot.status !== "starting") continue;
        if (activeDesignRoots.has(key)) {
          entry.lastActivityAt = now3;
          continue;
        }
        if (now3 - entry.lastActivityAt >= IDLE_MANAGED_PREVIEW_SERVER_TTL_MS) {
          stopEntry(key);
        }
      }
    }
  );
  yield* forkScoped2(
    reapIdlePreviewServers().pipe(
      ignore2,
      repeat2(spaced(MANAGED_PREVIEW_REAP_INTERVAL))
    )
  );
  const getPreviewServerStatus = fn2("SandboxDesignService.getPreviewServerStatus")(
    function* (workspaceRoot) {
      const allowedRoot = yield* assertWorkspaceAllowed(workspaceRoot);
      const key = normalizePathForCompare2(allowedRoot, platform);
      const entry = previewServers.get(key);
      if (!entry) return idlePreviewSnapshot(allowedRoot);
      entry.lastActivityAt = yield* nowMillis;
      if (entry.snapshot.status === "running" && entry.snapshot.url) {
        const alive = yield* promise2(() => probeHttpServerReady(entry.snapshot.url));
        if (!alive && entry.exited) {
          entry.snapshot = {
            ...entry.snapshot,
            status: "error",
            error: entry.outputTail.slice(-3).join(" ").trim() || `Preview server exited (${entry.exitCode ?? "unknown"}).`
          };
        }
      }
      return entry.snapshot;
    }
  );
  const stopPreviewServer = fn2("SandboxDesignService.stopPreviewServer")(function* (workspaceRoot) {
    const allowedRoot = yield* assertWorkspaceAllowed(workspaceRoot);
    const key = normalizePathForCompare2(allowedRoot, platform);
    stopEntry(key);
    return idlePreviewSnapshot(allowedRoot);
  });
  const ensurePreviewServer = fn2("SandboxDesignService.ensurePreviewServer")(
    function* (input) {
      const allowedRoot = yield* assertWorkspaceAllowed(input.workspaceRoot);
      const key = normalizePathForCompare2(allowedRoot, platform);
      const existing = previewServers.get(key);
      const now3 = yield* nowMillis;
      if (existing && !input.command) {
        if (existing.snapshot.status === "starting") {
          existing.lastActivityAt = now3;
          return existing.snapshot;
        }
        if (existing.snapshot.status === "running" && existing.snapshot.url && !existing.exited) {
          const alive = yield* promise2(() => probeHttpServerReady(existing.snapshot.url));
          if (alive) {
            existing.lastActivityAt = now3;
            return existing.snapshot;
          }
        }
        if (existing.snapshot.status === "error" || existing.exited) {
          stopEntry(key);
        }
      } else if (existing && input.command) {
        stopEntry(key);
      }
      evictOtherActiveServers(key);
      const packageJsonPath = path.join(allowedRoot, "package.json");
      const packageJsonRaw = yield* fs.readFileString(packageJsonPath).pipe(catch_2(() => succeed6("")));
      const lockfiles = /* @__PURE__ */ new Set();
      for (const candidate of [
        "pnpm-lock.yaml",
        "bun.lock",
        "bun.lockb",
        "yarn.lock",
        "package-lock.json"
      ]) {
        const exists = yield* fs.exists(path.join(allowedRoot, candidate)).pipe(catch_2(() => succeed6(false)));
        if (exists) lockfiles.add(candidate);
      }
      const reservedPorts = /* @__PURE__ */ new Set();
      for (const entry2 of previewServers.values()) {
        if (entry2.snapshot.port !== null && !entry2.exited) {
          reservedPorts.add(entry2.snapshot.port);
        }
      }
      const port = yield* promise2(() => findAvailablePreviewPort(reservedPorts));
      const detected = buildDevCommandFromPackageJson({
        packageJsonRaw,
        packageManager: detectPackageManagerFromFiles(lockfiles),
        port,
        customCommand: input.command
      });
      if (!detected) {
        let staticDir = null;
        for (const candidate of ["", "public", "dist"]) {
          const checkDir = candidate ? path.join(allowedRoot, candidate) : allowedRoot;
          const hasHtml = yield* fs.exists(path.join(checkDir, "index.html")).pipe(catch_2(() => succeed6(false)));
          if (hasHtml) {
            staticDir = checkDir;
            break;
          }
        }
        if (staticDir) {
          const staticSrv = yield* promise2(() => startStaticSiteServer(staticDir, port));
          const runningStatic = {
            status: "running",
            workspaceRoot: allowedRoot,
            url: staticSrv.url,
            port,
            command: "static-server",
            error: null
          };
          previewServers.set(key, {
            snapshot: runningStatic,
            process: { child: null, stop: staticSrv.stop },
            detectedUrl: staticSrv.url,
            outputTail: [],
            exited: false,
            exitCode: null,
            launchToken: nextLaunchToken++,
            lastActivityAt: now3
          });
          return runningStatic;
        }
        const noScript = {
          status: "no-script",
          workspaceRoot: allowedRoot,
          url: null,
          port: null,
          command: null,
          error: null
        };
        previewServers.set(key, {
          snapshot: noScript,
          process: null,
          detectedUrl: null,
          outputTail: [],
          exited: true,
          exitCode: null,
          launchToken: nextLaunchToken++,
          lastActivityAt: now3
        });
        return noScript;
      }
      const token = nextLaunchToken++;
      const entry = {
        snapshot: {
          status: "starting",
          workspaceRoot: allowedRoot,
          url: null,
          port,
          command: detected.displayCommand,
          error: null
        },
        process: null,
        detectedUrl: null,
        outputTail: [],
        exited: false,
        exitCode: null,
        launchToken: token,
        lastActivityAt: now3
      };
      previewServers.set(key, entry);
      entry.process = spawnPreviewDevProcess({
        workspaceRoot: allowedRoot,
        bin: detected.bin,
        args: detected.args,
        port,
        platform,
        onOutput: (chunk) => {
          if (entry.launchToken !== token) return;
          const cleanLines = stripAnsi(chunk).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
          if (cleanLines.length > 0) {
            entry.outputTail = [...entry.outputTail, ...cleanLines].slice(-12);
          }
          if (!entry.detectedUrl) {
            const foundUrl = extractLocalPreviewUrl(chunk) ?? extractLocalPreviewUrl(entry.outputTail.slice(-3).join(" ")) ?? extractLocalPreviewUrl(entry.outputTail.slice(-3).join(""));
            if (foundUrl) {
              entry.detectedUrl = foundUrl;
            }
          }
        },
        onExit: (code) => {
          if (entry.launchToken !== token) return;
          entry.exited = true;
          entry.exitCode = code;
          if (entry.snapshot.status === "starting" || entry.snapshot.status === "running") {
            const detail = entry.outputTail.slice(-3).join(" ").trim();
            entry.snapshot = {
              ...entry.snapshot,
              status: "error",
              error: detail || `Server exited with code ${code ?? "unknown"}.`
            };
          }
        }
      });
      yield* forkDetach2(
        promise2(async () => {
          const deadline = Date.now() + 35e3;
          while (Date.now() < deadline) {
            if (entry.launchToken !== token || entry.exited) return;
            const candidateUrl = entry.detectedUrl ?? `http://localhost:${port}`;
            const ready = await probeHttpServerReady(candidateUrl);
            if (entry.launchToken !== token || entry.exited) return;
            if (ready) {
              let resolvedPort = entry.snapshot.port;
              try {
                const parsedPort = Number(new URL(candidateUrl).port);
                if (Number.isInteger(parsedPort) && parsedPort > 0) {
                  resolvedPort = parsedPort;
                }
              } catch {
              }
              entry.snapshot = {
                ...entry.snapshot,
                status: "running",
                url: candidateUrl,
                port: resolvedPort,
                error: null
              };
              return;
            }
            await new Promise((r) => setTimeout(r, 400));
          }
          if (entry.launchToken === token && entry.snapshot.status === "starting") {
            entry.snapshot = {
              ...entry.snapshot,
              status: "error",
              error: entry.outputTail.slice(-3).join(" ").trim() || `Timed out waiting for ${detected.displayCommand} on port ${port}.`
            };
          }
        })
      );
      return entry.snapshot;
    }
  );
  const restartPreviewServer = fn2("SandboxDesignService.restartPreviewServer")(
    function* (input) {
      const allowedRoot = yield* assertWorkspaceAllowed(input.workspaceRoot);
      const key = normalizePathForCompare2(allowedRoot, platform);
      stopEntry(key);
      return yield* ensurePreviewServer(input);
    }
  );
  const studioDir = () => process.env.SANDBOX_STUDIO_DIR?.trim() || path.join(NodeOS.homedir(), ".sandbox", "studio");
  const resolveArtboardDir = fn2("SandboxDesignService.resolveArtboardDir")(function* (scope3, workspaceRoot) {
    if (scope3 === "studio") {
      return studioDir();
    }
    if (!workspaceRoot || !workspaceRoot.trim()) {
      return yield* new SandboxDesignWorkspaceLockError({
        message: "Active project workspaceRoot is required for project-linked artboards."
      });
    }
    const allowedRoot = yield* assertWorkspaceAllowed(workspaceRoot);
    return path.join(allowedRoot, ".sandbox", "design");
  });
  const validateArtboardFileName = (raw) => {
    const trimmed2 = raw.trim();
    if (!trimmed2 || trimmed2.includes("/") || trimmed2.includes("\\") || trimmed2.includes("..") || trimmed2.includes("\0")) {
      return null;
    }
    if (!/\.(?:html|svg)$/i.test(trimmed2)) return null;
    return trimmed2;
  };
  const validateArtboardAssetName = (raw) => {
    const trimmed2 = raw.trim();
    if (!trimmed2 || trimmed2.includes("/") || trimmed2.includes("\\") || trimmed2.includes("..") || trimmed2.includes("\0")) {
      return null;
    }
    if (!/^[a-zA-Z0-9._-]+\.(?:png|jpe?g|webp|svg|pdf)$/i.test(trimmed2)) return null;
    return trimmed2;
  };
  const assetMimeType = (fileName) => {
    const lower = fileName.toLowerCase();
    if (lower.endsWith(".png")) return "image/png";
    if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
    if (lower.endsWith(".webp")) return "image/webp";
    if (lower.endsWith(".svg")) return "image/svg+xml";
    if (lower.endsWith(".pdf")) return "application/pdf";
    return "application/octet-stream";
  };
  const buildArtboardAssetUrl = (scope3, assetName, workspaceRoot) => {
    const params = new URLSearchParams({ token: artboardAccessToken });
    if (scope3 === "project" && workspaceRoot) {
      params.set("workspaceRoot", workspaceRoot);
    }
    return `/api/sandbox-design/artboard-file/${scope3}/assets/${encodeURIComponent(assetName)}?${params.toString()}`;
  };
  const buildArtboardUrls = (scope3, fileName, workspaceRoot) => {
    const params = new URLSearchParams({ token: artboardAccessToken });
    if (scope3 === "project" && workspaceRoot) {
      params.set("workspaceRoot", workspaceRoot);
    }
    const fileUrl = `/api/sandbox-design/artboard-file/${scope3}/${encodeURIComponent(fileName)}?${params.toString()}`;
    const eventParams = new URLSearchParams({
      scope: scope3,
      fileName,
      token: artboardAccessToken
    });
    if (scope3 === "project" && workspaceRoot) {
      eventParams.set("workspaceRoot", workspaceRoot);
    }
    const eventsUrl = `/api/sandbox-design/artboard-events?${eventParams.toString()}`;
    return { fileUrl, eventsUrl };
  };
  const listArtboardsInScope = fn2("SandboxDesignService.listArtboardsInScope")(function* (scope3, workspaceRoot) {
    const dir = yield* resolveArtboardDir(scope3, workspaceRoot);
    const exists = yield* fs.exists(dir).pipe(catch_2(() => succeed6(false)));
    if (!exists) return [];
    const entries = yield* fs.readDirectory(dir).pipe(catch_2(() => succeed6([])));
    const summaries = [];
    for (const entry of entries) {
      const fileName = validateArtboardFileName(entry);
      if (!fileName) continue;
      const fullPath = path.join(dir, fileName);
      const stat3 = yield* fs.stat(fullPath).pipe(catch_2(() => succeed6(null)));
      if (!stat3 || stat3.type !== "File") continue;
      const content = yield* fs.readFileString(fullPath).pipe(catch_2(() => succeed6("")));
      const format4 = fileName.toLowerCase().endsWith(".svg") ? "svg" : "html";
      const meta = parseArtboardMeta(content, fileName, format4);
      const slug = fileName.replace(/\.(?:html|svg)$/i, "");
      const mtimeMs = isSome2(stat3.mtime) ? stat3.mtime.value.getTime() : Date.now();
      const { fileUrl } = buildArtboardUrls(scope3, fileName, workspaceRoot);
      summaries.push({
        id: `${scope3}:${fileName}`,
        slug,
        fileName,
        format: format4,
        scope: scope3,
        title: meta.title,
        preset: meta.preset,
        width: meta.width,
        height: meta.height,
        updatedAt: new Date(mtimeMs).toISOString(),
        url: fileUrl
      });
    }
    summaries.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    return summaries;
  });
  const listArtboards = fn2("SandboxDesignService.listArtboards")(function* (workspaceRoot) {
    const studioArtboards = yield* listArtboardsInScope("studio", null);
    if (!workspaceRoot?.trim()) {
      return studioArtboards;
    }
    const projectArtboards = yield* listArtboardsInScope("project", workspaceRoot);
    return [...projectArtboards, ...studioArtboards];
  });
  const saveArtboardBinaryAsset = fn2("SandboxDesignService.saveArtboardBinaryAsset")(
    function* (input) {
      const dir = yield* resolveArtboardDir(input.scope, input.workspaceRoot);
      const assetsDir = path.join(dir, "assets");
      yield* fs.makeDirectory(assetsDir, { recursive: true }).pipe(
        mapError2(
          (cause) => new SandboxDesignArtboardError({
            operation: "create",
            reason: "could not create artboard assets directory",
            cause
          })
        )
      );
      const safeStem = sanitizeArtboardSlug(input.fileStem);
      const safeSuffix = sanitizeArtboardSlug(input.suffix);
      let candidate = `${safeStem}-${safeSuffix}.${input.ext}`;
      let counter = 2;
      while (yield* fs.exists(path.join(assetsDir, candidate)).pipe(catch_2(() => succeed6(false)))) {
        candidate = `${safeStem}-${safeSuffix}-${counter}.${input.ext}`;
        counter += 1;
      }
      const fullPath = path.join(assetsDir, candidate);
      yield* fs.writeFile(fullPath, input.bytes).pipe(
        mapError2(
          (cause) => new SandboxDesignArtboardError({
            operation: "save",
            reason: "could not write artboard binary asset",
            cause
          })
        )
      );
      return {
        assetName: candidate,
        fullPath,
        url: buildArtboardAssetUrl(input.scope, candidate, input.workspaceRoot)
      };
    }
  );
  const readArtboardBinaryAsset = fn2("SandboxDesignService.readArtboardBinaryAsset")(
    function* (input) {
      const assetName = validateArtboardAssetName(input.assetName);
      if (!assetName) {
        return yield* new SandboxDesignArtboardError({
          operation: "read",
          reason: "invalid artboard asset name"
        });
      }
      const dir = yield* resolveArtboardDir(input.scope, input.workspaceRoot);
      const fullPath = path.join(dir, "assets", assetName);
      const exists = yield* fs.exists(fullPath).pipe(catch_2(() => succeed6(false)));
      if (!exists) {
        return yield* new SandboxDesignArtboardError({
          operation: "read",
          reason: "artboard asset not found"
        });
      }
      const bytes2 = yield* fs.readFile(fullPath).pipe(
        mapError2(
          (cause) => new SandboxDesignArtboardError({
            operation: "read",
            reason: "could not read artboard asset",
            cause
          })
        )
      );
      return { bytes: bytes2, mimeType: assetMimeType(assetName), fullPath };
    }
  );
  const createArtboard = fn2("SandboxDesignService.createArtboard")(function* (input) {
    const dir = yield* resolveArtboardDir(input.scope, input.workspaceRoot);
    yield* fs.makeDirectory(dir, { recursive: true }).pipe(
      mapError2(
        (cause) => new SandboxDesignArtboardError({
          operation: "create",
          reason: "could not create artboard directory",
          cause
        })
      )
    );
    const presetKey = input.preset ?? "4:5";
    const presetDims = presetKey !== "custom" && presetKey in ARTBOARD_PRESETS ? ARTBOARD_PRESETS[presetKey] : { width: 1080, height: 1350, label: "Custom" };
    const width2 = Math.max(120, Math.min(4096, Math.round(input.width ?? presetDims.width)));
    const height = Math.max(120, Math.min(4096, Math.round(input.height ?? presetDims.height)));
    const title2 = input.title?.trim() || (input.initialImageSrc ? "Edited Image" : "Untitled Poster");
    const baseSlug = sanitizeArtboardSlug(title2);
    let candidateName = `${baseSlug}.html`;
    let suffix = 2;
    while (yield* fs.exists(path.join(dir, candidateName)).pipe(catch_2(() => succeed6(false)))) {
      candidateName = `${baseSlug}-${suffix}.html`;
      suffix += 1;
    }
    const fullPath = path.join(dir, candidateName);
    let resolvedInitialImageSrc = input.initialImageSrc;
    if (resolvedInitialImageSrc) {
      const dataMatch = /^data:image\/(png|jpeg|jpg|webp);base64,([a-zA-Z0-9+/=]+)$/i.exec(
        resolvedInitialImageSrc.trim()
      );
      if (dataMatch) {
        const rawExt = dataMatch[1].toLowerCase();
        const ext = rawExt === "jpeg" ? "jpg" : rawExt;
        const bytes2 = Buffer.from(dataMatch[2], "base64");
        const saved = yield* saveArtboardBinaryAsset({
          scope: input.scope,
          fileStem: baseSlug,
          suffix: "source",
          ext,
          bytes: bytes2,
          workspaceRoot: input.workspaceRoot
        });
        resolvedInitialImageSrc = saved.url;
      }
    }
    const html = input.initialHtml?.trim() ? normalizeExternalHtmlAsArtboard({
      rawHtml: input.initialHtml,
      title: title2,
      preset: presetKey,
      width: width2,
      height
    }) : buildStarterArtboardHtml({
      title: title2,
      preset: presetKey,
      width: width2,
      height,
      initialImageSrc: resolvedInitialImageSrc
    });
    yield* fs.writeFileString(fullPath, html).pipe(
      mapError2(
        (cause) => new SandboxDesignArtboardError({
          operation: "create",
          reason: "could not write artboard file",
          cause
        })
      )
    );
    const updatedAt = yield* nowIso;
    const { fileUrl } = buildArtboardUrls(input.scope, candidateName, input.workspaceRoot);
    return {
      id: `${input.scope}:${candidateName}`,
      slug: candidateName.replace(/\.html$/i, ""),
      fileName: candidateName,
      format: "html",
      scope: input.scope,
      title: title2,
      preset: presetKey,
      width: width2,
      height,
      updatedAt,
      url: fileUrl
    };
  });
  const deleteArtboard = fn2("SandboxDesignService.deleteArtboard")(function* (input) {
    const fileName = validateArtboardFileName(input.fileName);
    if (!fileName) {
      return yield* new SandboxDesignArtboardError({
        operation: "delete",
        reason: "invalid artboard file name"
      });
    }
    const dir = yield* resolveArtboardDir(input.scope, input.workspaceRoot);
    const fullPath = path.join(dir, fileName);
    yield* fs.remove(fullPath, { force: true }).pipe(
      mapError2(
        (cause) => new SandboxDesignArtboardError({
          operation: "delete",
          reason: "could not remove artboard file",
          cause
        })
      )
    );
  });
  const readArtboardDocument = fn2("SandboxDesignService.readArtboardDocument")(
    function* (input) {
      const fileName = validateArtboardFileName(input.fileName);
      if (!fileName) {
        return yield* new SandboxDesignArtboardError({
          operation: "read",
          reason: "invalid artboard file name"
        });
      }
      const dir = yield* resolveArtboardDir(input.scope, input.workspaceRoot);
      const fullPath = path.join(dir, fileName);
      const content = yield* fs.readFileString(fullPath).pipe(
        mapError2(
          (cause) => new SandboxDesignArtboardError({
            operation: "read",
            reason: "artboard file not found",
            cause
          })
        )
      );
      const stat3 = yield* fs.stat(fullPath).pipe(catch_2(() => succeed6(null)));
      const mtimeMs = stat3 && isSome2(stat3.mtime) ? stat3.mtime.value.getTime() : Date.now();
      const format4 = fileName.toLowerCase().endsWith(".svg") ? "svg" : "html";
      const meta = parseArtboardMeta(content, fileName, format4);
      const { fileUrl, eventsUrl } = buildArtboardUrls(input.scope, fileName, input.workspaceRoot);
      const servedContent = format4 === "html" ? injectArtboardLiveReload(content, eventsUrl) : content;
      return {
        summary: {
          id: `${input.scope}:${fileName}`,
          slug: fileName.replace(/\.(?:html|svg)$/i, ""),
          fileName,
          format: format4,
          scope: input.scope,
          title: meta.title,
          preset: meta.preset,
          width: meta.width,
          height: meta.height,
          updatedAt: new Date(mtimeMs).toISOString(),
          url: fileUrl
        },
        content,
        servedContent
      };
    }
  );
  const saveArtboardHtml = fn2("SandboxDesignService.saveArtboardHtml")(function* (input) {
    const fileName = validateArtboardFileName(input.fileName);
    if (!fileName || !fileName.toLowerCase().endsWith(".html")) {
      return yield* new SandboxDesignArtboardError({
        operation: "save",
        reason: "invalid HTML artboard file name"
      });
    }
    const dir = yield* resolveArtboardDir(input.scope, input.workspaceRoot);
    const fullPath = path.join(dir, fileName);
    const cleanedHtml = stripArtboardRuntimeArtifacts(input.html);
    recentArtboardSelfSaves.set(normalizePathForCompare2(fullPath, platform), Date.now());
    yield* fs.writeFileString(fullPath, cleanedHtml).pipe(
      mapError2(
        (cause) => new SandboxDesignArtboardError({
          operation: "save",
          reason: "could not write artboard HTML",
          cause
        })
      )
    );
    const meta = parseArtboardMeta(cleanedHtml, fileName, "html");
    const updatedAt = yield* nowIso;
    const { fileUrl } = buildArtboardUrls(input.scope, fileName, input.workspaceRoot);
    return {
      id: `${input.scope}:${fileName}`,
      slug: fileName.replace(/\.html$/i, ""),
      fileName,
      format: "html",
      scope: input.scope,
      title: meta.title,
      preset: meta.preset,
      width: meta.width,
      height: meta.height,
      updatedAt,
      url: fileUrl
    };
  });
  const resizeArtboard = fn2("SandboxDesignService.resizeArtboard")(function* (input) {
    const fileName = validateArtboardFileName(input.fileName);
    if (!fileName) {
      return yield* new SandboxDesignArtboardError({
        operation: "resize",
        reason: "invalid artboard file name"
      });
    }
    const presetDims = input.preset !== "custom" && input.preset in ARTBOARD_PRESETS ? ARTBOARD_PRESETS[input.preset] : { width: 1080, height: 1350, label: "Custom" };
    const width2 = Math.max(120, Math.min(4096, Math.round(input.width ?? presetDims.width)));
    const height = Math.max(120, Math.min(4096, Math.round(input.height ?? presetDims.height)));
    const dir = yield* resolveArtboardDir(input.scope, input.workspaceRoot);
    const fullPath = path.join(dir, fileName);
    const content = yield* fs.readFileString(fullPath).pipe(
      mapError2(
        (cause) => new SandboxDesignArtboardError({
          operation: "resize",
          reason: "artboard file not found",
          cause
        })
      )
    );
    const format4 = fileName.toLowerCase().endsWith(".svg") ? "svg" : "html";
    let nextContent = stripArtboardRuntimeArtifacts(content);
    if (format4 === "svg") {
      nextContent = nextContent.replace(/(<svg\b[^>]*\bwidth=["']?)[\d.]+(["']?)/i, `$1${width2}$2`).replace(/(<svg\b[^>]*\bheight=["']?)[\d.]+(["']?)/i, `$1${height}$2`).replace(/(<svg\b[^>]*\bviewBox=["'])[^"']*(["'])/i, `$10 0 ${width2} ${height}$2`);
    } else {
      const safePreset = escapeHtmlText(input.preset);
      nextContent = nextContent.replace(/data-artboard-preset=["'][^"']*["']/i, `data-artboard-preset="${safePreset}"`).replace(/data-artboard-width=["']\d+["']/i, `data-artboard-width="${width2}"`).replace(/data-artboard-height=["']\d+["']/i, `data-artboard-height="${height}"`);
      nextContent = nextContent.replace(
        /(<(?:main|div)\b[^>]*data-sandbox-artboard="true"[^>]*\bstyle=")([^"]*)(")/i,
        (_m, prefix, styleBody, suffix) => {
          const updatedStyle = styleBody.replace(/\bwidth:\s*\d+(?:\.\d+)?px\s*;?/i, `width:${width2}px;`).replace(/\bheight:\s*\d+(?:\.\d+)?px\s*;?/i, `height:${height}px;`);
          return `${prefix}${updatedStyle}${suffix}`;
        }
      );
      nextContent = nextContent.replace(
        /<span>\d+\s*×\s*\d+<\/span>\s*<span>[^<]*<\/span>/i,
        `<span>${width2} \xD7 ${height}</span>
        <span>${safePreset}</span>`
      );
    }
    recentArtboardSelfSaves.set(normalizePathForCompare2(fullPath, platform), Date.now());
    yield* fs.writeFileString(fullPath, nextContent).pipe(
      mapError2(
        (cause) => new SandboxDesignArtboardError({
          operation: "resize",
          reason: "could not write resized artboard",
          cause
        })
      )
    );
    const meta = parseArtboardMeta(nextContent, fileName, format4);
    const updatedAt = yield* nowIso;
    const { fileUrl } = buildArtboardUrls(input.scope, fileName, input.workspaceRoot);
    return {
      id: `${input.scope}:${fileName}`,
      slug: fileName.replace(/\.(?:html|svg)$/i, ""),
      fileName,
      format: format4,
      scope: input.scope,
      title: meta.title,
      preset: meta.preset,
      width: meta.width,
      height: meta.height,
      updatedAt,
      url: fileUrl
    };
  });
  const listDesignAssetsInScope = fn2("SandboxDesignService.listDesignAssetsInScope")(
    function* (scope3, workspaceRoot) {
      const dir = yield* resolveArtboardDir(scope3, workspaceRoot);
      const artboards = yield* listArtboardsInScope(scope3, workspaceRoot);
      const entries = [];
      for (const artboard of artboards) {
        entries.push({
          id: `artboard:${artboard.id}`,
          name: artboard.fileName,
          title: artboard.title,
          kind: "artboard",
          scope: scope3,
          relativePath: scope3 === "project" ? `.sandbox/design/${artboard.fileName}` : path.join(dir, artboard.fileName),
          fullPath: path.join(dir, artboard.fileName),
          url: artboard.url,
          width: artboard.width,
          height: artboard.height
        });
      }
      const assetsDir = path.join(dir, "assets");
      const assetsExist = yield* fs.exists(assetsDir).pipe(catch_2(() => succeed6(false)));
      if (assetsExist) {
        const assetNames = yield* fs.readDirectory(assetsDir).pipe(catch_2(() => succeed6([])));
        for (const rawName of assetNames) {
          const safeName = validateArtboardAssetName(rawName);
          if (!safeName) continue;
          const fullPath = path.join(assetsDir, safeName);
          const stat3 = yield* fs.stat(fullPath).pipe(catch_2(() => succeed6(null)));
          if (!stat3 || stat3.type !== "File") continue;
          entries.push({
            id: `asset:${scope3}:${safeName}`,
            name: safeName,
            title: safeName.replace(/\.[^.]+$/, ""),
            kind: "asset",
            scope: scope3,
            relativePath: scope3 === "project" ? `.sandbox/design/assets/${safeName}` : fullPath,
            fullPath,
            url: buildArtboardAssetUrl(scope3, safeName, workspaceRoot)
          });
        }
      }
      return entries;
    }
  );
  const listDesignAssets = fn2("SandboxDesignService.listDesignAssets")(function* (workspaceRoot) {
    const studioEntries = yield* listDesignAssetsInScope("studio", null);
    if (!workspaceRoot?.trim()) return studioEntries;
    const projectEntries = yield* listDesignAssetsInScope("project", workspaceRoot);
    return [...projectEntries, ...studioEntries];
  });
  const isPathInsideRoot = (candidate, root) => {
    const resolvedCandidate = path.resolve(candidate);
    const resolvedRoot = path.resolve(root);
    return resolvedCandidate === resolvedRoot || resolvedCandidate.startsWith(`${resolvedRoot}${path.sep}`);
  };
  const resolveHtmlSourceForImage = fn2("SandboxDesignService.resolveHtmlSourceForImage")(
    function* (input) {
      const allowedRoot = input.workspaceRoot?.trim() ? yield* assertWorkspaceAllowed(input.workspaceRoot) : null;
      const studioRoot = studioDir();
      const scope3 = input.scope ?? (allowedRoot ? "project" : "studio");
      const candidates = [];
      const pushIfContained = (rawPath) => {
        const trimmed2 = rawPath.trim();
        if (!trimmed2) return;
        const abs = path.isAbsolute(trimmed2) ? path.resolve(trimmed2) : allowedRoot ? path.resolve(allowedRoot, trimmed2) : "";
        if (!abs) return;
        if (allowedRoot && isPathInsideRoot(abs, allowedRoot) || isPathInsideRoot(abs, studioRoot)) {
          if (!candidates.includes(abs)) candidates.push(abs);
        }
      };
      if (input.htmlSourcePath) {
        pushIfContained(input.htmlSourcePath);
      }
      if (input.imagePath) {
        const rawImage = input.imagePath.trim();
        const absImage = path.isAbsolute(rawImage) ? path.resolve(rawImage) : allowedRoot ? path.resolve(allowedRoot, rawImage) : "";
        if (absImage) {
          const parsed = path.parse(absImage);
          const stem = parsed.name.replace(/\.preview$/i, "").replace(/-source$/i, "");
          pushIfContained(path.join(parsed.dir, `${stem}.html`));
          pushIfContained(path.join(parsed.dir, `${stem}.htm`));
          if (allowedRoot) {
            pushIfContained(
              path.join(allowedRoot, ".sandbox", "design", `${sanitizeArtboardSlug(stem)}.html`)
            );
          }
          pushIfContained(path.join(studioRoot, `${sanitizeArtboardSlug(stem)}.html`));
        }
      }
      const existing = yield* listArtboards(allowedRoot);
      const projectDesignDir = allowedRoot ? path.resolve(path.join(allowedRoot, ".sandbox", "design")) : null;
      const resolvedStudioDir = path.resolve(studioRoot);
      const orderedCandidates = [...candidates].toSorted((a, b) => {
        const aDir = path.resolve(path.dirname(a));
        const bDir = path.resolve(path.dirname(b));
        const aManaged = aDir === resolvedStudioDir || projectDesignDir !== null && aDir === projectDesignDir;
        const bManaged = bDir === resolvedStudioDir || projectDesignDir !== null && bDir === projectDesignDir;
        return Number(bManaged) - Number(aManaged);
      });
      for (const candidate of orderedCandidates) {
        if (!/\.(?:html?)$/i.test(candidate)) continue;
        const exists = yield* fs.exists(candidate).pipe(catch_2(() => succeed6(false)));
        if (!exists) continue;
        const candidateDir = path.dirname(candidate);
        const candidateName = path.basename(candidate);
        const directMatch = existing.find(
          (item) => item.fileName === candidateName && (item.scope === "studio" && path.resolve(candidateDir) === resolvedStudioDir || item.scope === "project" && projectDesignDir !== null && path.resolve(candidateDir) === projectDesignDir)
        );
        if (directMatch) {
          return { matched: true, artboard: directMatch };
        }
        const rawHtml = yield* fs.readFileString(candidate).pipe(catch_2(() => succeed6("")));
        if (!rawHtml.trim()) continue;
        const parsedMeta = parseArtboardMeta(
          rawHtml,
          input.title?.trim() ? `${input.title.trim()}.html` : candidateName,
          "html"
        );
        const existingInScope = existing.find(
          (item) => item.scope === scope3 && item.slug === sanitizeArtboardSlug(parsedMeta.title)
        );
        if (existingInScope) {
          return { matched: true, artboard: existingInScope };
        }
        const created = yield* createArtboard({
          scope: scope3,
          workspaceRoot: allowedRoot,
          title: parsedMeta.title,
          preset: "custom",
          width: input.width ?? parsedMeta.width,
          height: input.height ?? parsedMeta.height,
          initialHtml: rawHtml
        });
        return { matched: true, artboard: created };
      }
      if (input.imagePath) {
        const stemSlug = sanitizeArtboardSlug(
          path.parse(input.imagePath.trim()).name.replace(/\.preview$/i, "")
        );
        const slugMatch = existing.find((item) => item.slug === stemSlug);
        if (slugMatch) {
          return { matched: true, artboard: slugMatch };
        }
      }
      return { matched: false };
    }
  );
  const resolveArtboardSourceImage = fn2("SandboxDesignService.resolveArtboardSourceImage")(
    function* (input) {
      let width2 = 1080;
      let height = 1350;
      let title2 = "Converted Layer Design";
      let preset = "custom";
      let srcCandidate = input.imageSrc?.trim() || "";
      if (input.fileName) {
        const doc = yield* readArtboardDocument({
          scope: input.scope,
          fileName: input.fileName,
          workspaceRoot: input.workspaceRoot
        });
        width2 = doc.summary.width;
        height = doc.summary.height;
        title2 = doc.summary.title;
        preset = doc.summary.preset;
        if (!srcCandidate) {
          const imgMatch = /<img\b[^>]*\bsrc=["']([^"']+)["']/i.exec(doc.content);
          if (imgMatch?.[1]) srcCandidate = imgMatch[1].trim();
        }
      }
      if (/^data:image\/[a-z0-9.+-]+;base64,/i.test(srcCandidate)) {
        return {
          imageDataUrl: srcCandidate,
          fullPath: null,
          width: width2,
          height,
          title: title2,
          preset
        };
      }
      if (srcCandidate.includes("/api/sandbox-design/artboard-file/") && URL.canParse(srcCandidate, "http://localhost")) {
        const parsedUrl = new URL(srcCandidate, "http://localhost");
        const parts = parsedUrl.pathname.slice("/api/sandbox-design/artboard-file/".length).split("/");
        const assetScope = parts[0];
        const folder = parts[1];
        const assetName = parts[2] ? decodeURIComponent(parts[2]) : "";
        if ((assetScope === "project" || assetScope === "studio") && folder === "assets" && assetName) {
          const loaded = yield* readArtboardBinaryAsset({
            scope: assetScope,
            assetName,
            workspaceRoot: parsedUrl.searchParams.get("workspaceRoot")?.trim() || input.workspaceRoot
          }).pipe(option2);
          if (isSome2(loaded)) {
            return {
              imageDataUrl: `data:${loaded.value.mimeType};base64,${Buffer.from(loaded.value.bytes).toString("base64")}`,
              fullPath: loaded.value.fullPath,
              width: width2,
              height,
              title: title2,
              preset
            };
          }
        }
      }
      if (input.imagePath) {
        const allowedRoot = input.workspaceRoot?.trim() ? yield* assertWorkspaceAllowed(input.workspaceRoot) : null;
        const studioRoot = studioDir();
        const abs = path.isAbsolute(input.imagePath) ? path.resolve(input.imagePath) : allowedRoot ? path.resolve(allowedRoot, input.imagePath) : "";
        if (abs && (allowedRoot && isPathInsideRoot(abs, allowedRoot) || isPathInsideRoot(abs, studioRoot))) {
          const bytes2 = yield* fs.readFile(abs).pipe(
            mapError2(
              (cause) => new SandboxDesignArtboardError({
                operation: "read",
                reason: "could not read source image file",
                cause
              })
            )
          );
          return {
            imageDataUrl: `data:${assetMimeType(abs)};base64,${Buffer.from(bytes2).toString("base64")}`,
            fullPath: abs,
            width: width2,
            height,
            title: title2,
            preset
          };
        }
      }
      return yield* new SandboxDesignArtboardError({
        operation: "read",
        reason: "no raster source image found on artboard"
      });
    }
  );
  const applyDecomposedLayers = fn2("SandboxDesignService.applyDecomposedLayers")(
    function* (input) {
      const targetArtboard = input.fileName ? (yield* readArtboardDocument({
        scope: input.scope,
        fileName: input.fileName,
        workspaceRoot: input.workspaceRoot
      })).summary : yield* createArtboard({
        scope: input.scope,
        workspaceRoot: input.workspaceRoot,
        title: input.title ?? "Converted Design",
        preset: "custom",
        width: input.width,
        height: input.height
      });
      const fileStem = targetArtboard.slug;
      const assetUrls = [];
      const assetPaths = [];
      let cleanPlateUrl;
      if (input.cleanPlateBase64) {
        const cleanBytes = Buffer.from(input.cleanPlateBase64, "base64");
        const savedPlate = yield* saveArtboardBinaryAsset({
          scope: input.scope,
          fileStem,
          suffix: "clean-plate",
          ext: "png",
          bytes: cleanBytes,
          workspaceRoot: input.workspaceRoot
        });
        cleanPlateUrl = savedPlate.url;
        assetUrls.push(savedPlate.url);
        assetPaths.push(savedPlate.fullPath);
      }
      const cropUrlById = /* @__PURE__ */ new Map();
      for (const [index, crop] of input.crops.entries()) {
        if (!crop.pngBase64) continue;
        const cropBytes = Buffer.from(crop.pngBase64, "base64");
        const savedCrop = yield* saveArtboardBinaryAsset({
          scope: input.scope,
          fileStem,
          suffix: `layer-${index + 1}`,
          ext: "png",
          bytes: cropBytes,
          workspaceRoot: input.workspaceRoot
        });
        cropUrlById.set(crop.id, savedCrop.url);
        assetUrls.push(savedCrop.url);
        assetPaths.push(savedCrop.fullPath);
      }
      const resolvedLayers = input.layers.map((layer12) => {
        if (layer12.kind !== "image") return layer12;
        const cropUrl = layer12.id ? cropUrlById.get(layer12.id) : void 0;
        return cropUrl ? { ...layer12, imageUrl: cropUrl } : layer12;
      });
      const html = buildDecomposedArtboardHtml({
        title: input.title ?? targetArtboard.title,
        preset: input.preset ?? targetArtboard.preset,
        width: input.width,
        height: input.height,
        scope: input.scope,
        backgroundColor: input.backgroundColor,
        cleanPlateUrl,
        layers: resolvedLayers
      });
      const updated = yield* saveArtboardHtml({
        scope: input.scope,
        fileName: targetArtboard.fileName,
        html,
        workspaceRoot: input.workspaceRoot
      });
      return {
        artboard: updated,
        assetUrls,
        assetPaths,
        layerCount: resolvedLayers.length
      };
    }
  );
  const watchArtboardEvents = (input) => {
    const fileName = validateArtboardFileName(input.fileName);
    if (!fileName) return empty5;
    const baseDir = input.scope === "studio" ? studioDir() : input.workspaceRoot?.trim() ? path.join(input.workspaceRoot.trim(), ".sandbox", "design") : null;
    if (!baseDir) return empty5;
    const fullPath = path.join(baseDir, fileName);
    const normKey = normalizePathForCompare2(fullPath, platform);
    return callback3(
      (queue) => acquireRelease2(
        sync2(() => {
          let debounceTimer = null;
          let watcher = null;
          try {
            watcher = NodeFS.watch(fullPath, () => {
              const lastSelfSave = recentArtboardSelfSaves.get(normKey) ?? 0;
              if (Date.now() - lastSelfSave < 400) return;
              if (debounceTimer) clearTimeout(debounceTimer);
              debounceTimer = setTimeout(() => {
                offerUnsafe(queue, { type: "reload" });
              }, 120);
            });
          } catch {
          }
          return {
            close: () => {
              if (debounceTimer) clearTimeout(debounceTimer);
              watcher?.close();
            }
          };
        }),
        (handle) => sync2(() => handle.close())
      )
    );
  };
  const verifyArtboardToken = (token) => typeof token === "string" && token.length > 0 && token === artboardAccessToken;
  return SandboxDesignService.of({
    getState: getState2,
    updateState,
    recordOutcome,
    subscribe: subscribe2,
    assertWorkspaceAllowed,
    getPreviewServerStatus,
    ensurePreviewServer,
    stopPreviewServer,
    restartPreviewServer,
    verifyArtboardToken,
    listArtboards,
    createArtboard,
    deleteArtboard,
    readArtboardDocument,
    saveArtboardHtml,
    resizeArtboard,
    watchArtboardEvents,
    readArtboardBinaryAsset,
    saveArtboardBinaryAsset,
    listDesignAssets,
    resolveHtmlSourceForImage,
    resolveArtboardSourceImage,
    applyDecomposedLayers
  });
});
var layer11 = effect(SandboxDesignService, make30);

// src/server/sandboxDesignDecompose.ts
var executeDecomposeArtboard = fn2(
  "sandboxDesignDecompose.executeDecomposeArtboard"
)(function* (input) {
  const designService = yield* SandboxDesignService;
  const source = yield* designService.resolveArtboardSourceImage({
    scope: input.scope,
    ...input.fileName ? { fileName: input.fileName } : {},
    ...input.imageSrc ? { imageSrc: input.imageSrc } : {},
    ...input.imagePath ? { imagePath: input.imagePath } : {},
    workspaceRoot: input.workspaceRoot
  });
  const width2 = Math.max(120, Math.min(4096, Math.round(input.width ?? source.width)));
  const height = Math.max(120, Math.min(4096, Math.round(input.height ?? source.height)));
  const normalizedLayers = input.layers.map((layer12, index) => ({
    ...layer12,
    id: layer12.id?.trim() || `layer-${index + 1}`
  }));
  const imageBoxes = normalizedLayers.filter((layer12) => layer12.kind === "image" && !layer12.imageUrl).map((layer12) => ({
    id: layer12.id,
    x: layer12.x,
    y: layer12.y,
    width: layer12.width,
    height: layer12.height,
    ...layer12.normalized !== void 0 ? { normalized: layer12.normalized } : {}
  }));
  const croppedResult = {
    width: width2,
    height,
    crops: [],
    cleanPlateBase64: void 0
  };
  void imageBoxes;
  return yield* designService.applyDecomposedLayers({
    scope: input.scope,
    workspaceRoot: input.workspaceRoot,
    ...input.fileName ? { fileName: input.fileName } : {},
    title: input.title ?? source.title,
    preset: input.preset ?? source.preset,
    width: width2,
    height,
    backgroundColor: input.backgroundColor,
    cleanPlateBase64: croppedResult.cleanPlateBase64,
    crops: croppedResult.crops.map((crop) => ({ id: crop.id, pngBase64: crop.pngBase64 })),
    layers: normalizedLayers
  });
});
function escapeHtmlAttr(value3) {
  return value3.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
function escapeHtmlBody(value3) {
  return value3.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
function resolveLayerRectPx(layer12, artboardWidth, artboardHeight) {
  const isNorm = layer12.normalized === true || layer12.x >= 0 && layer12.y >= 0 && layer12.width > 0 && layer12.height > 0 && layer12.x <= 1 && layer12.y <= 1 && layer12.width <= 1 && layer12.height <= 1 && artboardWidth > 20 && artboardHeight > 20;
  const left = Math.round(isNorm ? layer12.x * artboardWidth : layer12.x);
  const top = Math.round(isNorm ? layer12.y * artboardHeight : layer12.y);
  const width2 = Math.max(8, Math.round(isNorm ? layer12.width * artboardWidth : layer12.width));
  const height = Math.max(8, Math.round(isNorm ? layer12.height * artboardHeight : layer12.height));
  return { left, top, width: width2, height };
}
function normalizeExternalHtmlAsArtboard(input) {
  const trimmed2 = input.rawHtml.trim();
  if (/data-sandbox-artboard=["']true["']/i.test(trimmed2)) {
    return trimmed2;
  }
  const hasFullDoc = /^\s*<(?:!doctype\s+html|html)[\s>]/i.test(trimmed2);
  if (!hasFullDoc) {
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtmlBody(input.title)}</title>
  <style>
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; background: #141417; }
    body { display: flex; align-items: center; justify-content: center; min-height: 100vh; }
  </style>
</head>
<body>
  <div
    data-sandbox-artboard="true"
    data-artboard-preset="${escapeHtmlAttr(input.preset)}"
    data-artboard-width="${input.width}"
    data-artboard-height="${input.height}"
    style="position:relative;width:${input.width}px;height:${input.height}px;overflow:hidden;background:#ffffff;font-family:Inter,system-ui,-apple-system,sans-serif;"
  >
${trimmed2}
  </div>
</body>
</html>
`;
  }
  if (/<body\b[^>]*>/i.test(trimmed2) && /<\/body>/i.test(trimmed2)) {
    const isPrototype = input.preset === "desktop" || input.preset === "tablet" || input.preset === "mobile";
    const hiddenRule = trimmed2.includes("data-sandbox-hidden") ? "" : `
  <style>[data-sandbox-hidden="true"]{display:none !important;}</style>`;
    const withMetaHead = /<meta\b[^>]*name=["']sandbox-artboard["']/i.test(trimmed2) ? trimmed2 : trimmed2.replace(
      /<head\b([^>]*)>/i,
      `<head$1>
  <meta name="sandbox-artboard" content="${escapeHtmlAttr(input.preset)}" />${hiddenRule}`
    );
    if (isPrototype) {
      return withMetaHead.replace(
        /<body\b([^>]*)>/i,
        `<body$1 data-sandbox-artboard="true" data-artboard-kind="prototype" data-artboard-preset="${escapeHtmlAttr(input.preset)}" data-artboard-width="${input.width}" data-artboard-height="${input.height}">`
      );
    }
    return withMetaHead.replace(
      /<body\b([^>]*)>/i,
      `<body$1>
  <div data-sandbox-artboard="true" data-artboard-preset="${escapeHtmlAttr(input.preset)}" data-artboard-width="${input.width}" data-artboard-height="${input.height}" style="position:relative;width:${input.width}px;min-height:${input.height}px;overflow:hidden;">`
    ).replace(/<\/body>/i, `  </div>
</body>`);
  }
  return trimmed2;
}
function buildDecomposedArtboardHtml(input) {
  const safeTitle = escapeHtmlBody(input.title);
  const safePreset = escapeHtmlAttr(input.preset);
  const bg = escapeHtmlAttr(input.backgroundColor?.trim() || "#ffffff");
  const layerElements = [];
  if (input.cleanPlateUrl) {
    layerElements.push(
      `    <img data-sandbox-layer-kind="clean-plate" src="${escapeHtmlAttr(input.cleanPlateUrl)}" alt="Background plate" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;display:block;" />`
    );
  }
  for (const [index, layer12] of input.layers.entries()) {
    const rect = resolveLayerRectPx(layer12, input.width, input.height);
    const zIndex = typeof layer12.zIndex === "number" ? layer12.zIndex : index + 1;
    const baseStyle = `position:absolute;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px;z-index:${zIndex};box-sizing:border-box;`;
    if (layer12.kind === "image" && layer12.imageUrl) {
      const radius2 = layer12.borderRadius ? `border-radius:${escapeHtmlAttr(layer12.borderRadius)};` : "";
      layerElements.push(
        `    <img data-sandbox-layer-kind="image" src="${escapeHtmlAttr(layer12.imageUrl)}" alt="${escapeHtmlAttr(layer12.text?.trim() || `Layer ${index + 1}`)}" style="${baseStyle}${radius2}object-fit:cover;display:block;" />`
      );
      continue;
    }
    if (layer12.kind === "heading" || layer12.kind === "text" || layer12.kind === "paragraph") {
      const tag2 = layer12.kind === "heading" ? "h2" : "p";
      const fontSize = layer12.fontSize ? Math.max(10, Math.round(layer12.fontSize)) : layer12.kind === "heading" ? 36 : 18;
      const fontWeight = layer12.fontWeight ?? (layer12.kind === "heading" ? 700 : 400);
      const color = escapeHtmlAttr(layer12.color?.trim() || "#111827");
      const bgStyle = layer12.backgroundColor ? `background:${escapeHtmlAttr(layer12.backgroundColor)};` : "";
      const textAlign = layer12.textAlign ?? "left";
      layerElements.push(
        `    <${tag2} data-sandbox-layer-kind="${layer12.kind}" style="${baseStyle}margin:0;display:flex;align-items:center;justify-content:${textAlign === "center" ? "center" : textAlign === "right" ? "flex-end" : "flex-start"};text-align:${textAlign};font-size:${fontSize}px;font-weight:${fontWeight};line-height:1.2;color:${color};${bgStyle}">${escapeHtmlBody(layer12.text?.trim() || "Text")}</${tag2}>`
      );
      continue;
    }
    if (layer12.kind === "button" || layer12.kind === "badge") {
      const tag2 = layer12.kind === "button" ? "button" : "span";
      const typeAttr = layer12.kind === "button" ? ' type="button"' : "";
      const defaultBg = layer12.kind === "button" ? "#111827" : "rgba(99,102,241,0.16)";
      const defaultColor = layer12.kind === "button" ? "#ffffff" : "#4f46e5";
      const radius2 = escapeHtmlAttr(
        layer12.borderRadius?.trim() || (layer12.kind === "badge" ? "999px" : "10px")
      );
      const bgCol = escapeHtmlAttr(layer12.backgroundColor?.trim() || defaultBg);
      const color = escapeHtmlAttr(layer12.color?.trim() || defaultColor);
      const fontSize = layer12.fontSize ? Math.max(10, Math.round(layer12.fontSize)) : 15;
      layerElements.push(
        `    <${tag2}${typeAttr} data-sandbox-layer-kind="${layer12.kind}" style="${baseStyle}display:inline-flex;align-items:center;justify-content:center;padding:0 16px;border-radius:${radius2};background:${bgCol};color:${color};font-size:${fontSize}px;font-weight:600;border:${layer12.borderColor ? `1px solid ${escapeHtmlAttr(layer12.borderColor)}` : "none"};">${escapeHtmlBody(layer12.text?.trim() || (layer12.kind === "button" ? "Button" : "Badge"))}</${tag2}>`
      );
      continue;
    }
    const cardBg = escapeHtmlAttr(layer12.backgroundColor?.trim() || "rgba(255,255,255,0.9)");
    const radius = escapeHtmlAttr(layer12.borderRadius?.trim() || "14px");
    const border = layer12.borderColor ? `border:1px solid ${escapeHtmlAttr(layer12.borderColor)};` : "";
    layerElements.push(
      `    <div data-sandbox-layer-kind="${layer12.kind}" style="${baseStyle}background:${cardBg};border-radius:${radius};${border}"></div>`
    );
  }
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle}</title>
  <style>
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; background: #141417; }
    body { display: flex; align-items: center; justify-content: center; min-height: 100vh; }
  </style>
</head>
<body>
  <div
    data-sandbox-artboard="true"
    data-artboard-preset="${safePreset}"
    data-artboard-width="${input.width}"
    data-artboard-height="${input.height}"
    style="position:relative;width:${input.width}px;height:${input.height}px;overflow:hidden;box-shadow:0 24px 64px rgba(0,0,0,0.45);background:${bg};font-family:Inter,system-ui,-apple-system,sans-serif;"
  >
${layerElements.join("\n")}
  </div>
</body>
</html>
`;
}

// src/server/index.ts
function parseJsonBody(bodyText) {
  if (!bodyText.trim()) return {};
  return JSON.parse(bodyText);
}
function jsonResponse(data, status = 200) {
  return { status, json: data };
}
function buildInspectContextScript() {
  return `(() => {
    const route = (window.location.pathname || "/") + (window.location.search || "") + (window.location.hash || "");
    const title = document.title ? document.title.trim() : null;
    const docEl = document.documentElement;
    const body = document.body;
    const attrTheme = (docEl?.getAttribute("data-theme") || body?.getAttribute("data-theme") || "").toLowerCase();
    let theme = "light";
    if (attrTheme === "dark" || docEl?.classList.contains("dark") || body?.classList.contains("dark")) {
      theme = "dark";
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      theme = "dark";
    }
    return { route, title, theme };
  })()`;
}
function buildInspectLayersScript() {
  return `(() => {
    const nodes = [];
    const kindForTag = (tag) => {
      if (tag === "nav") return "nav";
      if (tag === "header" || tag === "section" || tag === "main" || tag === "article") return "section";
      if (tag === "footer") return "footer";
      if (/^h[1-6]$/.test(tag)) return "heading";
      if (tag === "button") return "button";
      if (tag === "a") return "link";
      if (tag === "img" || tag === "picture") return "image";
      if (tag === "svg") return "icon";
      if (tag === "input" || tag === "textarea" || tag === "select") return "input";
      if (tag === "p" || tag === "span" || tag === "label") return "text";
      return "container";
    };
    const uniqueSelector = (el) => {
      if (el.id) return "#" + CSS.escape(el.id);
      const parts = [];
      let cur = el;
      while (cur && cur.nodeType === 1 && cur !== document.body && parts.length < 5) {
        const tag = cur.tagName.toLowerCase();
        const siblings = cur.parentElement ? Array.from(cur.parentElement.children).filter((c) => c.tagName === cur.tagName) : [];
        const idx = siblings.length > 1 ? ":nth-of-type(" + (siblings.indexOf(cur) + 1) + ")" : "";
        parts.unshift(tag + idx);
        cur = cur.parentElement;
      }
      return parts.join(" > ") || el.tagName.toLowerCase();
    };
    const walk = (el, depth) => {
      if (!el || depth > 5 || nodes.length >= 200) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const tag = el.tagName.toLowerCase();
      if (tag === "script" || tag === "style" || tag === "noscript") return;
      const id = el.id ? "#" + el.id : "";
      const cls = typeof el.className === "string" ? el.className.trim().split(/\\s+/).filter(Boolean).slice(0, 2).join(".") : "";
      const label = id ? tag + id : cls ? tag + "." + cls : tag;
      const textPreview = (el.textContent || "").trim().replace(/\\s+/g, " ").slice(0, 48) || null;
      nodes.push({
        id: "layer-" + nodes.length,
        tag,
        label,
        kind: kindForTag(tag),
        selector: uniqueSelector(el),
        textPreview,
        rect: {
          left: rect.left / Math.max(1, window.innerWidth),
          top: rect.top / Math.max(1, window.innerHeight),
          width: rect.width / Math.max(1, window.innerWidth),
          height: rect.height / Math.max(1, window.innerHeight),
        },
        children: [],
      });
      for (const child of Array.from(el.children)) {
        walk(child, depth + 1);
      }
    };
    if (document.body) walk(document.body, 0);
    return { layers: nodes, pages: [] };
  })()`;
}
function buildPickElementScript(x, y, selectorOverride) {
  return `(() => {
    const el = ${selectorOverride ? `document.querySelector(${JSON.stringify(selectorOverride)})` : `document.elementFromPoint(${JSON.stringify(x)} * window.innerWidth, ${JSON.stringify(y)} * window.innerHeight)`};
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const tagName = el.tagName.toLowerCase();
    const uniqueSelector = (node) => {
      if (node.id) return "#" + CSS.escape(node.id);
      const parts = [];
      let cur = node;
      while (cur && cur.nodeType === 1 && cur !== document.body && parts.length < 5) {
        const t = cur.tagName.toLowerCase();
        const sibs = cur.parentElement ? Array.from(cur.parentElement.children).filter((c) => c.tagName === cur.tagName) : [];
        const idx = sibs.length > 1 ? ":nth-of-type(" + (sibs.indexOf(cur) + 1) + ")" : "";
        parts.unshift(t + idx);
        cur = cur.parentElement;
      }
      return parts.join(" > ") || node.tagName.toLowerCase();
    };
    const parseSrcAttr = (raw) => {
      if (!raw) return null;
      const trimmed = String(raw).trim();
      const last = trimmed.lastIndexOf(":");
      if (last <= 0) return null;
      const prev = trimmed.lastIndexOf(":", last - 1);
      if (prev <= 0) return null;
      const file = trimmed.slice(0, prev);
      const line = parseInt(trimmed.slice(prev + 1, last), 10);
      const col = parseInt(trimmed.slice(last + 1), 10);
      if (!file || !Number.isFinite(line) || line < 1) return null;
      return { file, line, col: Number.isFinite(col) && col >= 1 ? col : 1 };
    };
    let source = null;
    let componentName = null;
    let curEl = el;
    while (curEl && curEl.nodeType === 1 && !source) {
      source = parseSrcAttr(curEl.getAttribute("data-feega-src") || curEl.getAttribute("data-source") || curEl.getAttribute("data-loc"));
      if (!source) curEl = curEl.parentElement;
    }
    const fiberKey = Object.keys(el).find((k) => k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$"));
    if (fiberKey) {
      let fiber = el[fiberKey];
      let steps = 0;
      while (fiber && steps < 25) {
        if (!componentName && typeof fiber.type === "function") {
          componentName = fiber.type.displayName || fiber.type.name || null;
        }
        if (!source && fiber._debugSource && fiber._debugSource.fileName) {
          source = {
            file: fiber._debugSource.fileName,
            line: fiber._debugSource.lineNumber || 1,
            col: fiber._debugSource.columnNumber || 1,
          };
        }
        fiber = fiber.return;
        steps++;
      }
    }
    const cs = getComputedStyle(el);
    const label = componentName ? componentName + " (" + tagName + ")" : el.id ? tagName + "#" + el.id : tagName;
    const directText = Array.from(el.childNodes)
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent || "")
      .join("")
      .trim();
    return {
      selector: uniqueSelector(el),
      tagName,
      label,
      componentName,
      source,
      className: typeof el.className === "string" ? el.className : "",
      textContent: (directText || el.textContent || "").trim().slice(0, 160) || null,
      rect: {
        left: rect.left / Math.max(1, window.innerWidth),
        top: rect.top / Math.max(1, window.innerHeight),
        width: rect.width / Math.max(1, window.innerWidth),
        height: rect.height / Math.max(1, window.innerHeight),
      },
      computedStyles: {
        display: cs.display,
        flexDirection: cs.flexDirection,
        flexWrap: cs.flexWrap,
        alignItems: cs.alignItems,
        justifyContent: cs.justifyContent,
        gap: cs.gap,
        fontFamily: cs.fontFamily,
        fontSize: cs.fontSize,
        fontWeight: cs.fontWeight,
        lineHeight: cs.lineHeight,
        letterSpacing: cs.letterSpacing,
        textAlign: cs.textAlign,
        color: cs.color,
        backgroundColor: cs.backgroundColor,
        padding: cs.padding,
        margin: cs.margin,
        borderRadius: cs.borderRadius,
        borderWidth: cs.borderWidth,
        borderStyle: cs.borderStyle,
        borderColor: cs.borderColor,
        opacity: cs.opacity,
        width: cs.width,
        height: cs.height,
        position: cs.position,
      },
    };
  })()`;
}
function activate(sdk) {
  const runtime = make28(
    layer11.pipe(
      provideMerge(layer10),
      provideMerge(PlatformLayer)
    )
  );
  const runDesign = (eff) => runtime.runPromise(eff);
  const disposers = [];
  const previewProxy = new LivePreviewProxy();
  const recentProjectRoots = /* @__PURE__ */ new Set();
  disposers.push(() => previewProxy.close());
  disposers.push(
    sdk.http.route("GET", "/state", {
      auth: "read",
      handler: async (req) => {
        const threadId = req.query.threadId ?? "";
        const snapshot = await runDesign(
          gen2(function* () {
            const svc = yield* SandboxDesignService;
            return yield* svc.getSnapshot(threadId);
          })
        );
        return jsonResponse({ ok: true, ...snapshot });
      }
    })
  );
  disposers.push(
    sdk.http.route("POST", "/state", {
      auth: "operate",
      handler: async (req) => {
        const body = parseJsonBody(
          req.bodyText
        );
        const threadId = body.threadId ?? "";
        const snapshot = await runDesign(
          gen2(function* () {
            const svc = yield* SandboxDesignService;
            return yield* svc.updateState(threadId, body.patch ?? {});
          })
        );
        return jsonResponse({ ok: true, ...snapshot });
      }
    })
  );
  disposers.push(
    sdk.http.sse("/events", {
      auth: "read",
      onConnect: (req, controller) => {
        const threadId = req.query.threadId ?? "";
        const fiber2 = runtime.runFork(
          gen2(function* () {
            const svc = yield* SandboxDesignService;
            const initial = yield* svc.getSnapshot(threadId);
            controller.send("state", initial);
            yield* svc.subscribe(threadId).pipe(
              tap3(
                (snap) => sync2(() => {
                  controller.send("state", snap);
                })
              ),
              runDrain2
            );
          })
        );
        return () => {
          void runFork2(fiber2.interrupt());
        };
      }
    })
  );
  disposers.push(
    sdk.http.route("GET", "/assets", {
      auth: "read",
      handler: async (req) => {
        const scope3 = req.query.scope === "project" ? "project" : "studio";
        const workspaceRoot = req.query.workspaceRoot ?? null;
        const assets = await runDesign(
          gen2(function* () {
            const svc = yield* SandboxDesignService;
            return yield* svc.listArtboards(scope3 === "project" ? workspaceRoot : null);
          })
        );
        return jsonResponse({ ok: true, assets });
      }
    })
  );
  disposers.push(
    sdk.http.route("GET", "/artboards", {
      auth: "read",
      handler: async (req) => {
        const scope3 = req.query.scope === "project" ? "project" : "studio";
        const workspaceRoot = req.query.workspaceRoot ?? null;
        const artboards = await runDesign(
          gen2(function* () {
            const svc = yield* SandboxDesignService;
            return yield* svc.listArtboards(scope3 === "project" ? workspaceRoot : null);
          })
        );
        return jsonResponse({ ok: true, artboards });
      }
    })
  );
  disposers.push(
    sdk.http.route("POST", "/artboards", {
      auth: "operate",
      handler: async (req) => {
        const body = parseJsonBody(req.bodyText);
        const artboard = await runDesign(
          gen2(function* () {
            const svc = yield* SandboxDesignService;
            return yield* svc.createArtboard({
              scope: body.scope ?? "studio",
              workspaceRoot: body.workspaceRoot ?? null,
              preset: body.preset ?? "custom",
              title: body.title ?? "Untitled",
              width: body.width ?? 1080,
              height: body.height ?? 1350,
              ...body.initialHtml ? { initialHtml: body.initialHtml } : {}
            });
          })
        );
        return jsonResponse({ ok: true, artboard });
      }
    })
  );
  disposers.push(
    sdk.http.route("POST", "/artboards/resolve-source", {
      auth: "read",
      handler: async (req) => {
        const body = parseJsonBody(req.bodyText);
        const artboards = await runDesign(
          gen2(function* () {
            const svc = yield* SandboxDesignService;
            return yield* svc.listArtboards(
              body.scope === "project" ? body.workspaceRoot ?? null : null
            );
          })
        );
        const match8 = artboards.find((a) => a.title === body.title) ?? null;
        return jsonResponse({ ok: true, matched: match8 !== null, artboard: match8 });
      }
    })
  );
  disposers.push(
    sdk.http.route("POST", "/artboards/save", {
      auth: "operate",
      handler: async (req) => {
        const body = parseJsonBody(req.bodyText);
        const saved = await runDesign(
          gen2(function* () {
            const svc = yield* SandboxDesignService;
            return yield* svc.saveArtboard({
              scope: body.scope ?? "studio",
              workspaceRoot: body.workspaceRoot ?? null,
              fileName: body.fileName,
              html: body.html
            });
          })
        );
        return jsonResponse({ ok: true, artboard: saved });
      }
    })
  );
  disposers.push(
    sdk.http.route("POST", "/artboards/delete", {
      auth: "operate",
      handler: async (req) => {
        const body = parseJsonBody(req.bodyText);
        await runDesign(
          gen2(function* () {
            const svc = yield* SandboxDesignService;
            return yield* svc.deleteArtboard({
              scope: body.scope ?? "studio",
              workspaceRoot: body.workspaceRoot ?? null,
              fileName: body.fileName
            });
          })
        );
        return jsonResponse({ ok: true });
      }
    })
  );
  disposers.push(
    sdk.http.route("POST", "/artboards/decompose", {
      auth: "operate",
      handler: async (req) => {
        const body = parseJsonBody(req.bodyText);
        const result2 = await runDesign(executeDecomposeArtboard(body));
        return jsonResponse({ ok: true, ...result2 });
      }
    })
  );
  disposers.push(
    sdk.http.route("POST", "/apply", {
      auth: "operate",
      handler: async (req) => {
        const body = parseJsonBody(req.bodyText);
        const result2 = await runtime.runPromise(applySandboxDesignEdit(body));
        return jsonResponse(result2);
      }
    })
  );
  disposers.push(
    sdk.http.route("POST", "/layers", {
      auth: "read",
      handler: async (req) => {
        const body = parseJsonBody(req.bodyText);
        if (!body.threadId || !body.tabId) {
          return jsonResponse({ ok: false, layers: [] });
        }
        const res = await sdk.preview.evaluateInTab({
          threadId: body.threadId,
          tabId: body.tabId,
          script: buildInspectLayersScript()
        });
        return jsonResponse({
          ok: true,
          ...typeof res === "object" && res ? res : { layers: [] }
        });
      }
    })
  );
  disposers.push(
    sdk.http.route("POST", "/pick", {
      auth: "operate",
      handler: async (req) => {
        const body = parseJsonBody(req.bodyText);
        if (!body.threadId || !body.tabId) {
          return jsonResponse({ ok: false, element: null });
        }
        const element = await sdk.preview.evaluateInTab({
          threadId: body.threadId,
          tabId: body.tabId,
          script: buildPickElementScript(body.x ?? 0.5, body.y ?? 0.5, body.selector)
        });
        return jsonResponse({ ok: true, element });
      }
    })
  );
  disposers.push(
    sdk.http.route("POST", "/preview/apply-dom", {
      auth: "operate",
      handler: async (req) => {
        const body = parseJsonBody(req.bodyText);
        if (!body.threadId || !body.tabId || !body.selector) {
          return jsonResponse({ ok: false });
        }
        const script = `(() => {
          const el = document.querySelector(${JSON.stringify(body.selector)});
          if (!el) return false;
          const css = ${JSON.stringify(body.css ?? {})};
          for (const [k, v] of Object.entries(css)) {
            el.style[k] = v;
          }
          if (${JSON.stringify(typeof body.text === "string")}) {
            el.textContent = ${JSON.stringify(body.text ?? "")};
          }
          return true;
        })()`;
        const applied = await sdk.preview.evaluateInTab({
          threadId: body.threadId,
          tabId: body.tabId,
          script
        });
        return jsonResponse({ ok: Boolean(applied) });
      }
    })
  );
  disposers.push(
    sdk.http.route("GET", "/projects", {
      auth: "read",
      handler: async (req) => {
        const currentRoot = (req.query.workspaceRoot ?? "").trim();
        if (currentRoot) recentProjectRoots.add(currentRoot);
        const byPath = /* @__PURE__ */ new Map();
        const tryAdd = (dirPath) => {
          if (byPath.has(dirPath) || byPath.size >= 24) return;
          try {
            if (!NodeFs2.existsSync(dirPath) || !NodeFs2.statSync(dirPath).isDirectory()) return;
            const hasPkg = NodeFs2.existsSync(NodePath3.join(dirPath, "package.json"));
            const hasHtml = NodeFs2.existsSync(NodePath3.join(dirPath, "index.html")) || NodeFs2.existsSync(NodePath3.join(dirPath, "public", "index.html"));
            if (!hasPkg && !hasHtml) return;
            byPath.set(dirPath, {
              name: NodePath3.basename(dirPath) || dirPath,
              path: dirPath,
              kind: hasPkg ? "node" : "static"
            });
          } catch {
          }
        };
        for (const root of recentProjectRoots) tryAdd(root);
        if (currentRoot) {
          const parentDir = NodePath3.dirname(currentRoot);
          try {
            for (const entry of NodeFs2.readdirSync(parentDir, { withFileTypes: true })) {
              if (!entry.isDirectory() || entry.name.startsWith(".") || entry.name === "node_modules") {
                continue;
              }
              tryAdd(NodePath3.join(parentDir, entry.name));
            }
          } catch {
          }
        }
        return jsonResponse({ ok: true, projects: Array.from(byPath.values()) });
      }
    })
  );
  disposers.push(
    sdk.http.route("POST", "/preview/playground", {
      auth: "operate",
      handler: async () => {
        const proxyUrl = await previewProxy.ensurePlaygroundUrl();
        return jsonResponse({ ok: true, url: "playground://liveui-demo", proxyUrl });
      }
    })
  );
  disposers.push(
    sdk.http.route("POST", "/preview/proxy", {
      auth: "operate",
      handler: async (req) => {
        const body = parseJsonBody(req.bodyText);
        if (!body.url) {
          return jsonResponse({ ok: false, proxyUrl: null }, 400);
        }
        const proxyUrl = await previewProxy.ensureProxyFor(body.url);
        return jsonResponse({ ok: true, proxyUrl });
      }
    })
  );
  disposers.push(
    sdk.http.route("GET", "/preview/status", {
      auth: "read",
      handler: async (req) => {
        const workspaceRoot = req.query.workspaceRoot ?? "";
        if (!workspaceRoot) {
          return jsonResponse({ ok: false, status: "idle", url: null, proxyUrl: null });
        }
        const snapshot = await runDesign(
          gen2(function* () {
            const svc = yield* SandboxDesignService;
            return yield* svc.getPreviewServer(workspaceRoot);
          })
        );
        const proxyUrl = snapshot.url ? await previewProxy.ensureProxyFor(snapshot.url) : null;
        return jsonResponse({ ok: true, ...snapshot, proxyUrl });
      }
    })
  );
  disposers.push(
    sdk.http.route("POST", "/preview/start", {
      auth: "operate",
      handler: async (req) => {
        const body = parseJsonBody(req.bodyText);
        if (!body.workspaceRoot) {
          return jsonResponse({ ok: false, status: "error", error: "Missing workspaceRoot" }, 400);
        }
        recentProjectRoots.add(body.workspaceRoot);
        const snapshot = await runDesign(
          gen2(function* () {
            const svc = yield* SandboxDesignService;
            return yield* svc.ensurePreviewServer({
              workspaceRoot: body.workspaceRoot,
              ...body.command ? { command: body.command } : {}
            });
          })
        );
        const proxyUrl = snapshot.url ? await previewProxy.ensureProxyFor(snapshot.url) : null;
        return jsonResponse({ ok: true, ...snapshot, proxyUrl });
      }
    })
  );
  disposers.push(
    sdk.http.route("POST", "/preview/restart", {
      auth: "operate",
      handler: async (req) => {
        const body = parseJsonBody(req.bodyText);
        if (!body.workspaceRoot) {
          return jsonResponse({ ok: false, status: "error", error: "Missing workspaceRoot" }, 400);
        }
        recentProjectRoots.add(body.workspaceRoot);
        const snapshot = await runDesign(
          gen2(function* () {
            const svc = yield* SandboxDesignService;
            return yield* svc.restartPreviewServer({
              workspaceRoot: body.workspaceRoot,
              ...body.command ? { command: body.command } : {}
            });
          })
        );
        const proxyUrl = snapshot.url ? await previewProxy.ensureProxyFor(snapshot.url) : null;
        return jsonResponse({ ok: true, ...snapshot, proxyUrl });
      }
    })
  );
  disposers.push(
    sdk.mcp.registerTool({
      name: "sandbox_design_status",
      description: "Return the active Sandbox Design Mode state for this thread: Code vs Design mode, drag mode, viewport, preview URL, and selected element.",
      access: "read",
      inputSchema: {
        type: "object",
        properties: { tabId: { type: "string" } }
      },
      handler: async (input, ctx) => {
        const threadId = ctx.threadId ?? "";
        const snapshot = await runDesign(
          gen2(function* () {
            const svc = yield* SandboxDesignService;
            return yield* svc.getSnapshot(threadId);
          })
        );
        const tabId = typeof input.tabId === "string" ? input.tabId : snapshot.tabId;
        const pageCtx = threadId && tabId ? await sdk.preview.evaluateInTab({
          threadId,
          tabId,
          script: buildInspectContextScript()
        }) : null;
        return {
          ...snapshot,
          workspaceRoot: threadId ? await sdk.workspace.resolveThreadWorkspace(threadId) : null,
          ...pageCtx?.route ? { route: pageCtx.route } : {},
          ...pageCtx?.theme ? { theme: pageCtx.theme } : {}
        };
      }
    })
  );
  disposers.push(
    sdk.mcp.registerTool({
      name: "sandbox_design_control",
      description: "Switch Sandbox Design Mode state (`mode`, `dragMode`, `viewport`, `previewUrl`).",
      access: "operate",
      inputSchema: {
        type: "object",
        properties: {
          mode: { type: "string", enum: ["code", "design"] },
          dragMode: { type: "string", enum: ["blocks", "freeform"] },
          viewport: { type: "string" },
          previewUrl: { type: "string" }
        }
      },
      handler: async (input, ctx) => {
        const threadId = ctx.threadId ?? "";
        return await runDesign(
          gen2(function* () {
            const svc = yield* SandboxDesignService;
            return yield* svc.updateState(threadId, input);
          })
        );
      }
    })
  );
  disposers.push(
    sdk.mcp.registerTool({
      name: "sandbox_design_inspect",
      description: "Inspect live DOM/React layers and selected element in the active Design preview.",
      access: "read",
      inputSchema: {
        type: "object",
        properties: { tabId: { type: "string" } }
      },
      handler: async (input, ctx) => {
        const threadId = ctx.threadId ?? "";
        const snapshot = await runDesign(
          gen2(function* () {
            const svc = yield* SandboxDesignService;
            return yield* svc.getSnapshot(threadId);
          })
        );
        const tabId = typeof input.tabId === "string" ? input.tabId : snapshot.tabId;
        const inspected = threadId && tabId ? await sdk.preview.evaluateInTab({
          threadId,
          tabId,
          script: buildInspectLayersScript()
        }) : null;
        return {
          tabId,
          previewUrl: snapshot.previewUrl,
          layers: inspected?.layers ?? [],
          selectedElement: snapshot.selectedElement
        };
      }
    })
  );
  disposers.push(
    sdk.mcp.registerTool({
      name: "sandbox_design_edit",
      description: "Apply a visual edit to source code from Design Mode.",
      access: "operate",
      inputSchema: {
        type: "object",
        properties: {
          workspaceRoot: { type: "string" },
          selector: { type: "string" },
          changes: { type: "array" }
        },
        required: ["workspaceRoot"]
      },
      handler: async (input) => {
        return await runtime.runPromise(
          applySandboxDesignEdit(input)
        );
      }
    })
  );
  disposers.push(
    sdk.mcp.registerTool({
      name: "sandbox_design_reorder",
      description: "Reorder sibling elements in source code from Design Mode.",
      access: "operate",
      inputSchema: {
        type: "object",
        properties: {
          workspaceRoot: { type: "string" },
          fromIndex: { type: "number" },
          toIndex: { type: "number" }
        },
        required: ["workspaceRoot"]
      },
      handler: async (input) => {
        return await runtime.runPromise(
          applySandboxDesignEdit(input)
        );
      }
    })
  );
  disposers.push(
    sdk.mcp.registerTool({
      name: "sandbox_design_decompose_image",
      description: "Decompose an image or artboard into layered HTML/Design elements.",
      access: "operate",
      inputSchema: {
        type: "object",
        properties: {
          scope: { type: "string", enum: ["project", "studio"] },
          workspaceRoot: { type: "string" },
          title: { type: "string" },
          layers: { type: "array" }
        },
        required: ["scope", "layers"]
      },
      handler: async (input) => {
        return await runDesign(
          executeDecomposeArtboard(input)
        );
      }
    })
  );
  return async () => {
    for (const dispose of disposers) {
      dispose();
    }
    await runtime.dispose();
  };
}
export {
  activate
};
