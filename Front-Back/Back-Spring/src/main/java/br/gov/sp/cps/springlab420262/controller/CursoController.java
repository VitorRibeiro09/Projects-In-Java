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

import br.gov.sp.cps.springlab420262.entity.Curso;
import br.gov.sp.cps.springlab420262.service.CursoService;

@RestController
@CrossOrigin
@RequestMapping("/curso")
public class CursoController {

    private final CursoService service;

    public CursoController(CursoService service) {
        this.service = service;
    }

    @GetMapping
    @JsonView(View.CursoView.class)
    public List<Curso> buscarTodos() {
        return service.buscarTodos();
    }

    
    @PostMapping
    public Curso cadastrar(@RequestBody Curso curso) {
        return service.cadastrar(curso);
    }

    @PutMapping("/{id}")
    @JsonView(View.CursoView.class)
    public Curso alterar(@PathVariable("id") Long id, @RequestBody Curso curso) {
        return service.alterar(id, curso);
    }

    @DeleteMapping("/{id}")
    public void excluir(@PathVariable("id") Long id) {
        service.excluir(id);
    }
    
}
