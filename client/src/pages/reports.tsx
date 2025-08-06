import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import TopNav from "@/components/layout/top-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { FileBarChart, Download, Calendar, Building, Users, FileText, FileSpreadsheet, Eye } from "lucide-react";
import { format, startOfMonth, endOfMonth } from "date-fns";

export default function Reports() {
  const [selectedPeriod, setSelectedPeriod] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), "yyyy-MM"));

  const { data: payrollPeriods } = useQuery({
    queryKey: ["/api/payroll-periods"],
  });

  const { data: departments } = useQuery({
    queryKey: ["/api/departments"],
  });

  const { data: employees } = useQuery({
    queryKey: ["/api/employees"],
  });

  const reportTypes = [
    {
      id: "payroll_summary",
      name: "Payroll Summary Report",
      description: "Complete payroll breakdown by cutoff period",
      icon: FileBarChart,
      formats: ["PDF", "Excel"],
      color: "bg-blue-50 border-blue-200"
    },
    {
      id: "employee_detailed",
      name: "Employee Detailed Report",
      description: "Individual employee payroll details",
      icon: Users,
      formats: ["PDF", "Excel"],
      color: "bg-green-50 border-green-200"
    },
    {
      id: "department_summary",
      name: "Department Summary Report",
      description: "Payroll summary grouped by department",
      icon: Building,
      formats: ["PDF", "Excel"],
      color: "bg-purple-50 border-purple-200"
    },
    {
      id: "government_deductions",
      name: "Government Deductions Report",
      description: "SSS, PhilHealth, and Pag-IBIG contributions",
      icon: FileText,
      formats: ["PDF", "Excel"],
      color: "bg-orange-50 border-orange-200"
    },
    {
      id: "advances_loans",
      name: "Advances & Loans Report",
      description: "Outstanding advances and loan balances",
      icon: FileSpreadsheet,
      formats: ["PDF", "Excel"],
      color: "bg-red-50 border-red-200"
    },
    {
      id: "leave_summary",
      name: "Leave Summary Report",
      description: "Employee leave balances and usage",
      icon: Calendar,
      formats: ["PDF", "Excel"],
      color: "bg-yellow-50 border-yellow-200"
    }
  ];

  const handleGenerateReport = (reportType: string, format: string) => {
    // In a real application, this would trigger the report generation API
    console.log(`Generating ${reportType} report in ${format} format`);
    
    // For demonstration, we'll show a success message
    // In reality, this would download the file or open it in a new tab
    alert(`Report generated successfully! ${reportType} report in ${format} format would be downloaded.`);
  };

  const getCutoffLabel = (period: any) => {
    const monthName = new Date(0, period.month - 1).toLocaleString('default', { month: 'long' });
    return `${period.cutoffType === 'first' ? '1st' : '2nd'} Cutoff - ${monthName} ${period.year}`;
  };

  const recentReports = [
    {
      id: 1,
      name: "Payroll Summary - 2nd Cutoff December 2023",
      type: "Payroll Summary",
      generatedAt: "2024-01-02T10:30:00Z",
      format: "PDF",
      size: "2.1 MB"
    },
    {
      id: 2,
      name: "Government Deductions - December 2023",
      type: "Government Deductions",
      generatedAt: "2024-01-02T09:15:00Z",
      format: "Excel",
      size: "1.8 MB"
    },
    {
      id: 3,
      name: "Department Summary - IT Department",
      type: "Department Summary",
      generatedAt: "2024-01-01T16:45:00Z",
      format: "PDF",
      size: "1.2 MB"
    }
  ];

  return (
    <div className="flex-1 flex flex-col">
      <TopNav title="Reports" description="Generate and download payroll reports" />
      
      <div className="flex-1 p-6 overflow-auto">
        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Report Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  Payroll Period
                </label>
                <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Period" />
                  </SelectTrigger>
                  <SelectContent>
                    {payrollPeriods?.map((period: any) => (
                      <SelectItem key={period.id} value={period.id}>
                        {getCutoffLabel(period)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  Department
                </label>
                <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Departments" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Departments</SelectItem>
                    {departments?.map((dept: any) => (
                      <SelectItem key={dept.id} value={dept.id}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  Month
                </label>
                <Input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Report Types */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Available Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {reportTypes.map((report) => {
                    const Icon = report.icon;
                    return (
                      <div key={report.id} className={`p-4 border rounded-lg ${report.color}`}>
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-3">
                            <div className="w-10 h-10 bg-current rounded-lg flex items-center justify-center text-white">
                              <Icon className="h-5 w-5" />
                            </div>
                            <div>
                              <h3 className="font-medium text-foreground">{report.name}</h3>
                              <p className="text-sm text-muted-foreground mt-1">{report.description}</p>
                              <div className="flex space-x-2 mt-2">
                                {report.formats.map((format) => (
                                  <Badge key={format} variant="outline" className="text-xs">
                                    {format}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                          <div className="flex space-x-1">
                            {report.formats.map((format) => (
                              <Button
                                key={format}
                                size="sm"
                                variant="outline"
                                onClick={() => handleGenerateReport(report.id, format)}
                              >
                                <Download className="h-4 w-4 mr-1" />
                                {format}
                              </Button>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Reports */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Recent Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentReports.map((report) => (
                    <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50">
                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                          <FileBarChart className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{report.name}</p>
                          <p className="text-sm text-muted-foreground">{report.type}</p>
                          <p className="text-xs text-muted-foreground">
                            Generated: {format(new Date(report.generatedAt), "MMM dd, yyyy 'at' h:mm a")}
                          </p>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {report.format}
                            </Badge>
                            <span className="text-xs text-muted-foreground">{report.size}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                {recentReports.length === 0 && (
                  <div className="text-center py-8">
                    <div className="text-muted-foreground">
                      <FileBarChart className="mx-auto h-12 w-12 mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No recent reports</h3>
                      <p className="text-sm">Generated reports will appear here.</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Report Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Total Employees</span>
                    <span className="font-medium">{employees?.length || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Active Departments</span>
                    <span className="font-medium">{departments?.length || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Payroll Periods</span>
                    <span className="font-medium">{payrollPeriods?.length || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Reports Generated</span>
                    <span className="font-medium">{recentReports.length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
