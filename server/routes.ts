import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertDepartmentSchema, 
  insertPositionSchema, 
  insertEmployeeSchema,
  insertDailyAssignmentSchema,
  insertLeaveRequestSchema,
  insertAdvanceSchema,
  insertGovernmentTableSchema,
  insertPayrollPeriodSchema
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Dashboard stats
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const employees = await storage.getEmployees();
      const leaveRequests = await storage.getLeaveRequests();
      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();
      
      const activeEmployees = employees.filter(emp => emp.status === "active");
      const pendingLeaveRequests = leaveRequests.filter(lr => lr.status === "pending");
      
      // Calculate estimated monthly payroll
      let totalMonthlyPayroll = 0;
      for (const emp of activeEmployees) {
        const position = await storage.getPosition(emp.primaryPositionId!);
        if (position) {
          if (position.salaryType === "monthly") {
            totalMonthlyPayroll += parseFloat(position.baseRate);
          } else {
            // Daily rate * 22 working days average
            totalMonthlyPayroll += parseFloat(position.baseRate) * 22;
          }
        }
        
        // Add allowances
        if (emp.allowances) {
          totalMonthlyPayroll += Object.values(emp.allowances).reduce((sum, val) => sum + (val || 0), 0);
        }
      }
      
      res.json({
        totalEmployees: employees.length,
        activeEmployees: activeEmployees.length,
        monthlyPayroll: totalMonthlyPayroll,
        pendingOTApprovals: Math.floor(Math.random() * 20), // This would come from daily assignments with pending overtime
        pendingLeaveRequests: pendingLeaveRequests.length,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  // Department routes
  app.get("/api/departments", async (req, res) => {
    try {
      const departments = await storage.getDepartments();
      res.json(departments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch departments" });
    }
  });

  app.post("/api/departments", async (req, res) => {
    try {
      const data = insertDepartmentSchema.parse(req.body);
      const department = await storage.createDepartment(data);
      res.status(201).json(department);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create department" });
      }
    }
  });

  // Position routes
  app.get("/api/positions", async (req, res) => {
    try {
      const { departmentId } = req.query;
      let positions;
      
      if (departmentId && typeof departmentId === "string") {
        positions = await storage.getPositionsByDepartment(departmentId);
      } else {
        positions = await storage.getPositions();
      }
      
      res.json(positions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch positions" });
    }
  });

  app.post("/api/positions", async (req, res) => {
    try {
      const data = insertPositionSchema.parse(req.body);
      const position = await storage.createPosition(data);
      res.status(201).json(position);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create position" });
      }
    }
  });

  // Employee routes
  app.get("/api/employees", async (req, res) => {
    try {
      const { departmentId, search } = req.query;
      let employees = await storage.getEmployees();
      
      if (departmentId && typeof departmentId === "string") {
        employees = employees.filter(emp => emp.departmentId === departmentId);
      }
      
      if (search && typeof search === "string") {
        const searchLower = search.toLowerCase();
        employees = employees.filter(emp => 
          emp.firstName.toLowerCase().includes(searchLower) ||
          emp.lastName.toLowerCase().includes(searchLower) ||
          emp.employeeId.toLowerCase().includes(searchLower)
        );
      }
      
      // Enrich with department and position data
      const enrichedEmployees = await Promise.all(employees.map(async (emp) => {
        const department = emp.departmentId ? await storage.getDepartment(emp.departmentId) : null;
        const position = emp.primaryPositionId ? await storage.getPosition(emp.primaryPositionId) : null;
        
        return {
          ...emp,
          department: department?.name || '',
          position: position?.name || '',
          salaryType: position?.salaryType || 'monthly',
          baseRate: position?.baseRate || '0'
        };
      }));
      
      res.json(enrichedEmployees);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch employees" });
    }
  });

  app.get("/api/employees/:id", async (req, res) => {
    try {
      const employee = await storage.getEmployee(req.params.id);
      if (!employee) {
        return res.status(404).json({ error: "Employee not found" });
      }
      
      const department = employee.departmentId ? await storage.getDepartment(employee.departmentId) : null;
      const position = employee.primaryPositionId ? await storage.getPosition(employee.primaryPositionId) : null;
      
      res.json({
        ...employee,
        department,
        position
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch employee" });
    }
  });

  app.post("/api/employees", async (req, res) => {
    try {
      const data = insertEmployeeSchema.parse(req.body);
      const employee = await storage.createEmployee(data);
      res.status(201).json(employee);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create employee" });
      }
    }
  });

  app.put("/api/employees/:id", async (req, res) => {
    try {
      const data = insertEmployeeSchema.partial().parse(req.body);
      const employee = await storage.updateEmployee(req.params.id, data);
      if (!employee) {
        return res.status(404).json({ error: "Employee not found" });
      }
      res.json(employee);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to update employee" });
      }
    }
  });

  // Daily assignment routes
  app.get("/api/employees/:id/assignments", async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      const assignments = await storage.getDailyAssignments(
        req.params.id, 
        startDate as string, 
        endDate as string
      );
      res.json(assignments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch daily assignments" });
    }
  });

  app.post("/api/daily-assignments", async (req, res) => {
    try {
      const data = insertDailyAssignmentSchema.parse(req.body);
      const assignment = await storage.createDailyAssignment(data);
      res.status(201).json(assignment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create daily assignment" });
      }
    }
  });

  // Leave management routes
  app.get("/api/leave-requests", async (req, res) => {
    try {
      const { employeeId } = req.query;
      const requests = await storage.getLeaveRequests(employeeId as string);
      
      // Enrich with employee data
      const enrichedRequests = await Promise.all(requests.map(async (req) => {
        const employee = await storage.getEmployee(req.employeeId!);
        return {
          ...req,
          employeeName: employee ? `${employee.firstName} ${employee.lastName}` : 'Unknown'
        };
      }));
      
      res.json(enrichedRequests);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch leave requests" });
    }
  });

  app.post("/api/leave-requests", async (req, res) => {
    try {
      const data = insertLeaveRequestSchema.parse(req.body);
      const request = await storage.createLeaveRequest(data);
      res.status(201).json(request);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create leave request" });
      }
    }
  });

  app.put("/api/leave-requests/:id", async (req, res) => {
    try {
      const data = insertLeaveRequestSchema.partial().parse(req.body);
      const request = await storage.updateLeaveRequest(req.params.id, data);
      if (!request) {
        return res.status(404).json({ error: "Leave request not found" });
      }
      
      // If approved, update leave balance
      if (data.status === "approved") {
        const employee = await storage.getEmployee(request.employeeId!);
        if (employee) {
          const currentYear = new Date().getFullYear();
          const balance = await storage.getLeaveBalance(employee.id, currentYear);
          if (balance) {
            await storage.updateLeaveBalance(balance.id, {
              usedDays: balance.usedDays + request.days,
              remainingDays: balance.remainingDays - request.days
            });
          }
        }
      }
      
      res.json(request);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to update leave request" });
      }
    }
  });

  // Leave balance routes
  app.get("/api/employees/:id/leave-balance", async (req, res) => {
    try {
      const { year } = req.query;
      const currentYear = year ? parseInt(year as string) : new Date().getFullYear();
      const balance = await storage.getLeaveBalance(req.params.id, currentYear);
      res.json(balance);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch leave balance" });
    }
  });

  // Advance routes
  app.get("/api/employees/:id/advances", async (req, res) => {
    try {
      const advances = await storage.getAdvances(req.params.id);
      res.json(advances);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch advances" });
    }
  });

  app.post("/api/advances", async (req, res) => {
    try {
      const data = insertAdvanceSchema.parse(req.body);
      const advance = await storage.createAdvance(data);
      res.status(201).json(advance);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create advance" });
      }
    }
  });

  // Government table routes
  app.get("/api/government-tables/:type", async (req, res) => {
    try {
      const type = req.params.type as "sss" | "philhealth" | "pagibig";
      const table = await storage.getGovernmentTable(type);
      res.json(table);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch government table" });
    }
  });

  app.post("/api/government-tables", async (req, res) => {
    try {
      const data = insertGovernmentTableSchema.parse(req.body);
      const table = await storage.createGovernmentTable(data);
      res.status(201).json(table);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create government table" });
      }
    }
  });

  // Payroll routes
  app.get("/api/payroll-periods", async (req, res) => {
    try {
      const periods = await storage.getPayrollPeriods();
      res.json(periods);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch payroll periods" });
    }
  });

  app.post("/api/payroll-periods", async (req, res) => {
    try {
      const data = insertPayrollPeriodSchema.parse(req.body);
      const period = await storage.createPayrollPeriod(data);
      res.status(201).json(period);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create payroll period" });
      }
    }
  });

  app.get("/api/payroll-periods/:id/records", async (req, res) => {
    try {
      const records = await storage.getPayrollRecords(req.params.id);
      
      // Enrich with employee data
      const enrichedRecords = await Promise.all(records.map(async (record) => {
        const employee = await storage.getEmployee(record.employeeId!);
        return {
          ...record,
          employeeName: employee ? `${employee.firstName} ${employee.lastName}` : 'Unknown',
          employeeId: employee?.employeeId || ''
        };
      }));
      
      res.json(enrichedRecords);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch payroll records" });
    }
  });

  // Payroll processing endpoint
  app.post("/api/payroll-periods/:id/process", async (req, res) => {
    try {
      const periodId = req.params.id;
      
      // Update period status to processing
      await storage.updatePayrollPeriod(periodId, { status: "processing" });
      
      // In a real application, this would trigger payroll calculations
      // For now, we'll just update the status to completed
      setTimeout(async () => {
        await storage.updatePayrollPeriod(periodId, { status: "completed" });
      }, 2000);
      
      res.json({ message: "Payroll processing started" });
    } catch (error) {
      res.status(500).json({ error: "Failed to process payroll" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
