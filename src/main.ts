// Ponto de entrada: menu lateral, tema claro/escuro e roteamento por hash
// (#/trie, #/abb, ...). O roteamento por hash funciona no GitHub Pages sem
// configuração extra de servidor.

import './style.css';
import { mountAbout } from './pages/about';
import { mountAvl } from './pages/avl';
import { mountBst } from './pages/bst';
import { mountHeap } from './pages/heap';
import { mountHash } from './pages/hash';
import { mountHome } from './pages/home';
import { mountIndice } from './pages/indice';
import { mountOriginal } from './pages/original';
import { mountOriginalHash } from './pages/originalhash';
import { mountTraversal } from './pages/traversal';
import { mountTrie } from './pages/trie';

type Mount = (root: HTMLElement) => (() => void) | void;

interface Route { path: string; title: string; mount: Mount; group: string; icon?: string }

const ROUTES: Route[] = [
  { path: '', title: 'Início', mount: mountHome, group: 'Fundamentos' },
  { path: 'abb', title: 'Árvore Binária de Busca', mount: mountBst, group: 'Árvores binárias' },
  { path: 'percursos', title: 'Percursos', mount: mountTraversal, group: 'Árvores binárias' },
  { path: 'avl', title: 'Árvore AVL', mount: mountAvl, group: 'Árvores binárias' },
  { path: 'heap', title: 'Heap binário', mount: mountHeap, group: 'Árvores binárias' },
  { path: 'trie', title: 'Trie (árvore de prefixos)', mount: mountTrie, group: 'Busca de palavras', icon: '★' },
  { path: 'indice', title: 'Índice de textos', mount: mountIndice, group: 'Busca de palavras' },
  { path: 'hash', title: 'Tabela hash (comparação)', mount: mountHash, group: 'Busca de palavras' },
  { path: 'original', title: 'Código original: trie', mount: mountOriginal, group: 'Trabalhos originais', icon: '📜' },
  { path: 'original-hash', title: 'Código original: hash', mount: mountOriginalHash, group: 'Trabalhos originais', icon: '📜' },
  { path: 'sobre', title: 'Sobre e créditos', mount: mountAbout, group: 'Trabalhos originais' },
];

const app = document.getElementById('app')!;
app.innerHTML = `
  <a class="skip" href="#conteudo">Pular para o conteúdo</a>
  <header class="topbar">
    <button class="menu-btn" aria-label="Abrir menu" aria-expanded="false">☰</button>
    <a class="brand" href="#/"><span class="logo" aria-hidden="true">
      <svg viewBox="0 0 32 32" width="28" height="28"><g stroke="currentColor" stroke-width="2.4" fill="none">
      <line x1="16" y1="7" x2="8" y2="17"/><line x1="16" y1="7" x2="24" y2="17"/><line x1="8" y1="17" x2="5" y2="26"/><line x1="8" y1="17" x2="12" y2="26"/></g>
      <g fill="currentColor"><circle cx="16" cy="7" r="4"/><circle cx="8" cy="17" r="3.5"/><circle cx="24" cy="17" r="3.5"/><circle cx="5" cy="26" r="3"/><circle cx="12" cy="26" r="3"/></g></svg>
    </span>Árvores</a>
    <a class="orig-link" href="#/original" title="Código original em C do trabalho">📜 Código original (C)</a>
    <button class="theme-btn" aria-label="Alternar tema claro/escuro" title="Alternar tema">◐</button>
  </header>
  <nav class="sidebar" aria-label="Navegação principal"></nav>
  <main id="conteudo" class="content" tabindex="-1"></main>
`;

const nav = app.querySelector<HTMLElement>('.sidebar')!;
const main = app.querySelector<HTMLElement>('.content')!;
const menuBtn = app.querySelector<HTMLButtonElement>('.menu-btn')!;

// Menu agrupado
let lastGroup = '';
let html = '';
for (const r of ROUTES) {
  if (r.group !== lastGroup) {
    if (lastGroup) html += '</ul>';
    html += `<h4>${r.group}</h4><ul>`;
    lastGroup = r.group;
  }
  html += `<li><a href="#/${r.path}" data-path="${r.path}">${r.icon ? `<span class="ico">${r.icon}</span>` : ''}${r.title}</a></li>`;
}
nav.innerHTML = html + '</ul><p class="nav-foot">Trabalho de Algoritmos e Estruturas de Dados III · BCC/UFPR · 2008</p>';

menuBtn.addEventListener('click', () => {
  const open = document.body.classList.toggle('nav-open');
  menuBtn.setAttribute('aria-expanded', String(open));
});

// Tema: segue o sistema, mas o visitante pode fixar claro/escuro.
const themeBtn = app.querySelector<HTMLButtonElement>('.theme-btn')!;
try {
  const t = localStorage.getItem('arvores.theme');
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
} catch { /* ignora */ }
themeBtn.addEventListener('click', () => {
  const cur = document.documentElement.dataset.theme
    ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('arvores.theme', next); } catch { /* ignora */ }
});

let cleanup: (() => void) | void;

function route() {
  const path = location.hash.replace(/^#\/?/, '').split('?')[0];
  const r = ROUTES.find((x) => x.path === path) ?? ROUTES[0];
  if (typeof cleanup === 'function') cleanup();
  main.innerHTML = '';
  const page = document.createElement('div');
  page.className = `page page-${r.path || 'home'}`;
  main.appendChild(page);
  cleanup = r.mount(page);
  document.title = r.path ? `${r.title} · Árvores` : 'Árvores: aprenda vendo';
  nav.querySelectorAll('a').forEach((a) => a.classList.toggle('active', a.dataset.path === r.path));
  document.body.classList.remove('nav-open');
  menuBtn.setAttribute('aria-expanded', 'false');
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
