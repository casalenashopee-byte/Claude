---
name: arsenal
description: Mostra o indice completo do arsenal de skills — guias, ferramentas, prompts e skills invocaveis disponiveis.
user_invocable: true
---

# Arsenal de Skills

Quando invocado, leia o arquivo `skills/README.md` na raiz do projeto e apresente o conteudo ao usuario de forma organizada.

## Instrucoes

1. Leia o arquivo `skills/README.md`
2. Apresente o indice completo ao usuario com:
   - Lista de guias disponiveis
   - Tabela de ferramentas (com o que substitui e custo)
   - Prompts reutilizaveis
   - Skills invocaveis com `/comando`
3. Adicione no final a lista de skills invocaveis:

### Skills invocaveis (digite o comando)

| Comando | O que faz |
|---------|-----------|
| `/organizar-reuniao` | Transforma notas de reuniao em tabela de tarefas |
| `/comparar-apps` | Compara app pago com alternativa gratuita |
| `/arsenal` | Este indice |
| `/reels-vitrine-dark` | Cria reels 9:16 estilo Vitrine Dark |
| `/sites-cinematograficos-ia` | Cria sites e landing pages cinematograficos |

4. Se o usuario pedir detalhes sobre uma ferramenta especifica, leia o arquivo correspondente em `skills/ferramentas/` e apresente o conteudo completo
5. Se o usuario pedir um prompt, leia o arquivo em `skills/prompts/` e apresente

## Regra

- Sempre mostre o que esta disponivel, nunca invente skills que nao existem
- Atualize a lista de skills invocaveis conforme novas forem criadas no diretorio `.claude/skills/`
