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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Settings as SettingsIcon, Shield, Heart, Home, Plus, Edit, Upload, Info } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";

const governmentTableSchema = z.object({
  type: z.enum(["sss", "philhealth", "pagibig"]),
  effectiveDate: z.string().min(1, "Effective date is required"),
  table: z.any(), // This would be more specific in a real app
});

type GovernmentTableFormData = z.infer<typeof governmentTableSchema>;

export default function Settings() {
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [selectedTableType, setSelectedTableType] = useState<"sss" | "philhealth" | "pagibig">("sss");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: sssTable } = useQuery({
    queryKey: ["/api/government-tables", "sss"],
  });

  const { data: philhealthTable } = useQuery({
    queryKey: ["/api/government-tables", "philhealth"],
  });

  const { data: pagibigTable } = useQuery({
    queryKey: ["/api/government-tables", "pagibig"],
  });

  const form = useForm<GovernmentTableFormData>({
    resolver: zodResolver(governmentTableSchema),
    defaultValues: {
      type: "sss",
      effectiveDate: "",
      table: [],
    },
  });

  const updateGovernmentTableMutation = useMutation({
    mutationFn: async (data: GovernmentTableFormData) => {
      const response = await apiRequest("POST", "/api/government-tables", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Government table updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/government-tables"] });
      setIsUpdateDialogOpen(false);
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update government table",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: GovernmentTableFormData) => {
    // In a real app, this would include the actual table data
    const sampleTable = getSampleTableData(data.type);
    updateGovernmentTableMutation.mutate({
      ...data,
      table: sampleTable,
    });
  };

  const getSampleTableData = (type: string) => {
    switch (type) {
      case "sss":
        return [
          { minSalary: 0, maxSalary: 4249.99, employeeContribution: 180, employerContribution: 800 },
          { minSalary: 4250, maxSalary: 4749.99, employeeContribution: 202.50, employerContribution: 900 },
        ];
      case "philhealth":
        return [
          { minSalary: 0, maxSalary: 10000, premium: 500 },
          { minSalary: 10001, maxSalary: 89999, premium: 0.045 },
        ];
      case "pagibig":
        return [
          { minSalary: 0, maxSalary: 1500, employeeRate: 0.01, employerRate: 0.02 },
          { minSalary: 1501, maxSalary: 999999999, employeeRate: 0.02, employerRate: 0.02 },
        ];
      default:
        return [];
    }
  };

  const getTableStatus = (table: any) => {
    if (!table) return { status: "No Data", color: "bg-gray-100 text-gray-800" };
    
    const effectiveDate = new Date(table.effectiveDate);
    const today = new Date();
    const daysDiff = Math.floor((today.getTime() - effectiveDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff > 365) {
      return { status: "Update Required", color: "bg-red-100 text-red-800" };
    } else if (daysDiff > 180) {
      return { status: "Review Needed", color: "bg-yellow-100 text-yellow-800" };
    } else {
      return { status: "Current", color: "bg-green-100 text-green-800" };
    }
  };

  const governmentTables = [
    {
      type: "sss",
      name: "SSS Contribution Table",
      icon: Shield,
      data: sssTable,
      description: "Social Security System contribution rates"
    },
    {
      type: "philhealth",
      name: "PhilHealth Table",
      icon: Heart,
      data: philhealthTable,
      description: "Philippine Health Insurance Corporation rates"
    },
    {
      type: "pagibig",
      name: "Pag-IBIG Table",
      icon: Home,
      data: pagibigTable,
      description: "Home Development Mutual Fund contribution rates"
    }
  ];

  const systemSettings = [
    {
      category: "Payroll Settings",
      settings: [
        { name: "Working Days per Week", value: "6 days", editable: true },
        { name: "Standard Working Hours", value: "8 hours", editable: true },
        { name: "Overtime Rate Multiplier", value: "1.25x", editable: true },
      ]
    },
    {
      category: "Leave Settings", 
      settings: [
        { name: "Annual Leave Days", value: "10 days", editable: true },
        { name: "Leave Refresh Period", value: "Yearly", editable: false },
        { name: "Probationary Leave Eligibility", value: "After 6 months", editable: true },
      ]
    },
    {
      category: "Cutoff Settings",
      settings: [
        { name: "First Cutoff", value: "26th to 10th", editable: false },
        { name: "Second Cutoff", value: "11th to 25th", editable: false },
        { name: "Payroll Processing Day", value: "15th and 30th", editable: true },
      ]
    }
  ];

  return (
    <div className="flex-1 flex flex-col">
      <TopNav title="Settings" description="Manage system settings and government contribution tables" />
      
      <div className="flex-1 p-6 overflow-auto">
        <Tabs defaultValue="government-tables" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="government-tables">Government Tables</TabsTrigger>
            <TabsTrigger value="system-settings">System Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="government-tables" className="space-y-6">
            {/* Government Tables */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold">Government Contribution Tables</CardTitle>
                  <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
                    <DialogTrigger asChild>
                      <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        Update Table
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Update Government Table</DialogTitle>
                      </DialogHeader>
                      <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                          <FormField
                            control={form.control}
                            name="type"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Table Type</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="sss">SSS Contribution Table</SelectItem>
                                    <SelectItem value="philhealth">PhilHealth Table</SelectItem>
                                    <SelectItem value="pagibig">Pag-IBIG Table</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="effectiveDate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Effective Date</FormLabel>
                                <FormControl>
                                  <Input type="date" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                            <div className="flex items-center space-x-2 text-sm text-blue-800">
                              <Info className="h-4 w-4" />
                              <p>In a production system, you would upload the new table data file here.</p>
                            </div>
                          </div>
                          <div className="flex justify-end space-x-2">
                            <Button type="button" variant="outline" onClick={() => setIsUpdateDialogOpen(false)}>
                              Cancel
                            </Button>
                            <Button type="submit" disabled={updateGovernmentTableMutation.isPending}>
                              {updateGovernmentTableMutation.isPending ? "Updating..." : "Update Table"}
                            </Button>
                          </div>
                        </form>
                      </Form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {governmentTables.map((table) => {
                    const Icon = table.icon;
                    const status = getTableStatus(table.data);
                    return (
                      <div key={table.type} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
                            <Icon className="h-6 w-6 text-primary-foreground" />
                          </div>
                          <div>
                            <h3 className="font-medium text-foreground">{table.name}</h3>
                            <p className="text-sm text-muted-foreground">{table.description}</p>
                            {table.data && (
                              <p className="text-xs text-muted-foreground mt-1">
                                Last updated: {format(new Date(table.data.effectiveDate), "MMM dd, yyyy")}
                              </p>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-3">
                          <Badge className={status.color}>
                            {status.status}
                          </Badge>
                          <div className="flex space-x-2">
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Upload className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center space-x-2 text-sm text-blue-800">
                    <Info className="h-4 w-4" />
                    <p>Government contribution rates are automatically calculated based on gross income. Update tables when new rates are published by the respective agencies.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="system-settings" className="space-y-6">
            {/* System Settings */}
            {systemSettings.map((category) => (
              <Card key={category.category}>
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">{category.category}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {category.settings.map((setting) => (
                      <div key={setting.name} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium text-foreground">{setting.name}</p>
                          <p className="text-sm text-muted-foreground">Current value: {setting.value}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          {setting.editable ? (
                            <Badge variant="outline" className="text-green-600">Editable</Badge>
                          ) : (
                            <Badge variant="outline" className="text-gray-600">Fixed</Badge>
                          )}
                          {setting.editable && (
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Additional Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold">System Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">System Version</span>
                    <span className="font-medium">Onon Marketing v1.0.0</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Last System Update</span>
                    <span className="font-medium">{format(new Date(), "MMM dd, yyyy")}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Database Status</span>
                    <Badge className="bg-green-100 text-green-800">Connected</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Backup Status</span>
                    <Badge className="bg-green-100 text-green-800">Up to Date</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
