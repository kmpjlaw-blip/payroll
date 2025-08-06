import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calculator, DollarSign } from "lucide-react";
import { calculatePayroll } from "@/lib/payroll-calculations";
import { Employee, Position, PayrollPeriod } from "@shared/schema";

interface PayrollCalculatorProps {
  employee: Employee;
  position: Position;
  payrollPeriod: PayrollPeriod;
  workingDays: number;
  overtimeHours?: number;
  onCalculationComplete?: (result: any) => void;
}

export default function PayrollCalculator({
  employee,
  position,
  payrollPeriod,
  workingDays,
  overtimeHours = 0,
  onCalculationComplete
}: PayrollCalculatorProps) {
  const [calculation, setCalculation] = useState<any>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  useEffect(() => {
    performCalculation();
  }, [employee, position, payrollPeriod, workingDays, overtimeHours]);

  const performCalculation = async () => {
    setIsCalculating(true);
    
    try {
      const result = await calculatePayroll({
        employee,
        position,
        payrollPeriod,
        workingDays,
        overtimeHours,
        allowances: employee.allowances || {}
      });
      
      setCalculation(result);
      onCalculationComplete?.(result);
    } catch (error) {
      console.error("Payroll calculation error:", error);
    } finally {
      setIsCalculating(false);
    }
  };

  if (isCalculating) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mr-3"></div>
            <span>Calculating payroll...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!calculation) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            <Calculator className="mx-auto h-8 w-8 mb-2" />
            <p>No calculation data available</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-lg font-semibold">
            <Calculator className="h-5 w-5 mr-2" />
            Payroll Calculation Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-muted-foreground">Gross Income</p>
              <p className="text-2xl font-bold text-blue-600">
                ₱{calculation.grossIncome.toLocaleString()}
              </p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-muted-foreground">Net Income</p>
              <p className="text-2xl font-bold text-green-600">
                ₱{calculation.netIncome.toLocaleString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Earnings */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold text-green-600">
              <DollarSign className="h-4 w-4 inline mr-1" />
              Earnings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm">Base Salary</span>
              <span className="font-medium">₱{calculation.baseSalary.toLocaleString()}</span>
            </div>
            {calculation.overtimePay > 0 && (
              <div className="flex justify-between">
                <span className="text-sm">Overtime Pay ({overtimeHours}h)</span>
                <span className="font-medium">₱{calculation.overtimePay.toLocaleString()}</span>
              </div>
            )}
            {Object.entries(calculation.allowances).map(([key, value]: [string, any]) => (
              <div key={key} className="flex justify-between">
                <span className="text-sm capitalize">{key.replace('_', ' ')} Allowance</span>
                <span className="font-medium">₱{value.toLocaleString()}</span>
              </div>
            ))}
            <div className="border-t pt-2">
              <div className="flex justify-between font-semibold">
                <span>Total Earnings</span>
                <span>₱{calculation.grossIncome.toLocaleString()}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Deductions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold text-red-600">
              <DollarSign className="h-4 w-4 inline mr-1" />
              Deductions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {payrollPeriod.cutoffType === "first" ? (
              // First cutoff deductions
              <>
                {calculation.deductions.cashAdvance > 0 && (
                  <div className="flex justify-between">
                    <span className="text-sm">Cash Advance</span>
                    <span className="font-medium">₱{calculation.deductions.cashAdvance.toLocaleString()}</span>
                  </div>
                )}
                {calculation.deductions.governmentLoan > 0 && (
                  <div className="flex justify-between">
                    <span className="text-sm">Government Loan</span>
                    <span className="font-medium">₱{calculation.deductions.governmentLoan.toLocaleString()}</span>
                  </div>
                )}
              </>
            ) : (
              // Second cutoff deductions
              <>
                {calculation.deductions.sss > 0 && (
                  <div className="flex justify-between">
                    <span className="text-sm">SSS Contribution</span>
                    <span className="font-medium">₱{calculation.deductions.sss.toLocaleString()}</span>
                  </div>
                )}
                {calculation.deductions.philhealth > 0 && (
                  <div className="flex justify-between">
                    <span className="text-sm">PhilHealth</span>
                    <span className="font-medium">₱{calculation.deductions.philhealth.toLocaleString()}</span>
                  </div>
                )}
                {calculation.deductions.pagibig > 0 && (
                  <div className="flex justify-between">
                    <span className="text-sm">Pag-IBIG</span>
                    <span className="font-medium">₱{calculation.deductions.pagibig.toLocaleString()}</span>
                  </div>
                )}
              </>
            )}
            
            <div className="border-t pt-2">
              <div className="flex justify-between font-semibold">
                <span>Total Deductions</span>
                <span>₱{calculation.totalDeductions.toLocaleString()}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Calculation Details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Calculation Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Working Days</p>
              <p className="font-medium">{workingDays} days</p>
            </div>
            <div>
              <p className="text-muted-foreground">Salary Type</p>
              <Badge variant="outline">{position.salaryType}</Badge>
            </div>
            <div>
              <p className="text-muted-foreground">Base Rate</p>
              <p className="font-medium">₱{parseFloat(position.baseRate).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Cutoff Type</p>
              <Badge variant="outline">
                {payrollPeriod.cutoffType === "first" ? "1st Cutoff" : "2nd Cutoff"}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
