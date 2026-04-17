import { useState, useEffect, useMemo } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  Trash2, 
  Loader2, 
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { members, adminApi } from "@/lib/api";

const AdminUsers = () => {
  const [rawUsers, setRawUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // --- Selection State ---
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // --- Table State ---
  const [activeTab, setActiveTab] = useState("students");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({ 
    key: 'name', 
    direction: 'asc' 
  });

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await members.getAll();
      const activeUsers = data.filter((u: any) => u.status !== 'PENDING' && u.status !== 'REJECTED');
      setRawUsers(activeUsers);
    } catch (error) {
      toast.error("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Clear selection when tab changes to avoid deleting wrong users
  useEffect(() => {
    setSelectedIds([]);
  }, [activeTab]);

  // --- DATA PROCESSING ---
  const processedData = useMemo(() => {
    let data = [...rawUsers];

    // 1. Filter by Tab (Role)
    if (activeTab === "students") {
      data = data.filter(u => u.role === "STUDENT");
    } else {
      data = data.filter(u => u.role === "LIBRARIAN");
    }

    // 2. Filter by Search
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      data = data.filter(u => 
        u.name.toLowerCase().includes(lowerQuery) || 
        u.email.toLowerCase().includes(lowerQuery)
      );
    }

    // 3. Sort
    data.sort((a, b) => {
      let aValue = a[sortConfig.key];
      let bValue = b[sortConfig.key];
      aValue = aValue?.toString().toLowerCase() || "";
      bValue = bValue?.toString().toLowerCase() || "";

      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return data;
  }, [rawUsers, activeTab, searchQuery, sortConfig]);

  // Paginate
  const totalPages = Math.ceil(processedData.length / itemsPerPage);
  const paginatedData = processedData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // --- Selection Logic ---
  const visibleIds = paginatedData.map(u => u.id);
  // Check if all visible users on the current page are selected
  const isAllVisibleSelected = visibleIds.length > 0 && visibleIds.every(id => selectedIds.includes(id));

  const handleSelectAllVisible = () => {
    if (isAllVisibleSelected) {
      // Deselect all visible
      setSelectedIds(prev => prev.filter(id => !visibleIds.includes(id)));
    } else {
      // Select all visible (merge unique)
      setSelectedIds(prev => {
        const newSet = new Set([...prev, ...visibleIds]);
        return Array.from(newSet);
      });
    }
  };

  const handleSelectUser = (id: number) => {
    setSelectedIds(prev => 
      prev.includes(id) 
        ? prev.filter(selectedId => selectedId !== id) 
        : [...prev, id]
    );
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;

    const result = await Swal.fire({
      title: 'Delete Selected Users?',
      text: `Are you sure you want to delete ${selectedIds.length} user(s)? This action cannot be undone.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Yes, delete them!'
    });

    if (result.isConfirmed) {
      try {
        // Execute all deletes in parallel
        await Promise.all(selectedIds.map(id => adminApi.deleteUser(id)));
        
        // Update local state
        setRawUsers(prev => prev.filter(u => !selectedIds.includes(u.id)));
        setSelectedIds([]);
        Swal.fire('Deleted!', 'Selected users have been removed.', 'success');
      } catch (error) {
        Swal.fire('Error', 'Failed to delete some users.', 'error');
      }
    }
  };

  // --- Handlers ---
  const handleSort = (key: string) => {
    setSortConfig(current => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleDelete = async (user: any) => {
    const result = await Swal.fire({
        title: 'Delete User?',
        text: `This will permanently delete ${user.name}.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
        try {
            await adminApi.deleteUser(user.id);
            setRawUsers(prev => prev.filter(u => u.id !== user.id));
            // Remove from selection if it was selected
            setSelectedIds(prev => prev.filter(id => id !== user.id));
            Swal.fire('Deleted!', 'User removed.', 'success');
        } catch (error) {
            Swal.fire('Error', 'Delete failed.', 'error');
        }
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery, itemsPerPage]);

  if (loading) {
    return (
        <DashboardLayout role="admin">
            <div className="flex h-[80vh] items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        </DashboardLayout>
    );
  }

  const studentCount = rawUsers.filter(u => u.role === 'STUDENT').length;
  const librarianCount = rawUsers.filter(u => u.role === 'LIBRARIAN').length;

  return (
    <DashboardLayout role="admin">
      <div className="mb-8">
        <h2 className="font-heading text-2xl font-bold text-secondary mb-2">User Management</h2>
        <p className="text-muted-foreground">Manage authorized students and librarians.</p>
      </div>

      <div className="bg-white rounded-xl shadow-elegant p-6 border border-border/50">
        
        {/* Top Bar: Search + Tabs + Rows + Bulk Actions */}
        <div className="flex flex-col xl:flex-row gap-4 justify-between items-center mb-6">
           
           {/* Left Group: Search & Tabs */}
           <div className="flex flex-col sm:flex-row items-center gap-4 w-full xl:w-auto">
             <div className="relative w-full sm:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                   placeholder={`Search ${activeTab}...`}
                   className="pl-9"
                   value={searchQuery}
                   onChange={e => setSearchQuery(e.target.value)}
                />
             </div>

             <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full sm:w-auto">
                <TabsList className="bg-white border border-input p-1 w-full sm:w-auto shadow-sm">
                    <TabsTrigger 
                        value="students" 
                        className="px-4 transition-all duration-300 data-[state=active]:bg-primary/10 data-[state=active]:text-primary"
                    >
                        Students ({studentCount})
                    </TabsTrigger>
                    <TabsTrigger 
                        value="librarians" 
                        className="px-4 transition-all duration-300 data-[state=active]:bg-primary/10 data-[state=active]:text-primary"
                    >
                        Librarians ({librarianCount})
                    </TabsTrigger>
                </TabsList>
             </Tabs>
           </div>
           
           {/* Right Group: Bulk Actions & Rows Per Page */}
           <div className="flex items-center gap-3 w-full xl:w-auto justify-end">
                {selectedIds.length > 0 && (
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    onClick={handleBulkDelete}
                    className="animate-in fade-in zoom-in duration-200"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Selected ({selectedIds.length})
                  </Button>
                )}

                <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground whitespace-nowrap">Rows:</span>
                    <Select value={String(itemsPerPage)} onValueChange={(v) => setItemsPerPage(Number(v))}>
                        <SelectTrigger className="w-[70px] h-8">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="10">10</SelectItem>
                            <SelectItem value="20">20</SelectItem>
                            <SelectItem value="30">30</SelectItem>
                            <SelectItem value="50">50</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
           </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full animate-in fade-in duration-500">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {/* CHECKBOX HEADER */}
                <th className="py-3 px-4 w-[50px] text-center">
                  <input 
                    type="checkbox"
                    className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer accent-primary"
                    checked={isAllVisibleSelected && visibleIds.length > 0}
                    onChange={handleSelectAllVisible}
                  />
                </th>
                <th 
                    className="text-left py-3 px-4 text-sm font-semibold text-secondary cursor-pointer hover:bg-muted/50 transition-colors select-none w-[30%]"
                    onClick={() => handleSort('name')}
                >
                    <div className="flex items-center gap-1">Name</div>
                </th>
                <th 
                    className="text-left py-3 px-4 text-sm font-semibold text-secondary cursor-pointer hover:bg-muted/50 transition-colors select-none w-[30%]"
                    onClick={() => handleSort('email')}
                >
                    <div className="flex items-center gap-1">Email</div>
                </th>
                <th 
                    className="text-left py-3 px-4 text-sm font-semibold text-secondary cursor-pointer hover:bg-muted/50 transition-colors select-none w-[15%]"
                    onClick={() => handleSort('phone')}
                >
                     <div className="flex items-center gap-1">Phone</div>
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-secondary w-[10%]">Status</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-secondary w-[15%]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((user) => (
                <tr 
                    key={user.id} 
                    className={`border-b border-border/50 hover:bg-card/50 transition-colors group ${selectedIds.includes(user.id) ? 'bg-primary/5' : ''}`}
                >
                  {/* CHECKBOX ROW */}
                  <td className="py-3 px-4 text-center">
                    <input 
                        type="checkbox"
                        className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer accent-primary"
                        checked={selectedIds.includes(user.id)}
                        onChange={() => handleSelectUser(user.id)}
                    />
                  </td>
                  <td className="py-3 px-4 text-foreground font-medium truncate max-w-[200px]" title={user.name}>
                    {user.name}
                  </td>
                  <td className="py-3 px-4 text-muted-foreground truncate max-w-[250px]" title={user.email}>
                    {user.email}
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">{user.phone || "N/A"}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-bold ${
                        user.status === "APPROVED"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex gap-2 justify-end"> 
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="h-8 px-3 text-destructive border-destructive hover:bg-destructive hover:text-white transition-colors" 
                        onClick={() => handleDelete(user)}
                        title="Delete User"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {paginatedData.length === 0 && (
                 <tr>
                    <td colSpan={6} className="text-center py-12 text-muted-foreground bg-gray-50/50 rounded-b-lg border-t border-dashed">
                        No users found.
                    </td>
                 </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                <p className="text-sm text-muted-foreground">
                    Page {currentPage} of {totalPages}
                </p>
                <div className="flex gap-2">
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                    >
                        <ChevronLeft className="w-4 h-4"/> Previous
                    </Button>
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                    >
                        Next <ChevronRight className="w-4 h-4"/>
                    </Button>
                </div>
            </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminUsers;