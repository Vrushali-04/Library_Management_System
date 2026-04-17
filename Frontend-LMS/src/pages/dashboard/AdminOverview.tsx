import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Activity, Book, User, Calendar, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { members, loans } from "@/lib/api";
import { toast } from "sonner";

const AdminOverview = () => {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivity = async () => {
      try {
        // 1. Get all students
        const allUsers = await members.getAll();
        const students = allUsers.filter((u: any) => u.role === 'STUDENT');

        // 2. Fetch history for EACH student to build a master timeline
        // Note: In a production app, the backend should have a single /api/admin/activity endpoint.
        // We are doing this client-side aggregation as a workaround.
        const promises = students.map((s: any) => 
            loans.getMyHistory(s.id).then(history => 
                history.map((h: any) => ({ ...h, studentName: s.name }))
            )
        );

        const results = await Promise.all(promises);
        const allHistory = results.flat();

        // 3. Sort by Issue Date (Newest First)
        const sorted = allHistory.sort((a: any, b: any) => 
            new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime()
        ).slice(0, 20); // Keep top 20

        setActivities(sorted);

      } catch (error) {
        console.error(error);
        toast.error("Could not load activity feed");
      } finally {
        setLoading(false);
      }
    };

    fetchActivity();
  }, []);

  return (
    <DashboardLayout role="admin">
      <div className="mb-8">
        <h2 className="font-heading text-2xl font-bold text-secondary mb-2 flex items-center gap-2">
            <Activity className="w-6 h-6 text-primary"/>
            System Overview
        </h2>
        <p className="text-muted-foreground">Recent borrowing activity across the library.</p>
      </div>

      <Card className="shadow-elegant">
        <CardHeader>
            <CardTitle>Recent Activity Feed</CardTitle>
        </CardHeader>
        <CardContent>
            {loading ? (
                <div className="flex justify-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin text-primary"/>
                </div>
            ) : (
                <div className="space-y-6">
                    {activities.map((item, index) => (
                        <div key={index} className="flex gap-4 p-4 border rounded-lg bg-card hover:bg-muted/30 transition-colors">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                                item.active ? "bg-blue-100 text-blue-600" : "bg-green-100 text-green-600"
                            }`}>
                                <Book className="w-5 h-5"/>
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-start">
                                    <h4 className="font-bold text-secondary">{item.book.title}</h4>
                                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                                        <Calendar className="w-3 h-3"/>
                                        {item.issueDate}
                                    </span>
                                </div>
                                <p className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
                                    <User className="w-3 h-3"/>
                                    Borrowed by <span className="font-medium text-foreground">{item.studentName}</span>
                                </p>
                                <div className="mt-2">
                                    {item.active ? (
                                        <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full font-medium">
                                            Currently Issued
                                        </span>
                                    ) : (
                                        <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full font-medium">
                                            Returned on {item.returnDate}
                                        </span>
                                    )}
                                    {item.fine > 0 && (
                                        <span className="ml-2 text-xs px-2 py-1 bg-red-100 text-red-700 rounded-full font-medium">
                                            Fine: ₹{item.fine}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                    
                    {activities.length === 0 && (
                        <p className="text-center text-muted-foreground py-8">No recent activity found.</p>
                    )}
                </div>
            )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
};

export default AdminOverview;