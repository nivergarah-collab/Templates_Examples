/*
  UserDetailsServiceImpl.java
  ---
  Implementacion de UserDetailsService de Spring Security.
  Se encarga de cargar un usuario desde la base de datos por
  su email (que actua como username en el contexto de seguridad).
  Equivalente a la estrategia de "passport.use(new LocalStrategy(...))"
  en el template Express.
*/

package com.template.project.security;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.template.project.repository.UserRepository;

@Service
public class UserDetailsServiceImpl implements UserDetailsService {

    private final UserRepository userRepository;

    public UserDetailsServiceImpl(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado: " + email));
    }
}
