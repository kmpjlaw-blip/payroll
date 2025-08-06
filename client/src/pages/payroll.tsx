import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import TopNav from "@/components/layout/top-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Play, Calendar, Download, Eye } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Payroll() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: payrollPeriods, isLoading } = useQuery({
    queryKey: ["/api/payroll-periods"],
  });

  const processPayrollMutation = useMutation({
    mutationFn: async (periodId: string) => {
      const response = await apiRequest("POST", `/api/payroll-periods/${periodId}/process`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Payroll processing started",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/payroll-periods"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to process payroll",
        variant: "destructive",
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "processing":
        return "bg-blue-100 text-blue-800";
      case "pending":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getCutoffLabel = (cutoffType: string, month: number, year: number) => {
    const monthName = new Date(0, month - 1).toLocaleString('default', { month: 'long' });
    return `${cutoffType === 'first' ? '1st' : '2nd'} Cutoff - ${monthName} ${year}`;
  };

  const getCutoffDates = (cutoffType: string, month: number, year: number) => {
    if (cutoffType === 'first') {
      // 26th of previous month to 10th of current month
      const prevMonth = month === 1 ? 12 : month - 1;
      const prevYear = month === 1 ? year - 1 : year;
      return `${prevMonth.toString().padStart(2, '0')}/26/${prevYear} - ${month.toString().padStart(2, '0')}/10/${year}`;
    } else {
      // 11th to 25th of current month
      return `${month.toString().padStart(2, '0')}/11/${year} - ${month.toString().padStart(2, '0')}/25/${year}`;
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading payroll periods...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <TopNav title="Payroll Management" description="Manage bi-monthly payroll processing and records" />
      
      <div className="flex-1 p-6 overflow-auto">
        {/* Quick Actions */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button className="p-6 h-auto flex flex-col items-center text-center">
                <Play className="h-8 w-8 mb-2" />
                <span className="font-medium">Process Current Payroll</span>
                <span className="text-xs opacity-75 mt-1">Run payroll calculations</span>
              </Button>
              <Button variant="outline" className="p-6 h-auto flex flex-col items-center text-center">
                <Calendar className="h-8 w-8 mb-2" />
                <span className="font-medium">Create Pay Period</span>
                <span className="text-xs opacity-75 mt-1">Setup new cutoff period</span>
              </Button>
              <Button variant="outline" className="p-6 h-auto flex flex-col items-center text-center">
                <Download className="h-8 w-8 mb-2" />
                <span className="font-medium">Generate Reports</span>
                <span className="text-xs opacity-75 mt-1">Export payroll data</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Payroll Periods */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold">Payroll Periods</CardTitle>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Period
              </Button>
            </div>
          </CardHeader>

          <CardContent>
            <div className="space-y-4">
              {payrollPeriods?.map((period: any) => (
                <div 
                  key={period.id} 
                  className={`flex items-center justify-between p-4 rounded-lg border ${
                    period.status === 'processing' 
                      ? 'bg-blue-50 border-blue-200' 
                      : period.status === 'completed'
                      ? 'bg-green-50 border-green-200'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-3 h-3 rounded-full ${
                      period.status === 'processing'
                        ? 'bg-blue-600'
                        : period.status === 'completed'
                        ? 'bg-green-600'
                        : 'bg-gray-400'
                    }`}></div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {getCutoffLabel(period.cutoffType, period.month, period.year)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {getCutoffDates(period.cutoffType, period.month, period.year)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Badge className={getStatusColor(period.status)}>
                      {period.status === 'processing' ? 'Processing' :
                       period.status === 'completed' ? 'Completed' : 'Pending'}
                    </Badge>
                    
                    <div className="flex space-x-2">
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                      {period.status === 'pending' && (
                        <Button 
                          size="sm"
                          onClick={() => processPayrollMutation.mutate(period.id)}
                          disabled={processPayrollMutation.isPending}
                        >
                          <Play className="h-4 w-4 mr-1" />
                          Process
                        </Button>
                      )}
                      {period.status === 'completed' && (
                        <Button variant="outline" size="sm">
                          <Download className="h-4 w-4 mr-1" />
                          Export
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {payrollPeriods?.length === 0 && (
              <div className="text-center py-12">
                <div className="text-muted-foreground">
                  <Calendar className="mx-auto h-12 w-12 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No payroll periods found</h3>
                  <p className="text-sm">Create your first payroll period to get started.</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
