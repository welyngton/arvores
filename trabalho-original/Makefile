all: insere busca

insere: bib_trie.o insere_trie.o
	gcc bib_trie.o insere_trie.o -o insere -g

busca: bib_trie.o busca_trie.o
	gcc bib_trie.o busca_trie.o -o busca -g

insere_trie.o: insere_trie.c
	gcc -c insere_trie.c -g

bib_trie.o: bib_trie.c
	gcc -c bib_trie.c -g

busca_trie.o: busca_trie.c
	gcc -c busca_trie.c -g

clear:
	rm *~
	rm *.o

faxina:
	rm busca
	rm insere
