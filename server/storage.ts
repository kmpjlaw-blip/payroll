import { randomUUID } from "crypto";
import type {
  User,
  InsertUser,
  Department,
  InsertDepartment,
  Position,
  InsertPosition,
  Employee,
  InsertEmployee,
  DailyAssignment,
  InsertDailyAssignment,
  LeaveBalance,
  InsertLeaveBalance,
  LeaveRequest,
  InsertLeaveRequest,
  Advance,
  InsertAdvance,
  GovernmentTable,
  InsertGovernmentTable,
  PayrollPeriod,
  InsertPayrollPeriod,
  PayrollRecord,
  InsertPayrollRecord,
} from "@shared/schema";

export interface IStorage {
  // User methods (legacy)
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Department methods
  getDepartments(): Promise<Department[]>;
  getDepartment(id: string): Promise<Department | undefined>;
  createDepartment(department: InsertDepartment): Promise<Department>;
  updateDepartment(id: string, department: Partial<InsertDepartment>): Promise<Department | undefined>;
  deleteDepartment(id: string): Promise<boolean>;

  // Position methods
  getPositions(): Promise<Position[]>;
  getPositionsByDepartment(departmentId: string): Promise<Position[]>;
  getPosition(id: string): Promise<Position | undefined>;
  createPosition(position: InsertPosition): Promise<Position>;
  updatePosition(id: string, position: Partial<InsertPosition>): Promise<Position | undefined>;
  deletePosition(id: string): Promise<boolean>;

  // Employee methods
  getEmployees(): Promise<Employee[]>;
  getEmployeesByDepartment(departmentId: string): Promise<Employee[]>;
  getEmployee(id: string): Promise<Employee | undefined>;
  getEmployeeByEmployeeId(employeeId: string): Promise<Employee | undefined>;
  createEmployee(employee: InsertEmployee): Promise<Employee>;
  updateEmployee(id: string, employee: Partial<InsertEmployee>): Promise<Employee | undefined>;
  deleteEmployee(id: string): Promise<boolean>;

  // Daily assignment methods
  getDailyAssignments(employeeId: string, startDate?: string, endDate?: string): Promise<DailyAssignment[]>;
  createDailyAssignment(assignment: InsertDailyAssignment): Promise<DailyAssignment>;
  updateDailyAssignment(id: string, assignment: Partial<InsertDailyAssignment>): Promise<DailyAssignment | undefined>;
  deleteDailyAssignment(id: string): Promise<boolean>;

  // Leave methods
  getLeaveBalance(employeeId: string, year: number): Promise<LeaveBalance | undefined>;
  createLeaveBalance(balance: InsertLeaveBalance): Promise<LeaveBalance>;
  updateLeaveBalance(id: string, balance: Partial<InsertLeaveBalance>): Promise<LeaveBalance | undefined>;
  getLeaveRequests(employeeId?: string): Promise<LeaveRequest[]>;
  createLeaveRequest(request: InsertLeaveRequest): Promise<LeaveRequest>;
  updateLeaveRequest(id: string, request: Partial<InsertLeaveRequest>): Promise<LeaveRequest | undefined>;

  // Advance methods
  getAdvances(employeeId: string): Promise<Advance[]>;
  createAdvance(advance: InsertAdvance): Promise<Advance>;
  updateAdvance(id: string, advance: Partial<InsertAdvance>): Promise<Advance | undefined>;

  // Government table methods
  getGovernmentTable(type: "sss" | "philhealth" | "pagibig"): Promise<GovernmentTable | undefined>;
  createGovernmentTable(table: InsertGovernmentTable): Promise<GovernmentTable>;
  updateGovernmentTable(id: string, table: Partial<InsertGovernmentTable>): Promise<GovernmentTable | undefined>;

  // Payroll methods
  getPayrollPeriods(): Promise<PayrollPeriod[]>;
  createPayrollPeriod(period: InsertPayrollPeriod): Promise<PayrollPeriod>;
  updatePayrollPeriod(id: string, period: Partial<InsertPayrollPeriod>): Promise<PayrollPeriod | undefined>;
  getPayrollRecords(payrollPeriodId: string): Promise<PayrollRecord[]>;
  createPayrollRecord(record: InsertPayrollRecord): Promise<PayrollRecord>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private departments: Map<string, Department>;
  private positions: Map<string, Position>;
  private employees: Map<string, Employee>;
  private dailyAssignments: Map<string, DailyAssignment>;
  private leaveBalances: Map<string, LeaveBalance>;
  private leaveRequests: Map<string, LeaveRequest>;
  private advances: Map<string, Advance>;
  private governmentTables: Map<string, GovernmentTable>;
  private payrollPeriods: Map<string, PayrollPeriod>;
  private payrollRecords: Map<string, PayrollRecord>;

  constructor() {
    this.users = new Map();
    this.departments = new Map();
    this.positions = new Map();
    this.employees = new Map();
    this.dailyAssignments = new Map();
    this.leaveBalances = new Map();
    this.leaveRequests = new Map();
    this.advances = new Map();
    this.governmentTables = new Map();
    this.payrollPeriods = new Map();
    this.payrollRecords = new Map();
    
    this.seedData();
  }

  private seedData() {
    // Create default departments
    const itDept: Department = {
      id: "dept-1",
      name: "IT Department",
      description: "Information Technology"
    };
    const hrDept: Department = {
      id: "dept-2",
      name: "HR Department",
      description: "Human Resources"
    };
    const financeDept: Department = {
      id: "dept-3",
      name: "Finance",
      description: "Finance and Accounting"
    };
    const operationsDept: Department = {
      id: "dept-4",
      name: "Operations",
      description: "Operations and Logistics"
    };

    this.departments.set(itDept.id, itDept);
    this.departments.set(hrDept.id, hrDept);
    this.departments.set(financeDept.id, financeDept);
    this.departments.set(operationsDept.id, operationsDept);

    // Create default positions
    const positions: Position[] = [
      { id: "pos-1", name: "Senior Developer", departmentId: "dept-1", baseRate: "45000.00", salaryType: "monthly" },
      { id: "pos-2", name: "HR Manager", departmentId: "dept-2", baseRate: "55000.00", salaryType: "monthly" },
      { id: "pos-3", name: "Operations Staff", departmentId: "dept-4", baseRate: "850.00", salaryType: "daily" },
      { id: "pos-4", name: "Finance Officer", departmentId: "dept-3", baseRate: "40000.00", salaryType: "monthly" },
    ];

    positions.forEach(pos => this.positions.set(pos.id, pos));

    // Create sample employees
    const employees: Employee[] = [
      {
        id: "emp-1",
        employeeId: "EMP-001",
        firstName: "Juan",
        lastName: "Santos",
        email: "juan.santos@company.com",
        departmentId: "dept-1",
        primaryPositionId: "pos-1",
        hireDate: "2023-01-15",
        status: "active",
        isRegular: true,
        allowances: { rice: 1500, transportation: 2000 }
      },
      {
        id: "emp-2",
        employeeId: "EMP-002",
        firstName: "Maria",
        lastName: "Rodriguez",
        email: "maria.rodriguez@company.com",
        departmentId: "dept-2",
        primaryPositionId: "pos-2",
        hireDate: "2022-03-01",
        status: "active",
        isRegular: true,
        allowances: { rice: 1500, transportation: 2000, communication: 1000 }
      },
      {
        id: "emp-3",
        employeeId: "EMP-003",
        firstName: "Anna",
        lastName: "Cruz",
        email: "anna.cruz@company.com",
        departmentId: "dept-4",
        primaryPositionId: "pos-3",
        hireDate: "2023-06-01",
        status: "on_leave",
        isRegular: true,
        allowances: { rice: 1500 }
      }
    ];

    employees.forEach(emp => this.employees.set(emp.id, emp));

    // Create leave balances for current year
    const currentYear = new Date().getFullYear();
    employees.forEach(emp => {
      const balance: LeaveBalance = {
        id: randomUUID(),
        employeeId: emp.id,
        year: currentYear,
        totalDays: 10,
        usedDays: Math.floor(Math.random() * 5),
        remainingDays: 10 - Math.floor(Math.random() * 5)
      };
      this.leaveBalances.set(balance.id, balance);
    });

    // Create default government tables
    const sssTable: GovernmentTable = {
      id: randomUUID(),
      type: "sss",
      effectiveDate: "2024-01-01",
      isActive: true,
      table: [
        { minSalary: 0, maxSalary: 4249.99, employeeContribution: 180, employerContribution: 800 },
        { minSalary: 4250, maxSalary: 4749.99, employeeContribution: 202.50, employerContribution: 900 },
        { minSalary: 4750, maxSalary: 5249.99, employeeContribution: 225, employerContribution: 1000 },
        // Add more SSS brackets as needed
      ]
    };

    const philhealthTable: GovernmentTable = {
      id: randomUUID(),
      type: "philhealth",
      effectiveDate: "2024-01-01",
      isActive: true,
      table: [
        { minSalary: 0, maxSalary: 10000, premium: 500 },
        { minSalary: 10001, maxSalary: 89999, premium: 0.045 }, // 4.5% of salary
        { minSalary: 90000, maxSalary: 999999999, premium: 4050 },
      ]
    };

    const pagibigTable: GovernmentTable = {
      id: randomUUID(),
      type: "pagibig",
      effectiveDate: "2023-12-15",
      isActive: true,
      table: [
        { minSalary: 0, maxSalary: 1500, employeeRate: 0.01, employerRate: 0.02 },
        { minSalary: 1501, maxSalary: 999999999, employeeRate: 0.02, employerRate: 0.02 },
      ]
    };

    this.governmentTables.set(sssTable.id, sssTable);
    this.governmentTables.set(philhealthTable.id, philhealthTable);
    this.governmentTables.set(pagibigTable.id, pagibigTable);
  }

  // User methods (legacy)
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Department methods
  async getDepartments(): Promise<Department[]> {
    return Array.from(this.departments.values());
  }

  async getDepartment(id: string): Promise<Department | undefined> {
    return this.departments.get(id);
  }

  async createDepartment(department: InsertDepartment): Promise<Department> {
    const id = randomUUID();
    const newDepartment: Department = { ...department, id };
    this.departments.set(id, newDepartment);
    return newDepartment;
  }

  async updateDepartment(id: string, department: Partial<InsertDepartment>): Promise<Department | undefined> {
    const existing = this.departments.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...department };
    this.departments.set(id, updated);
    return updated;
  }

  async deleteDepartment(id: string): Promise<boolean> {
    return this.departments.delete(id);
  }

  // Position methods
  async getPositions(): Promise<Position[]> {
    return Array.from(this.positions.values());
  }

  async getPositionsByDepartment(departmentId: string): Promise<Position[]> {
    return Array.from(this.positions.values()).filter(pos => pos.departmentId === departmentId);
  }

  async getPosition(id: string): Promise<Position | undefined> {
    return this.positions.get(id);
  }

  async createPosition(position: InsertPosition): Promise<Position> {
    const id = randomUUID();
    const newPosition: Position = { ...position, id };
    this.positions.set(id, newPosition);
    return newPosition;
  }

  async updatePosition(id: string, position: Partial<InsertPosition>): Promise<Position | undefined> {
    const existing = this.positions.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...position };
    this.positions.set(id, updated);
    return updated;
  }

  async deletePosition(id: string): Promise<boolean> {
    return this.positions.delete(id);
  }

  // Employee methods
  async getEmployees(): Promise<Employee[]> {
    return Array.from(this.employees.values());
  }

  async getEmployeesByDepartment(departmentId: string): Promise<Employee[]> {
    return Array.from(this.employees.values()).filter(emp => emp.departmentId === departmentId);
  }

  async getEmployee(id: string): Promise<Employee | undefined> {
    return this.employees.get(id);
  }

  async getEmployeeByEmployeeId(employeeId: string): Promise<Employee | undefined> {
    return Array.from(this.employees.values()).find(emp => emp.employeeId === employeeId);
  }

  async createEmployee(employee: InsertEmployee): Promise<Employee> {
    const id = randomUUID();
    const newEmployee: Employee = { ...employee, id };
    this.employees.set(id, newEmployee);
    
    // Create leave balance for current year
    const currentYear = new Date().getFullYear();
    const leaveBalance: LeaveBalance = {
      id: randomUUID(),
      employeeId: id,
      year: currentYear,
      totalDays: employee.isRegular ? 10 : 0,
      usedDays: 0,
      remainingDays: employee.isRegular ? 10 : 0
    };
    this.leaveBalances.set(leaveBalance.id, leaveBalance);
    
    return newEmployee;
  }

  async updateEmployee(id: string, employee: Partial<InsertEmployee>): Promise<Employee | undefined> {
    const existing = this.employees.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...employee };
    this.employees.set(id, updated);
    return updated;
  }

  async deleteEmployee(id: string): Promise<boolean> {
    return this.employees.delete(id);
  }

  // Daily assignment methods
  async getDailyAssignments(employeeId: string, startDate?: string, endDate?: string): Promise<DailyAssignment[]> {
    let assignments = Array.from(this.dailyAssignments.values()).filter(da => da.employeeId === employeeId);
    
    if (startDate) {
      assignments = assignments.filter(da => da.date >= startDate);
    }
    if (endDate) {
      assignments = assignments.filter(da => da.date <= endDate);
    }
    
    return assignments.sort((a, b) => a.date.localeCompare(b.date));
  }

  async createDailyAssignment(assignment: InsertDailyAssignment): Promise<DailyAssignment> {
    const id = randomUUID();
    const newAssignment: DailyAssignment = { ...assignment, id };
    this.dailyAssignments.set(id, newAssignment);
    return newAssignment;
  }

  async updateDailyAssignment(id: string, assignment: Partial<InsertDailyAssignment>): Promise<DailyAssignment | undefined> {
    const existing = this.dailyAssignments.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...assignment };
    this.dailyAssignments.set(id, updated);
    return updated;
  }

  async deleteDailyAssignment(id: string): Promise<boolean> {
    return this.dailyAssignments.delete(id);
  }

  // Leave methods
  async getLeaveBalance(employeeId: string, year: number): Promise<LeaveBalance | undefined> {
    return Array.from(this.leaveBalances.values()).find(lb => lb.employeeId === employeeId && lb.year === year);
  }

  async createLeaveBalance(balance: InsertLeaveBalance): Promise<LeaveBalance> {
    const id = randomUUID();
    const newBalance: LeaveBalance = { ...balance, id };
    this.leaveBalances.set(id, newBalance);
    return newBalance;
  }

  async updateLeaveBalance(id: string, balance: Partial<InsertLeaveBalance>): Promise<LeaveBalance | undefined> {
    const existing = this.leaveBalances.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...balance };
    this.leaveBalances.set(id, updated);
    return updated;
  }

  async getLeaveRequests(employeeId?: string): Promise<LeaveRequest[]> {
    let requests = Array.from(this.leaveRequests.values());
    if (employeeId) {
      requests = requests.filter(lr => lr.employeeId === employeeId);
    }
    return requests.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createLeaveRequest(request: InsertLeaveRequest): Promise<LeaveRequest> {
    const id = randomUUID();
    const newRequest: LeaveRequest = { ...request, id, createdAt: new Date() };
    this.leaveRequests.set(id, newRequest);
    return newRequest;
  }

  async updateLeaveRequest(id: string, request: Partial<InsertLeaveRequest>): Promise<LeaveRequest | undefined> {
    const existing = this.leaveRequests.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...request };
    this.leaveRequests.set(id, updated);
    return updated;
  }

  // Advance methods
  async getAdvances(employeeId: string): Promise<Advance[]> {
    return Array.from(this.advances.values()).filter(adv => adv.employeeId === employeeId);
  }

  async createAdvance(advance: InsertAdvance): Promise<Advance> {
    const id = randomUUID();
    const newAdvance: Advance = { ...advance, id, createdAt: new Date() };
    this.advances.set(id, newAdvance);
    return newAdvance;
  }

  async updateAdvance(id: string, advance: Partial<InsertAdvance>): Promise<Advance | undefined> {
    const existing = this.advances.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...advance };
    this.advances.set(id, updated);
    return updated;
  }

  // Government table methods
  async getGovernmentTable(type: "sss" | "philhealth" | "pagibig"): Promise<GovernmentTable | undefined> {
    return Array.from(this.governmentTables.values()).find(gt => gt.type === type && gt.isActive);
  }

  async createGovernmentTable(table: InsertGovernmentTable): Promise<GovernmentTable> {
    const id = randomUUID();
    
    // Deactivate existing active table of same type
    const existing = await this.getGovernmentTable(table.type);
    if (existing) {
      existing.isActive = false;
      this.governmentTables.set(existing.id, existing);
    }
    
    const newTable: GovernmentTable = { ...table, id };
    this.governmentTables.set(id, newTable);
    return newTable;
  }

  async updateGovernmentTable(id: string, table: Partial<InsertGovernmentTable>): Promise<GovernmentTable | undefined> {
    const existing = this.governmentTables.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...table };
    this.governmentTables.set(id, updated);
    return updated;
  }

  // Payroll methods
  async getPayrollPeriods(): Promise<PayrollPeriod[]> {
    return Array.from(this.payrollPeriods.values()).sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year;
      if (a.month !== b.month) return b.month - a.month;
      return a.cutoffType === "first" ? -1 : 1;
    });
  }

  async createPayrollPeriod(period: InsertPayrollPeriod): Promise<PayrollPeriod> {
    const id = randomUUID();
    const newPeriod: PayrollPeriod = { ...period, id };
    this.payrollPeriods.set(id, newPeriod);
    return newPeriod;
  }

  async updatePayrollPeriod(id: string, period: Partial<InsertPayrollPeriod>): Promise<PayrollPeriod | undefined> {
    const existing = this.payrollPeriods.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...period };
    this.payrollPeriods.set(id, updated);
    return updated;
  }

  async getPayrollRecords(payrollPeriodId: string): Promise<PayrollRecord[]> {
    return Array.from(this.payrollRecords.values()).filter(pr => pr.payrollPeriodId === payrollPeriodId);
  }

  async createPayrollRecord(record: InsertPayrollRecord): Promise<PayrollRecord> {
    const id = randomUUID();
    const newRecord: PayrollRecord = { ...record, id, createdAt: new Date() };
    this.payrollRecords.set(id, newRecord);
    return newRecord;
  }
}

export const storage = new MemStorage();
