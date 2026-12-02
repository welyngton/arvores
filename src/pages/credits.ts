// Créditos do trabalho original, compartilhados pelas páginas
// "Código original" e "Sobre". Os nomes são escritos sem acentos, a pedido
// do autor.

export const AUTHORS = ['Welyngton Jose Vinicius Dal Pra', 'Ricardo Veiga da Fonseca'];
/** Autores do Trabalho 3 (tabela hash), na ordem do README original. */
export const HASH_AUTHORS = ['Rafael Rotelok', 'Ricardo Veiga da Fonseca', 'Welyngton Jose Vinicius Dal Pra'];
export const PROFESSOR = 'André Guedes';
export const COURSE = 'Algoritmos e Estruturas de Dados III';
export const YEAR = '2008';
export const PROGRAM = 'Bacharelado em Ciência da Computação (BCC), Universidade Federal do Paraná (UFPR)';

export const CREDITS_HTML = `
  <section class="credits">
    <h2>Créditos</h2>
    <div class="credit-grid">
      <div>
        <h3>Autores do trabalho original</h3>
        <ul>${AUTHORS.map((a) => `<li>${a}</li>`).join('')}</ul>
      </div>
      <div>
        <h3>Professor</h3>
        <ul><li>${PROFESSOR}</li></ul>
        <h3>Disciplina</h3>
        <ul><li>${COURSE}</li><li>${PROGRAM}</li><li>${YEAR}</li></ul>
      </div>
    </div>
    <p class="muted">O trabalho original é um índice de palavras com trie, escrito em C: os programas <code>insere</code> e <code>busca</code>.</p>
  </section>`;
