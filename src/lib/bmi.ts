export type UnitSystem = 'metric' | 'us';

export type BmiCategory = 'Underweight' | 'Normal Weight' | 'Overweight' | 'Obesity Class I' | 'Obesity Class II' | 'Obesity Class III' | 'Unknown';

export function calculateBmi(weight: number, height: number, unit: UnitSystem): number {
  if (height <= 0 || weight <= 0) {
    return 0;
  }
  if (unit === 'metric') {
    // weight in kg, height in m
    return weight / (height * height);
  } else {
    // weight in lbs, height in in
    return (weight / (height * height)) * 703;
  }
}

export function getBmiCategory(bmi: number): BmiCategory {
  if (bmi <= 0) return 'Unknown';
  if (bmi < 18.5) return 'Underweight';
  if (bmi >= 18.5 && bmi < 25) return 'Normal Weight';
  if (bmi >= 25 && bmi < 30) return 'Overweight';
  if (bmi >= 30 && bmi < 35) return 'Obesity Class I';
  if (bmi >= 35 && bmi < 40) return 'Obesity Class II';
  if (bmi >= 40) return 'Obesity Class III';
  return 'Unknown';
}

type CategoryDetails = {
    color: string;
    range: string;
};

export function getCategoryDetails(category: BmiCategory): CategoryDetails {
    const details = bmiCategories.find(c => c.name === category || (category.startsWith('Obesity') && c.name.startsWith('Obesity')));
    if (details) {
        return { color: details.color, range: details.range };
    }
    const obesityDetails = bmiCategories.find(c => c.name.includes(category));
    if (obesityDetails) {
        return { color: obesityDetails.color, range: obesityDetails.range };
    }
    
    switch (category) {
        case 'Obesity Class I': return { color: 'hsl(var(--chart-4))', range: '30.0 to 34.9' };
        case 'Obesity Class II': return { color: 'hsl(var(--chart-4))', range: '35.0 to 39.9' };
        case 'Obesity Class III': return { color: 'hsl(var(--chart-5))', range: '40.0 or greater' };
        default: return { color: 'hsl(var(--muted))', range: 'N/A' };
    }
}

export const bmiCategories = [
    { name: 'Underweight', range: '< 18.5', min: 0, max: 18.5, color: 'hsl(var(--chart-1))' },
    { name: 'Normal Weight', range: '18.5 - 24.9', min: 18.5, max: 25, color: 'hsl(var(--chart-2))' },
    { name: 'Overweight', range: '25.0 - 29.9', min: 25, max: 30, color: 'hsl(var(--chart-3))' },
    { name: 'Obesity I', range: '30.0 - 34.9', min: 30, max: 35, color: 'hsl(var(--chart-4))' },
    { name: 'Obesity II', range: '35.0 - 39.9', min: 35, max: 40, color: 'hsl(var(--chart-4))' },
    { name: 'Obesity III', range: '≥ 40.0', min: 40, max: 60, color: 'hsl(var(--chart-5))' },
];
