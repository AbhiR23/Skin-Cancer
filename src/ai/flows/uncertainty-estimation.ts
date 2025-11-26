// uncertainty-estimation.ts
'use server';
/**
 * @fileOverview Implements uncertainty estimation using Monte Carlo Dropout and softmax rejection.
 *
 * - estimateUncertainty - Estimates prediction uncertainty and flags uncertain predictions.
 * - UncertaintyEstimationInput - The input type for the estimateUncertainty function.
 * - UncertaintyEstimationOutput - The return type for the estimateUncertainty function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const UncertaintyEstimationInputSchema = z.object({
  predictedClass: z.string().describe('The predicted class from the ensemble model.'),
  confidence: z.number().describe('The confidence score from the ensemble model (highest class probability).'),
  variance: z.number().describe('The variance of the probability vector from Monte Carlo Dropout.'),
  predictiveEntropy: z.number().describe('The predictive entropy from Monte Carlo Dropout.'),
});
export type UncertaintyEstimationInput = z.infer<typeof UncertaintyEstimationInputSchema>;

const UncertaintyEstimationOutputSchema = z.object({
  uncertainty: z.number().describe('The overall uncertainty score, combining variance and entropy.'),
  isUncertain: z.boolean().describe('Whether the prediction is uncertain based on the softmax rejection rule.'),
  recommendation: z.string().describe('A recommendation to the user based on the uncertainty level.'),
});
export type UncertaintyEstimationOutput = z.infer<typeof UncertaintyEstimationOutputSchema>;

export async function estimateUncertainty(input: UncertaintyEstimationInput): Promise<UncertaintyEstimationOutput> {
  return uncertaintyEstimationFlow(input);
}

const uncertaintyEstimationPrompt = ai.definePrompt({
  name: 'uncertaintyEstimationPrompt',
  input: {schema: UncertaintyEstimationInputSchema},
  output: {schema: UncertaintyEstimationOutputSchema},
  prompt: `You are an AI assistant designed to estimate the uncertainty of skin cancer predictions and provide recommendations.

  Given the following information, determine the overall uncertainty and whether the prediction should be flagged as uncertain.

  Predicted Class: {{{predictedClass}}}
  Confidence: {{{confidence}}}
  Variance: {{{variance}}}
  Predictive Entropy: {{{predictiveEntropy}}}

  Consider a high uncertainty if the confidence is low (e.g., < 0.45) OR if variance and entropy are high.

  If the prediction is uncertain, recommend the user to seek a dermatologist. Otherwise, reassure them but still advise regular check-ups.

  Output the uncertainty score (combine variance and entropy), a boolean indicating uncertainty, and a recommendation message.

  Example:
  {
    "uncertainty": 0.75,
    "isUncertain": true,
    "recommendation": "The prediction is uncertain. We highly recommend consulting a dermatologist for further evaluation."
  }
  `,
});

const uncertaintyEstimationFlow = ai.defineFlow(
  {
    name: 'uncertaintyEstimationFlow',
    inputSchema: UncertaintyEstimationInputSchema,
    outputSchema: UncertaintyEstimationOutputSchema,
  },
  async input => {
    const {output} = await uncertaintyEstimationPrompt(input);
    return output!;
  }
);
