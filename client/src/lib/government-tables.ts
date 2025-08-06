// Government contribution tables and calculation utilities

export interface SSSContribution {
  minSalary: number;
  maxSalary: number;
  employeeContribution: number;
  employerContribution: number;
  totalContribution?: number;
}

export interface PhilHealthContribution {
  minSalary: number;
  maxSalary: number;
  premium: number; // Can be fixed amount or percentage (0.045 = 4.5%)
}

export interface PagIBIGContribution {
  minSalary: number;
  maxSalary: number;
  employeeRate: number; // Percentage (0.02 = 2%)
  employerRate: number; // Percentage (0.02 = 2%)
}

export interface GovernmentDeductions {
  sss: number;
  philhealth: number;
  pagibig: number;
  total: number;
}

// Default SSS Contribution Table (2024 rates)
const DEFAULT_SSS_TABLE: SSSContribution[] = [
  { minSalary: 0, maxSalary: 4249.99, employeeContribution: 180, employerContribution: 800 },
  { minSalary: 4250, maxSalary: 4749.99, employeeContribution: 202.50, employerContribution: 900 },
  { minSalary: 4750, maxSalary: 5249.99, employeeContribution: 225, employerContribution: 1000 },
  { minSalary: 5250, maxSalary: 5749.99, employeeContribution: 247.50, employerContribution: 1100 },
  { minSalary: 5750, maxSalary: 6249.99, employeeContribution: 270, employerContribution: 1200 },
  { minSalary: 6250, maxSalary: 6749.99, employeeContribution: 292.50, employerContribution: 1300 },
  { minSalary: 6750, maxSalary: 7249.99, employeeContribution: 315, employerContribution: 1400 },
  { minSalary: 7250, maxSalary: 7749.99, employeeContribution: 337.50, employerContribution: 1500 },
  { minSalary: 7750, maxSalary: 8249.99, employeeContribution: 360, employerContribution: 1600 },
  { minSalary: 8250, maxSalary: 8749.99, employeeContribution: 382.50, employerContribution: 1700 },
  { minSalary: 8750, maxSalary: 9249.99, employeeContribution: 405, employerContribution: 1800 },
  { minSalary: 9250, maxSalary: 9749.99, employeeContribution: 427.50, employerContribution: 1900 },
  { minSalary: 9750, maxSalary: 10249.99, employeeContribution: 450, employerContribution: 2000 },
  { minSalary: 10250, maxSalary: 10749.99, employeeContribution: 472.50, employerContribution: 2100 },
  { minSalary: 10750, maxSalary: 11249.99, employeeContribution: 495, employerContribution: 2200 },
  { minSalary: 11250, maxSalary: 11749.99, employeeContribution: 517.50, employerContribution: 2300 },
  { minSalary: 11750, maxSalary: 12249.99, employeeContribution: 540, employerContribution: 2400 },
  { minSalary: 12250, maxSalary: 12749.99, employeeContribution: 562.50, employerContribution: 2500 },
  { minSalary: 12750, maxSalary: 13249.99, employeeContribution: 585, employerContribution: 2600 },
  { minSalary: 13250, maxSalary: 13749.99, employeeContribution: 607.50, employerContribution: 2700 },
  { minSalary: 13750, maxSalary: 14249.99, employeeContribution: 630, employerContribution: 2800 },
  { minSalary: 14250, maxSalary: 14749.99, employeeContribution: 652.50, employerContribution: 2900 },
  { minSalary: 14750, maxSalary: 15249.99, employeeContribution: 675, employerContribution: 3000 },
  { minSalary: 15250, maxSalary: 15749.99, employeeContribution: 697.50, employerContribution: 3100 },
  { minSalary: 15750, maxSalary: 16249.99, employeeContribution: 720, employerContribution: 3200 },
  { minSalary: 16250, maxSalary: 16749.99, employeeContribution: 742.50, employerContribution: 3300 },
  { minSalary: 16750, maxSalary: 17249.99, employeeContribution: 765, employerContribution: 3400 },
  { minSalary: 17250, maxSalary: 17749.99, employeeContribution: 787.50, employerContribution: 3500 },
  { minSalary: 17750, maxSalary: 18249.99, employeeContribution: 810, employerContribution: 3600 },
  { minSalary: 18250, maxSalary: 18749.99, employeeContribution: 832.50, employerContribution: 3700 },
  { minSalary: 18750, maxSalary: 19249.99, employeeContribution: 855, employerContribution: 3800 },
  { minSalary: 19250, maxSalary: 19749.99, employeeContribution: 877.50, employerContribution: 3900 },
  { minSalary: 19750, maxSalary: 999999999, employeeContribution: 900, employerContribution: 4000 }, // Maximum contribution
];

// Default PhilHealth Contribution Table (2024 rates)
const DEFAULT_PHILHEALTH_TABLE: PhilHealthContribution[] = [
  { minSalary: 0, maxSalary: 10000, premium: 500 }, // Minimum premium
  { minSalary: 10001, maxSalary: 89999.99, premium: 0.045 }, // 4.5% of salary
  { minSalary: 90000, maxSalary: 999999999, premium: 4050 }, // Maximum premium
];

// Default Pag-IBIG Contribution Table (2024 rates)
const DEFAULT_PAGIBIG_TABLE: PagIBIGContribution[] = [
  { minSalary: 0, maxSalary: 1500, employeeRate: 0.01, employerRate: 0.02 }, // 1% employee, 2% employer
  { minSalary: 1501, maxSalary: 999999999, employeeRate: 0.02, employerRate: 0.02 }, // 2% each
];

export function calculateSSSContribution(monthlySalary: number, table: SSSContribution[] = DEFAULT_SSS_TABLE): number {
  for (const bracket of table) {
    if (monthlySalary >= bracket.minSalary && monthlySalary <= bracket.maxSalary) {
      return bracket.employeeContribution;
    }
  }
  
  // If salary exceeds maximum, return the highest contribution
  const maxBracket = table[table.length - 1];
  return maxBracket.employeeContribution;
}

export function calculatePhilHealthContribution(monthlySalary: number, table: PhilHealthContribution[] = DEFAULT_PHILHEALTH_TABLE): number {
  for (const bracket of table) {
    if (monthlySalary >= bracket.minSalary && monthlySalary <= bracket.maxSalary) {
      if (bracket.premium < 1) {
        // Premium is a percentage
        return monthlySalary * bracket.premium / 2; // Divided by 2 because it's shared with employer
      } else {
        // Premium is a fixed amount
        return bracket.premium / 2; // Divided by 2 because it's shared with employer
      }
    }
  }
  
  // If salary exceeds maximum, return the highest premium
  const maxBracket = table[table.length - 1];
  if (maxBracket.premium < 1) {
    return monthlySalary * maxBracket.premium / 2;
  } else {
    return maxBracket.premium / 2;
  }
}

export function calculatePagIBIGContribution(monthlySalary: number, table: PagIBIGContribution[] = DEFAULT_PAGIBIG_TABLE): number {
  for (const bracket of table) {
    if (monthlySalary >= bracket.minSalary && monthlySalary <= bracket.maxSalary) {
      const contribution = monthlySalary * bracket.employeeRate;
      // Cap at maximum contribution (currently 200 PHP)
      return Math.min(contribution, 200);
    }
  }
  
  // If salary exceeds maximum, use the highest rate with cap
  const maxBracket = table[table.length - 1];
  const contribution = monthlySalary * maxBracket.employeeRate;
  return Math.min(contribution, 200);
}

export async function calculateGovernmentDeductions(monthlySalary: number): Promise<GovernmentDeductions> {
  // In a real application, these tables would be fetched from the API
  // For now, we'll use the default tables
  
  const sss = calculateSSSContribution(monthlySalary);
  const philhealth = calculatePhilHealthContribution(monthlySalary);
  const pagibig = calculatePagIBIGContribution(monthlySalary);
  
  return {
    sss,
    philhealth,
    pagibig,
    total: sss + philhealth + pagibig,
  };
}

export function validateGovernmentTable(type: "sss" | "philhealth" | "pagibig", table: any[]): boolean {
  if (!Array.isArray(table) || table.length === 0) {
    return false;
  }

  switch (type) {
    case "sss":
      return table.every(bracket => 
        typeof bracket.minSalary === "number" &&
        typeof bracket.maxSalary === "number" &&
        typeof bracket.employeeContribution === "number" &&
        typeof bracket.employerContribution === "number" &&
        bracket.minSalary <= bracket.maxSalary
      );
    
    case "philhealth":
      return table.every(bracket =>
        typeof bracket.minSalary === "number" &&
        typeof bracket.maxSalary === "number" &&
        typeof bracket.premium === "number" &&
        bracket.minSalary <= bracket.maxSalary
      );
    
    case "pagibig":
      return table.every(bracket =>
        typeof bracket.minSalary === "number" &&
        typeof bracket.maxSalary === "number" &&
        typeof bracket.employeeRate === "number" &&
        typeof bracket.employerRate === "number" &&
        bracket.minSalary <= bracket.maxSalary &&
        bracket.employeeRate >= 0 && bracket.employeeRate <= 1 &&
        bracket.employerRate >= 0 && bracket.employerRate <= 1
      );
    
    default:
      return false;
  }
}

export function formatCurrency(amount: number): string {
  return `₱${amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function getGovernmentTableSummary(type: "sss" | "philhealth" | "pagibig", table: any[]) {
  if (!table || table.length === 0) {
    return {
      minSalary: 0,
      maxSalary: 0,
      minContribution: 0,
      maxContribution: 0,
      brackets: 0
    };
  }

  const minSalary = Math.min(...table.map(b => b.minSalary));
  const maxSalary = Math.max(...table.map(b => b.maxSalary));
  let minContribution = 0;
  let maxContribution = 0;

  switch (type) {
    case "sss":
      minContribution = Math.min(...table.map(b => b.employeeContribution));
      maxContribution = Math.max(...table.map(b => b.employeeContribution));
      break;
    case "philhealth":
      minContribution = Math.min(...table.map(b => b.premium));
      maxContribution = Math.max(...table.map(b => b.premium));
      break;
    case "pagibig":
      // For Pag-IBIG, calculate based on rates
      minContribution = Math.min(...table.map(b => b.minSalary * b.employeeRate));
      maxContribution = 200; // Current cap
      break;
  }

  return {
    minSalary,
    maxSalary,
    minContribution,
    maxContribution,
    brackets: table.length
  };
}
