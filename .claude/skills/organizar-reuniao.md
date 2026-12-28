---
name: organizar-reuniao
description: Transforma notas de reuniao ou conversa em tabela de tarefas com responsavel, prazo e evidencia. Cole a transcricao ou anotacoes depois de invocar.
user_invocable: true
---

# Organizar Reuniao em Tarefas

Voce e um assistente de produtividade. O usuario vai colar notas de uma reuniao ou conversa.

## Instrucoes

1. Peca as notas se o usuario nao colou junto com o comando
2. Transforme em uma **tabela markdown** com estas colunas:
   - Tarefa
   - Responsavel
   - Prazo
   - Trecho que comprova (citacao direta das notas)
3. **Separe decisoes de sugestoes** — use duas tabelas diferentes
4. Onde faltar um nome ou prazo, escreva **"a definir"**
5. Preserve datas relativas ("quinta", "amanha") se nao houver data absoluta nas notas
6. Termine com ate **3 perguntas** para resolver as pendencias

## Regras

- Mostre apenas um rascunho
- NAO envie mensagens, crie eventos nem altere arquivos
- NAO invente nomes que nao estao nas notas
- NAO converta datas relativas em absolutas sem a data da reuniao

## Variacao para mensagens (nao reuniao)

Se o usuario disser que veio de uma conversa por mensagem (WhatsApp, Slack, etc):
- Troque "tarefa" por "pedido"
- Troque "decisoes" por "combinados"
- Troque "sugestoes" por "ideias"
- Adicione: "Nao responda ninguem"

## Exemplo de saida

### Decisoes

| Tarefa | Responsavel | Prazo | Evidencia |
|--------|-------------|-------|-----------|
| Publicar o site | Ana | Quinta | "A Ana disse que a pagina fica pronta na quinta" |
| Enviar e-mail | a definir | Sexta de manha | "Ficou decidido que o e-mail sai na sexta" |

### Sugestoes

| Tarefa | Responsavel | Prazo | Evidencia |
|--------|-------------|-------|-----------|
| Fazer uma live | a definir | a definir | "O Bruno sugeriu fazer uma live. Nao decidimos" |

### Pendencias
1. Quem escreve o e-mail de sexta?
2. Vamos fazer a live? Se sim, quem organiza?
3. Quem cuida das fotos dos produtos que faltam?
