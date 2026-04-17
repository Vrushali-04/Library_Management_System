import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Card, CardContent, CardHeader, CardTitle, CardDescription
} from "@/components/ui/card";
import { CheckCircle, XCircle, Loader2, CreditCard, User, ArrowUpCircle } from "lucide-react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import { membershipRequests } from "@/lib/api";

const AdminMembershipRequests = () => {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const data = await membershipRequests.getPending();
      setRequests(data);
    } catch (error) {
      toast.error("Failed to load membership requests");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (req: any) => {
    const result = await Swal.fire({
      title: "Approve Membership?",
      text: `Grant ${req.plan.name} to ${req.user.name}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#16a34a",
      confirmButtonText: "Yes, Approve"
    });

    if (result.isConfirmed) {
      try {
        await membershipRequests.approve(req.id);
        Swal.fire("Approved!", "User membership has been updated.", "success");
        setRequests(prev => prev.filter(r => r.id !== req.id));
      } catch (error) {
        toast.error("Approval failed");
      }
    }
  };

  const handleReject = async (id: number) => {
    const result = await Swal.fire({
      title: "Reject Request?",
      text: "This request will be removed.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "Yes, Reject"
    });

    if (result.isConfirmed) {
      try {
        await membershipRequests.reject(id);
        Swal.fire("Rejected", "Request has been removed.", "success");
        setRequests(prev => prev.filter(r => r.id !== id));
      } catch (error) {
        toast.error("Rejection failed");
      }
    }
  };

  if (loading) {
    return (
      <DashboardLayout role="admin">
        <div className="flex h-[80vh] items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="admin">
      <div className="mb-8">
        <h2 className="font-heading text-2xl font-bold text-secondary mb-2 flex items-center gap-2">
          <CreditCard className="w-6 h-6 text-primary" />
          Membership Requests
        </h2>
        <p className="text-muted-foreground">Approve new subscriptions or plan upgrades.</p>
      </div>

      <Card className="shadow-elegant border-none">
        <CardHeader>
          <CardTitle>Pending Queue ({requests.length})</CardTitle>
          <CardDescription>Review requests carefully before approving.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-md border border-border/50">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead className="font-bold text-slate-700">Student</TableHead>
                  <TableHead className="font-bold text-slate-700">Requested Plan</TableHead>
                  <TableHead className="font-bold text-slate-700">Type</TableHead>
                  <TableHead className="font-bold text-slate-700">Date</TableHead>
                  <TableHead className="text-right font-bold text-slate-700 pr-6">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map((req) => (
                  <TableRow key={req.id} className="hover:bg-muted/30">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs border border-slate-200">
                          <User className="w-4 h-4"/>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-medium text-secondary">{req.user.name}</span>
                          <span className="text-xs text-muted-foreground">{req.user.email}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-bold text-primary">{req.plan.name}</span>
                        <span className="text-xs text-muted-foreground">₹{req.plan.price} for {req.plan.durationDays} days</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${
                        req.requestType === 'UPGRADE' ? 'bg-purple-100 text-purple-700' : 
                        req.requestType === 'RENEW' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                      }`}>
                        {req.requestType}
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {new Date(req.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <div className="flex justify-end gap-2">
                        <Button 
                          size="sm" 
                          className="bg-green-600 hover:bg-green-700 text-white h-8"
                          onClick={() => handleApprove(req)}
                        >
                          <CheckCircle className="w-4 h-4 mr-1.5"/> Approve
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="text-destructive border-destructive hover:bg-destructive/10 h-8"
                          onClick={() => handleReject(req.id)}
                        >
                          <XCircle className="w-4 h-4 mr-1.5"/> Reject
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {requests.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                      <div className="flex flex-col items-center gap-2 opacity-60">
                        <CheckCircle className="w-10 h-10 text-green-500" />
                        <p>No pending membership requests.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
};

export default AdminMembershipRequests;