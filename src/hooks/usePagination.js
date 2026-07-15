import { useState, useCallback, useMemo } from 'react';

export function usePagination({ totalItems = 0, initialPage = 1, limit = 10 } = {}) {
  const [page, setPage] = useState(initialPage);
  const [itemsPerPage, setItemsPerPage] = useState(limit);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(totalItems / itemsPerPage)),
    [totalItems, itemsPerPage]
  );

  const goToPage = useCallback(
    (newPage) => {
      const p = Math.max(1, Math.min(newPage, totalPages));
      setPage(p);
    },
    [totalPages]
  );

  const nextPage = useCallback(() => {
    goToPage(page + 1);
  }, [page, goToPage]);

  const prevPage = useCallback(() => {
    goToPage(page - 1);
  }, [page, goToPage]);

  const changeLimit = useCallback((newLimit) => {
    setItemsPerPage(newLimit);
    setPage(1);
  }, []);

  const offset = (page - 1) * itemsPerPage;

  const hasNext = page < totalPages;
  const hasPrev = page > 1;

  return {
    page,
    limit: itemsPerPage,
    totalItems,
    totalPages,
    goToPage,
    nextPage,
    prevPage,
    changeLimit,
    offset,
    hasNext,
    hasPrev,
    setPage,
  };
}
