'use server';

/**
 * @fileOverview A flow to determine the ideal display range and step scale for the BMI graph using generative AI.
 *
 * - optimizeBmiScale - A function that returns the optimal BMI scale parameters.
 * - OptimizeBmiScaleInput - The input type for the optimizeBmiScale function.
 * - OptimizeBmiScaleOutput - The return type for the optimizeBmiScale function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OptimizeBmiScaleInputSchema = z.object({
  bmiValue: z.number().describe('The calculated BMI value.'),
});

export type OptimizeBmiScaleInput = z.infer<typeof OptimizeBmiScaleInputSchema>;

const OptimizeBmiScaleOutputSchema = z.object({
  minRange: z.number().describe('The minimum value for the BMI scale range.'),
  maxRange: z.number().describe('The maximum value for the BMI scale range.'),
  step: z.number().describe('The step value for the BMI scale.'),
});

export type OptimizeBmiScaleOutput = z.infer<typeof OptimizeBmiScaleOutputSchema>;

export async function optimizeBmiScale(input: OptimizeBmiScaleInput): Promise<OptimizeBmiScaleOutput> {
  return optimizeBmiScaleFlow(input);
}

const prompt = ai.definePrompt({
  name: 'optimizeBmiScalePrompt',
  input: {schema: OptimizeBmiScaleInputSchema},
  output: {schema: OptimizeBmiScaleOutputSchema},
  prompt: `Given a BMI value of {{bmiValue}}, determine the ideal display range (minRange and maxRange) and step scale for a BMI graph to ensure clear visualization.

Consider the following:
- The BMI scale should include the BMI value.
- The scale should be easy to read and interpret.
- The step should create a clear visual seperation between BMI categories

Respond in JSON format.`,
});

const optimizeBmiScaleFlow = ai.defineFlow(
  {
    name: 'optimizeBmiScaleFlow',
    inputSchema: OptimizeBmiScaleInputSchema,
    outputSchema: OptimizeBmiScaleOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
