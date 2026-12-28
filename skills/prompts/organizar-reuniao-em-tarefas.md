# Prompt A — Organizar uma reuniao em tarefas

**Quando usar:** Depois de uma reuniao, com a transcricao ou as suas anotacoes em maos.

---

## Prompt principal

```
Transforme as notas abaixo em uma tabela com tarefa, responsavel, prazo e trecho que
comprova cada informacao.

Separe decisoes de sugestoes.
Onde faltar um nome ou prazo, escreva "a definir".
Preserve datas relativas se a data da reuniao estiver ausente.
Termine com ate tres perguntas para resolver as pendencias.

Mostre apenas um rascunho. Nao envie mensagens, crie eventos nem altere arquivos.

Notas da reuniao: [cole a transcricao sem dados sensiveis]
```

---

## Variacao: se o combinado aconteceu por mensagem, e nao em reuniao

```
Transforme a conversa abaixo em uma tabela com pedido, responsavel, prazo e trecho
que comprova cada informacao.

Separe o que foi combinado do que foi so ideia.
Onde faltar um nome ou prazo, escreva "a definir".
Preserve datas relativas, como "amanha", se a data da mensagem estiver ausente.
Termine com ate tres perguntas para resolver as pendencias.

Mostre apenas um rascunho. Nao responda ninguem, nao crie eventos nem altere
arquivos.

Conversa: [cole as mensagens sem telefone, endereco nem outros dados sensiveis]
```

---

## O que conferir no resultado

- O responsavel pelo e-mail deve sair como "a definir" (se ninguem foi nomeado)
- A live deve aparecer como sugestao, nao como decisao
- Datas relativas ("quinta", "sexta") devem continuar assim se nao havia data absoluta
- Se o assistente inventar um nome ou mudar um prazo, ajuste as instrucoes
