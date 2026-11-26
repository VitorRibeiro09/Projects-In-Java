// Usamos "type" (e não "interface") para que os objetos sejam aceitos como Linha da tabela
// Os campos seguem exatamente as entidades do Spring (Aluno, Curso, Disciplina)
export type Aluno = {
  id?: number
  ra: number | null
  nome: string
  dataNascimento?: string | null
}

export type Curso = {
  id?: number
  sigla: string
  nome: string
}

export type Disciplina = {
  id?: number
  codigo: string
  nome: string
  cargaHoraria?: number | null
  curso?: Curso
  alunos?: Aluno[]
}

// No Spring a matrícula é a ligação Disciplina <-> Aluno (tabela mat_matricula)
export type Matricula = {
  disciplina: Disciplina
  aluno: Aluno
}

// Uma linha de tabela: objeto simples campo -> valor
export type Linha = Record<string, unknown>

// Descreve uma coluna da tabela: qual campo exibir e qual título mostrar
export type Coluna = {
  campo: string
  titulo: string
}
