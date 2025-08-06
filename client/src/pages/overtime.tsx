import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import TopNav from "@/components/layout/top-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Clock, Check, X, Plus, Search, User, AlertCircle, Calendar } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";

const dailyAssignmentSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  positionId: z.string().min(1, "Position is required"),
  date: z.string().min(1, "Date is required"),
  hoursWorked: z.number().min(0).max(24, "Hours worked must be between 0 and 24"),
  overtimeHours: z.number().min(0).max(16, "Overtime hours must be between 0 and 16"),
});

type DailyAssignmentFormData = z.infer<typeof dailyAssignmentSchema>;

export default function Overtime() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // For demo purposes, we'll simulate overtime requests from daily assignments
  const { data: employees } = useQuery({
    queryKey: ["/api/employees"],
  });

  const { data: positions } = useQuery({
    queryKey: ["/api/positions"],
  });

  // In a real app, this would be a dedicated overtime requests endpoint
  const overtimeRequests = [
    {
      id: "1",
      employeeId: "emp-1",
      employeeName: "Juan Santos",
      date: "2024-01-15",
      regularHours: 8,
      overtimeHours: 4,
      status: "pending",
      reason: "Project deadline completion",
      requestedAt: "2024-01-15T18:00:00Z"
    },
    {
      id: "2", 
      employeeId: "emp-2",
      employeeName: "Maria Rodriguez",
      date: "2024-01-14",
      regularHours: 8,
      overtimeHours: 2,
      status: "approved",
      reason: "Emergency client support",
      requestedAt: "2024-01-14T17:00:00Z"
    },
    {
      id: "3",
      employeeId: "emp-3", 
      employeeName: "Anna Cruz",
      date: "2024-01-13",
      regularHours: 8,
      overtimeHours: 6,
      status: "rejected",
      reason: "Inventory reconciliation",
      requestedAt: "2024-01-13T16:00:00Z"
    }
  ];

  const form = useForm<DailyAssignmentFormData>({
    resolver: zodResolver(dailyAssignmentSchema),
    defaultValues: {
      employeeId: "",
      positionId: "",
      date: "",
      hoursWorked: 8,
      overtimeHours: 0,
    },
  });

  const createDailyAssignmentMutation = useMutation({
    mutationFn: async (data: DailyAssignmentFormData) => {
      const response = await apiRequest("POST", "/api/daily-assignments", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Daily assignment created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/daily-assignments"] });
      setIsAddDialogOpen(false);
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create daily assignment",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: DailyAssignmentFormData) => {
    createDailyAssignmentMutation.mutate(data);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleOvertimeAction = (requestId: string, action: "approve" | "reject") => {
    // In a real app, this would call an API endpoint
    toast({
      title: "Success",
      description: `Overtime request ${action}d successfully`,
    });
  };

  const filteredRequests = overtimeRequests.filter((request) => {
    const matchesSearch = request.employeeName?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = !statusFilter || request.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const pendingCount = overtimeRequests.filter(req => req.status === "pending").length;
  const approvedCount = overtimeRequests.filter(req => req.status === "approved").length;
  const rejectedCount = overtimeRequests.filter(req => req.status === "rejected").length;

  return (
    <div className="flex-1 flex flex-col">
      <TopNav title="Overtime Approvals" description="Manage employee overtime requests and approvals" />
      
      <div className="flex-1 p-6 overflow-auto">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Clock className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Total Requests</p>
                  <p className="text-2xl font-bold">{overtimeRequests.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <AlertCircle className="h-8 w-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Pending</p>
                  <p className="text-2xl font-bold">{pendingCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Check className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Approved</p>
                  <p className="text-2xl font-bold">{approvedCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <X className="h-8 w-8 text-red-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Rejected</p>
                  <p className="text-2xl font-bold">{rejectedCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Overtime Requests */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold">Overtime Requests</CardTitle>
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Daily Assignment
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>New Daily Assignment</DialogTitle>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="employeeId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Employee</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select Employee" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {employees?.map((emp: any) => (
                                  <SelectItem key={emp.id} value={emp.id}>
                                    {emp.firstName} {emp.lastName} ({emp.employeeId})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="positionId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Position</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select Position" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {positions?.map((pos: any) => (
                                  <SelectItem key={pos.id} value={pos.id}>
                                    {pos.name} - ₱{parseFloat(pos.baseRate).toLocaleString()}/{pos.salaryType}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="date"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Date</FormLabel>
                            <FormControl>
                              <Input type="date" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="hoursWorked"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Regular Hours</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  step="0.5"
                                  min="0"
                                  max="24"
                                  {...field}
                                  onChange={(e) => field.onChange(Number(e.target.value))}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="overtimeHours"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Overtime Hours</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  step="0.5"
                                  min="0"
                                  max="16"
                                  {...field}
                                  onChange={(e) => field.onChange(Number(e.target.value))}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="flex justify-end space-x-2">
                        <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={createDailyAssignmentMutation.isPending}>
                          {createDailyAssignmentMutation.isPending ? "Creating..." : "Create Assignment"}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search by employee name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>

          <CardContent>
            <div className="space-y-4">
              {filteredRequests.map((request) => (
                <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                      <User className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{request.employeeName}</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(request.date), "MMM dd, yyyy")}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Regular: {request.regularHours}h | Overtime: {request.overtimeHours}h
                      </p>
                      {request.reason && (
                        <p className="text-sm text-muted-foreground mt-1">Reason: {request.reason}</p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        Requested: {format(new Date(request.requestedAt), "MMM dd, yyyy 'at' h:mm a")}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Badge className={getStatusColor(request.status)}>
                      {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                    </Badge>
                    
                    {request.status === "pending" && (
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          onClick={() => handleOvertimeAction(request.id, "approve")}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleOvertimeAction(request.id, "reject")}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {filteredRequests.length === 0 && (
              <div className="text-center py-12">
                <div className="text-muted-foreground">
                  <Clock className="mx-auto h-12 w-12 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No overtime requests found</h3>
                  <p className="text-sm">No overtime requests match your current filters.</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
