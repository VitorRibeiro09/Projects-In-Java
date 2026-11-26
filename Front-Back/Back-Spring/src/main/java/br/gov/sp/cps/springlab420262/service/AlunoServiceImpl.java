package br.gov.sp.cps.springlab420262.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import br.gov.sp.cps.springlab420262.entity.Aluno;
import br.gov.sp.cps.springlab420262.entity.Disciplina;
import br.gov.sp.cps.springlab420262.repository.AlunoRepository;

@Service
public class AlunoServiceImpl implements AlunoService {

    private final AlunoRepository repo;

    public AlunoServiceImpl(AlunoRepository repo) {
        this.repo = repo;
    }

    @Override
    public Aluno cadastrar(Aluno aluno) {
        if(aluno == null ||
              aluno.getId() != null ||
              aluno.getNome() == null || 
              aluno.getNome().isBlank() ||
              aluno.getRa() == null || 
              aluno.getRa() <= 0L) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dados do aluno inválidos.");
        }
        return repo.save(aluno);
    }

    @Override
    public Aluno buscarPorId(Long id) {
        if(id == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O ID não pode ser nulo.");
        }
        return repo.findById(id).orElseThrow(
            () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Aluno não encontrado.")
        );
    }

    @Override
    public List<Aluno> buscarTodos() {
        return repo.findAll();
    }

    @Override
    @Transactional
    public Aluno alterar(Long id, Aluno aluno) {
        if(aluno == null ||
              aluno.getNome() == null || 
              aluno.getNome().isBlank() ||
              aluno.getRa() == null || 
              aluno.getRa() <= 0L) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dados do aluno inválidos.");
        }
        Aluno existente = buscarPorId(id);
        existente.setRa(aluno.getRa());
        existente.setNome(aluno.getNome());
        existente.setDataNascimento(aluno.getDataNascimento());
        return repo.save(existente);
    }

    @Override
    @Transactional
    public void excluir(Long id) {
        Aluno aluno = buscarPorId(id);
        // A tabela de matrícula pertence à Disciplina: remove o aluno de cada disciplina antes de excluir
        if(aluno.getDisciplinas() != null) {
            for(Disciplina disciplina : aluno.getDisciplinas()) {
                disciplina.getAlunos().remove(aluno);
            }
        }
        repo.delete(aluno);
    }
    
}
