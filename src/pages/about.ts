// Página "Sobre": objetivo do aplicativo, créditos e tecnologia.

import { CREDITS_HTML } from './credits';

export function mountAbout(root: HTMLElement) {
  root.innerHTML = `
    <header class="page-head">
      <h1>Sobre</h1>
      <div class="intro">
        <p><b>Árvores</b> é um aplicativo educacional que roda inteiramente no navegador, sem servidor, para ensinar e demonstrar
        árvores e seus algoritmos. Ele revisita um trabalho de graduação, um índice de palavras feito com <b>trie</b> em C, e amplia o
        tema para outras árvores importantes em estruturas de dados.</p>
      </div>
    </header>

    ${CREDITS_HTML}

    <section>
      <h2>O código original</h2>
      <p>O código em C está preservado na pasta <code>trabalho-original/</code> do repositório e pode ser lido, com explicação
      trecho a trecho, na página <a href="#/original">Código original</a>. A página <a href="#/indice">Índice de textos</a> refaz o mesmo
      programa no navegador, aceitando textos digitados, colados ou abertos do seu computador.</p>
      <p>O conteúdo de grafos que existia aqui antes (busca em largura, busca em profundidade, árvore geradora mínima) foi para o
      repositório <a href="https://github.com/welyngton/grafos" target="_blank" rel="noopener">welyngton/grafos</a>.</p>
    </section>

    <section>
      <h2>Tecnologia</h2>
      <ul class="howto">
        <li>TypeScript puro, sem framework, empacotado com Vite.</li>
        <li>Desenhos em SVG com animação própria: cada passo do algoritmo é uma "fotografia" do estado, e os nós deslizam entre as posições.</li>
        <li>Destaque de sintaxe com highlight.js.</li>
        <li>Publicado no GitHub Pages por GitHub Actions a cada envio para a branch <code>main</code>.</li>
      </ul>
      <p><a class="btn" href="https://github.com/welyngton/arvores" target="_blank" rel="noopener">Código-fonte no GitHub ↗</a></p>
    </section>
  `;
}
