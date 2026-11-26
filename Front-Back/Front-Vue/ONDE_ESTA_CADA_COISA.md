# Onde está cada coisa (mapa para a apresentação)

Os números de linha valem para os projetos dos zips `vue-lab420262-atualizado.zip` (front) e `springlab420262-atualizado.zip` (back). No VS Code, use **Ctrl+G** para ir direto à linha.
Caminhos do front são relativos a `src/`. Caminhos do back são relativos a `src/main/java/br/gov/sp/cps/springlab420262/`.

---

## Requisito 1 — Login no Keycloak e nome do usuário em todas as páginas

| O quê | Onde | O que faz |
|---|---|---|
| Configuração do Keycloak | `keycloak.ts` linhas 5–9 | Objeto `Keycloak` com `url` (9080), `realm` (demo) e `clientId` (frontend) |
| Login obrigatório | `main.ts` linha 25 | `keycloak.init({ onLoad: 'login-required' })`: sem login, vai para a tela do Keycloak |
| App só monta depois do login | `main.ts` linhas 27–35 | `createApp` e `app.mount('#app')` dentro do `.then(...)` do `init` |
| Token enviado ao back-end | `main.ts` linhas 17–20 | Interceptor do axios: `updateToken` (18) e `Authorization: Bearer ...` (19) |
| Nome do usuário | `App.vue` linha 9 | Lê `name` (ou `preferred_username`) do token |
| Exibição do nome | `App.vue` linha 26 | `Usuário: {{ usuario }}` no cabeçalho |
| Por que aparece em todas as páginas | `App.vue` linhas 17 e 34 | `<header>` fica **fora** do `<RouterView />`; só o conteúdo abaixo troca |
| Botão Sair | `App.vue` linhas 11 e 27 | `keycloak.logout()` |

**Frase pronta:** "O app só é criado depois do login no Keycloak. O token vem decodificado e eu mostro o nome no cabeçalho do `App.vue`, que não muda quando troco de rota."

---

## Requisito 2 — CRUDs

### 2.1 Stores (Pinia): GET / POST / PUT / DELETE

| Store | Lista (ref) | `buscar` (GET) | `salvar` | `if (x.id)` → PUT, senão POST | `excluir` (DELETE) |
|---|---|---|---|---|---|
| `stores/aluno.ts` | 10 | 12 | 22 | 24 (PUT 25, POST 27) | 37 |
| `stores/curso.ts` | 10 | 12 | 21 | 23 (PUT 24, POST 26) | 36 |
| `stores/disciplina.ts` | 10 | 12 | 21 | 23 (PUT 24, POST 26) | 36 |

Erros vão para `stores/erro.ts` (`definir` linha 8, `limpar` linha 12) e aparecem em `App.vue` linha 31.

### 2.2 Telas (formulário + tabela + botões)

| Tela | Formulário | Variável do formulário | Salvar | Editar | Excluir | Limpar |
|---|---|---|---|---|---|---|
| `views/AlunoView.vue` | 84–99 | 25 | 30 | 42 | 49 | 38 |
| `views/CursoView.vue` | 98–109 | 31 | 37 | 47 | 54 | 43 |
| `views/DisciplinaView.vue` | 104–126 | 27–28 | 33 | 51 | 59 | 46 |

- **Modo edição:** `editar(linha)` copia o item para o formulário com `{ ...encontrado }`. Com `id` preenchido, o botão vira "Alterar" e aparece "Cancelar" (`v-if="aluno.id"`, AlunoView linha 98).
- **Carregar ao abrir a tela:** `onMounted` (AlunoView 74, CursoView 88, DisciplinaView 94, MatriculaView 57).
- **Campos reais do Spring:** aluno tem RA, nome e data de nascimento (AlunoView 87–95); disciplina tem código, nome e carga horária (DisciplinaView 107–115).
- **Select de curso na disciplina:** DisciplinaView linhas 119–122, preenchido com `v-for`. O curso completo é montado em `salvar` (linha 33 em diante, `cursos.cursos.find(...)`).

### 2.3 Botões que mostram dados "na mesma tela"

**Aluno → disciplinas do aluno** (`AlunoView.vue`)

| Peça | Linha | O que faz |
|---|---|---|
| Botão "Disciplinas" | 107 | Chama `verDisciplinas(linha)` |
| `verDisciplinas` | 56 | Guarda o aluno clicado em `selecionado` |
| `selecionado` (ref) | 28 | Controla se o painel aparece |
| `disciplinasDoAluno` (computed) | 61 | Usa `matriculas.doAluno(id)` (linha 66) e monta `{codigo, nome, curso}` |
| Painel | 111–115 | `<section v-if="selecionado">` com a tabela e o botão Fechar |

**Curso → disciplinas do curso e alunos do curso** (`CursoView.vue`)

| Peça | Linha | O que faz |
|---|---|---|
| Botão "Disciplinas" | 117 | `mostrar(linha, 'disciplinas')` |
| Botão "Alunos" | 120 | `mostrar(linha, 'alunos')` |
| `mostrar` | 61 | Guarda o curso e o `modo` |
| `selecionado` e `modo` (refs) | 34 e 35 | Qual curso está aberto e o que o painel mostra |
| `disciplinasDoCurso` (computed) | 67 | Filtra as disciplinas por `d.curso?.id === id` |
| `alunosDoCurso` (computed) | 75 | Usa `matriculas.doCurso(id)` (linha 80) |
| Painel com troca | 124–133 | `v-if="modo === 'disciplinas'"` (125) e `v-else` (129) trocam a tabela |

**Disciplina → alunos matriculados** (`DisciplinaView.vue`)

| Peça | Linha | O que faz |
|---|---|---|
| Botão "Alunos" | 134 | Chama `verAlunos(linha)` |
| `verAlunos` | 66 | Guarda a disciplina em `selecionada` (linha 31) |
| `alunosDaDisciplina` (computed) | 82 | Usa `matriculas.daDisciplina(id)` (linha 87) |
| Painel | 138–142 | `<section v-if="selecionada">` |

**As consultas de relacionamento** estão em `stores/matricula.ts`:
- `matriculas` (computed, linha 14): monta os pares `{disciplina, aluno}` a partir de `disciplinas.disciplinas`, porque o `GET disciplina` já traz os alunos de cada uma
- `doAluno` linha 45, `daDisciplina` linha 50, `doCurso` linha 55: cada uma é um `.filter(...)` sobre `matriculas`

---

## Requisito 3 — Função de matrícula

| O quê | Onde | O que faz |
|---|---|---|
| Formulário | `MatriculaView.vue` 67–86 | Dois `<select>` (aluno na linha 70, disciplina na 77) e botão Matricular |
| Valores escolhidos | 21–22 | `alunoId` e `disciplinaId` (refs) |
| Função `matricular` | 24 | Valida a seleção, bloqueia duplicada, chama a store e limpa os selects |
| Bloqueio de duplicada | 28–30 | `doAluno(...).some(...)`: se já existe, mostra erro e não envia |
| Envio ao servidor | `stores/matricula.ts` 23–33 | `POST disciplina/{id}/aluno/{alunoId}` (linha 25) |
| Cancelar matrícula | `MatriculaView.vue` 41 e `stores/matricula.ts` 35–43 | `DELETE disciplina/{id}/aluno/{alunoId}` (linha 37) |
| Tabela de matrículas | `MatriculaView.vue` 46 (dados) e 88–92 (tabela) | Lista tudo, com "Cancelar matrícula" |

---

## Componente reutilizável: `components/TabelaDados.vue`

| O quê | Linha | O que faz |
|---|---|---|
| `defineProps` | 6 | Recebe `colunas` e `linhas` do pai |
| Cabeçalho | 16 | `v-for` sobre as colunas |
| Linhas | 21–22 | `v-for` sobre as linhas e, dentro, sobre as colunas |
| Slot `acoes` | 24 | O pai coloca os botões e recebe a `linha` (`#acoes="{ linha }"`) |
| Coluna "Ações" opcional | 17 e 23 | `v-if="$slots.acoes"` |
| Tabela vazia | 28 | "Nenhum registro." |

**Onde é usado** (`<TabelaDados`): AlunoView 103 e 113; CursoView 113, 127 e 131; DisciplinaView 130 e 140; MatriculaView 88. Total de 8 usos.

---

## Regras de estilo e Composição

| Regra do enunciado | Como foi atendida |
|---|---|
| `script setup` | Todo `.vue` começa com `<script setup lang="ts">` |
| Sem `export default` nos componentes | Nenhum componente tem. O único do projeto é `router/index.ts` linha 23 (não é componente) |
| Estilo por classes CSS | Tudo em `assets/main.css` (`.botao` 91, `.tabela` 62, `.painel` 83, `.formulario` 49, `.cabecalho` 10 etc.). Sem `style=""` nos templates |

**Rotas:** `router/index.ts` linhas 7 (`/`), 8 (`/aluno`), 9 (`/curso`), 11 (`/disciplina`), 16 (`/matricula`). Links do menu: `App.vue` linhas 19–23.

---

## O que foi acrescentado no Spring (back-end)

| O quê | Onde |
|---|---|
| Controller de alunos (novo arquivo) | `controller/AlunoController.java`: GET 31, GET por id 37, POST 43, PUT 49, DELETE 55 |
| PUT e DELETE de curso | `controller/CursoController.java` linhas 43 e 49 |
| PUT e DELETE de disciplina | `controller/DisciplinaController.java` linhas 61 e 67 |
| **Matricular** (`POST /disciplina/{id}/aluno/{alunoId}`) | `controller/DisciplinaController.java` linha 73 → chama `matricularAluno` (já existia em `DisciplinaServiceImpl` linha 78) |
| **Cancelar matrícula** (`DELETE` no mesmo caminho) | `controller/DisciplinaController.java` linha 78 → `cancelarMatricula` em `DisciplinaServiceImpl` linha 92 |
| `alterar` / `excluir` de aluno | `service/AlunoServiceImpl.java` linhas 53 e 70 |
| `alterar` / `excluir` de curso | `service/CursoServiceImpl.java` linhas 53 e 68 |
| `alterar` / `excluir` de disciplina | `service/DisciplinaServiceImpl.java` linhas 103 e 127 |
| Campos visíveis no JSON | `entity/Aluno.java` (`View.AlunoView` nas linhas 24–36), `entity/Curso.java` (nome, linha 27), `entity/Disciplina.java` (carga horária, linha 39) |

---

## Guia rápido: "se o professor perguntar X, mostre Y"

| Pergunta provável | Mostre |
|---|---|
| Como funciona o login? | `main.ts` 25–35 e `keycloak.ts` |
| Como o back-end sabe quem é o usuário? | `main.ts` 17–20 (interceptor) |
| Onde está o componente reutilizável e como ele recebe dados? | `TabelaDados.vue` 6 (props) e 24 (slot) |
| Para que serve o `computed`? | `AlunoView.vue` 61: recalcula as disciplinas do aluno sozinho quando as matrículas mudam |
| Como o app sabe se é criar ou alterar? | `stores/aluno.ts` 24 (`if (aluno.id)`) |
| Como mostra as disciplinas do aluno sem trocar de página? | `AlunoView.vue` 28, 56 e 111 (`v-if` + `ref`) |
| O que é `ref`? E `v-model`? | `AlunoView.vue` 25 (ref) e 91 (v-model) |
| O que o `onMounted` faz? | `AlunoView.vue` 74: busca os dados ao abrir a tela |
| Para que serve o Pinia? | `stores/*.ts`: guarda listas e fala com o servidor, compartilhado entre telas |
| O que é `@submit.prevent`? | `AlunoView.vue` 84: impede o recarregamento da página ao enviar o formulário |
| Como a matrícula é salva? | `stores/matricula.ts` 25 e, no Spring, `DisciplinaController.java` 73 |
