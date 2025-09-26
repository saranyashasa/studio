"use client";

import { useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { BmiResultChart } from "./bmi-result-chart";
import { calculateBmi, getBmiCategory, getCategoryDetails, type UnitSystem, type BmiCategory, bmiCategories } from "@/lib/bmi";
import { optimizeBmiScale, type OptimizeBmiScaleOutput } from "@/ai/flows/optimize-bmi-scale";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Info, Download } from "lucide-react";

const metricSchema = z.object({
  weight: z.coerce.number({ invalid_type_error: "Please enter a valid number." }).positive("Weight must be positive."),
  height: z.coerce.number({ invalid_type_error: "Please enter a valid number." }).positive("Height must be positive."),
});

const usSchema = z.object({
  weight: z.coerce.number({ invalid_type_error: "Please enter a valid number." }).positive("Weight must be positive."),
  height_ft: z.coerce.number({ invalid_type_error: "Please enter a valid number." }).int().nonnegative("Feet must be a whole number."),
  height_in: z.coerce.number({ invalid_type_error: "Please enter a valid number." }).int().nonnegative("Inches must be a whole number."),
}).refine(data => data.height_ft > 0 || data.height_in > 0, {
  message: "Total height must be positive.",
  path: ["height_ft"],
});

type MetricFormValues = z.infer<typeof metricSchema>;
type UsFormValues = z.infer<typeof usSchema>;

export function BmiCalculator() {
  const [unit, setUnit] = useState<UnitSystem>("metric");
  const [result, setResult] = useState<{
    bmi: number;
    category: BmiCategory;
    scale: OptimizeBmiScaleOutput;
    inputs: MetricFormValues | UsFormValues;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(unit === 'metric' ? metricSchema : usSchema),
    defaultValues: unit === 'metric' 
      ? { weight: 70, height: 1.75 } 
      : { weight: 150, height_ft: 5, height_in: 8 },
  });

  const handleUnitChange = (value: UnitSystem) => {
    setUnit(value);
    setResult(null);
    form.reset(value === 'metric'
      ? { weight: 70, height: 1.75 }
      : { weight: 150, height_ft: 5, height_in: 8 }
    );
  };
  
  const onSubmit: SubmitHandler<any> = async (data) => {
    setIsLoading(true);
    setResult(null);
    try {
      let heightInMetersOrInches: number;
      if (unit === 'metric') {
        heightInMetersOrInches = data.height;
      } else {
        heightInMetersOrInches = (data.height_ft * 12) + data.height_in;
      }

      const bmiValue = calculateBmi(data.weight, heightInMetersOrInches, unit);
      const bmiCategory = getBmiCategory(bmiValue);
      const scale = await optimizeBmiScale({ bmiValue });

      setResult({ bmi: bmiValue, category: bmiCategory, scale, inputs: data });
    } catch (error) {
      console.error("Error calculating BMI or getting scale:", error);
      toast({
        variant: "destructive",
        title: "An error occurred",
        description: "Could not calculate BMI or generate visualization. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const generateCsv = () => {
    if (!result) return;
    const { inputs } = result;
    const headers = "Unit System,Weight,Height,BMI,Category\n";
    let heightStr: string;
    let weightStr: string;

    if (unit === 'metric') {
      const metricInputs = inputs as MetricFormValues;
      heightStr = `${metricInputs.height} m`;
      weightStr = `${metricInputs.weight} kg`;
    } else {
      const usInputs = inputs as UsFormValues;
      heightStr = `${usInputs.height_ft} ft ${usInputs.height_in} in`;
      weightStr = `${usInputs.weight} lbs`;
    }
    const row = `${unit},"${weightStr}","${heightStr}",${result.bmi.toFixed(2)},"${result.category}"\n`;

    const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(headers + row);
    const link = document.createElement("a");
    link.setAttribute("href", csvContent);
    link.setAttribute("download", "bmi_results.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  return (
    <div className="space-y-8">
      <Card className="w-full max-w-2xl mx-auto shadow-lg transition-all">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">BMI Calculator</CardTitle>
          <CardDescription>Enter your details to calculate your Body Mass Index.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormItem className="space-y-3">
                <Label>Unit System</Label>
                <RadioGroup
                  onValueChange={handleUnitChange}
                  defaultValue={unit}
                  className="flex flex-col sm:flex-row sm:space-x-4 sm:space-y-0"
                >
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl><RadioGroupItem value="metric" id="metric" /></FormControl>
                    <Label htmlFor="metric" className="font-normal cursor-pointer">Metric (kg, m)</Label>
                  </FormItem>
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl><RadioGroupItem value="us" id="us" /></FormControl>
                    <Label htmlFor="us" className="font-normal cursor-pointer">US Customary (lbs, ft, in)</Label>
                  </FormItem>
                </RadioGroup>
              </FormItem>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                 <FormField
                  control={form.control}
                  name="weight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Weight ({unit === 'metric' ? 'kg' : 'lbs'})</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.1" placeholder={unit === 'metric' ? 'e.g., 70' : 'e.g., 150'} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {unit === 'metric' ? (
                  <FormField
                    control={form.control}
                    name="height"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Height (m)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" placeholder="e.g., 1.75" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ) : (
                  <div className="space-y-2">
                    <Label>Height</Label>
                    <div className="flex gap-4">
                      <FormField
                        control={form.control}
                        name="height_ft"
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input type="number" step="1" placeholder="ft" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="height_in"
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <Input type="number" step="1" placeholder="in" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                )}
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Calculate BMI
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {result && (
        <Card className="w-full max-w-2xl mx-auto shadow-lg animate-in fade-in-50 duration-500">
          <CardHeader>
            <CardTitle className="font-headline text-3xl">Your Result</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 text-center">
            <div className="flex justify-center items-baseline gap-2">
              <p className="text-6xl font-bold text-primary">{result.bmi.toFixed(1)}</p>
              <p className="text-muted-foreground">kg/m²</p>
            </div>
            <div>
                <p className="text-xl font-semibold" style={{ color: getCategoryDetails(result.category).color }}>
                    {result.category}
                </p>
            </div>
            <BmiResultChart bmi={result.bmi} {...result.scale} />
            <div className="pt-4 grid grid-cols-2 sm:grid-cols-3 gap-4 text-left">
                {bmiCategories.map(cat => (
                    <div key={cat.name} className="flex items-start space-x-2">
                        <div className="mt-1 w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }}></div>
                        <div>
                            <p className="font-semibold text-sm">{cat.name}</p>
                            <p className="text-xs text-muted-foreground">{cat.range}</p>
                        </div>
                    </div>
                ))}
            </div>
          </CardContent>
          <CardFooter className="flex justify-end">
              <Button variant="outline" onClick={generateCsv}>
                  <Download className="mr-2 h-4 w-4" />
                  Export to Sheets
              </Button>
          </CardFooter>
        </Card>
      )}
      
      <Alert className="w-full max-w-2xl mx-auto">
        <Info className="h-4 w-4" />
        <AlertTitle>Disclaimer</AlertTitle>
        <AlertDescription>
          BMI is a screening tool and has limitations. It does not account for muscle mass, bone density, or fat distribution, and may not be accurate for athletes, pregnant women, or certain ethnic groups.
        </AlertDescription>
      </Alert>
    </div>
  );
}
