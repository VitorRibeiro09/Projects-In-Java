package br.gov.sp.cps.springlab420262.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fasterxml.jackson.annotation.JsonView;

import br.gov.sp.cps.springlab420262.entity.Aluno;
import br.gov.sp.cps.springlab420262.service.AlunoService;

@RestController
@CrossOrigin
@RequestMapping("/aluno")
public class AlunoController {

    private final AlunoService service;

    public AlunoController(AlunoService service) {
        this.service = service;
    }

    @GetMapping
    @JsonView(View.AlunoView.class)
    public List<Aluno> buscarTodos() {
        return service.buscarTodos();
    }

    @GetMapping("/{id}")
    @JsonView(View.AlunoView.class)
    public Aluno buscarPorId(@PathVariable("id") Long id) {
        return service.buscarPorId(id);
    }

    @PostMapping
    @JsonView(View.AlunoView.class)
    public Aluno cadastrar(@RequestBody Aluno aluno) {
        return service.cadastrar(aluno);
    }

    @PutMapping("/{id}")
    @JsonView(View.AlunoView.class)
    public Aluno alterar(@PathVariable("id") Long id, @RequestBody Aluno aluno) {
        return service.alterar(id, aluno);
    }

    @DeleteMapping("/{id}")
    public void excluir(@PathVariable("id") Long id) {
        service.excluir(id);
    }
    
}
