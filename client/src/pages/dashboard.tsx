import { useQuery } from "@tanstack/react-query";
import TopNav from "@/components/layout/top-nav";
import StatsCard from "@/components/dashboard/stats-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  CreditCard, 
  Clock, 
  CalendarX,
  PlayCircle,
  FileText,
  CalendarCheck,
  Settings,
  Shield,
  Heart,
  Home,
  UserPlus,
  CheckCircle,
  AlertTriangle,
  FileBarChart,
  ArrowRight,
  Info
} from "lucide-react";

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: payrollPeriods } = useQuery({
    queryKey: ["/api/payroll-periods"],
  });

  const recentActivities = [
    {
      id: 1,
      type: "employee_added",
      icon: UserPlus,
      iconColor: "bg-blue-100 text-blue-600",
      message: "New employee Juan Dela Cruz added to IT Department",
      time: "2 hours ago"
    },
    {
      id: 2,
      type: "overtime_approved",
      icon: CheckCircle,
      iconColor: "bg-green-100 text-green-600",
      message: "Overtime approved for Anna Reyes (8 hours)",
      time: "4 hours ago"
    },
    {
      id: 3,
      type: "leave_request",
      icon: AlertTriangle,
      iconColor: "bg-yellow-100 text-yellow-600",
      message: "Leave request from Carlos Miguel requires approval",
      time: "6 hours ago"
    },
    {
      id: 4,
      type: "report_generated",
      icon: FileBarChart,
      iconColor: "bg-purple-100 text-purple-600",
      message: "Payroll report generated for December 2023",
      time: "Yesterday"
    }
  ];

  const quickActions = [
    {
      name: "Process Payroll",
      description: "Run current cutoff",
      icon: PlayCircle,
      color: "bg-blue-50 border-blue-200 hover:bg-blue-100 text-blue-600"
    },
    {
      name: "Generate Reports", 
      description: "Export payroll data",
      icon: FileText,
      color: "bg-green-50 border-green-200 hover:bg-green-100 text-green-600"
    },
    {
      name: "Manage Leaves",
      description: "Review requests",
      icon: CalendarCheck,
      color: "bg-yellow-50 border-yellow-200 hover:bg-yellow-100 text-yellow-600"
    },
    {
      name: "Update Rates",
      description: "Government tables",
      icon: Settings,
      color: "bg-purple-50 border-purple-200 hover:bg-purple-100 text-purple-600"
    }
  ];

  const governmentTables = [
    {
      name: "SSS Contribution Table",
      lastUpdated: "Jan 1, 2024",
      status: "current",
      icon: Shield,
      statusColor: "bg-green-100 text-green-800",
      bgColor: "bg-green-50 border-green-200"
    },
    {
      name: "PhilHealth Table",
      lastUpdated: "Jan 1, 2024", 
      status: "current",
      icon: Heart,
      statusColor: "bg-green-100 text-green-800",
      bgColor: "bg-green-50 border-green-200"
    },
    {
      name: "Pag-IBIG Table",
      lastUpdated: "Dec 15, 2023",
      status: "update_available",
      icon: Home,
      statusColor: "bg-yellow-100 text-yellow-800",
      bgColor: "bg-yellow-50 border-yellow-200"
    }
  ];

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <TopNav title="Dashboard" description="Overview of payroll system" />
      
      <div className="flex-1 p-6 overflow-auto">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Employees"
            value={stats?.totalEmployees || 0}
            change={{
              value: "+12% from last month",
              type: "increase"
            }}
            icon={Users}
            iconColor="bg-blue-100 text-blue-600"
          />
          <StatsCard
            title="This Month's Payroll"
            value={`₱${((stats?.monthlyPayroll || 0) / 1000000).toFixed(1)}M`}
            change={{
              value: "+5.2% vs last month",
              type: "increase"
            }}
            icon={CreditCard}
            iconColor="bg-green-100 text-green-600"
          />
          <StatsCard
            title="Pending OT Approvals"
            value={stats?.pendingOTApprovals || 0}
            change={{
              value: "Requires attention",
              type: "neutral"
            }}
            icon={Clock}
            iconColor="bg-yellow-100 text-yellow-600"
          />
          <StatsCard
            title="Active Leave Requests"
            value={stats?.pendingLeaveRequests || 0}
            change={{
              value: "This week",
              type: "neutral"
            }}
            icon={CalendarX}
            iconColor="bg-purple-100 text-purple-600"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Payroll Schedule */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-lg font-semibold">Payroll Schedule</CardTitle>
              <Button variant="ghost" size="sm" className="text-primary">
                View All
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {payrollPeriods?.slice(0, 3).map((period: any) => (
                <div key={period.id} className={`flex items-center justify-between p-4 rounded-lg border ${
                  period.status === 'processing' 
                    ? 'bg-blue-50 border-blue-200' 
                    : period.status === 'completed'
                    ? 'bg-green-50 border-green-200'
                    : 'bg-gray-50 border-gray-200'
                }`}>
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      period.status === 'processing'
                        ? 'bg-blue-600'
                        : period.status === 'completed'
                        ? 'bg-green-600'
                        : 'bg-gray-400'
                    }`}></div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {period.cutoffType === 'first' ? '1st' : '2nd'} Cutoff - {new Date(0, period.month - 1).toLocaleString('default', { month: 'long' })} {period.year}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {period.startDate} - {period.endDate}
                      </p>
                    </div>
                  </div>
                  <Badge variant={
                    period.status === 'processing' ? 'default' :
                    period.status === 'completed' ? 'secondary' : 'outline'
                  }>
                    {period.status === 'processing' ? 'Processing' :
                     period.status === 'completed' ? 'Completed' : 'Pending'}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Recent Activities */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-lg font-semibold">Recent Activities</CardTitle>
              <Button variant="ghost" size="sm" className="text-primary">
                View All
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentActivities.map((activity) => {
                const Icon = activity.icon;
                return (
                  <div key={activity.id} className="flex items-start space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${activity.iconColor}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-foreground">{activity.message}</p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions and Government Tables */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <Button
                      key={action.name}
                      variant="ghost"
                      className={`p-4 h-auto flex flex-col items-center text-center border transition-all ${action.color}`}
                    >
                      <Icon className="h-8 w-8 mb-2" />
                      <p className="text-sm font-medium">{action.name}</p>
                      <p className="text-xs opacity-75 mt-1">{action.description}</p>
                    </Button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Government Tables */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-lg font-semibold">Government Contribution Tables</CardTitle>
              <Button variant="ghost" size="sm" className="text-primary">
                Update Tables
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {governmentTables.map((table) => {
                const Icon = table.icon;
                return (
                  <div key={table.name} className={`flex items-center justify-between p-4 rounded-lg border ${table.bgColor}`}>
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-current rounded-lg flex items-center justify-center text-white">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{table.name}</p>
                        <p className="text-xs text-muted-foreground">Last updated: {table.lastUpdated}</p>
                      </div>
                    </div>
                    <Badge className={table.statusColor}>
                      {table.status === 'current' ? 'Current' : 'Update Available'}
                    </Badge>
                  </div>
                );
              })}
              
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center space-x-2 text-sm text-blue-800">
                  <Info className="h-4 w-4" />
                  <p>Government contribution rates are automatically calculated based on gross income. Update tables when new rates are published.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
