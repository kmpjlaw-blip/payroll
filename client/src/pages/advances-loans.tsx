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
import { Textarea } from "@/components/ui/textarea";
import { DollarSign, Plus, Search, User, CreditCard, Banknote, AlertCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";

const advanceSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  amount: z.number().min(1, "Amount must be greater than 0"),
  type: z.enum(["cash_advance", "government_loan"]),
  description: z.string().optional(),
});

type AdvanceFormData = z.infer<typeof advanceSchema>;

export default function AdvancesLoans() {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: employees } = useQuery({
    queryKey: ["/api/employees"],
  });

  const { data: advances, isLoading } = useQuery({
    queryKey: ["/api/employees", selectedEmployee, "advances"],
    enabled: !!selectedEmployee,
  });

  const form = useForm<AdvanceFormData>({
    resolver: zodResolver(advanceSchema),
    defaultValues: {
      employeeId: "",
      amount: 0,
      type: "cash_advance",
      description: "",
    },
  });

  const createAdvanceMutation = useMutation({
    mutationFn: async (data: AdvanceFormData) => {
      const response = await apiRequest("POST", "/api/advances", {
        ...data,
        balance: data.amount, // Initial balance equals the amount
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Advance/loan record created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/employees", selectedEmployee, "advances"] });
      setIsAddDialogOpen(false);
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create advance/loan record",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AdvanceFormData) => {
    createAdvanceMutation.mutate(data);
  };

  const getTypeColor = (type: string) => {
    return type === "cash_advance" ? "bg-blue-100 text-blue-800" : "bg-orange-100 text-orange-800";
  };

  const getTypeIcon = (type: string) => {
    return type === "cash_advance" ? Banknote : CreditCard;
  };

  const filteredEmployees = employees?.filter((emp: any) => {
    return emp.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
           emp.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
           emp.employeeId?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Calculate summary stats for selected employee
  const totalCashAdvances = advances?.filter((adv: any) => adv.type === "cash_advance")
    .reduce((sum: number, adv: any) => sum + parseFloat(adv.balance), 0) || 0;
  
  const totalGovernmentLoans = advances?.filter((adv: any) => adv.type === "government_loan")
    .reduce((sum: number, adv: any) => sum + parseFloat(adv.balance), 0) || 0;

  const filteredAdvances = advances?.filter((advance: any) => {
    const matchesType = !typeFilter || advance.type === typeFilter;
    return matchesType;
  });

  return (
    <div className="flex-1 flex flex-col">
      <TopNav title="Advances & Loans" description="Manage employee cash advances and government loans" />
      
      <div className="flex-1 p-6 overflow-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Employee Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Select Employee</CardTitle>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search employees..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredEmployees?.map((employee: any) => (
                  <div
                    key={employee.id}
                    className={`p-3 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors ${
                      selectedEmployee === employee.id ? "border-primary bg-primary/5" : ""
                    }`}
                    onClick={() => setSelectedEmployee(employee.id)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                        <span className="text-primary-foreground text-xs font-medium">
                          {employee.firstName.charAt(0)}{employee.lastName.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium">{employee.firstName} {employee.lastName}</p>
                        <p className="text-xs text-muted-foreground">{employee.employeeId}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Advances/Loans Management */}
          <div className="lg:col-span-2">
            {selectedEmployee ? (
              <>
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center">
                        <DollarSign className="h-8 w-8 text-blue-600" />
                        <div className="ml-4">
                          <p className="text-sm font-medium text-muted-foreground">Total Outstanding</p>
                          <p className="text-2xl font-bold">₱{(totalCashAdvances + totalGovernmentLoans).toLocaleString()}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center">
                        <Banknote className="h-8 w-8 text-green-600" />
                        <div className="ml-4">
                          <p className="text-sm font-medium text-muted-foreground">Cash Advances</p>
                          <p className="text-2xl font-bold">₱{totalCashAdvances.toLocaleString()}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center">
                        <CreditCard className="h-8 w-8 text-orange-600" />
                        <div className="ml-4">
                          <p className="text-sm font-medium text-muted-foreground">Gov't Loans</p>
                          <p className="text-2xl font-bold">₱{totalGovernmentLoans.toLocaleString()}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Advances/Loans List */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg font-semibold">Advances & Loans</CardTitle>
                      <div className="flex space-x-3">
                        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                          <DialogTrigger asChild>
                            <Button>
                              <Plus className="h-4 w-4 mr-2" />
                              Add Record
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>New Advance/Loan Record</DialogTitle>
                            </DialogHeader>
                            <Form {...form}>
                              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                <FormField
                                  control={form.control}
                                  name="employeeId"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>Employee</FormLabel>
                                      <Select onValueChange={field.onChange} defaultValue={selectedEmployee}>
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
                                  name="type"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>Type</FormLabel>
                                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                          <SelectTrigger>
                                            <SelectValue />
                                          </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                          <SelectItem value="cash_advance">Cash Advance</SelectItem>
                                          <SelectItem value="government_loan">Government Loan</SelectItem>
                                        </SelectContent>
                                      </Select>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                <FormField
                                  control={form.control}
                                  name="amount"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>Amount (₱)</FormLabel>
                                      <FormControl>
                                        <Input
                                          type="number"
                                          step="0.01"
                                          min="0"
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
                                  name="description"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>Description (Optional)</FormLabel>
                                      <FormControl>
                                        <Textarea {...field} />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                <div className="flex justify-end space-x-2">
                                  <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                                    Cancel
                                  </Button>
                                  <Button type="submit" disabled={createAdvanceMutation.isPending}>
                                    {createAdvanceMutation.isPending ? "Creating..." : "Create Record"}
                                  </Button>
                                </div>
                              </form>
                            </Form>
                          </DialogContent>
                        </Dialog>
                        <Select value={typeFilter} onValueChange={setTypeFilter}>
                          <SelectTrigger className="w-48">
                            <SelectValue placeholder="All Types" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="">All Types</SelectItem>
                            <SelectItem value="cash_advance">Cash Advance</SelectItem>
                            <SelectItem value="government_loan">Government Loan</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent>
                    <div className="space-y-4">
                      {filteredAdvances?.map((advance: any) => {
                        const TypeIcon = getTypeIcon(advance.type);
                        return (
                          <div key={advance.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50">
                            <div className="flex items-center space-x-4">
                              <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                                <TypeIcon className="h-5 w-5 text-muted-foreground" />
                              </div>
                              <div>
                                <div className="flex items-center space-x-2">
                                  <Badge className={getTypeColor(advance.type)}>
                                    {advance.type === "cash_advance" ? "Cash Advance" : "Government Loan"}
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground mt-1">
                                  Created: {format(new Date(advance.createdAt), "MMM dd, yyyy")}
                                </p>
                                {advance.description && (
                                  <p className="text-sm text-muted-foreground">
                                    Description: {advance.description}
                                  </p>
                                )}
                              </div>
                            </div>
                            
                            <div className="text-right">
                              <p className="text-lg font-semibold">₱{parseFloat(advance.amount).toLocaleString()}</p>
                              <p className="text-sm text-muted-foreground">
                                Balance: ₱{parseFloat(advance.balance).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {filteredAdvances?.length === 0 && (
                      <div className="text-center py-12">
                        <div className="text-muted-foreground">
                          <DollarSign className="mx-auto h-12 w-12 mb-4" />
                          <h3 className="text-lg font-semibold mb-2">No advances or loans found</h3>
                          <p className="text-sm">This employee has no advance or loan records.</p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card>
                <CardContent className="p-12">
                  <div className="text-center text-muted-foreground">
                    <User className="mx-auto h-12 w-12 mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Select an Employee</h3>
                    <p className="text-sm">Choose an employee from the list to view their advances and loans.</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
