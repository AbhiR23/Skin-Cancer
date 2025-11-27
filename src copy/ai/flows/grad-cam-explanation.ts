'use server';

/**
 * @fileOverview A Genkit flow that generates Grad-CAM heatmaps to visualize areas of importance for model predictions.
 *
 * - generateGradCAMExplanation - A function that handles the Grad-CAM explanation process.
 * - GenerateGradCAMExplanationInput - The input type for the generateGradCAMExplanation function.
 * - GenerateGradCAMExplanationOutput - The return type for the generateGradCAMExplanation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateGradCAMExplanationInputSchema = z.object({
  image: z
    .string()
    .describe(
      "The image to generate a Grad-CAM explanation for, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  predictedClass: z.string().describe('The predicted class of the image.'),
  modelType: z.enum(['EfficientNet', 'VisionTransformer']).describe('The type of model used to make the prediction.'),
});
export type GenerateGradCAMExplanationInput = z.infer<
  typeof GenerateGradCAMExplanationInputSchema
>;

const GenerateGradCAMExplanationOutputSchema = z.object({
  explanationImageUrl: z
    .string()
    .describe(
      'The URL of the generated Grad-CAM explanation image, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Corrected data URI description
    ),
  explanationText: z.string().describe('A textual explanation of the Grad-CAM heatmap.'),
});

export type GenerateGradCAMExplanationOutput = z.infer<
  typeof GenerateGradCAMExplanationOutputSchema
>;

export async function generateGradCAMExplanation(
  input: GenerateGradCAMExplanationInput
): Promise<GenerateGradCAMExplanationOutput> {
  return gradCAMExplanationFlow(input);
}

const gradCAMExplanationPrompt = ai.definePrompt({
  name: 'gradCAMExplanationPrompt',
  input: {schema: GenerateGradCAMExplanationInputSchema},
  output: {schema: GenerateGradCAMExplanationOutputSchema},
  prompt: `You are an AI expert specializing in explaining deep learning model predictions using Grad-CAM heatmaps.

You are provided with an image, the predicted class for that image, and the type of model used to make the prediction.

Your task is to generate a Grad-CAM heatmap that highlights the areas of the image that were most important for the model's prediction.  Also explain the heatmap.

Image: {{media url=image}}
Predicted Class: {{{predictedClass}}}
Model Type: {{{modelType}}}

Based on the heatmap, provide a textual explanation of why the model made the prediction it did.  Explain which areas of the image contributed most to the model's decision.

Return the URL of the generated Grad-CAM explanation image and the textual explanation.
`,
});

const gradCAMExplanationFlow = ai.defineFlow(
  {
    name: 'gradCAMExplanationFlow',
    inputSchema: GenerateGradCAMExplanationInputSchema,
    outputSchema: GenerateGradCAMExplanationOutputSchema,
  },
  async input => {
    const {output} = await gradCAMExplanationPrompt(input);
    return output!;
  }
);
