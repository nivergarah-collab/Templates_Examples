/*
 * components/Pagination.tsx - Componente de paginacion.
 * Renderiza botones de navegacion entre paginas y muestra
 * la pagina actual y el total de paginas disponibles.
 * Los botones se deshabilitan cuando no hay pagina anterior
 * o siguiente.
 */

interface Props {
  page: number;
  totalPages: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  onPageChange: (page: number) => void;
}

function Pagination({ page, totalPages, hasPrevPage, hasNextPage, onPageChange }: Props) {
  if (totalPages <= 1) return null;

  return (
    <div className="pagination">
      <button
        className="btn btn-pagination"
        disabled={!hasPrevPage}
        onClick={() => onPageChange(page - 1)}
      >
        Anterior
      </button>
      <span className="pagination-info">
        Pagina {page} de {totalPages}
      </span>
      <button
        className="btn btn-pagination"
        disabled={!hasNextPage}
        onClick={() => onPageChange(page + 1)}
      >
        Siguiente
      </button>
    </div>
  );
}

export default Pagination;
