import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, integer, boolean, timestamp, date, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const departments = pgTable("departments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
});

export const positions = pgTable("positions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  departmentId: varchar("department_id").references(() => departments.id),
  baseRate: decimal("base_rate", { precision: 10, scale: 2 }).notNull(),
  salaryType: text("salary_type").$type<"monthly" | "daily">().notNull(),
});

export const employees = pgTable("employees", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: text("employee_id").notNull().unique(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull().unique(),
  departmentId: varchar("department_id").references(() => departments.id),
  primaryPositionId: varchar("primary_position_id").references(() => positions.id),
  hireDate: date("hire_date").notNull(),
  status: text("status").$type<"active" | "inactive" | "on_leave">().default("active"),
  isRegular: boolean("is_regular").default(false),
  allowances: json("allowances").$type<{
    rice?: number;
    transportation?: number;
    communication?: number;
    [key: string]: number | undefined;
  }>().default({}),
});

export const dailyAssignments = pgTable("daily_assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: varchar("employee_id").references(() => employees.id),
  positionId: varchar("position_id").references(() => positions.id),
  date: date("date").notNull(),
  hoursWorked: decimal("hours_worked", { precision: 4, scale: 2 }).default("8.00"),
  overtimeHours: decimal("overtime_hours", { precision: 4, scale: 2 }).default("0.00"),
  overtimeApproved: boolean("overtime_approved").default(false),
});

export const leaveBalances = pgTable("leave_balances", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: varchar("employee_id").references(() => employees.id),
  year: integer("year").notNull(),
  totalDays: integer("total_days").default(10),
  usedDays: integer("used_days").default(0),
  remainingDays: integer("remaining_days").default(10),
});

export const leaveRequests = pgTable("leave_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: varchar("employee_id").references(() => employees.id),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  days: integer("days").notNull(),
  reason: text("reason"),
  status: text("status").$type<"pending" | "approved" | "rejected">().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const advances = pgTable("advances", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: varchar("employee_id").references(() => employees.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  type: text("type").$type<"cash_advance" | "government_loan">().notNull(),
  description: text("description"),
  balance: decimal("balance", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const governmentTables = pgTable("government_tables", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").$type<"sss" | "philhealth" | "pagibig">().notNull(),
  effectiveDate: date("effective_date").notNull(),
  table: json("table").notNull(),
  isActive: boolean("is_active").default(true),
});

export const payrollPeriods = pgTable("payroll_periods", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  cutoffType: text("cutoff_type").$type<"first" | "second">().notNull(),
  status: text("status").$type<"pending" | "processing" | "completed">().default("pending"),
  month: integer("month").notNull(),
  year: integer("year").notNull(),
});

export const payrollRecords = pgTable("payroll_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: varchar("employee_id").references(() => employees.id),
  payrollPeriodId: varchar("payroll_period_id").references(() => payrollPeriods.id),
  workingDays: integer("working_days").notNull(),
  grossIncome: decimal("gross_income", { precision: 10, scale: 2 }).notNull(),
  allowances: decimal("allowances", { precision: 10, scale: 2 }).default("0.00"),
  overtimePay: decimal("overtime_pay", { precision: 10, scale: 2 }).default("0.00"),
  deductions: json("deductions").$type<{
    sss?: number;
    philhealth?: number;
    pagibig?: number;
    cashAdvance?: number;
    governmentLoan?: number;
  }>().default({}),
  netIncome: decimal("net_income", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertDepartmentSchema = createInsertSchema(departments).omit({ id: true });
export const insertPositionSchema = createInsertSchema(positions).omit({ id: true });
export const insertEmployeeSchema = createInsertSchema(employees).omit({ id: true });
export const insertDailyAssignmentSchema = createInsertSchema(dailyAssignments).omit({ id: true });
export const insertLeaveBalanceSchema = createInsertSchema(leaveBalances).omit({ id: true });
export const insertLeaveRequestSchema = createInsertSchema(leaveRequests).omit({ id: true });
export const insertAdvanceSchema = createInsertSchema(advances).omit({ id: true });
export const insertGovernmentTableSchema = createInsertSchema(governmentTables).omit({ id: true });
export const insertPayrollPeriodSchema = createInsertSchema(payrollPeriods).omit({ id: true });
export const insertPayrollRecordSchema = createInsertSchema(payrollRecords).omit({ id: true });

// Types
export type Department = typeof departments.$inferSelect;
export type Position = typeof positions.$inferSelect;
export type Employee = typeof employees.$inferSelect;
export type DailyAssignment = typeof dailyAssignments.$inferSelect;
export type LeaveBalance = typeof leaveBalances.$inferSelect;
export type LeaveRequest = typeof leaveRequests.$inferSelect;
export type Advance = typeof advances.$inferSelect;
export type GovernmentTable = typeof governmentTables.$inferSelect;
export type PayrollPeriod = typeof payrollPeriods.$inferSelect;
export type PayrollRecord = typeof payrollRecords.$inferSelect;

export type InsertDepartment = z.infer<typeof insertDepartmentSchema>;
export type InsertPosition = z.infer<typeof insertPositionSchema>;
export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;
export type InsertDailyAssignment = z.infer<typeof insertDailyAssignmentSchema>;
export type InsertLeaveBalance = z.infer<typeof insertLeaveBalanceSchema>;
export type InsertLeaveRequest = z.infer<typeof insertLeaveRequestSchema>;
export type InsertAdvance = z.infer<typeof insertAdvanceSchema>;
export type InsertGovernmentTable = z.infer<typeof insertGovernmentTableSchema>;
export type InsertPayrollPeriod = z.infer<typeof insertPayrollPeriodSchema>;
export type InsertPayrollRecord = z.infer<typeof insertPayrollRecordSchema>;

// Legacy user schema for existing storage interface
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
