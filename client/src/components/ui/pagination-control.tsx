import { useState, useEffect, ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PaginationControlProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function PaginationControl({ currentPage, totalPages, onPageChange }: PaginationControlProps) {
  const displayTotalPages = Math.max(totalPages, 1);

  const handlePrevious = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNext = () => {
    if (currentPage < displayTotalPages) {
      onPageChange(currentPage + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="flex items-center justify-center gap-4 py-8" data-testid="pagination-control">
      <Button
        variant="outline"
        size="icon"
        onClick={handlePrevious}
        disabled={currentPage === 1}
        className="h-9 w-9 border-gray-300 disabled:opacity-50"
        data-testid="button-pagination-prev"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>
      
      <span className="text-sm font-medium text-gray-700" data-testid="text-pagination-info">
        Page {currentPage} / {displayTotalPages}
      </span>
      
      <Button
        variant="outline"
        size="icon"
        onClick={handleNext}
        disabled={currentPage === displayTotalPages}
        className="h-9 w-9 border-gray-300 disabled:opacity-50"
        data-testid="button-pagination-next"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}

interface PageTransitionProps {
  children: ReactNode;
  pageKey: number | string;
}

export function PageTransition({ children, pageKey }: PageTransitionProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [displayKey, setDisplayKey] = useState(pageKey);

  useEffect(() => {
    if (pageKey !== displayKey) {
      setIsVisible(false);
      const timer = setTimeout(() => {
        setDisplayKey(pageKey);
        setIsVisible(true);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [pageKey, displayKey]);

  return (
    <div
      className={`transition-all duration-300 ease-in-out ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
      }`}
    >
      {children}
    </div>
  );
}

export function usePagination<T>(items: T[], itemsPerPage: number = 12) {
  const totalPages = Math.ceil(items.length / itemsPerPage);
  
  const getPaginatedItems = (currentPage: number): T[] => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return items.slice(startIndex, endIndex);
  };

  return {
    totalPages,
    getPaginatedItems,
    totalItems: items.length
  };
}
