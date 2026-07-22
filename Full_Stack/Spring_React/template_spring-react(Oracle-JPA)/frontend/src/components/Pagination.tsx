/*
 * components/Pagination.tsx - Componente de paginacion.
 * Renderiza botones de navegacion entre paginas y muestra
 * la pagina actual y el total de paginas disponibles.
 * Adaptado para la paginacion de JPA/Spring Data (0-indexed).
 * Los botones se deshabilitan en los extremos (page === 0 o page === totalPages - 1).
 */

interface Props {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

function Pagination({ page, totalPages, onPageChange }: Props) {
  if (totalPages <= 1) return null;

  return (
    <div className="pagination">
      <button
        className="btn btn-pagination"
        disabled={page === 0}
        onClick={() => onPageChange(page - 1)}
      >
        Anterior
      </button>
      <span className="pagination-info">
        Pagina {page + 1} de {totalPages}
      </span>
      <button
        className="btn btn-pagination"
        disabled={page >= totalPages - 1}
        onClick={() => onPageChange(page + 1)}
      >
        Siguiente
      </button>
    </div>
  );
}

export default Pagination;
