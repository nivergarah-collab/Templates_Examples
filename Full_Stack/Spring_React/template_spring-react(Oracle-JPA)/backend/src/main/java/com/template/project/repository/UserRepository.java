/*
  UserRepository.java
  ---
  Repositorio Spring Data JPA para la entidad User.
  Proporciona metodos CRUD automaticos (save, findById, findAll,
  deleteById) y metodos personalizados derivados del nombre
  del metodo (findByEmail, existsByEmail).
  Equivalente al UserDAO generico de Express que usaba
  MongoDAO.genericDAO(userModel).
*/

package com.template.project.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.template.project.model.User;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);
}
