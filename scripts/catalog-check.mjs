#!/usr/bin/env node
/**
 * Checagem do catálogo. Falha com código 1 quando o formato, o CSS,
 * os fragmentos ou a versão não batem.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const notes = [];

function fail(message) {
  errors.push(message);
}

function readText(path) {
  return readFileSync(path, "utf8");
}

function readJson(path) {
  try {
    return JSON.parse(readText(path));
  } catch (error) {
    fail(`JSON inválido em ${path}: ${error.message}`);
    return null;
  }
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isNonEmptyStringArray(value) {
  return Array.isArray(value) && value.length > 0 && value.every(isNonEmptyString);
}

function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

function classNamesInCss(css) {
  const names = new Set();
  const re = /\.(-?[_a-zA-Z]+[_a-zA-Z0-9-]*)/g;
  let match;
  const cleaned = stripComments(css);
  while ((match = re.exec(cleaned))) names.add(match[1]);
  return names;
}

function selectorChunks(css) {
  const cleaned = stripComments(css);
  const chunks = [];
  const re = /([^{}]+)\{/g;
  let match;
  while ((match = re.exec(cleaned))) {
    const raw = match[1].trim();
    if (!raw || raw.startsWith("@")) continue;
    for (const part of raw.split(",")) {
      const selector = part.trim();
      if (selector) chunks.push(selector);
    }
  }
  return chunks;
}

function ownedClassesInCss(css) {
  const owned = new Set();
  for (const selector of selectorChunks(css)) {
    const start = selector.match(/^\.(-?[_a-zA-Z]+[_a-zA-Z0-9-]*)/);
    if (start) owned.add(start[1]);
  }
  return owned;
}

function selectorAttributes(css) {
  const names = new Set();
  for (const selector of selectorChunks(css)) {
    const re = /\[([^\s\]=~|^$*]+)/g;
    let match;
    while ((match = re.exec(selector))) names.add(match[1]);
  }
  return names;
}

function declaredProperties(css) {
  const names = new Set();
  const re = /(--ds-[a-z0-9-]+)\s*:/g;
  const cleaned = stripComments(css);
  let match;
  while ((match = re.exec(cleaned))) names.add(match[1]);
  return names;
}

function configProperties(css) {
  const declared = declaredProperties(css);
  const needed = new Set();
  const re = /var\(\s*(--ds-[a-z0-9-]+)\s*,/g;
  const cleaned = stripComments(css);
  let match;
  while ((match = re.exec(cleaned))) {
    if (!declared.has(match[1])) needed.add(match[1]);
  }
  return needed;
}

function classesInHtml(html) {
  const names = new Set();
  const re = /\bclass\s*=\s*("([^"]*)"|'([^']*)')/g;
  let match;
  while ((match = re.exec(html))) {
    const value = match[2] ?? match[3] ?? "";
    for (const name of value.split(/\s+/).filter(Boolean)) names.add(name);
  }
  return names;
}

function slugify(title) {
  return title
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function liveExampleTitles(pageHtml) {
  const titles = [];
  const re = /<h3 class="preview-example__title">([^<]+)<\/h3>/g;
  let match;
  while ((match = re.exec(pageHtml))) titles.push(match[1]);
  return titles;
}

function collectLibraryClasses() {
  const names = new Set();
  const stack = [join(root, "src")];
  while (stack.length > 0) {
    const dir = stack.pop();
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) stack.push(path);
      else if (entry.name.endsWith(".css")) {
        for (const name of classNamesInCss(readText(path))) names.add(name);
      }
    }
  }
  return names;
}

function componentCssIds() {
  return readdirSync(join(root, "src/components"))
    .filter((name) => name.endsWith(".css"))
    .map((name) => name.replace(/\.css$/, ""))
    .sort();
}

function dsCssComponentOrder() {
  const css = readText(join(root, "ds.css"));
  const ids = [];
  const re = /@import url\("\.\/src\/components\/([^"]+)\.css"\);/g;
  let match;
  while ((match = re.exec(css))) ids.push(match[1]);
  return ids;
}

const REQUIRED_STRINGS = [
  "id",
  "cssFile",
  "name",
  "shortDescription",
  "description",
  "category",
  "accessibility",
];

const REQUIRED_FRAGMENT_KEYS = [
  "comoUsar",
  "comoUsarTexto",
  "composicao",
  "variantes",
  "estados",
  "acessibilidade",
  "app",
];

const CATEGORIES = new Set([
  "acao",
  "formulario",
  "feedback",
  "navegacao",
  "sobreposicao",
  "dados",
  "grafico",
  "layout",
]);

const pkgPath = join(root, "package.json");
const manifestPath = join(root, "catalog/manifest.json");
const pendingPath = join(root, "catalog/pending.json");
const previewPath = join(root, "catalog/preview.json");
const installPath = join(root, "catalog/install.json");
const themesPath = join(root, "catalog/themes.json");
const componentsDir = join(root, "catalog/components");

if (!existsSync(pkgPath)) fail("Falta package.json.");
if (!existsSync(manifestPath)) fail("Falta catalog/manifest.json.");
if (!existsSync(pendingPath)) fail("Falta catalog/pending.json.");
if (!existsSync(previewPath)) fail("Falta catalog/preview.json.");
if (!existsSync(installPath)) fail("Falta catalog/install.json.");
if (!existsSync(themesPath)) fail("Falta catalog/themes.json.");
if (!existsSync(componentsDir)) fail("Falta catalog/components/.");

const pkg = existsSync(pkgPath) ? readJson(pkgPath) : null;
const manifest = existsSync(manifestPath) ? readJson(manifestPath) : null;
const pending = existsSync(pendingPath) ? readJson(pendingPath) : null;
const preview = existsSync(previewPath) ? readJson(previewPath) : null;
const install = existsSync(installPath) ? readJson(installPath) : null;
const themes = existsSync(themesPath) ? readJson(themesPath) : null;

if (pkg && !isNonEmptyString(pkg.version)) fail("package.json não declara version.");
if (manifest && !isNonEmptyString(manifest.libraryVersion)) {
  fail("catalog/manifest.json não declara libraryVersion.");
}
if (pkg && manifest && pkg.version !== manifest.libraryVersion) {
  fail(
    `libraryVersion (${manifest.libraryVersion}) diverge de package.json (${pkg.version}).`,
  );
}

const pendingIds = Array.isArray(pending?.ids)
  ? pending.ids
  : Array.isArray(pending)
    ? pending
    : null;
if (pending && !pendingIds) fail("catalog/pending.json precisa ser uma lista de ids.");
if (pendingIds && pendingIds.some((id) => !isNonEmptyString(id))) {
  fail("catalog/pending.json tem id vazio.");
}

const cssIds = existsSync(join(root, "src/components")) ? componentCssIds() : [];
if (cssIds.length === 0) fail("Não há src/components/*.css.");

const catalogIds = existsSync(componentsDir)
  ? readdirSync(componentsDir)
      .filter((name) => name.endsWith(".json"))
      .map((name) => name.replace(/\.json$/, ""))
      .sort()
  : [];

const pendingSet = new Set(pendingIds ?? []);
const catalogSet = new Set(catalogIds);

for (const id of cssIds) {
  if (!catalogSet.has(id) && !pendingSet.has(id)) {
    fail(`CSS src/components/${id}.css sem JSON e fora de pending.json.`);
  }
}
for (const id of catalogIds) {
  if (!cssIds.includes(id)) fail(`JSON catalog/components/${id}.json sem CSS.`);
  if (pendingSet.has(id)) fail(`id ${id} está no catálogo e também em pending.json.`);
}
for (const id of pendingSet) {
  if (!cssIds.includes(id)) fail(`pending.json cita ${id}, que não tem CSS.`);
}

if (pendingIds && pendingIds.length === 0 && catalogIds.length !== cssIds.length) {
  fail("pending.json está vazio, mas o catálogo ainda não cobre todos os CSS.");
}

const libraryClasses = existsSync(join(root, "src")) ? collectLibraryClasses() : new Set();

const cssById = new Map();
const ownedById = new Map();
const classOwner = new Map();
const dsOrder = existsSync(join(root, "ds.css")) ? dsCssComponentOrder() : cssIds;

for (const id of cssIds) {
  const css = readText(join(root, "src/components", `${id}.css`));
  cssById.set(id, css);
  ownedById.set(id, ownedClassesInCss(css));
}

for (const className of [...libraryClasses].filter((name) => name.startsWith("ds-"))) {
  const owners = [];
  for (const id of dsOrder.length ? dsOrder : cssIds) {
    if (ownedById.get(id)?.has(className)) owners.push(id);
  }
  for (const id of cssIds) {
    if (!owners.includes(id) && ownedById.get(id)?.has(className)) owners.push(id);
  }
  if (owners.length > 0) classOwner.set(className, owners[0]);
}

// Classes públicas que só aparecem depois de outro seletor, como ds-toggle__input.
// Ficam com o componente cujo CSS as define, sem mudar os donos já encontrados.
for (const id of dsOrder.length ? dsOrder : cssIds) {
  const css = cssById.get(id);
  if (!css) continue;
  for (const className of classNamesInCss(css)) {
    if (!className.startsWith("ds-") || classOwner.has(className)) continue;
    classOwner.set(className, id);
    ownedById.get(id).add(className);
  }
}

const records = [];
for (const id of catalogIds) {
  const path = join(componentsDir, `${id}.json`);
  const record = readJson(path);
  if (!record) continue;
  records.push(record);

  if (record.id !== id) fail(`${id}.json: id interno (${record.id}) difere do arquivo.`);
  for (const key of REQUIRED_STRINGS) {
    if (!isNonEmptyString(record[key])) fail(`${id}: campo obrigatório vazio: ${key}.`);
  }
  if (record.cssFile !== `src/components/${id}.css`) {
    fail(`${id}: cssFile deve ser src/components/${id}.css.`);
  }
  if (!CATEGORIES.has(record.category)) {
    fail(`${id}: categoria desconhecida: ${record.category}.`);
  }
  if (!isNonEmptyStringArray(record.previewPages)) {
    fail(`${id}: previewPages vazio.`);
  }
  if (!record.synonyms || !isNonEmptyStringArray(record.synonyms.pt) || !isNonEmptyStringArray(record.synonyms.en)) {
    fail(`${id}: synonyms.pt e synonyms.en precisam ter itens.`);
  }
  if (!isNonEmptyStringArray(record.whenToUse)) fail(`${id}: whenToUse vazio.`);
  if (!isNonEmptyStringArray(record.whenNotToUse)) fail(`${id}: whenNotToUse vazio.`);
  if (!Array.isArray(record.examples) || record.examples.length === 0) {
    fail(`${id}: examples vazio.`);
  }
  if (!record.fragments || typeof record.fragments !== "object") {
    fail(`${id}: fragments ausente.`);
  } else {
    for (const key of REQUIRED_FRAGMENT_KEYS) {
      if (!isNonEmptyString(record.fragments[key])) fail(`${id}: fragments.${key} vazio.`);
    }
  }
  if (!Array.isArray(record.classes) || record.classes.length === 0) fail(`${id}: classes vazio.`);
  if (!Array.isArray(record.attributes)) fail(`${id}: attributes ausente.`);
  if (!Array.isArray(record.cssProperties)) fail(`${id}: cssProperties ausente.`);
  if (!Array.isArray(record.related)) fail(`${id}: related ausente.`);
  if (!Array.isArray(record.dependsOn)) fail(`${id}: dependsOn ausente.`);
  if (!record.javascript || typeof record.javascript.libraryProvidesJs !== "boolean") {
    fail(`${id}: javascript.libraryProvidesJs ausente.`);
  }
  if (!isNonEmptyStringArray(record.javascript?.appMustHandle)) {
    fail(`${id}: javascript.appMustHandle vazio.`);
  }

  if (Array.isArray(record.parts)) {
    for (const part of record.parts) {
      if ("html" in part) fail(`${id}: a parte ${part.id} não pode ter html próprio.`);
      if (!isNonEmptyString(part.id) || !isNonEmptyString(part.name) || !isNonEmptyString(part.shortDescription) || !isNonEmptyString(part.exampleId)) {
        fail(`${id}: parte com campo obrigatório vazio.`);
      }
      if (!part.synonyms || !isNonEmptyStringArray(part.synonyms.pt) || !isNonEmptyStringArray(part.synonyms.en)) {
        fail(`${id}: parte ${part.id} sem synonyms.`);
      }
      const example = (record.examples ?? []).find((item) => item.id === part.exampleId);
      if (!example) fail(`${id}: parte ${part.id} aponta para exemplo inexistente ${part.exampleId}.`);
    }
  }

  const css = cssById.get(id);
  if (!css) continue;

  const owned = ownedById.get(id) ?? new Set();
  const catalogClasses = new Set((record.classes ?? []).map((item) => item.name));
  for (const className of owned) {
    if (classOwner.get(className) !== id) continue;
    if (!catalogClasses.has(className)) {
      fail(`${id}: classe ${className} do CSS dono não está no catálogo.`);
    }
  }
  for (const className of catalogClasses) {
    if (!owned.has(className) || classOwner.get(className) !== id) {
      fail(`${id}: classe ${className} do catálogo não é dona deste CSS.`);
    }
    const entry = record.classes.find((item) => item.name === className);
    if (!isNonEmptyString(entry?.role) || !isNonEmptyString(entry?.description)) {
      fail(`${id}: classe ${className} sem role ou description.`);
    }
  }

  const relatedOrDep = new Set([...(record.related ?? []), ...(record.dependsOn ?? [])]);
  for (const className of classNamesInCss(css)) {
    if (!className.startsWith("ds-")) continue;
    const owner = classOwner.get(className);
    if (!owner || owner === id) continue;
    if (!relatedOrDep.has(owner)) {
      fail(`${id}: a classe ${className} aparece neste CSS e ${owner} não está em dependsOn nem related.`);
    }
  }

  const attributeNames = new Set((record.attributes ?? []).map((item) => item.name));
  for (const attr of selectorAttributes(css)) {
    if (!attributeNames.has(attr)) {
      fail(`${id}: atributo de seletor [${attr}] não está em attributes.`);
    }
  }
  for (const attr of record.attributes ?? []) {
    if (!isNonEmptyString(attr.name) || !Array.isArray(attr.values) || attr.values.length === 0 || typeof attr.required !== "boolean" || !isNonEmptyString(attr.setBy) || !isNonEmptyString(attr.description)) {
      fail(`${id}: atributo ${attr.name ?? "?"} incompleto.`);
    }
  }

  const propertyNames = new Set((record.cssProperties ?? []).map((item) => item.name));
  for (const prop of configProperties(css)) {
    if (!propertyNames.has(prop)) {
      fail(`${id}: propriedade de configuração ${prop} não está em cssProperties.`);
    }
  }
  for (const prop of record.cssProperties ?? []) {
    if (!isNonEmptyString(prop.name) || !Array.isArray(prop.values) || prop.values.length === 0 || typeof prop.required !== "boolean" || !isNonEmptyString(prop.setBy) || !isNonEmptyString(prop.description)) {
      fail(`${id}: propriedade ${prop.name ?? "?"} incompleta.`);
    }
  }

  for (const [key, fragmentPath] of Object.entries(record.fragments ?? {})) {
    if (!isNonEmptyString(fragmentPath) || !existsSync(join(root, fragmentPath))) {
      fail(`${id}: fragmento ${key} inexistente: ${fragmentPath}.`);
    }
  }

  for (const example of record.examples ?? []) {
    if (!isNonEmptyString(example.id) || !isNonEmptyString(example.title) || !isNonEmptyString(example.previewFragment)) {
      fail(`${id}: exemplo com campo obrigatório vazio.`);
    }
    if (!isNonEmptyString(example.html)) fail(`${id}: exemplo ${example.id} com html vazio.`);
    if (typeof example.html === "string" && /&lt;|&gt;|&quot;/.test(example.html)) {
      fail(`${id}: exemplo ${example.id} está escapado.`);
    }
    if (example.previewFragment && !existsSync(join(root, example.previewFragment))) {
      fail(`${id}: previewFragment inexistente: ${example.previewFragment}.`);
    }
    if (typeof example.html === "string" && /<!--/.test(example.html)) {
      fail(`${id}: exemplo ${example.id} tem comentário HTML.`);
    }
    if (typeof example.html === "string") {
      for (const className of classesInHtml(example.html)) {
        if (!libraryClasses.has(className)) {
          fail(`${id}: exemplo ${example.id} usa a classe ${className}, que não está no CSS de src/.`);
        }
      }
    }
    if (example.part) {
      const part = (record.parts ?? []).find((item) => item.id === example.part);
      if (!part) fail(`${id}: exemplo ${example.id} cita parte inexistente ${example.part}.`);
    }
  }

  for (const page of record.previewPages ?? []) {
    const pagePath = join(root, "preview/docs", `${page}.html`);
    if (!existsSync(pagePath)) {
      fail(`${id}: página de preview inexistente: ${page}.`);
      continue;
    }
    const titles = liveExampleTitles(readText(pagePath));
    const fragmentDir = join(root, "catalog/fragments", page);
    for (const title of titles) {
      const fragmentPath = join(fragmentDir, `exemplo-${slugify(title)}.html`);
      if (!existsSync(fragmentPath)) {
        fail(`${id}: exemplo ao vivo "${title}" da página ${page} não tem fragmento.`);
      }
    }
    const exampleFragments = new Set((record.examples ?? []).map((item) => item.previewFragment));
    for (const title of titles) {
      const expected = `catalog/fragments/${page}/exemplo-${slugify(title)}.html`;
      if (![...exampleFragments].includes(expected)) {
        fail(`${id}: exemplo ao vivo "${title}" não está em examples[].previewFragment.`);
      }
    }
  }

  const exampleIds = new Set((record.examples ?? []).map((item) => item.id));
  const variantesPath = record.fragments?.variantes;
  if (isNonEmptyString(variantesPath) && existsSync(join(root, variantesPath))) {
    const variantesHtml = readText(join(root, variantesPath));
    const markerRe = /<!--\s*exemplo:([a-z0-9-]+)\s*-->/g;
    const markers = [];
    let markerMatch;
    while ((markerMatch = markerRe.exec(variantesHtml))) markers.push(markerMatch[1]);
    if (markers.length === 0) {
      fail(`${id}: ${variantesPath} não tem marcador de exemplo.`);
    }
    for (const markerId of markers) {
      if (!exampleIds.has(markerId)) {
        fail(`${id}: marcador exemplo:${markerId} não existe em examples.`);
      }
    }
    if (/preview-example/.test(variantesHtml)) {
      fail(`${id}: ${variantesPath} ainda repete o HTML do exemplo; use só marcadores.`);
    }
  }
}

const namesByRecord = [];
for (const record of records) {
  namesByRecord.push({ id: record.id, name: record.name, keys: [record.id, record.name] });
}

function normalize(value) {
  return String(value)
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

const synonymIndex = new Map();
for (const record of records) {
  const own = new Set([normalize(record.id), normalize(record.name)]);
  const synonyms = [
    ...(record.synonyms?.pt ?? []),
    ...(record.synonyms?.en ?? []),
    ...(record.parts ?? []).flatMap((part) => [...(part.synonyms?.pt ?? []), ...(part.synonyms?.en ?? []), part.id, part.name]),
  ];
  for (const synonym of synonyms) {
    const key = normalize(synonym);
    if (!key) continue;
    if (!synonymIndex.has(key)) synonymIndex.set(key, []);
    synonymIndex.get(key).push({ record: record.id, synonym });
    for (const other of namesByRecord) {
      if (other.id === record.id) continue;
      if (other.keys.some((item) => normalize(item) === key) && !own.has(key)) {
        fail(`${record.id}: sinônimo "${synonym}" é igual ao id ou ao nome de ${other.id}.`);
      }
    }
  }
}

for (const [key, hits] of synonymIndex) {
  const recordsForKey = [...new Set(hits.map((hit) => hit.record))];
  if (recordsForKey.length > 1) {
    notes.push(`sinônimo repetido "${hits[0].synonym}" (${key}): ${recordsForKey.join(", ")}`);
  }
}

if (install) {
  if (!isNonEmptyStringArray(install.base)) fail("install.json: base vazia.");
  if (!isNonEmptyStringArray(install.componentOrder)) fail("install.json: componentOrder vazio.");
  if (!isNonEmptyString(install.installCommandTemplate)) fail("install.json: installCommandTemplate vazio.");
  if (!isNonEmptyStringArray(install.patternClasses)) fail("install.json: patternClasses vazio.");
  const order = install.componentOrder ?? [];
  for (const id of cssIds) {
    if (!order.includes(id)) fail(`install.json: componentOrder não inclui ${id}.`);
  }
  if (order.length !== cssIds.length) {
    fail("install.json: componentOrder não tem o mesmo tamanho que os CSS de componente.");
  }
}

const dsCssText = existsSync(join(root, "ds.css")) ? readText(join(root, "ds.css")) : "";

function themeImportsInDsCss() {
  const files = new Set();
  const re = /@import url\("\.\/(src\/themes\/[^"]+\.css)"\);/g;
  let match;
  while ((match = re.exec(dsCssText))) files.add(match[1]);
  return files;
}

const importedThemes = themeImportsInDsCss();
const themeTokenSets = [];

if (themes) {
  if (!themes.fallback || !isNonEmptyString(themes.fallback.id) || !isNonEmptyString(themes.fallback.name) || !isNonEmptyString(themes.fallback.cssFile)) {
    fail("themes.json: fallback incompleto.");
  } else if (!existsSync(join(root, themes.fallback.cssFile))) {
    fail(`themes.json: CSS do fallback inexistente: ${themes.fallback.cssFile}.`);
  }
  if (!Array.isArray(themes.brands) || themes.brands.length === 0) fail("themes.json: brands vazio.");
  for (const brand of themes.brands ?? []) {
    if (!isNonEmptyString(brand.id) || !isNonEmptyString(brand.name) || !isNonEmptyString(brand.cssFile) || typeof brand.approximateColors !== "boolean") {
      fail(`themes.json: marca incompleta: ${brand.id ?? "?"}.`);
    } else if (!existsSync(join(root, brand.cssFile))) {
      fail(`themes.json: CSS da marca inexistente: ${brand.cssFile}.`);
    } else {
      if (!importedThemes.has(brand.cssFile)) {
        fail(`themes.json: tema ${brand.id} sem import em ds.css (${brand.cssFile}).`);
      }
      themeTokenSets.push({
        id: brand.id,
        tokens: declaredProperties(readText(join(root, brand.cssFile))),
      });
    }
  }
  if (!isNonEmptyString(themes.applyExample)) fail("themes.json: applyExample vazio.");
  if (!isNonEmptyStringArray(themes.notes)) fail("themes.json: notes vazio.");
}

if (themeTokenSets.length > 1) {
  const union = new Set();
  for (const entry of themeTokenSets) {
    for (const token of entry.tokens) union.add(token);
  }
  for (const entry of themeTokenSets) {
    for (const token of union) {
      if (!entry.tokens.has(token)) {
        fail(`tema ${entry.id}: falta o token ${token} em relação aos outros temas.`);
      }
    }
  }
}

function collectDeclaredTokens() {
  const names = new Set();
  const stack = [join(root, "src")];
  while (stack.length > 0) {
    const dir = stack.pop();
    if (!existsSync(dir)) continue;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) stack.push(path);
      else if (entry.name.endsWith(".css")) {
        for (const name of declaredProperties(readText(path))) names.add(name);
      }
    }
  }
  return names;
}

function collectTokenFileTokens() {
  const names = new Set();
  const dir = join(root, "src/tokens");
  if (!existsSync(dir)) return names;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith(".css")) {
      for (const name of declaredProperties(readText(join(dir, entry.name)))) names.add(name);
    }
  }
  return names;
}

function tokensInHtml(html) {
  const names = new Set();
  const re = /var\(\s*(--ds-[a-z0-9-]+)/g;
  let match;
  while ((match = re.exec(html))) names.add(match[1]);
  return names;
}

const FOUNDATION_IDS = ["cores", "tipografia", "espaco", "foco", "motion", "contraste"];
const foundationsDir = join(root, "catalog/foundations");
const declaredTokens = existsSync(join(root, "src")) ? collectDeclaredTokens() : new Set();
const tokenFileTokens = collectTokenFileTokens();
const groupedTokens = new Set();

if (!existsSync(foundationsDir)) {
  fail("Falta catalog/foundations/.");
} else {
  for (const id of FOUNDATION_IDS) {
    const path = join(foundationsDir, `${id}.json`);
    if (!existsSync(path)) {
      fail(`Falta catalog/foundations/${id}.json.`);
      continue;
    }
    const foundation = readJson(path);
    if (!foundation) continue;
    if (foundation.id !== id) fail(`foundations/${id}.json: id interno (${foundation.id}) difere do arquivo.`);
    if (!isNonEmptyString(foundation.name)) fail(`foundations/${id}: name vazio.`);
    if (!isNonEmptyString(foundation.shortDescription)) fail(`foundations/${id}: shortDescription vazio.`);
    if (!foundation.synonyms || !isNonEmptyStringArray(foundation.synonyms.pt) || !isNonEmptyStringArray(foundation.synonyms.en)) {
      fail(`foundations/${id}: synonyms.pt e synonyms.en precisam ter itens.`);
    }
    if (!isNonEmptyString(foundation.previewPage)) fail(`foundations/${id}: previewPage vazio.`);
    else if (!existsSync(join(root, "preview/docs", `${foundation.previewPage}.html`))) {
      fail(`foundations/${id}: página de preview inexistente: ${foundation.previewPage}.`);
    }
    if (!isNonEmptyStringArray(foundation.guidelines)) fail(`foundations/${id}: guidelines vazio.`);
    if (!Array.isArray(foundation.tokenGroups) || foundation.tokenGroups.length === 0) {
      fail(`foundations/${id}: tokenGroups vazio.`);
    }
    if (!Array.isArray(foundation.classes)) fail(`foundations/${id}: classes ausente.`);
    if (!Array.isArray(foundation.examples) || foundation.examples.length === 0) {
      fail(`foundations/${id}: examples vazio.`);
    }

    for (const group of foundation.tokenGroups ?? []) {
      if (!isNonEmptyString(group.id) || !isNonEmptyString(group.name) || !isNonEmptyString(group.description) || !isNonEmptyStringArray(group.tokens)) {
        fail(`foundations/${id}: grupo de token incompleto: ${group.id ?? "?"}.`);
        continue;
      }
      for (const token of group.tokens) {
        if (!/^--ds-[a-z0-9-]+$/.test(token)) {
          fail(`foundations/${id}: token inválido ${token}.`);
          continue;
        }
        groupedTokens.add(token);
        if (!declaredTokens.has(token)) {
          fail(`foundations/${id}: token inexistente ${token}.`);
        }
      }
    }

    for (const entry of foundation.classes ?? []) {
      if (!isNonEmptyString(entry?.name) || !isNonEmptyString(entry?.description)) {
        fail(`foundations/${id}: classe sem name ou description.`);
        continue;
      }
      if (!libraryClasses.has(entry.name)) {
        fail(`foundations/${id}: classe inexistente ${entry.name}.`);
      }
    }

    for (const example of foundation.examples ?? []) {
      if (!isNonEmptyString(example.id) || !isNonEmptyString(example.title) || !isNonEmptyString(example.html)) {
        fail(`foundations/${id}: exemplo com campo obrigatório vazio.`);
        continue;
      }
      if (/<!--/.test(example.html)) {
        fail(`foundations/${id}: exemplo ${example.id} tem comentário HTML.`);
      }
      for (const className of classesInHtml(example.html)) {
        if (!libraryClasses.has(className)) {
          fail(`foundations/${id}: exemplo ${example.id} usa a classe ${className}, que não está no CSS de src/.`);
        }
      }
      for (const token of tokensInHtml(example.html)) {
        if (!declaredTokens.has(token)) {
          fail(`foundations/${id}: exemplo ${example.id} usa o token inexistente ${token}.`);
        }
      }
    }
  }
}

for (const token of tokenFileTokens) {
  if (!groupedTokens.has(token)) {
    fail(`token sem grupo: ${token}.`);
  }
}

if (preview) {
  if (!Array.isArray(preview.pages) || preview.pages.length === 0) fail("preview.json: pages vazio.");
  for (const page of preview.pages ?? []) {
    if (!isNonEmptyString(page.id) || !isNonEmptyString(page.title)) {
      fail("preview.json: página sem id ou title.");
    }
  }
}

if (notes.length > 0) {
  console.log("Sinônimos repetidos (não falham a checagem):");
  for (const note of notes) console.log(`- ${note}`);
}

if (errors.length > 0) {
  console.error(`catalog:check falhou com ${errors.length} erro(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(
  `catalog:check ok. versão ${pkg?.version}. registros ${catalogIds.length}. pendentes ${pendingSet.size}.`,
);
