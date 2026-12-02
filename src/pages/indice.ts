// Página "Índice de textos": a versão no navegador do trabalho original.
//
// O programa em C tinha dois executáveis:
//   ./insere base arquivo.txt   lê as palavras do arquivo e as insere na trie
//                               gravada no arquivo "base", anotando o nome do arquivo
//   ./busca  base prefixo       lista os arquivos que contêm palavras com o prefixo
// Aqui os "arquivos" são textos que o usuário digita, cola ou abre do próprio
// computador. Tudo acontece no navegador: nada é enviado a servidor algum.

import outroTxt from '../../trabalho-original/outro.txt?raw';
import wordTxt from '../../trabalho-original/word.txt?raw';
import baseUrl from '../../trabalho-original/base?url';
import feliUrl from '../../trabalho-original/felipe?url';
import { triePseudo } from '../code/trie';
import { Player } from '../core/player';
import { SceneRenderer } from '../core/scene';
import {
  ORIGINAL_NODE_BYTES, Trie, asArray, findNode, insertWord, newTrie, nodeCount, normalizeWord,
  parseOriginalBase, tokenize, trieHeight, trieScene, wordCount, wordsUnder,
} from '../core/trie';
import { TrieFrame, prefixFrames, searchFrames } from '../core/trieframes';
import { Pseudo, esc, legend, renderAux } from '../core/ui';

interface Doc { name: string; text: string }
interface Settings { minLen: number; maxDocs: number; strip: boolean }
interface Saved { docs: Doc[]; settings: Settings }

const KEY = 'arvores.indice';
const DEFAULTS: Settings = { minLen: 5, maxDocs: 10, strip: true };

const SAMPLE_TREES = `Uma árvore é uma estrutura de dados hierárquica formada por nós. O primeiro nó é chamado de raiz, e os nós sem filhos são as folhas.
Árvores binárias de busca permitem buscar, inserir e remover chaves comparando valores. Árvores balanceadas, como a AVL, fazem rotações para manter a altura pequena.
Uma trie, ou árvore de prefixos, guarda palavras letra por letra: palavras com o mesmo começo compartilham o mesmo caminho a partir da raiz.`;

function load(): Saved | null {
  try {
    const s = localStorage.getItem(KEY);
    if (!s) return null;
    const v = JSON.parse(s) as Saved;
    if (!Array.isArray(v.docs)) return null;
    return { docs: v.docs.filter((d) => typeof d.name === 'string' && typeof d.text === 'string'), settings: { ...DEFAULTS, ...v.settings } };
  } catch {
    return null;
  }
}
function save(v: Saved) {
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* armazenamento indisponível ou cheio */ }
}

const exampleDocs = (): Doc[] => [
  { name: 'word.txt', text: wordTxt },
  { name: 'outro.txt', text: outroTxt },
];

export function mountIndice(root: HTMLElement) {
  root.innerHTML = `
    <header class="page-head">
      <h1>Índice de textos com trie</h1>
      <div class="intro">
        <p>Esta é a versão no navegador do <b>trabalho original</b>: um <b>índice de palavras</b> guardado numa trie. Cada texto que você
        envia é quebrado em palavras; cada palavra é inserida na trie e o nó onde ela termina guarda o <b>nome dos textos</b> em que aparece.
        Depois, buscar um <b>prefixo</b> devolve todas as palavras que começam com ele e os textos onde estão.</p>
        <p class="muted">No C eram dois programas: <code>./insere base arquivo.txt</code> e <code>./busca base prefixo</code>. Aqui os
        “arquivos” são os textos abaixo. Tudo roda no seu navegador; nenhum texto é enviado para servidor algum.</p>
      </div>
    </header>

    <section class="sources">
      <h2>1. Textos de origem</h2>
      <div class="src-grid">
        <form class="src-form">
          <label class="fld">Nome do texto <input class="src-name" maxlength="49" placeholder="ex.: capitulo1.txt" /></label>
          <label class="fld">Texto <textarea class="src-text" rows="7" placeholder="Cole ou digite aqui um texto para usar como fonte do índice…"></textarea></label>
          <div class="group">
            <button type="submit" class="primary">Adicionar texto</button>
            <label class="btn file-btn">Abrir arquivos .txt<input type="file" class="src-file" accept=".txt,.md,.csv,text/plain" multiple hidden /></label>
            <button type="button" class="ex-orig">Exemplos do trabalho</button>
            <button type="button" class="ex-trees">Texto sobre árvores</button>
          </div>
        </form>
        <div class="src-side">
          <h3>Regras de indexação</h3>
          <div class="settings">
            <label>Tamanho mínimo da palavra <input type="number" class="num set-min" min="1" max="20" /></label>
            <label>Máximo de textos por palavra <input type="number" class="num set-max" min="1" max="999" /></label>
            <label class="chk"><input type="checkbox" class="set-strip" /> Tirar acentos (á → a, ç → c)</label>
            <button type="button" class="set-orig">Regras do original</button>
          </div>
          <p class="muted small">O original só indexava palavras com <b>5 letras ou mais</b>, guardava até <b>10 arquivos</b> por palavra
            (os campos <code>arq0</code> a <code>arq9</code>) e só entendia as letras de <b>a</b> a <b>z</b>.</p>
          <h3>Textos indexados <span class="doc-count"></span></h3>
          <ul class="doc-list"></ul>
          <div class="group"><button type="button" class="clear-all">Remover todos</button></div>
        </div>
      </div>
      <div class="warn" hidden></div>
    </section>

    <section>
      <h2>2. Busca</h2>
      <section class="workbench">
        <div class="toolbar">
          <div class="group">
            <input class="word q" placeholder="prefixo" aria-label="Prefixo ou palavra" maxlength="40" />
            <button class="primary do-prefix">Buscar prefixo</button>
            <button class="do-word">Palavra exata</button>
            <button class="do-all">Mostrar a trie</button>
          </div>
          <div class="group stats"></div>
        </div>
        <div class="bench-grid">
          <div class="stage-wrap">
            <div class="stage"></div>
            <div class="hint"></div>
            <div class="legend"></div>
          </div>
          <aside class="side">
            <div class="msg" aria-live="polite"></div>
            <h3 class="pseudo-title">Pseudocódigo</h3>
            <div class="pseudo-box"></div>
            <div class="aux"></div>
          </aside>
        </div>
        <div class="player-box"></div>
      </section>
      <div class="results"></div>
    </section>

    <section>
      <h2>3. A trie como vetor, como em <code>bib_trie.c</code></h2>
      <p>No C a trie era um <b>vetor de structs</b>. A linha 0 é a raiz; <code>alfa[c]</code> guarda o <b>índice da linha</b> do filho pela letra
        <i>c</i> (0 = sem filho) e <code>arq0</code>…<code>arq9</code> guardam os nomes dos arquivos. O vetor crescia de 100 em 100 linhas com
        <code>realloc</code> e era gravado inteiro no arquivo <code>base</code>. Só as colunas de letras usadas aparecem abaixo.</p>
      <div class="array-stats muted"></div>
      <div class="table-wrap"><table class="trie-table"></table></div>
      <div class="group"><button class="more-rows" hidden>Mostrar todas as linhas</button></div>
    </section>

    <section>
      <h2>4. As bases gravadas pelo programa original (2008)</h2>
      <p>O trabalho trazia dois arquivos binários gerados pelo programa: <code>base</code> e <code>felipe</code>. Eles foram lidos aqui, byte a
        byte, com o mesmo formato da struct (604 bytes por nó: 26 inteiros e 10 nomes de 50 caracteres).</p>
      <div class="group"><button class="load-base primary">Ler “base”</button><button class="load-feli">Ler “felipe”</button></div>
      <div class="orig-out"></div>
    </section>
  `;
  const q = <T extends Element>(s: string) => root.querySelector<T>(s)!;

  // ---------------- estado
  const saved = load();
  let docs: Doc[] = saved?.docs ?? exampleDocs();
  const settings: Settings = saved?.settings ?? { ...DEFAULTS };
  let trie: Trie = newTrie();
  let warnings: string[] = [];
  let lastQuery: { kind: 'prefix' | 'word'; q: string } | null = null;
  let showAllRows = false;

  const persist = () => save({ docs, settings });

  function rebuild() {
    trie = newTrie();
    const full = new Map<string, string[]>();
    for (const d of docs) {
      for (const w of tokenize(d.text, { stripAccents: settings.strip, minLen: settings.minLen })) {
        if (insertWord(trie, w, d.name, settings.maxDocs) === 'limite') {
          const l = full.get(w) ?? [];
          if (!l.includes(d.name)) l.push(d.name);
          full.set(w, l);
        }
      }
    }
    warnings = [...full].map(([w, ds]) => `“${w}” já estava em ${settings.maxDocs} texto(s); não foi anotada em ${ds.join(', ')}.`);
  }

  // ---------------- textos
  const form = q<HTMLFormElement>('.src-form');
  const nameIn = q<HTMLInputElement>('.src-name');
  const textIn = q<HTMLTextAreaElement>('.src-text');
  const docList = q<HTMLUListElement>('.doc-list');
  const warn = q<HTMLDivElement>('.warn');

  const uniqueName = (n: string) => {
    let base = n.trim().slice(0, 49) || `texto${docs.length + 1}.txt`;
    if (!docs.some((d) => d.name === base)) return base;
    let i = 2;
    while (docs.some((d) => d.name === `${base} (${i})`)) i++;
    base = `${base} (${i})`;
    return base;
  };

  function renderDocs() {
    q('.doc-count').textContent = `(${docs.length})`;
    docList.innerHTML = docs.length
      ? docs.map((d, i) => {
          const n = tokenize(d.text, { stripAccents: settings.strip, minLen: settings.minLen }).length;
          return `<li><span class="doc-name">${esc(d.name)}</span><span class="muted small">${n} palavra(s) indexadas · ${d.text.length} caracteres</span>
            <button class="link-btn" data-i="${i}" aria-label="Remover ${esc(d.name)}">remover</button></li>`;
        }).join('')
      : '<li class="muted">Nenhum texto ainda. Cole um texto ao lado ou carregue os exemplos.</li>';
    warn.hidden = !warnings.length;
    warn.innerHTML = warnings.length
      ? `<b>Limite de textos por palavra atingido</b> (o C imprimia “Numero maximo de arquivos para a palavra foi atingido”):<ul>${
          warnings.slice(0, 8).map((w) => `<li>${esc(w)}</li>`).join('')}${warnings.length > 8 ? `<li>… e mais ${warnings.length - 8}</li>` : ''}</ul>`
      : '';
  }
  docList.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-i]');
    if (!b) return;
    docs.splice(Number(b.dataset.i), 1);
    changed();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = textIn.value;
    if (!text.trim()) { textIn.focus(); return; }
    docs.push({ name: uniqueName(nameIn.value), text });
    nameIn.value = '';
    textIn.value = '';
    changed();
  });
  q<HTMLInputElement>('.src-file').addEventListener('change', async (e) => {
    const input = e.target as HTMLInputElement;
    for (const f of Array.from(input.files ?? [])) {
      if (f.size > 2_000_000) { alertMsg(`“${f.name}” tem mais de 2 MB e foi ignorado.`); continue; }
      docs.push({ name: uniqueName(f.name), text: await f.text() });
    }
    input.value = '';
    changed();
  });
  q('.ex-orig').addEventListener('click', () => {
    for (const d of exampleDocs()) if (!docs.some((x) => x.name === d.name)) docs.push(d);
    changed();
  });
  q('.ex-trees').addEventListener('click', () => {
    docs.push({ name: uniqueName('arvores.txt'), text: SAMPLE_TREES });
    changed();
  });
  q('.clear-all').addEventListener('click', () => { docs = []; changed(); });

  // ---------------- regras
  const setMin = q<HTMLInputElement>('.set-min');
  const setMax = q<HTMLInputElement>('.set-max');
  const setStrip = q<HTMLInputElement>('.set-strip');
  const syncSettingsUi = () => {
    setMin.value = String(settings.minLen);
    setMax.value = String(settings.maxDocs);
    setStrip.checked = settings.strip;
  };
  const readSettings = () => {
    const m = Math.round(Number(setMin.value));
    const x = Math.round(Number(setMax.value));
    if (m >= 1 && m <= 20) settings.minLen = m;
    if (x >= 1 && x <= 999) settings.maxDocs = x;
    settings.strip = setStrip.checked;
    changed();
  };
  setMin.addEventListener('change', readSettings);
  setMax.addEventListener('change', readSettings);
  setStrip.addEventListener('change', readSettings);
  q('.set-orig').addEventListener('click', () => { Object.assign(settings, DEFAULTS); syncSettingsUi(); changed(); });

  // ---------------- busca animada
  const renderer = new SceneRenderer(q('.stage'));
  renderer.minView = [420, 260];
  const pseudo = new Pseudo(q('.pseudo-box'));
  const pseudoTitle = q('.pseudo-title');
  const msg = q('.msg');
  const aux = q<HTMLElement>('.aux');
  legend(q('.legend'), [
    ['n-current', 'nó atual'],
    ['n-path', 'prefixo lido'],
    ['n-found', 'palavra encontrada'],
    ['n-remove', 'não encontrado'],
    ['n-end', 'fim de palavra'],
  ]);
  q('.hint').innerHTML = 'O número pequeno junto a um nó diz em quantos textos aquela palavra aparece. Tries grandes são desenhadas só em parte: o caminho até o prefixo buscado e a subárvore dele (“+n” indica filhos escondidos).';
  let pseudoKey = '';
  const player = new Player<TrieFrame>(q('.player-box'), (f, _i, animate) => {
    if (f.pseudo && f.pseudo !== pseudoKey) {
      pseudoKey = f.pseudo;
      pseudo.set(triePseudo[f.pseudo as keyof typeof triePseudo]);
      pseudoTitle.textContent = f.pseudo === 'prefix' ? 'Pseudocódigo (palavras com prefixo)' : 'Pseudocódigo (busca)';
    }
    renderer.render(trieScene(f.trie, f.opts), animate);
    msg.innerHTML = f.msg;
    pseudo.highlight(f.line);
    renderAux(aux, f.aux ?? []);
  });
  pseudoKey = 'prefix';
  pseudo.set(triePseudo.prefix);
  pseudoTitle.textContent = 'Pseudocódigo (palavras com prefixo)';

  const qIn = q<HTMLInputElement>('.q');
  const readQ = () => {
    const s = normalizeWord(qIn.value.trim(), settings.strip).replace(/[^\p{L}]/gu, '');
    qIn.value = s;
    return s;
  };
  const LIMIT = 140;
  const runPrefix = (p: string, animate = true) => {
    lastQuery = { kind: 'prefix', q: p };
    player.load(prefixFrames(trie, p, LIMIT), animate);
    if (!animate) player.show(player.frames.length - 1, false);
    renderResults();
  };
  const runWord = (w: string, animate = true) => {
    lastQuery = { kind: 'word', q: w };
    player.load(searchFrames(trie, w, LIMIT), animate);
    if (!animate) player.show(player.frames.length - 1, false);
    renderResults();
  };
  const showTrie = () => {
    lastQuery = null;
    player.load([{ trie, opts: { limit: LIMIT }, msg: `A trie tem <b>${wordCount(trie)}</b> palavra(s) e <b>${nodeCount(trie)}</b> nós. Digite um prefixo e clique em <b>Buscar prefixo</b>.` }], false);
    renderResults();
  };
  q('.do-prefix').addEventListener('click', () => runPrefix(readQ()));
  q('.do-word').addEventListener('click', () => { const w = readQ(); if (w) runWord(w); else qIn.focus(); });
  q('.do-all').addEventListener('click', showTrie);
  qIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') runPrefix(readQ()); });

  // ---------------- resultados
  const results = q<HTMLDivElement>('.results');
  function renderResults() {
    if (!lastQuery) { results.innerHTML = ''; return; }
    const { kind, q: s } = lastQuery;
    const node = findNode(trie, s);
    let entries = node === null ? [] : wordsUnder(trie, node);
    if (kind === 'word') entries = entries.filter((e) => e.word === s);
    if (!entries.length) {
      results.innerHTML = `<p class="muted">${kind === 'word' ? `A palavra “${esc(s)}” não está no índice.` : `Nenhuma palavra começa com “${esc(s)}”.`}
        ${settings.minLen > 1 ? ` Lembre que palavras com menos de ${settings.minLen} letras não são indexadas.` : ''}</p>`;
      return;
    }
    const set = new Set(entries.map((e) => e.word));
    const byDoc = new Map<string, string[]>();
    for (const e of entries) for (const d of e.docs) byDoc.set(d, [...(byDoc.get(d) ?? []), e.word]);
    const shownWords = entries.slice(0, 300);
    results.innerHTML = `
      <h3>${kind === 'word' ? `Palavra “${esc(s)}”` : `Prefixo “${esc(s) || '(vazio)'}”`}: ${entries.length} palavra(s) em ${byDoc.size} texto(s)</h3>
      <div class="res-grid">
        <div class="table-wrap"><table class="res-table"><thead><tr><th>Palavra</th><th>Textos</th></tr></thead><tbody>
          ${shownWords.map((e) => `<tr><td><code>${esc(e.word)}</code></td><td>${e.docs.map(esc).join(', ')}</td></tr>`).join('')}
          ${entries.length > shownWords.length ? `<tr><td colspan="2" class="muted">… e mais ${entries.length - shownWords.length}</td></tr>` : ''}
        </tbody></table></div>
        <div class="doc-hits">
          ${[...byDoc].map(([d, ws]) => {
            const doc = docs.find((x) => x.name === d);
            return `<details${byDoc.size <= 3 ? ' open' : ''}><summary><b>${esc(d)}</b> <span class="muted small">${ws.length} palavra(s)</span></summary>
              ${doc ? `<div class="doc-text">${markText(doc.text, set)}</div>` : ''}</details>`;
          }).join('')}
        </div>
      </div>`;
  }

  function markText(text: string, words: Set<string>): string {
    const MAX = 4000;
    const t = text.length > MAX ? text.slice(0, MAX) : text;
    const out = t.split(/(\p{L}+)/u).map((part, i) =>
      i % 2 === 1 && words.has(normalizeWord(part, settings.strip)) ? `<mark>${esc(part)}</mark>` : esc(part)).join('');
    return out + (text.length > MAX ? '<span class="muted"> … (texto cortado)</span>' : '');
  }

  // ---------------- vetor
  const ROWS = 60;
  function renderArray() {
    const rows = asArray(trie);
    const used = [...new Set(rows.flatMap((r) => Object.keys(r.alfa)))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
    const slots = rows.length * 26;
    const filled = rows.reduce((s, r) => s + Object.keys(r.alfa).length, 0);
    q('.array-stats').innerHTML = `${rows.length} linhas (nós) · altura ${trieHeight(trie)} · com o struct original seriam
      <b>${(rows.length * ORIGINAL_NODE_BYTES).toLocaleString('pt-BR')} bytes</b> (${ORIGINAL_NODE_BYTES} por nó);
      só ${filled} de ${slots.toLocaleString('pt-BR')} posições <code>alfa</code> (${slots ? ((100 * filled) / slots).toFixed(1) : 0}%) apontam para um filho.`;
    const shown = showAllRows ? rows : rows.slice(0, ROWS);
    q('.trie-table').innerHTML = `
      <thead><tr><th>linha</th><th>prefixo</th>${used.map((c) => `<th>${esc(c)}</th>`).join('')}<th>arq0…arq9</th></tr></thead>
      <tbody>${shown.map((r) => `<tr${r.end ? ' class="end"' : ''}><td>${r.index}</td><td><code>${esc(r.prefix) || '(raiz)'}</code></td>${
        used.map((c) => (r.alfa[c] !== undefined ? `<td class="ptr">${r.alfa[c]}</td>` : '<td class="zero">0</td>')).join('')
      }<td>${r.docs.map(esc).join(', ')}</td></tr>`).join('')}</tbody>`;
    const more = q<HTMLButtonElement>('.more-rows');
    more.hidden = rows.length <= ROWS;
    more.textContent = showAllRows ? `Mostrar só as ${ROWS} primeiras linhas` : `Mostrar todas as ${rows.length} linhas`;
  }
  q('.more-rows').addEventListener('click', () => { showAllRows = !showAllRows; renderArray(); });

  // ---------------- bases binárias do programa original
  const origOut = q<HTMLDivElement>('.orig-out');
  let origRenderer: SceneRenderer | null = null;
  async function showOriginal(url: string, name: string) {
    origOut.innerHTML = '<p class="muted">Lendo…</p>';
    try {
      const buf = await (await fetch(url)).arrayBuffer();
      const t = parseOriginalBase(buf);
      const words = wordsUnder(t, t.root);
      const rootDocs = t.nodes[t.root].docs;
      origOut.innerHTML = `
        <p><b>${name}</b>: ${buf.byteLength.toLocaleString('pt-BR')} bytes = ${Math.floor(buf.byteLength / ORIGINAL_NODE_BYTES)} nós de
          ${ORIGINAL_NODE_BYTES} bytes, ${nodeCount(t)} deles ligados à raiz.</p>
        <div class="bench-grid orig-grid"><div class="stage-wrap"><div class="stage orig-stage"></div></div>
        <div class="table-wrap"><table class="res-table"><thead><tr><th>Palavra</th><th>Arquivos</th></tr></thead><tbody>
          ${words.map((e) => `<tr><td><code>${esc(e.word)}</code></td><td>${e.docs.map(esc).join(', ')}</td></tr>`).join('')}
          ${rootDocs.length ? `<tr><td><i>(raiz)</i></td><td>${rootDocs.map(esc).join(', ')}</td></tr>` : ''}
        </tbody></table></div></div>
        <p class="muted">Repare que a base tem entradas estranhas (como <code>iogo</code> ou <code>elipe</code>, sem a primeira letra) e palavras que
          não aparecem em todos os arquivos esperados. Provavelmente são sintomas de detalhes do código em C, comentados na página
          <a href="#/original">Código original</a>.</p>`;
      origRenderer = new SceneRenderer(origOut.querySelector<HTMLElement>('.orig-stage')!);
      origRenderer.minView = [360, 220];
      origRenderer.render(trieScene(t), false);
    } catch {
      origOut.innerHTML = '<p class="muted">Não foi possível ler o arquivo.</p>';
    }
  }
  q('.load-base').addEventListener('click', () => showOriginal(baseUrl, 'base'));
  q('.load-feli').addEventListener('click', () => showOriginal(feliUrl, 'felipe'));

  function alertMsg(s: string) {
    warn.hidden = false;
    warn.textContent = s;
  }

  // ---------------- atualização geral
  function changed() {
    persist();
    rebuild();
    renderDocs();
    renderArray();
    q('.stats').innerHTML = `<span class="muted small">${docs.length} texto(s) · ${wordCount(trie)} palavras distintas · ${nodeCount(trie)} nós</span>`;
    if (lastQuery) (lastQuery.kind === 'prefix' ? runPrefix : runWord)(lastQuery.q, false);
    else showTrie();
  }

  syncSettingsUi();
  changed();
  qIn.value = 'dio';
  if (docs.some((d) => d.name === 'word.txt')) runPrefix('dio', false);

  return () => player.destroy();
}
