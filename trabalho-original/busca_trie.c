#include "bib_trie.h"

int main(int argc, char *argv[])
{
  trie *T;
  int usados=0,max=100;
  FILE *b;

	if(argc != 3)
		return 0;

	carrega_base(&T,argv[1],&usados,&max); //carregando a base de arquivo para memoria
	usados--;
	//imprime_trie(T,usados);
	busca(T,axa_linha(T,argv[2]));
	printf ("%d\n",axa_linha(T,argv[2]));
	return 1;
}
