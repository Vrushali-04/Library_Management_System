import { useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

// Mock data representing Library Activity
const monthlyData = [
  { name: "Jan", issues: 45, returns: 30 },
  { name: "Feb", issues: 52, returns: 48 },
  { name: "Mar", issues: 80, returns: 60 }, // Exam season peak
  { name: "Apr", issues: 75, returns: 70 },
  { name: "May", issues: 30, returns: 75 }, // End of semester returns
  { name: "Jun", issues: 20, returns: 15 },
  { name: "Jul", issues: 25, returns: 20 },
  { name: "Aug", issues: 60, returns: 40 }, // New semester
  { name: "Sep", issues: 70, returns: 65 },
  { name: "Oct", issues: 55, returns: 50 },
  { name: "Nov", issues: 65, returns: 55 },
  { name: "Dec", issues: 40, returns: 60 },
];

const TrafficChart = () => {
  const [timeRange, setTimeRange] = useState<"Day" | "Month" | "Year">("Month");

  return (
    <Card className="shadow-elegant border-none h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-xl font-heading text-secondary">Borrowing Trends</CardTitle>
          <p className="text-sm text-muted-foreground">Issues vs Returns (2024)</p>
        </div>
        <div className="flex items-center gap-2">
           <Button size="icon" variant="outline" className="h-8 w-8">
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorIssues" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#A77B28" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#A77B28" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorReturns" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#6b7280', fontSize: 12 }} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#6b7280', fontSize: 12 }} 
              />
              <CartesianGrid vertical={false} stroke="#e5e7eb" strokeDasharray="4 4" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Area
                type="monotone"
                dataKey="issues"
                name="Books Issued"
                stroke="#A77B28" // Gold
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorIssues)"
              />
              <Area
                type="monotone"
                dataKey="returns"
                name="Books Returned"
                stroke="#10b981" // Green
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorReturns)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default TrafficChart;