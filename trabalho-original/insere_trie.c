#include "bib_trie.h"

int main(int argc, char *argv[])
{
  trie *T;
  int num_ark,i,usados=0,max=100;
  FILE *b;

	if(argc != 3)
		return 0;
	carrega_base(&T,argv[1],&usados,&max); //carregando a base de arquivo para memoria
	usados--;
	if(tira_palavras(argv[2],&T,&usados,&max)==0) //retira as palavras do arquivo
		return;
	b=fopen(argv[1],"wb+");
	for(i=0;i<=usados;i++) //salvando a trie em arquivo
		salva_trie(&(T[i]),b);
	imprime_trie(T,usados);
	return 1;
}
