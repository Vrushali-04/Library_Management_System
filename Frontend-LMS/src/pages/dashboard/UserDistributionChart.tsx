import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Props Interface to accept Real Data
interface Props {
    issuedCount: number;
    availableCount: number;
}

const UserDistributionChart = ({ issuedCount, availableCount }: Props) => {
  
  // Prepare Real Data
  const data = [
    { name: "Available", value: availableCount, color: "#10b981" }, // Green
    { name: "Issued", value: issuedCount, color: "#A77B28" },     // Gold
  ];

  const total = issuedCount + availableCount;
  const issuedPercentage = total > 0 ? Math.round((issuedCount / total) * 100) : 0;

  return (
    <Card className="shadow-elegant border-none h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-xl font-heading text-secondary">Inventory Status</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[250px] w-full relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                 contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                 itemStyle={{ color: '#374151' }}
              />
            </PieChart>
          </ResponsiveContainer>
          
          {/* Center Text Overlay */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
             <p className="text-3xl font-bold text-secondary">{total}</p>
             <p className="text-xs text-muted-foreground">Total Books</p>
          </div>
        </div>

        {/* Custom Legend */}
        <div className="mt-4 flex justify-center gap-6 border-t border-border/50 pt-4">
          {data.map((item) => (
            <div key={item.name} className="flex flex-col items-center">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></span>
                <span className="text-xs text-muted-foreground font-medium">{item.name}</span>
              </div>
              <p className="text-lg font-bold text-secondary">
                {item.value}
              </p>
            </div>
          ))}
        </div>
        
        <div className="mt-4 text-center">
            <span className="text-xs text-muted-foreground">
                Currently <strong>{issuedPercentage}%</strong> of library inventory is in circulation.
            </span>
        </div>

      </CardContent>
    </Card>
  );
};

export default UserDistributionChart;