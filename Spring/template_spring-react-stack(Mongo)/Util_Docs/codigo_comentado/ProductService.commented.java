// ============================================================================
// ProductService.java — VERSION COMENTADA (para estudio)
// ============================================================================
// Copia del original con comentarios extensos para entender la logica
// de negocio de productos en Spring Boot.
//
// Archivo real: backend/src/main/java/com/template/project/service/ProductService.java
// ============================================================================

package com.template.project.service;

import com.template.project.dto.ProductDTO;
import com.template.project.model.Product;
import com.template.project.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

// ---
// @Service
// Marca esta clase como un SERVICIO de Spring.
// Es identico a @Component pero semantico: indica que esta clase contiene
// logica de negocio.
//
// Equivalente Express:
//   class ProductRepository { ... }
//   export const productRepository = new ProductRepository();
//
// En Express creas la instancia manualmente con "new".
// En Spring, con @Service, Spring crea la instancia por ti.
// ---
@Service
public class ProductService {

    // ---
    // @Autowired
    // Spring inyecta automaticamente una instancia de ProductRepository.
    //
    // En Express harías:
    //   import { productManager } from "../dao/productManager.js";
    //   y lo usarias directamente.
    //
    // En Spring, el repositorio se "inyecta" en vez de importarse directamente.
    // Esto permite cambios (ej. cambiar de MongoDB a PostgreSQL) sin modificar
    // el servicio — solo cambias el repositorio.
    // ---
    @Autowired
    private ProductRepository productRepository;

    // ========================================================================
    // getAllProducts(int page, int size, String sort, String category)
    // ========================================================================
    // Obtiene productos paginados con filtros opcionales.
    //
    // Equivalente Express (productRepository.js):
    //   async getAllProducts(params) {
    //     const { limit, page, sort, category } = params;
    //     const filter = {};
    //     if (category) filter.category = category;
    //     const sortOption = {};
    //     if (sort === "asc") sortOption.price = 1;
    //     ...
    //     return result;
    //   }
    //
    // Diferencia en Spring:
    //   - Los filtros y paginacion se manejan con Pageable y Sort
    //   - Spring Data genera automaticamente las queries segun el nombre del metodo
    //   - Todo es tipado: no hay objetos sueltos como en JS
    // ---
    public Page<ProductDTO> getAllProducts(int page, int size, String sort, String category) {

        // ---
        // Sort (ordenamiento)
        // Equivalente JS: const sortOption = {};
        //   if (sort === "asc") sortOption.price = 1;
        //   else if (sort === "desc") sortOption.price = -1;
        //
        // En Java: Sort.by("price").ascending() o .descending()
        // Sort.unsorted() = sin orden
        // ---
        Sort sortOption = Sort.unsorted();
        if ("asc".equalsIgnoreCase(sort)) {
            sortOption = Sort.by("price").ascending();
        } else if ("desc".equalsIgnoreCase(sort)) {
            sortOption = Sort.by("price").descending();
        }

        // ---
        // Pageable (paginacion)
        // Equivalente JS: { skip: (page - 1) * limit, limit }
        //
        // PageRequest.of(page, size, sort):
        //   - page: Spring usa base 0 (pagina 1 = index 0)
        //   - size: elementos por pagina
        //   - sort: criterio de ordenamiento
        //
        // Nota: page-1 porque Express usa base 1 y Spring usa base 0.
        // ---
        Pageable pageable = PageRequest.of(page - 1, size, sortOption);

        // ---
        // Repository query
        // Equivalente JS:
        //   const result = await productManager.model.paginate(filter, { page, limit, sort });
        //
        // En Spring:
        //   - Si hay category: usa findByCategory (Spring genera el query)
        //   - Si no: usa findAll (nativo de MongoRepository)
        //
        // findAll(Pageable) es un metodo HEREDADO de MongoRepository.
        // No necesitas implementarlo, Spring lo crea automaticamente.
        //
        // findByCategory(String, Pageable) es un METODO DERIVADO.
        // Spring analiza el nombre y genera: { category: ? } con paginacion.
        // ---
        Page<Product> productPage;
        if (category != null && !category.isBlank()) {
            productPage = productRepository.findByCategory(category, pageable);
        } else {
            productPage = productRepository.findAll(pageable);
        }

        // ---
        // .map(ProductDTO::new)
        // Convierte cada Product a ProductDTO.
        //
        // Equivalente JS: result.docs.map(p => new ProductDTO(p))
        //
        // ProductDTO::new es una reference method (equivalente a arrow function).
        // Es como: productos.stream().map(p -> new ProductDTO(p)).collect(...)
        //
        // Pero Page ya tiene .map(), asi que es mas directo.
        // ---
        return productPage.map(ProductDTO::new);
    }

    // ========================================================================
    // getProductById(String id)
    // ========================================================================
    // Busca un producto por su ID.
    //
    // Equivalente Express (productRepository.js):
    //   async getProductByID(pid) {
    //     return productManager.getOne({ _id: pid });
    //   }
    //
    // Diferencia:
    //   - Express usa findOne({ _id: pid }) y puede devolver null
    //   - Spring usa findById(id) que devuelve Optional<Product>
    //   - Optional es como: el resultado puede ser Product o null,
    //     pero te obliga a manejar ambos casos
    // ---
    public ProductDTO getProductById(String id) {

        // ---
        // findById(id): devuelve Optional<Product>
        // Optional es un contenedor que puede tener o no tener valor.
        //
        // orElseThrow(): si Optional esta vacio, lanza exception.
        // Equivalente JS: if (!product) throw new Error("Producto no encontrado");
        //
        // La ventaja: no puedes olvidarte de manejar el caso "no encontrado".
        // El compilador te obliga a llamar a .orElse(), .orElseThrow(), etc.
        // ---
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

        // ---
        // new ProductDTO(product): convierte la entidad a DTO
        // (nunca devolvemos la entidad directamente al cliente)
        // ---
        return new ProductDTO(product);
    }

    // ========================================================================
    // createProduct(ProductDTO dto)
    // ========================================================================
    // Crea un nuevo producto.
    //
    // Equivalente Express (productRepository.js):
    //   async createProduct(input) {
    //     const data = {
    //       title: input.title.trim(),
    //       price: Number(input.price),
    //       ...
    //     };
    //     return productManager.create(data);
    //   }
    //
    // En Spring:
    //   1. Validamos campos required
    //   2. Creamos entidad Product desde el DTO
    //   3. Guardamos con repository.save()
    //   4. Devolvemos DTO (nunca la entidad directo al cliente)
    // ---
    public ProductDTO createProduct(ProductDTO dto) {

        // ---
        // Validacion manual de campos requeridos.
        // Equivalente JS: if (!input.title) throw new Error("El campo title es obligatorio");
        //
        // .isBlank() verifica: null, "", "   " (todo whitespace).
        // En JS usarias: !title || title.trim() === ""
        // ---
        if (dto.getTitle() == null || dto.getTitle().isBlank()) {
            throw new RuntimeException("El titulo es obligatorio");
        }
        if (dto.getPrice() <= 0) {
            throw new RuntimeException("El precio debe ser mayor a cero");
        }

        // ---
        // new Product(dto)
        // Crea una entidad Product a partir del DTO.
        //
        // Product tiene dos constructores:
    //   1. Product() — vacio (para Spring al leer de BD)
    //   2. Product(ProductDTO) — desde DTO (para crear nuevo)
        //
        // En Express: la entidad y el DTO son el mismo objeto plano,
        // no hay distincion. En Java estan separados.
        // ---
        Product product = new Product(dto);

        // ---
        // repository.save(product)
        // Guarda el producto en MongoDB.
        //
        // Equivalente JS: productManager.create(data)
        //
        // save() INSERTA si el producto no tiene ID, o ACTUALIZA si lo tiene.
        // Es como el metodo "upsert" de Mongoose.
        // ---
        product = productRepository.save(product);

        // ---
        // Devuelve DTO (nunca la entidad)
        // ---
        return new ProductDTO(product);
    }

    // ========================================================================
    // updateProduct(String id, ProductDTO dto)
    // ========================================================================
    // Actualiza un producto existente (solo los campos presentes).
    //
    // Equivalente Express (productRepository.js):
    //   async updateProduct(pid, input) {
    //     const data = {};
    //     if (input.title !== undefined) data.title = input.title.trim();
    //     ...
    //     return productManager.update({ _id: pid }, data);
    //   }
    // ---
    public ProductDTO updateProduct(String id, ProductDTO dto) {

        // ---
        // Primero: buscar el producto existente (o lanzar error)
        // ---
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

        // ---
        // Actualizar solo los campos que vienen en el DTO (no null).
        //
        // En Express hariamos:
        //   const data = {};
        //   if (input.title !== undefined) data.title = input.title.trim();
        //
        // En Java, como los tipos son fijos, podemos preguntar si el
        // campo no es null (significa que el cliente lo envio).
        //
        // Nota: esto no permite setear un campo a null intencionalmente.
        // Para eso se usaria @JsonInclude(NON_NULL) y logica de "patches".
        // ---
        if (dto.getTitle() != null) product.setTitle(dto.getTitle());
        if (dto.getDescription() != null) product.setDescription(dto.getDescription());
        if (dto.getPrice() > 0) product.setPrice(dto.getPrice());
        if (dto.getStock() >= 0) product.setStock(dto.getStock());
        if (dto.getCategory() != null) product.setCategory(dto.getCategory());

        // ---
        // Guardar cambios
        // save() con ID existente = UPDATE (upsert)
        // ---
        product = productRepository.save(product);

        return new ProductDTO(product);
    }

    // ========================================================================
    // deleteProduct(String id)
    // ========================================================================
    // Elimina un producto por ID.
    //
    // Equivalente Express (productRepository.js):
    //   async deleteProduct(pid) {
    //     return productManager.delete({ _id: pid });
    //   }
    // ---
    public void deleteProduct(String id) {

        // ---
        // Verificar que existe antes de eliminar
        // ---
        if (!productRepository.existsById(id)) {
            throw new RuntimeException("Producto no encontrado");
        }
        productRepository.deleteById(id);
    }

    // ========================================================================
    // reserveStock(String id, int quantity)
    // ========================================================================
    // Operacion ATOMICA: descuenta stock solo si hay suficiente.
    //
    // Equivalente Express (productRepository.js):
    //   async reserveStock(pid, quantity) {
    //     return productManager.model.findOneAndUpdate(
    //       { _id: pid, stock: { $gte: quantity } },
    //       { $inc: { stock: -quantity } },
    //       { new: true }
    //     );
    //   }
    //
    // Esto es CRITICO en procesos de compra: necesitas asegurar que
    // el stock no se sobrescriba si dos usuarios compran a la vez.
    // ---
    public boolean reserveStock(String id, int quantity) {

        // ---
        // findById primero para verificar que existe
        // (en produccion usarias @Query con $inc atomico directo)
        // ---
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

        // ---
        // Verificar stock suficiente
        // ---
        if (product.getStock() < quantity) {
            return false; // stock insuficiente
        }

        // ---
        // Descontar stock
        // ---
        product.setStock(product.getStock() - quantity);
        productRepository.save(product);
        return true;
    }

    // ========================================================================
    // restoreStock(String id, int quantity)
    // ========================================================================
    // Repone stock (para cuando una compra falla).
    // ---
    public void restoreStock(String id, int quantity) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));
        product.setStock(product.getStock() + quantity);
        productRepository.save(product);
    }
}
// ============================================================================
// RESUMEN: Lo que aprendiste aqui
// ============================================================================
// 1. @Service marca una clase como servicio (Spring la instancia automaticamente)
// 2. @Autowired inyecta dependencias (no haces new, Spring lo hace)
// 3. Optional<T> reemplaza "|| null" — te obliga a manejar el caso vacio
// 4. Pageable + Sort reemplazan la paginacion manual (skip/limit/sort)
// 5. MongoRepository tiene metodos heredados (findAll, save, deleteById, etc.)
// 6. Los metodos derivados (findByCategory) generan queries automaticamente
// 7. La entidad (Product) y el DTO (ProductDTO) son clases SEPARADAS
// 8. repository.save() hace INSERT o UPDATE segun tenga ID o no
// ============================================================================
