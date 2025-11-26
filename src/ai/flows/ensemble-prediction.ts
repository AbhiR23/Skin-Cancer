// src/ai/flows/ensemble-prediction.ts
'use server';

/**
 * @fileOverview An ensemble prediction AI agent that combines the outputs of EfficientNet and ViT.
 *
 * - generateEnsemblePrediction - A function that handles the ensemble prediction process.
 * - EnsemblePredictionInput - The input type for the generateEnsemblePrediction function.
 * - EnsemblePredictionOutput - The return type for the generateEnsemblePrediction function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EnsemblePredictionInputSchema = z.object({
  efficientNetPrediction: z.number().describe('The prediction from the EfficientNet model.'),
  visionTransformerPrediction: z.number().describe('The prediction from the Vision Transformer model.'),
  alpha: z.number().describe('The weight (alpha) to be applied to the EfficientNet prediction.'),
});
export type EnsemblePredictionInput = z.infer<typeof EnsemblePredictionInputSchema>;

const EnsemblePredictionOutputSchema = z.object({
  ensemblePrediction: z.number().describe('The final ensemble prediction.'),
});
export type EnsemblePredictionOutput = z.infer<typeof EnsemblePredictionOutputSchema>;

export async function generateEnsemblePrediction(input: EnsemblePredictionInput): Promise<EnsemblePredictionOutput> {
  return ensemblePredictionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'ensemblePredictionPrompt',
  input: {schema: EnsemblePredictionInputSchema},
  output: {schema: EnsemblePredictionOutputSchema},
  prompt: `You are an expert machine learning engineer.

You will combine the predictions from two models, EfficientNet and Vision Transformer, using a weighted average.

The EfficientNet prediction is: {{{efficientNetPrediction}}}
The Vision Transformer prediction is: {{{visionTransformerPrediction}}}
The weight (alpha) for EfficientNet is: {{{alpha}}}

Calculate the ensemble prediction using the formula: ensemble_prediction = alpha * efficientNetPrediction + (1 - alpha) * visionTransformerPrediction.
Return only the calculated ensemble prediction.
`,
});

const ensemblePredictionFlow = ai.defineFlow(
  {
    name: 'ensemblePredictionFlow',
    inputSchema: EnsemblePredictionInputSchema,
    outputSchema: EnsemblePredictionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
