// Créditos do trabalho original, compartilhados pelas páginas
// "Código original" e "Sobre". Os nomes são escritos sem acentos, a pedido
// do autor.

export const AUTHORS = ['Welyngton Jose Vinicius Dal Pra', 'Ricardo Veiga da Fonseca'];
export const PROFESSOR = 'André Guedes';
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
        <h3>Curso</h3>
        <ul><li>${PROGRAM}</li></ul>
      </div>
    </div>
    <p class="muted">O trabalho original é um índice de palavras com trie, escrito em C: os programas <code>insere</code> e <code>busca</code>.</p>
  </section>`;
