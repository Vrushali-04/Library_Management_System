import { useState, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  Filter,
  ArrowUpDown,
  Download,
  LayoutGrid,
  ChevronUp,
  ChevronDown,
  Check,
} from "lucide-react";
import {
  BOOK_CATEGORIES,
  BOOK_STATUSES,
  SORT_OPTIONS,
  BookFilters,
  BookStatus,
} from "@/types/book";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface FilterBarProps {
  filters: BookFilters;
  onFiltersChange: (filters: BookFilters) => void;
  onExport?: () => void;
  showExport?: boolean;
  totalResults?: number;
}

const FilterBar = ({
  filters,
  onFiltersChange,
  onExport,
  showExport = true,
  totalResults,
}: FilterBarProps) => {
  const [searchInput, setSearchInput] = useState(filters.search);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== filters.search) {
        onFiltersChange({ ...filters, search: searchInput, page: 1 });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const updateFilter = useCallback(
    (key: keyof BookFilters, value: any) => {
      onFiltersChange({ ...filters, [key]: value, page: 1 });
    },
    [filters, onFiltersChange]
  );

  const toggleStatus = (status: BookStatus) => {
    const newStatuses = filters.status.includes(status)
      ? filters.status.filter((s) => s !== status)
      : [...filters.status, status];
    updateFilter("status", newStatuses);
  };

  const toggleSortDirection = () => {
    updateFilter("sortDirection", filters.sortDirection === "asc" ? "desc" : "asc");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-center">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by title, author or ISBN..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Category Dropdown */}
        <Select
          value={filters.category}
          onValueChange={(value) => updateFilter("category", value)}
        >
          <SelectTrigger className="w-[160px]">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent className="bg-white">
            <SelectItem value="all">All Categories</SelectItem>
            {BOOK_CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>
                <div className="flex items-center gap-2">
                  {filters.category === cat && <Check className="w-3 h-3" />}
                  {cat}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* REMOVED TYPE FILTER HERE */}

        {/* Status Filter (Multi-select) */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="min-w-[120px]">
              Status
              {filters.status.length > 0 && (
                <span className="ml-2 px-1.5 py-0.5 bg-primary/10 text-primary rounded text-xs">
                  {filters.status.length}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="bg-white">
            {BOOK_STATUSES.map((status) => (
              <DropdownMenuCheckboxItem
                key={status}
                checked={filters.status.includes(status)}
                onCheckedChange={() => toggleStatus(status)}
              >
                {status}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Sort */}
        <Select
          value={filters.sort}
          onValueChange={(value) => updateFilter("sort", value)}
        >
          <SelectTrigger className="w-[130px]">
            <ArrowUpDown className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent className="bg-white">
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Sort Direction */}
        <Button
          variant="outline"
          size="icon"
          onClick={toggleSortDirection}
          title={filters.sortDirection === "asc" ? "Ascending" : "Descending"}
        >
          {filters.sortDirection === "asc" ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </Button>

        {/* Group by Category Toggle */}
        <div className="flex items-center gap-2 px-3 py-2 bg-card rounded-lg border border-input">
          <Switch
            id="group-category"
            checked={filters.groupByCategory}
            onCheckedChange={(checked) => updateFilter("groupByCategory", checked)}
          />
          <Label htmlFor="group-category" className="text-sm cursor-pointer">
            <LayoutGrid className="w-4 h-4 inline mr-1" />
            Group
          </Label>
        </div>

        {/* REMOVED PAGE SIZE SELECTOR HERE */}

        {/* Export CSV */}
        {showExport && onExport && (
          <Button variant="outline" onClick={onExport}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        )}
      </div>

      {/* Results Summary */}
      {totalResults !== undefined && filters.category !== "all" && (
        <p className="text-sm text-muted-foreground">
          Showing {totalResults} results in <span className="font-medium text-primary">{filters.category}</span>
        </p>
      )}
    </div>
  );
};

export default FilterBar;