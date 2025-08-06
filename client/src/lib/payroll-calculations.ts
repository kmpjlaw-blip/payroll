import { Employee, Position, PayrollPeriod } from "@shared/schema";
import { calculateGovernmentDeductions } from "./government-tables";

export interface PayrollCalculationInput {
  employee: Employee;
  position: Position;
  payrollPeriod: PayrollPeriod;
  workingDays: number;
  overtimeHours?: number;
  allowances?: Record<string, number>;
  advances?: Array<{ type: string; amount: number; balance: number }>;
}

export interface PayrollCalculationResult {
  grossIncome: number;
  netIncome: number;
  baseSalary: number;
  overtimePay: number;
  allowances: Record<string, number>;
  deductions: {
    sss: number;
    philhealth: number;
    pagibig: number;
    cashAdvance: number;
    governmentLoan: number;
  };
  totalDeductions: number;
  workingDays: number;
}

export async function calculatePayroll(input: PayrollCalculationInput): Promise<PayrollCalculationResult> {
  const {
    employee,
    position,
    payrollPeriod,
    workingDays,
    overtimeHours = 0,
    allowances = {},
    advances = []
  } = input;

  // Calculate base salary based on salary type
  let baseSalary = 0;
  const baseRate = parseFloat(position.baseRate);

  if (position.salaryType === "monthly") {
    // For monthly employees, calculate proportional salary based on working days
    const totalWorkingDaysInMonth = 22; // Average working days in a month (6-day work week)
    const cutoffWorkingDays = payrollPeriod.cutoffType === "first" ? 11 : 11; // Both cutoffs have roughly 11 working days
    
    if (employee.status === "on_leave" || workingDays < cutoffWorkingDays) {
      // Deduct proportional salary for absences (unless fixed salary regardless of days worked)
      baseSalary = (baseRate / 2) * (workingDays / cutoffWorkingDays);
    } else {
      baseSalary = baseRate / 2; // Half of monthly salary for each cutoff
    }
  } else {
    // For daily employees, multiply rate by working days
    baseSalary = baseRate * workingDays;
  }

  // Calculate overtime pay (1.25x regular hourly rate)
  let overtimePay = 0;
  if (overtimeHours > 0) {
    const hourlyRate = position.salaryType === "monthly" 
      ? baseRate / (22 * 8) // Monthly rate divided by total hours in a month
      : baseRate / 8; // Daily rate divided by 8 hours
    
    overtimePay = hourlyRate * overtimeHours * 1.25;
  }

  // Calculate allowances (only if employee worked or is on approved leave with fixed allowance)
  let totalAllowances = 0;
  const allowanceDetails: Record<string, number> = {};

  if (employee.status === "active" || (employee.status === "on_leave" && workingDays > 0)) {
    Object.entries(allowances).forEach(([key, value]) => {
      if (value > 0) {
        // For bi-monthly, divide monthly allowances by 2
        const cutoffAllowance = value / 2;
        allowanceDetails[key] = cutoffAllowance;
        totalAllowances += cutoffAllowance;
      }
    });
  }

  // Calculate gross income
  const grossIncome = baseSalary + overtimePay + totalAllowances;

  // Calculate deductions based on cutoff type
  const deductions = {
    sss: 0,
    philhealth: 0,
    pagibig: 0,
    cashAdvance: 0,
    governmentLoan: 0,
  };

  if (payrollPeriod.cutoffType === "first") {
    // First cutoff: Cash advances and government loans
    const cashAdvances = advances.filter(adv => adv.type === "cash_advance");
    const governmentLoans = advances.filter(adv => adv.type === "government_loan");
    
    deductions.cashAdvance = cashAdvances.reduce((sum, adv) => sum + Math.min(adv.balance, grossIncome * 0.3), 0);
    deductions.governmentLoan = governmentLoans.reduce((sum, adv) => sum + Math.min(adv.balance, grossIncome * 0.2), 0);
  } else {
    // Second cutoff: Government deductions (SSS, PhilHealth, Pag-IBIG)
    const governmentDeductions = await calculateGovernmentDeductions(grossIncome * 2); // Annualize for calculation
    deductions.sss = governmentDeductions.sss / 2; // Divide by 2 for bi-monthly
    deductions.philhealth = governmentDeductions.philhealth / 2;
    deductions.pagibig = governmentDeductions.pagibig / 2;
  }

  const totalDeductions = Object.values(deductions).reduce((sum, amount) => sum + amount, 0);
  const netIncome = grossIncome - totalDeductions;

  return {
    grossIncome,
    netIncome,
    baseSalary,
    overtimePay,
    allowances: allowanceDetails,
    deductions,
    totalDeductions,
    workingDays,
  };
}

export function calculateWorkingDays(startDate: Date, endDate: Date): number {
  let workingDays = 0;
  const currentDate = new Date(startDate);

  while (currentDate <= endDate) {
    const dayOfWeek = currentDate.getDay();
    // Count Monday (1) through Saturday (6) as working days
    if (dayOfWeek >= 1 && dayOfWeek <= 6) {
      workingDays++;
    }
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return workingDays;
}

export function getPayrollPeriodDates(month: number, year: number, cutoffType: "first" | "second") {
  if (cutoffType === "first") {
    // 26th of previous month to 10th of current month
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;
    
    return {
      startDate: new Date(prevYear, prevMonth - 1, 26),
      endDate: new Date(year, month - 1, 10)
    };
  } else {
    // 11th to 25th of current month
    return {
      startDate: new Date(year, month - 1, 11),
      endDate: new Date(year, month - 1, 25)
    };
  }
}
