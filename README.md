REFATORAÇÃO — useTasks.ts e taskApi.ts

useTasks.ts 

1. Eliminaçao de codigo duplicado

Quando fui ler o código percebi que createTask e updateTask eram quase
iguais, tinham a mesma validação de título, o mesmo setSubmitting e
o mesmo catch. Achei estranho ter a mesma coisa escrita duas vezes.

Criei uma função chamada submitTask pra juntar tudo isso. As duas
funções agora só passam o que é diferente entre elas e o resto fica
por conta de submitTask.

Acho que ficou melhor porque se precisar mudar alguma coisa nessa
lógica, muda em um lugar só.


2. Funçao de requisiçao generica

Vi que todas as funções faziam fetch de um jeito parecido e todas
tinham que verificar se deu erro e tratar isso. Cada uma fazia isso
de um jeito levemente diferente, o que me pareceu errado.

Criei a função apiRequest pra centralizar isso. Agora quem chama
só precisa tratar o erro com try/catch.

Fica mais fácil de manter porque se a API mudar, mexo só em um lugar.


3. usu de  useCallback

Pesquisando entendi que no React, toda vez que o componente atualiza
o código dentro dele roda de novo incluindo as funções. Isso faz
com que as funções sejam recriadas sem necessidade e componentes
filhos re-renderizem à toa.

Coloquei useCallback em todas as funções. A maioria ficou com [] de
dependências, o que significa que a referência não muda nunca.

O desempenho melhora porque os componentes filhos só re-renderizam
quando realmente precisam.


4. Atualizaçao otimista (extra)

Reparei que depois de qualquer operação o código chamava fetchTasks()
de novo pra recarregar a lista. Ou seja, sempre eram feitas duas
requisições quando uma bastaria.
Mudei pra atualizar a lista diretamente no estado. Se der erro no
servidor, o estado volta pro que era antes.
Fica mais rápido pra quem usa porque a tela já atualiza na hora,
sem esperar uma segunda requisição.


5. Separaçao de resposabilidade (extra)

O hook estava fazendo muita coisa ao mesmo tempo: buscar dados da API
e também controlar os estados de loading, error e tasks. Achei que
ficava confuso ler tudo junto.
Movi a parte de comunicação com a API pra fora do hook. O hook ficou
só com a parte de estado.

Fica mais fácil de entender porque cada parte tem uma função clara.



//taskApi.ts//


1. Eliminaçao de codigo duplicado

createTaskRequest e updateTaskRequest tinham o mesmo bloco de verificar
o erro do servidor e lançar um Error. As outras funções tinham uma
versão mais simples da mesma coisa repetida.

Aproveitei a mesma ideia do apiRequest e centralizei tudo nela. A
função extractErrorMessage que existia antes deixou de ser necessária.

Menos repetição e o tratamento de erro ficou igual em todas as funções.


2. Simplificaçao das funcoes

As funções usavam async/await mas não faziam nada além de chamar fetch
e retornar o resultado. Não precisava de tudo isso.

Troquei por arrow functions de uma linha que chamam apiRequest direto.

O comportamento é o mesmo e o código ficou bem menor e mais direto.