// Trie (árvore de prefixos): inserção, busca, busca por prefixo e remoção.

import type { CodeSet } from '../core/ui';

export const triePseudo: Record<'insert' | 'search' | 'prefix' | 'remove', string[]> = {
  insert: [
    'INSERE(raiz, palavra):',
    '  n ← raiz',
    '  para cada letra c de palavra:',
    '    se n.filho[c] = nulo:',
    '      n.filho[c] ← novo nó   // o prefixo ainda não existia',
    '    n ← n.filho[c]',
    '  n.fim ← verdadeiro   // marca o fim de uma palavra',
  ],
  search: [
    'BUSCA(raiz, palavra):',
    '  n ← raiz',
    '  para cada letra c de palavra:',
    '    se n.filho[c] = nulo: devolva falso',
    '    n ← n.filho[c]',
    '  devolva n.fim   // falso se for só um prefixo',
  ],
  prefix: [
    'COM_PREFIXO(raiz, p):',
    '  n ← raiz',
    '  para cada letra c de p:',
    '    se n.filho[c] = nulo: devolva ∅',
    '    n ← n.filho[c]',
    '  res ← ∅; COLETA(n, p, res); devolva res',
    'COLETA(n, s, res):   // pré-ordem',
    '  se n.fim: adicione s a res',
    '  para cada letra c, em ordem, com filho f:',
    '    COLETA(f, s + c, res)',
  ],
  remove: [
    'REMOVE(raiz, palavra):',
    '  n ← nó da palavra (como na BUSCA)',
    '  se n = nulo ou não n.fim: devolva   // não está na trie',
    '  n.fim ← falso',
    '  enquanto n ≠ raiz e n não tem filhos e não n.fim:',
    '    p ← pai de n; apague p.filho[letra de n]',
    '    n ← p',
  ],
};

export const trieCode: CodeSet = {
  c: `
#include <stdbool.h>
#include <stdlib.h>
#include <string.h>

#define ALFABETO 26   /* só letras de 'a' a 'z', como no trabalho original */

typedef struct No {
    struct No *filho[ALFABETO]; /* filho[c - 'a'] */
    bool fim;                   /* algum texto termina aqui? */
} No;

No *novo_no(void) {
    return calloc(1, sizeof(No)); /* calloc zera: filhos NULL, fim = false */
}

/* Insere uma palavra (minúscula, só a-z). O(m), m = tamanho da palavra. */
void insere(No *raiz, const char *p) {
    No *n = raiz;
    for (; *p; p++) {
        int c = *p - 'a';
        if (!n->filho[c])
            n->filho[c] = novo_no();
        n = n->filho[c];
    }
    n->fim = true;
}

/* Nó que representa o prefixo p, ou NULL. */
No *acha_no(No *raiz, const char *p) {
    No *n = raiz;
    for (; n && *p; p++)
        n = n->filho[*p - 'a'];
    return n;
}

bool busca(No *raiz, const char *p) {
    No *n = acha_no(raiz, p);
    return n && n->fim;
}

/* Imprime todas as palavras abaixo de n (pré-ordem = ordem alfabética). */
static void coleta(No *n, char *buf, int tam) {
    if (n->fim) { buf[tam] = '\\0'; puts(buf); }
    for (int c = 0; c < ALFABETO; c++)
        if (n->filho[c]) {
            buf[tam] = 'a' + c;
            coleta(n->filho[c], buf, tam + 1);
        }
}

void com_prefixo(No *raiz, const char *p) {
    char buf[256];
    No *n = acha_no(raiz, p);
    if (!n) return;
    strcpy(buf, p);
    coleta(n, buf, strlen(p));
}

static bool sem_filhos(No *n) {
    for (int c = 0; c < ALFABETO; c++)
        if (n->filho[c]) return false;
    return true;
}

/* Remove recursivamente; devolve true se o nó n pode ser apagado pelo pai. */
static bool remove_rec(No *n, const char *p) {
    if (!n) return false;
    if (*p == '\\0') {
        n->fim = false;
    } else if (remove_rec(n->filho[*p - 'a'], p + 1)) {
        free(n->filho[*p - 'a']);
        n->filho[*p - 'a'] = NULL;
    }
    return !n->fim && sem_filhos(n);
}

void remove_palavra(No *raiz, const char *p) {
    if (busca(raiz, p)) remove_rec(raiz, p);  /* a raiz nunca é apagada */
}
`,
  cpp: `
#include <array>
#include <memory>
#include <string>
#include <vector>

class Trie {
    struct No {
        std::array<std::unique_ptr<No>, 26> filho{}; // filho[c - 'a']
        bool fim = false;
    };
    No raiz;

    const No *acha(const std::string &p) const {
        const No *n = &raiz;
        for (char ch : p) {
            n = n->filho[ch - 'a'].get();
            if (!n) return nullptr;
        }
        return n;
    }

    static void coleta(const No *n, std::string &s, std::vector<std::string> &res) {
        if (n->fim) res.push_back(s);
        for (int c = 0; c < 26; c++)
            if (n->filho[c]) {
                s.push_back(char('a' + c));
                coleta(n->filho[c].get(), s, res);
                s.pop_back();
            }
    }

    // Devolve true se o nó pode ser apagado pelo pai.
    static bool removeRec(No *n, const std::string &p, size_t i) {
        if (i == p.size()) n->fim = false;
        else {
            auto &f = n->filho[p[i] - 'a'];
            if (f && removeRec(f.get(), p, i + 1)) f.reset();
        }
        if (n->fim) return false;
        for (auto &f : n->filho) if (f) return false;
        return true;
    }

public:
    // O(m), m = tamanho da palavra (minúscula, a-z)
    void insere(const std::string &p) {
        No *n = &raiz;
        for (char ch : p) {
            auto &f = n->filho[ch - 'a'];
            if (!f) f = std::make_unique<No>();
            n = f.get();
        }
        n->fim = true;
    }

    bool busca(const std::string &p) const {
        const No *n = acha(p);
        return n && n->fim;
    }

    std::vector<std::string> comPrefixo(const std::string &p) const {
        std::vector<std::string> res;
        if (const No *n = acha(p)) {
            std::string s = p;
            coleta(n, s, res);
        }
        return res;
    }

    void remove(const std::string &p) {
        if (busca(p)) removeRec(&raiz, p, 0);
    }
};
`,
  java: `
import java.util.ArrayList;
import java.util.List;

public class Trie {
    private static class No {
        No[] filho = new No[26]; // filho[c - 'a']
        boolean fim;
    }

    private final No raiz = new No();

    /** O(m), m = tamanho da palavra (minúscula, a-z). */
    public void insere(String p) {
        No n = raiz;
        for (char ch : p.toCharArray()) {
            int c = ch - 'a';
            if (n.filho[c] == null) n.filho[c] = new No();
            n = n.filho[c];
        }
        n.fim = true;
    }

    private No acha(String p) {
        No n = raiz;
        for (int i = 0; i < p.length() && n != null; i++)
            n = n.filho[p.charAt(i) - 'a'];
        return n;
    }

    public boolean busca(String p) {
        No n = acha(p);
        return n != null && n.fim;
    }

    public List<String> comPrefixo(String p) {
        List<String> res = new ArrayList<>();
        No n = acha(p);
        if (n != null) coleta(n, new StringBuilder(p), res);
        return res;
    }

    // pré-ordem visitando as letras de a até z = ordem alfabética
    private void coleta(No n, StringBuilder s, List<String> res) {
        if (n.fim) res.add(s.toString());
        for (int c = 0; c < 26; c++)
            if (n.filho[c] != null) {
                s.append((char) ('a' + c));
                coleta(n.filho[c], s, res);
                s.deleteCharAt(s.length() - 1);
            }
    }

    public void remove(String p) {
        if (busca(p)) removeRec(raiz, p, 0);
    }

    /** Devolve true se o nó pode ser apagado pelo pai. */
    private boolean removeRec(No n, String p, int i) {
        if (i == p.length()) n.fim = false;
        else {
            int c = p.charAt(i) - 'a';
            if (n.filho[c] != null && removeRec(n.filho[c], p, i + 1)) n.filho[c] = null;
        }
        if (n.fim) return false;
        for (No f : n.filho) if (f != null) return false;
        return true;
    }
}
`,
  python: `
class No:
    __slots__ = ("filho", "fim")

    def __init__(self):
        self.filho = {}   # letra -> No (aceita qualquer alfabeto)
        self.fim = False


class Trie:
    def __init__(self):
        self.raiz = No()

    def insere(self, palavra):
        """O(m), m = tamanho da palavra."""
        n = self.raiz
        for c in palavra:
            if c not in n.filho:
                n.filho[c] = No()      # o prefixo ainda não existia
            n = n.filho[c]
        n.fim = True

    def _acha(self, p):
        n = self.raiz
        for c in p:
            n = n.filho.get(c)
            if n is None:
                return None
        return n

    def busca(self, palavra):
        n = self._acha(palavra)
        return n is not None and n.fim

    def com_prefixo(self, p):
        """Todas as palavras que começam com p, em ordem alfabética."""
        res = []

        def coleta(n, s):              # pré-ordem
            if n.fim:
                res.append(s)
            for c in sorted(n.filho):
                coleta(n.filho[c], s + c)

        n = self._acha(p)
        if n is not None:
            coleta(n, p)
        return res

    def remove(self, palavra):
        if not self.busca(palavra):
            return

        def rec(n, i):
            """Devolve True se o nó n pode ser apagado pelo pai."""
            if i == len(palavra):
                n.fim = False
            else:
                c = palavra[i]
                if rec(n.filho[c], i + 1):
                    del n.filho[c]
            return not n.fim and not n.filho

        rec(self.raiz, 0)


if __name__ == "__main__":
    t = Trie()
    for p in ["arvore", "arvores", "arco", "busca", "buscar"]:
        t.insere(p)
    print(t.com_prefixo("ar"))   # ['arco', 'arvore', 'arvores']
    t.remove("arvore")
    print(t.busca("arvore"), t.busca("arvores"))  # False True
`,
  typescript: `
class No {
  filho = new Map<string, No>(); // letra -> nó (aceita qualquer alfabeto)
  fim = false;
}

export class Trie {
  private raiz = new No();

  /** O(m), m = tamanho da palavra. */
  insere(palavra: string): void {
    let n = this.raiz;
    for (const c of palavra) {
      let f = n.filho.get(c);
      if (!f) {
        f = new No(); // o prefixo ainda não existia
        n.filho.set(c, f);
      }
      n = f;
    }
    n.fim = true;
  }

  private acha(p: string): No | undefined {
    let n: No | undefined = this.raiz;
    for (const c of p) {
      n = n.filho.get(c);
      if (!n) return undefined;
    }
    return n;
  }

  busca(palavra: string): boolean {
    return this.acha(palavra)?.fim ?? false;
  }

  /** Todas as palavras que começam com p, em ordem alfabética. */
  comPrefixo(p: string): string[] {
    const res: string[] = [];
    const coleta = (n: No, s: string) => {
      if (n.fim) res.push(s);
      for (const c of [...n.filho.keys()].sort()) coleta(n.filho.get(c)!, s + c);
    };
    const n = this.acha(p);
    if (n) coleta(n, p);
    return res;
  }

  remove(palavra: string): void {
    if (!this.busca(palavra)) return;
    // devolve true se o nó pode ser apagado pelo pai
    const rec = (n: No, i: number): boolean => {
      if (i === palavra.length) n.fim = false;
      else {
        const c = palavra[i];
        if (rec(n.filho.get(c)!, i + 1)) n.filho.delete(c);
      }
      return !n.fim && n.filho.size === 0;
    };
    rec(this.raiz, 0);
  }
}
`,
};
