#!/usr/bin/env node
/**
 * Gera as páginas de componente e gráfico do preview a partir do catálogo.
 * Com --check, apenas confere as páginas e a navegação, sem gravar arquivos.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// Estas páginas continuam escritas à mão e ficam fora do gerador.
const MANUAL_PAGES = new Set([
  "instalacao",
  "mcp",
  "contraste",
  "cores",
  "espaco",
  "foco",
  "motion",
  "tipografia",
]);

const GROUPS = {
  classe: { key: "classes", type: "classe" },
  atributo: { key: "attributes", type: "atributo" },
  propriedade: { key: "cssProperties", type: "propriedade" },
};

const ALL_GROUPS = {
  classes: "classe",
  atributos: "atributo",
  propriedades: "propriedade",
};

const GENERIC_ATTRIBUTE_VALUES = new Set(["presença", "texto", "id", "url", "número"]);

function read(path) {
  return readFileSync(join(root, path), "utf8");
}

function readJson(path) {
  try {
    return JSON.parse(read(path));
  } catch (error) {
    throw new Error(`Não foi possível ler ${path}: ${error.message}`);
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// As descrições da tabela podem marcar trechos com <code>.
function richText(value) {
  return escapeHtml(value)
    .replace(/&lt;code&gt;/g, "<code>")
    .replace(/&lt;\/code&gt;/g, "</code>");
}

function pagePath(id) {
  return `preview/docs/${id}.html`;
}

function loadPreview() {
  const preview = readJson("catalog/preview.json");
  if (!Array.isArray(preview.pages)) throw new Error("catalog/preview.json precisa ter pages.");
  const seen = new Set();
  for (const page of preview.pages) {
    if (!page || typeof page.id !== "string" || !/^[a-z0-9-]+$/.test(page.id) || typeof page.title !== "string") {
      throw new Error(`Página inválida em catalog/preview.json: ${JSON.stringify(page)}.`);
    }
    if (seen.has(page.id)) throw new Error(`Página repetida em catalog/preview.json: ${page.id}.`);
    seen.add(page.id);
  }
  return preview.pages;
}

function renderLead(source) {
  const codes = source.previewLeadCode ?? [];
  if (codes.length === 0) return escapeHtml(source.shortDescription);
  for (const code of codes) {
    if (!source.shortDescription.includes(code)) {
      throw new Error(`previewLeadCode "${code}" não aparece em shortDescription de ${source.id ?? source.name}.`);
    }
  }
  const pattern = codes.map((code) => code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  return source.shortDescription
    .split(new RegExp(`(${pattern})`, "g"))
    .map((part, index) => (index % 2 === 1 ? `<code>${escapeHtml(part)}</code>` : escapeHtml(part)))
    .join("");
}

function renderPager(pages, index) {
  const previous = pages[index - 1];
  const next = pages[index + 1];
  const link = (page, label) =>
    `  <a class="ds-link preview-keep" href="componente.html?c=${page.id}">${label}: ${escapeHtml(page.title)}</a>`;
  const empty = (label) => `  <span class="preview-pager__empty">${label}</span>`;
  return [
    '<nav class="preview-pager" aria-label="Página anterior e próxima">',
    previous ? link(previous, "Anterior") : empty("Anterior"),
    next ? link(next, "Próximo") : empty("Próximo"),
    "</nav>",
  ].join("\n");
}

function renderReference(record, pageId, fragments, references) {
  const rows = references[pageId] ?? [
    "classes",
    ...(fragments.referencia ? ["fragmento"] : []),
    "atributos",
    "propriedades",
  ];
  if (!Array.isArray(rows)) throw new Error(`${pageId}: referência inválida em catalog/reference.json.`);

  const output = [];
  let usedFragment = false;

  function addEntry(kind, name, options = {}) {
    const group = GROUPS[kind];
    if (!group) throw new Error(`${pageId}: tipo de referência desconhecido: ${kind}.`);
    const entry = record[group.key].find((item) => item.name === name);
    if (!entry) throw new Error(`${pageId}: ${kind} ${name} não existe em catalog/components/${record.id}.json.`);
    let label = entry.name;
    if (
      kind === "atributo" &&
      entry.values.length === 1 &&
      !GENERIC_ATTRIBUTE_VALUES.has(entry.values[0])
    ) {
      label = `${entry.name}="${entry.values[0]}"`;
    }
    if (options.label !== undefined) label = options.label;
    const type = options.type ?? group.type;
    const description = options.description ?? entry.description;
    output.push(
      `          <tr><td><code>${escapeHtml(label)}</code></td><td>${escapeHtml(type)}</td><td>${richText(description)}</td></tr>`,
    );
  }

  function addAll(kind, excluded = []) {
    const entries = record[GROUPS[kind].key];
    for (const name of excluded) {
      if (!entries.some((entry) => entry.name === name)) {
        throw new Error(`${pageId}: exclusão de ${kind} inexistente: ${name}.`);
      }
    }
    for (const entry of entries) {
      if (!excluded.includes(entry.name)) addEntry(kind, entry.name);
    }
  }

  for (const row of rows) {
    if (typeof row === "string") {
      if (Object.hasOwn(ALL_GROUPS, row)) {
        addAll(ALL_GROUPS[row]);
      } else if (row === "fragmento") {
        if (!fragments.referencia) throw new Error(`${pageId}: falta fragments.referencia.`);
        output.push(read(fragments.referencia).trimEnd());
        usedFragment = true;
      } else {
        const separator = row.indexOf(":");
        if (separator < 0) throw new Error(`${pageId}: linha de referência inválida: ${row}.`);
        addEntry(row.slice(0, separator), row.slice(separator + 1));
      }
    } else if (row && typeof row === "object") {
      if (row.classes === "todas") {
        addAll("classe", row.exceto ?? []);
      } else if (typeof row.nameHtml === "string") {
        output.push(
          `          <tr><td>${richText(row.nameHtml)}</td><td>${escapeHtml(row.type)}</td><td>${richText(row.description)}</td></tr>`,
        );
      } else {
        const kind = Object.keys(GROUPS).find((key) => Object.hasOwn(row, key));
        if (!kind) throw new Error(`${pageId}: linha de referência inválida: ${JSON.stringify(row)}.`);
        addEntry(kind, row[kind], row);
      }
    } else {
      throw new Error(`${pageId}: linha de referência inválida.`);
    }
  }

  if (fragments.referencia && !usedFragment) {
    throw new Error(`${pageId}: ${fragments.referencia} não foi incluído na tabela de referência.`);
  }

  return `    <div class="preview-table" tabindex="0">
      <table>
        <thead>
          <tr><th>Nome</th><th>Tipo</th><th>Uso</th></tr>
        </thead>
        <tbody>
${output.join("\n")}
        </tbody>
      </table>
    </div>`;
}

function generate(pages) {
  const records = readdirSync(join(root, "catalog/components"))
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((name) => readJson(`catalog/components/${name}`));
  const referencePath = "catalog/reference.json";
  const references = existsSync(join(root, referencePath)) ? readJson(referencePath) : {};

  const owners = new Map();
  const known = new Set(pages.map((page) => page.id));
  for (const record of records) {
    for (const id of record.previewPages) {
      if (MANUAL_PAGES.has(id)) throw new Error(`${record.id}: ${id} é uma página manual.`);
      if (!known.has(id)) throw new Error(`${record.id}: página ${id} ausente de catalog/preview.json.`);
      if (owners.has(id)) throw new Error(`Página ${id} pertence a mais de um registro.`);
      owners.set(id, record);
    }
  }
  for (const id of Object.keys(references)) {
    if (!owners.has(id)) throw new Error(`${referencePath}: página ${id} não tem registro no catálogo.`);
  }

  const generated = new Map();
  pages.forEach((page, index) => {
    const id = page.id;
    if (MANUAL_PAGES.has(id)) return;
    const record = owners.get(id);
    if (!record) throw new Error(`Página ${id} não tem registro em catalog/components.`);

    const part = (record.parts ?? []).find((item) => item.previewPage === id);
    const source = part ?? record;
    const fragments = part?.fragments ?? record.fragments;
    const title = part && record.previewPages[0] !== id ? part.name : record.name;

    const examples = new Map();
    for (const example of record.examples) {
      if (example.previewFragment.startsWith(`catalog/fragments/${id}/`)) {
        examples.set(example.id, example);
      }
    }

    const used = new Set();
    function renderExample(exampleId) {
      const example = examples.get(exampleId);
      if (!example) throw new Error(`${id}: exemplo ${exampleId} não existe para esta página.`);
      used.add(exampleId);
      const html = read(example.previewFragment).trim();
      return html.replace(
        /<h3 class="preview-example__title">[\s\S]*?<\/h3>/,
        () => `<h3 class="preview-example__title">${escapeHtml(example.title)}</h3>`,
      );
    }

    function fragment(key) {
      if (!fragments[key]) throw new Error(`${id}: falta fragments.${key}.`);
      return read(fragments[key])
        .trim()
        .replace(/<!--\s*exemplo:([^\s]*?)\s*-->/g, (_, exampleId) => renderExample(exampleId));
    }

    const first = part ? part.exampleId : examples.keys().next().value;
    const usageList = (items) =>
      `<ul>\n${items.map((item) => `      <li>${richText(item)}</li>`).join("\n")}\n    </ul>`;
    const relatedLinks = record.related.map((relatedId) => {
      const related = records.find((item) => item.id === relatedId);
      if (!related) throw new Error(`${record.id}: componente relacionado ${relatedId} não existe no catálogo.`);
      return `      <li><a class="ds-link preview-keep" href="componente.html?c=${related.previewPages[0]}">${escapeHtml(related.name)}</a></li>`;
    });
    const usage = [
      "<h3>Use</h3>",
      usageList(source.whenToUse ?? record.whenToUse),
      "<h3>Não use</h3>",
      usageList(source.whenNotToUse ?? record.whenNotToUse),
      ...(relatedLinks.length
        ? ["<h3>Componentes relacionados</h3>", `<ul>\n${relatedLinks.join("\n")}\n    </ul>`]
        : []),
    ].join("\n    ");
    const sections = [
      ["exemplo", "Exemplo", renderExample(first)],
      ["quando-usar", "Quando usar", usage],
      ["como-usar", "Como usar", `${fragment("comoUsar")}\n${fragment("comoUsarTexto")}`],
      ["composicao", "Composição", fragment("composicao")],
      ["variantes", "Variantes", fragment("variantes")],
      ["estados", "Estados", fragment("estados")],
      ["acessibilidade", "Acessibilidade", fragment("acessibilidade")],
      ["app", "O que fica com o app", fragment("app")],
      ["referencia", "Classes, atributos e propriedades", renderReference(record, id, fragments, references)],
    ];

    for (const exampleId of examples.keys()) {
      if (!used.has(exampleId)) throw new Error(`${id}: exemplo ${exampleId} não aparece na página.`);
    }

    const body = sections
      .map(
        ([sectionId, heading, content]) =>
          `  <section class="preview-doc__section" id="${sectionId}">\n    <h2>${heading}</h2>\n    ${content}\n  </section>`,
      )
      .join("\n\n");

    const sources = [
      `catalog/components/${record.id}.json`,
      `catalog/fragments/${id}/`,
      "catalog/preview.json",
      ...(references[id] ? [referencePath] : []),
    ];

    generated.set(
      id,
      `<!-- Arquivo gerado por scripts/build-preview.mjs a partir de ${sources.join(", ")}. Não edite à mão. -->
<article class="preview-doc" data-doc="${id}">
  <header class="preview-doc__intro">
    <h1 id="preview-titulo" tabindex="-1">${escapeHtml(title)}</h1>
    <p class="preview-doc__lead">${renderLead(source)}</p>
${renderPager(pages, index)}
  </header>

${body}
</article>
`,
    );
  });
  return generated;
}

function readScriptPages() {
  const source = read("preview/preview.js");
  const start = /\b(?:var|let|const)\s+PAGES\s*=\s*\{/.exec(source);
  if (!start) throw new Error("PAGES não encontrado em preview/preview.js.");
  const begin = start.index + start[0].length - 1;
  let depth = 0;
  let quote = null;
  for (let i = begin; i < source.length; i++) {
    const char = source[i];
    if (quote) {
      if (char === "\\") i++;
      else if (char === quote) quote = null;
    } else if (char === '"' || char === "'" || char === "`") {
      quote = char;
    } else if (char === "{") {
      depth++;
    } else if (char === "}") {
      depth--;
      if (depth === 0) {
        const literal = source.slice(begin, i + 1);
        const value = runInNewContext(`(${literal})`, Object.create(null), { timeout: 1000 });
        return { value, literal };
      }
    }
  }
  throw new Error("PAGES incompleto em preview/preview.js.");
}

function checkNavigation(pages, errors) {
  try {
    const { value, literal } = readScriptPages();
    const catalog = new Map(pages.map((page) => [page.id, page.title]));
    for (const [id, title] of catalog) {
      if (!Object.hasOwn(value, id)) {
        errors.push(`preview/preview.js: PAGES não tem a página ${id} de catalog/preview.json.`);
      } else if (value[id] !== title) {
        errors.push(
          `preview/preview.js: PAGES.${id} é "${value[id]}", mas catalog/preview.json diz "${title}".`,
        );
      }
    }
    for (const id of Object.keys(value)) {
      if (!catalog.has(id)) errors.push(`preview/preview.js: PAGES tem ${id}, ausente de catalog/preview.json.`);
    }
    const seen = new Set();
    for (const match of literal.matchAll(/(?:^|[,{\n])\s*(?:"([^"]+)"|'([^']+)'|([A-Za-z_$][\w$]*))\s*:/g)) {
      const id = match[1] ?? match[2] ?? match[3];
      if (seen.has(id)) errors.push(`preview/preview.js: PAGES repete a página ${id}.`);
      seen.add(id);
    }
  } catch (error) {
    errors.push(error.message);
  }

  const known = new Set(pages.map((page) => page.id));
  const docs = join(root, "preview/docs");
  const files = existsSync(docs) ? readdirSync(docs).filter((name) => name.endsWith(".html")).sort() : [];
  for (const file of files) {
    const path = `preview/docs/${file}`;
    const html = read(path);
    for (const nav of html.matchAll(/<nav\b[^>]*\bclass\s*=\s*["'][^"']*\bpreview-pager\b[^"']*["'][^>]*>([\s\S]*?)<\/nav>/g)) {
      for (const anchor of nav[1].matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
        const hrefMatch = anchor[1].match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/);
        const href = hrefMatch ? (hrefMatch[1] ?? hrefMatch[2]).replace(/&amp;/g, "&") : "";
        let target = null;
        try {
          const url = new URL(href, "http://localhost/preview/componente.html");
          if (url.origin === "http://localhost" && url.pathname === "/preview/componente.html") {
            target = url.searchParams.get("c");
          } else if (url.origin === "http://localhost") {
            const direct = url.pathname.match(/^\/preview\/docs\/([a-z0-9-]+)\.html$/);
            if (direct) target = direct[1];
          }
        } catch {
          target = null;
        }
        if (!href || !target || !known.has(target) || !existsSync(join(root, pagePath(target)))) {
          errors.push(`${path}: link "${anchor[2].trim()}" aponta para página inexistente: ${href || "(sem href)"}.`);
        }
      }
    }
  }
}

function main() {
  const args = process.argv.slice(2);
  if (args.some((arg) => arg !== "--check") || args.length > 1) {
    throw new Error("Uso: node scripts/build-preview.mjs [--check]");
  }
  const checking = args.includes("--check");

  if (!checking) {
    const generated = generate(loadPreview());
    for (const [id, html] of generated) writeFileSync(join(root, pagePath(id)), html);
    console.log(`preview:build ok. ${generated.size} páginas geradas. ${MANUAL_PAGES.size} páginas manuais preservadas.`);
    return;
  }

  const errors = [];
  let pages = [];
  let generated = new Map();
  try {
    pages = loadPreview();
  } catch (error) {
    errors.push(error.message);
  }
  if (pages.length > 0) {
    try {
      generated = generate(pages);
    } catch (error) {
      errors.push(error.message);
    }
  }
  for (const [id, html] of generated) {
    const path = pagePath(id);
    if (!existsSync(join(root, path))) {
      errors.push(`${path}: arquivo ausente. Rode npm run preview:build.`);
    } else if (read(path) !== html) {
      errors.push(`${path}: difere do conteúdo gerado pelo catálogo. Rode npm run preview:build.`);
    }
  }

  const docs = join(root, "preview/docs");
  if (generated.size > 0 && existsSync(docs)) {
    for (const file of readdirSync(docs)) {
      if (!file.endsWith(".html")) continue;
      const id = file.slice(0, -5);
      if (generated.has(id) || MANUAL_PAGES.has(id)) continue;
      if (read(pagePath(id)).startsWith("<!-- Arquivo gerado por scripts/build-preview.mjs")) {
        errors.push(`${pagePath(id)}: página gerada que não existe mais no catálogo.`);
      }
    }
  }

  checkNavigation(pages, errors);

  if (errors.length > 0) {
    console.error(`preview:check falhou com ${errors.length} erro(s):`);
    for (const error of errors) console.error(`- ${error}`);
    process.exitCode = 1;
    return;
  }
  console.log(`preview:check ok. ${generated.size} páginas geradas conferem com o catálogo. Navegação conferida.`);
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
