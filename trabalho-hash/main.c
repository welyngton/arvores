#include "main.h"

int main(int argc,char **argv) {
  tab_array h;


  Inic_Hash(h);
  if (argc!=2) {
    printf("Modo de uso \"%s \"Arquivo_de_Registros\" [< \"Arquivo_de_Consultas\"]\n",argv[0]);
    return(-2);
  }
  if (!Leitura_Arquivo_Registros(argv[1], h))
    return(-3);
  Leitura_Stdin(h);
  
  return 1;
}
