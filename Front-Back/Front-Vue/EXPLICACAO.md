# Sistema Vue.js 3 — Alunos, Cursos, Disciplinas e Matrículas

Documento para validação com o professor. Explica **o que cada arquivo faz**, **o que foi alterado** no projeto original (`vue-lab420262`) e **o que foi acrescentado no back-end** (`springlab420262`), e como cada requisito da avaliação foi atendido.

---

## 1. Como rodar

Os três precisam estar no ar: **Keycloak**, **Spring** e **Vue**.

1. **Keycloak, banco e Spring**: abra a pasta `springlab420262-main` no VS Code e use "Reopen in Container" (devcontainer). Ele sobe o PostgreSQL (`db`), o Keycloak (porta **9080**, realm `demo`) e o ambiente Java. Dentro do container, rode o Spring (`./mvnw spring-boot:run`), que sobe na porta **8080**. O `DDL.sql` precisa ter sido executado no banco (cria as tabelas e os dados de exemplo).
2. **Front**, em outro terminal, na pasta `vue-lab420262-main`:
   ```sh
   npm install        # instala também o keycloak-js (adicionado ao package.json)
   npm run dev        # http://localhost:5173
   npm run type-check # recomendo rodar antes de apresentar
   ```
3. Abra `http://localhost:5173`. Você será levado ao login do Keycloak. Usuários do realm `demo`:

| Usuário | Senha | Role |
|---|---|---|
| `appuser` | `pass123` | `user` |
| `appadmin` | `pass123` | `admin` |

A matrícula exige role `user` ou `admin` (regra `@PreAuthorize` que já existia no Spring), então os dois usuários funcionam.

### Configuração do front (`src/keycloak.ts`)
Valores tirados do `realm-export.json` do springlab: `url = http://localhost:9080`, `realm = demo`, `clientId = frontend` (client público, aceita `http://localhost:5173/*`). O CORS do Spring (`application.properties`) já libera `http://localhost:5173`.

---

## 2. O que foi acrescentado no Spring (back-end)

O Spring original tinha só: `GET/POST curso`, `GET/GET id/POST disciplina`, `trabalho`, e o método de serviço `matricularAluno` (sem endpoint). **Não havia** `aluno`, `PUT`, `DELETE` nem endpoint de matrícula. Para o front poder fazer os CRUDs e a matrícula, foi acrescentado (nada existente foi removido):

| Endpoint novo | Arquivo | O que faz |
|---|---|---|
| `GET/POST /aluno`, `GET /aluno/{id}`, `PUT/DELETE /aluno/{id}` | `controller/AlunoController.java` (arquivo novo) | CRUD de alunos |
| `PUT/DELETE /curso/{id}` | `controller/CursoController.java` | alterar e excluir curso |
| `PUT/DELETE /disciplina/{id}` | `controller/DisciplinaController.java` | alterar e excluir disciplina |
| `POST /disciplina/{id}/aluno/{alunoId}` | `controller/DisciplinaController.java` | **matricular**: chama o `matricularAluno` que já existia no service |
| `DELETE /disciplina/{id}/aluno/{alunoId}` | `controller/DisciplinaController.java` | **cancelar matrícula** |

Métodos novos nos services: `alterar` e `excluir` em `AlunoService`, `CursoService`, `DisciplinaService` (e nas respectivas `...Impl`) e `cancelarMatricula` em `DisciplinaService`. Detalhes:
- `alterar` valida os dados (mesmas regras do `cadastrar`), busca o registro existente e copia os campos. Em disciplina, os alunos matriculados **não** são alterados pelo PUT.
- `excluir` de aluno remove o aluno de todas as disciplinas antes de apagar (a tabela `mat_matricula` pertence à `Disciplina`).
- Entidades: adicionei `@JsonView` em campos que o front precisa ver: todos os campos de `Aluno` na `View.AlunoView` (a classe já existia, sem uso); `Curso.nome` e `Disciplina.cargaHoraria` na `View.DisciplinaView`.

Observações: excluir um aluno que tem trabalho cadastrado (`tra_trabalho`), ou um curso que tem disciplinas, é bloqueado pelo banco (chave estrangeira) e o front mostra a mensagem de erro.

---

## 3. Mapa dos requisitos da avaliação

| Requisito do enunciado | Onde está |
|---|---|
| Vue 3, Composition API, `script setup`, sem `export default` nos componentes | Todos os `.vue` usam `<script setup lang="ts">`. O único `export default` é o do `router/index.ts` (arquivo original, não é componente) |
| 1) Login no Keycloak | `src/keycloak.ts` + `src/main.ts` |
| 1) Nome do usuário em todas as páginas | `src/App.vue` (cabeçalho fora do `<RouterView />`) |
| 2) CRUD de Alunos / Cursos / Disciplinas | `AlunoView.vue`, `CursoView.vue`, `DisciplinaView.vue` + stores |
| 2) Aluno → botão "Disciplinas" (mesma tela) | `AlunoView.vue` |
| 2) Curso → botões "Disciplinas" e "Alunos" (mesma tela) | `CursoView.vue` |
| 2) Disciplina → botão "Alunos" (mesma tela) | `DisciplinaView.vue` |
| 3) Matrícula em disciplinas | `MatriculaView.vue` + `stores/matricula.ts` |
| Estilização só por classes CSS | `src/assets/main.css`; nenhum `style=""` nos templates |
| Pelo menos 1 componente reutilizável | `src/components/TabelaDados.vue` (usado 8 vezes, em 4 telas) |

---

## 4. Estrutura do front (o que cada arquivo faz)

```
src/
├── main.ts                  # ponto de entrada: Keycloak, axios, Pinia, Router
├── keycloak.ts              # configuração do cliente Keycloak
├── App.vue                  # layout: menu, usuário logado, mensagem de erro
├── types.ts                 # tipos TypeScript (Aluno, Curso, Disciplina, Matricula...)
├── router/index.ts          # rotas
├── components/TabelaDados.vue   # componente reutilizável de tabela
├── stores/
│   ├── erro.ts              # mensagem de erro global
│   ├── aluno.ts             # CRUD de alunos
│   ├── curso.ts             # CRUD de cursos
│   ├── disciplina.ts        # CRUD de disciplinas
│   └── matricula.ts         # matrícula + consultas de relacionamento
└── views/ HomeView, AlunoView, CursoView, DisciplinaView, MatriculaView
```

### 4.1 `main.ts`
1. Importa o CSS e define `axios.defaults.baseURL` (`http://localhost:8080/`, já existia).
2. **Interceptor do axios**: antes de toda requisição chama `keycloak.updateToken(30)` (renova o token se for expirar) e coloca `Authorization: Bearer <token>`. O Spring valida esse token (resource server JWT).
3. `keycloak.init({ onLoad: 'login-required' })`: se não estiver logado, redireciona ao login do Keycloak. **Só depois do login** o app Vue é criado (`createApp`), recebe Pinia e Router e é montado.
4. Se o Keycloak estiver fora do ar, o `.catch` mostra uma mensagem simples.

### 4.2 `keycloak.ts`
Exporta o objeto `Keycloak` com `url`, `realm` e `clientId`. É um módulo comum, não um componente.

### 4.3 `App.vue`
- `usuario` = `keycloak.tokenParsed?.name ?? keycloak.tokenParsed?.preferred_username` (o token já vem decodificado pelo `keycloak-js`).
- Cabeçalho com `RouterLink` das telas, o texto **"Usuário: ..."** e o botão **Sair** (`keycloak.logout()`).
- `<p v-if="erro.mensagem.length > 0">` mostra erros de qualquer store.
- `<RouterView />` renderiza a tela da rota. Como o cabeçalho está **fora** dele, o nome aparece em todas as páginas.

### 4.4 `types.ts`
`Aluno` (`id`, `ra`, `nome`, `dataNascimento`), `Curso` (`id`, `sigla`, `nome`), `Disciplina` (`id`, `codigo`, `nome`, `cargaHoraria`, `curso`, `alunos`), `Matricula` (`{ disciplina, aluno }`), `Coluna` e `Linha`. Os campos são os mesmos das entidades do Spring. Usei `type` (e não `interface`) para que um `Aluno[]` possa ser passado direto como `Linha[]` à tabela.

### 4.5 `router/index.ts`
Rotas `/`, `/aluno`, `/curso`, `/disciplina`, `/matricula`. As telas, exceto a Home, usam `() => import(...)` (*lazy loading*, padrão do projeto original).

### 4.6 `components/TabelaDados.vue` — componente reutilizável
- **Props** (`defineProps`): `colunas` (lista de `{campo, titulo}`) e `linhas`.
- `v-for` nas colunas (cabeçalho) e nas linhas (corpo, com outro `v-for` nas colunas).
- **Slot nomeado `acoes`**: o pai coloca botões por linha e recebe a linha (`#acoes="{ linha }"`). A coluna "Ações" só aparece se o slot for usado (`v-if="$slots.acoes"`).
- Lista vazia mostra "Nenhum registro.".
- Serve para as 4 listas principais e para todas as sub-listas (disciplinas do aluno, alunos do curso etc.).

### 4.7 Stores (Pinia, estilo *setup store*)
`defineStore('nome', () => { ... return {...} })`, com `ref` para o estado e funções `async` com `axios`.

- **`erro.ts`**: `mensagem`, `definir(error)`, `limpar()`.
- **`aluno.ts`, `curso.ts`, `disciplina.ts`** (mesma lógica): lista (`ref`), `buscar()` (GET), `salvar(obj)` (**com `id` faz PUT, sem `id` faz POST**), `excluir(id)` (DELETE). Depois de salvar/excluir recarrega a lista.
- **`matricula.ts`**:
  - **No Spring a matrícula não é uma entidade**: é a ligação entre `Disciplina` e `Aluno` (tabela `mat_matricula`), e o `GET disciplina` já devolve, em cada disciplina, os alunos matriculados. Por isso `matriculas` é um **`computed`** que percorre `disciplinas.disciplinas` e monta um par `{ disciplina, aluno }` para cada aluno (`flatMap`).
  - `matricular(alunoId, disciplinaId)` → `POST disciplina/{id}/aluno/{alunoId}`; `cancelar(alunoId, disciplinaId)` → `DELETE` no mesmo endereço. Depois recarrega as disciplinas.
  - Consultas (são `.filter` sobre `matriculas`): `doAluno` (disciplinas do aluno), `daDisciplina` (alunos da disciplina), `doCurso` (alunos que cursam disciplinas do curso).

### 4.8 Views
Todas seguem: **formulário** (`v-model` + `@submit.prevent`) → **tabela** (`TabelaDados` com slot `acoes`) → **painel** (`v-if`) na mesma tela.

- **`AlunoView.vue`**: formulário com RA, nome e data de nascimento. `editar(linha)` copia o aluno para o formulário com `{ ...encontrado }`. Botão **Disciplinas** → `verDisciplinas` guarda o aluno em `selecionado`; o `computed disciplinasDoAluno` usa `matriculas.doAluno(id)`. A data vazia é enviada como `null`.
- **`CursoView.vue`**: `modo` (`'disciplinas'` ou `'alunos'`) define o que o painel mostra; botões **Disciplinas** e **Alunos** chamam `mostrar(linha, modo)`. `disciplinasDoCurso` filtra `d.curso?.id === id`; `alunosDoCurso` usa `matriculas.doCurso(id)`. O painel troca a tabela com `v-if`/`v-else`.
- **`DisciplinaView.vue`**: formulário com código, nome, carga horária (opcional) e `<select>` de curso (opções por `v-for`). Ao salvar, envia o curso completo (`cursos.cursos.find(...)`). A tabela usa o `computed linhas`, que "achata" o nome do curso. Botão **Alunos** → `alunosDaDisciplina` (`matriculas.daDisciplina(id)`).
- **`MatriculaView.vue`**: dois `<select>` (aluno, disciplina) + **Matricular**. `matricular()` impede duplicada (`doAluno(...).some(...)`) e chama a store. A tabela lista as matrículas com **Cancelar matrícula**.
- **`HomeView.vue`**: saudação com o nome do usuário.

### 4.9 `assets/main.css`
Classes `.cabecalho`, `.menu`, `.usuario`, `.conteudo`, `.erro`, `.formulario`, `.campo`, `.tabela`, `.acoes`, `.painel`, `.botao`, `.botao-secundario`, `.botao-perigo`.

---

## 5. O que foi alterado no front em relação ao original

| Arquivo | Original | Agora |
|---|---|---|
| `package.json` | sem Keycloak | adicionado `keycloak-js` |
| `src/keycloak.ts` | não existia | novo |
| `src/main.ts` | axios/Pinia/Router e montava o app | interceptor de token + login obrigatório antes de montar |
| `src/App.vue` | logo, `HelloWorld`, links Home/About/Cursos | menu das 5 telas, usuário logado, Sair, erro global |
| `src/router/index.ts` | `/`, `/about`, `/curso` | `/`, `/aluno`, `/curso`, `/disciplina`, `/matricula` |
| `src/stores/curso.ts` | `buscarCursos` e `salvarCurso` (POST), dados de teste e `persist: true` | CRUD completo; sem dados fixos; sem `persist` (a lista vem sempre do servidor); erro movido para `stores/erro.ts` |
| `src/views/CursoView.vue` | formulário + tabela com exemplos de `v-model`/`@input` | CRUD completo + painéis de disciplinas e alunos |
| Novos | — | `TabelaDados.vue`, `types.ts`, `stores/aluno|disciplina|matricula|erro.ts`, `views/AlunoView|DisciplinaView|MatriculaView.vue` |
| `assets/main.css` | estilo do template | CSS próprio por classes |
| Removidos | `HelloWorld`, `TheWelcome`, `WelcomeItem`, `icons/*`, `counter.ts`, `AboutView`, `logo.svg`, `base.css` | arquivos de exemplo do template, sem uso |

Mantidos: `vite.config.ts` (alias `@` = `src`), configs de TypeScript/ESLint/Prettier e `index.html`.

---

## 6. Conceitos de Vue usados (perguntas prováveis)

- **`<script setup>`**: forma compacta da Composition API; o que é declarado no script fica disponível no template, sem `export default` nem `return`.
- **`ref`**: valor reativo (`.value` no script, sem `.value` no template).
- **`computed`**: valor derivado, recalculado sozinho quando as dependências mudam.
- **`onMounted`**: roda quando o componente entra na página; usado para carregar os dados.
- **`v-model`**: ligação de duas vias entre campo e variável (`.number` converte para número).
- **`v-for` + `:key`**, **`v-if`/`v-else`**, **`@click`**, **`@submit.prevent`**, **`:prop`**.
- **Props (`defineProps`)** e **slots** (scoped slot = o filho devolve dados ao pai).
- **Pinia**: estado global compartilhado entre telas.
- **Vue Router**: troca de tela sem recarregar (`RouterLink`, `RouterView`).
- **Axios**: requisições HTTP; o interceptor adiciona o token.
- **Keycloak**: servidor de autenticação; o front recebe um token JWT e o envia ao back-end.

---

## 7. A alteração que o professor vai pedir

Ele pedirá **uma modificação sem consulta**. Exemplos de onde mexer neste projeto:

- **Novo campo** (ex.: e-mail no aluno): precisaria existir no Spring; no front, `types.ts`, o `<input v-model>` no formulário, a lista `colunas` e os dois lugares que "zeram" o objeto (valor inicial e `limpar`).
- **Nova coluna em uma sub-lista**: acrescentar o campo no `.map(...)` do `computed` e um item no array de colunas.
- **Novo botão em uma linha**: `<button @click="...">` dentro de `<template #acoes="{ linha }">` e a função com `(linha: Linha)`.
- **Contador** ("Total de alunos: N"): `<p>Total: {{ store.alunos.length }}</p>`.
- **Filtro/busca**: `ref` de texto + `computed` com `.filter(...)` entregue à `TabelaDados`.
- **Confirmação ao excluir**: `if (confirm('Excluir?')) { ... }` dentro de `excluir`.
- **Nova tela**: `.vue` em `views/`, rota em `router/index.ts` e `RouterLink` em `App.vue`.
