import { useState, useMemo, useCallback } from "react";
import { Book, BookFilters, defaultFilters } from "@/types/book";

export const useBookFilters = (books: Book[]) => {
  const [filters, setFilters] = useState<BookFilters>(defaultFilters);

  const filteredBooks = useMemo(() => {
    let result = [...books];

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(
        (book) =>
          (book.title || "").toLowerCase().includes(searchLower) ||
          (book.author || "").toLowerCase().includes(searchLower) ||
          (book.isbn || "").toLowerCase().includes(searchLower)
      );
    }

    // Category filter
    if (filters.category !== "all") {
      result = result.filter((book) => book.category === filters.category);
    }

    // Type filter check removed from UI, but logic kept for compatibility
    if (filters.type !== "all") {
      result = result.filter((book) => book.type === filters.type);
    }

    // UPDATED STATUS LOGIC: Map count to "In Stock" / "Out of Stock"
    if (filters.status.length > 0) {
      result = result.filter((book) => {
        const bookStatus = book.available > 0 ? "In Stock" : "Out of Stock";
        return filters.status.includes(bookStatus as any);
      });
    }

    // Sorting
    result.sort((a, b) => {
      let comparison = 0;
      switch (filters.sort) {
        case "Title":
          comparison = (a.title || "").localeCompare(b.title || "");
          break;
        case "Author":
          comparison = (a.author || "").localeCompare(b.author || "");
          break;
        case "Added Date":
          comparison = (a.addedDate || "").localeCompare(b.addedDate || "");
          break;
        case "Stock":
          comparison = (a.available || 0) - (b.available || 0);
          break;
      }
      return filters.sortDirection === "asc" ? comparison : -comparison;
    });

    return result;
  }, [books, filters]);

  // Pagination Logic
  const paginatedBooks = useMemo(() => {
    const start = (filters.page - 1) * filters.pageSize;
    const end = start + filters.pageSize;
    return filteredBooks.slice(start, end);
  }, [filteredBooks, filters.page, filters.pageSize]);

  const totalPages = Math.ceil(filteredBooks.length / filters.pageSize);

  const exportToCSV = useCallback(() => {
    const headers = ["Title", "Author", "ISBN", "Category", "Type", "Available", "Total"];
    const rows = filteredBooks.map((book) => [
      book.title || "",
      book.author || "",
      book.isbn || "",
      book.category || "",
      book.type || "N/A",
      book.available || 0,
      book.totalCopies || 0,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `books_export_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
  }, [filteredBooks]);

  return {
    filters,
    setFilters,
    filteredBooks,
    paginatedBooks,
    totalPages,
    totalResults: filteredBooks.length,
    exportToCSV,
  };
};