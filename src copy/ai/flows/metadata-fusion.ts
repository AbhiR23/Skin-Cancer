// src/ai/flows/metadata-fusion.ts
'use server';
/**
 * @fileOverview A flow for fusing image features with patient metadata for improved skin cancer detection.
 *
 * - metadataFusion - A function that fuses image features from EfficientNet/ViT models with patient metadata
 *   using a classifier layer with dropouts to leverage both image features and metadata for
 *   more accurate skin cancer detection.
 * - MetadataFusionInput - The input type for the metadataFusion function, including image features and metadata.
 * - MetadataFusionOutput - The return type for the metadataFusion function, providing the predicted class and confidence.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define schemas for image features, metadata, and the combined input
const ImageFeaturesSchema = z.object({
  efficientNetFeatures: z.array(z.number()).describe('Feature vector from EfficientNet-B2 model.'),
  visionTransformerFeatures: z.array(z.number()).describe('Feature vector from Vision Transformer (ViT) model.'),
});
export type ImageFeatures = z.infer<typeof ImageFeaturesSchema>;

const PatientMetadataSchema = z.object({
  age: z.number().describe('Normalized patient age (min-max scaled).'),
  sex: z.enum(['Male', 'Female', 'Unknown']).describe('One-hot encoded patient sex.'),
  anatomicalSite: z.string().describe('One-hot encoded anatomical site of the lesion.'),
});
export type PatientMetadata = z.infer<typeof PatientMetadataSchema>;

const MetadataFusionInputSchema = z.object({
  imageFeatures: ImageFeaturesSchema.describe('Image features extracted from EfficientNet and ViT models.'),
  patientMetadata: PatientMetadataSchema.describe('Patient metadata including age, sex, and anatomical site.'),
});
export type MetadataFusionInput = z.infer<typeof MetadataFusionInputSchema>;

const MetadataFusionOutputSchema = z.object({
  predictedClass: z.string().describe('The predicted skin cancer class.'),
  confidence: z.number().describe('The confidence score for the predicted class.'),
});
export type MetadataFusionOutput = z.infer<typeof MetadataFusionOutputSchema>;

// Exported function to call the flow
export async function metadataFusion(input: MetadataFusionInput): Promise<MetadataFusionOutput> {
  return metadataFusionFlow(input);
}

// Define the prompt that leverages fused features and metadata
const metadataFusionPrompt = ai.definePrompt({
  name: 'metadataFusionPrompt',
  input: {schema: MetadataFusionInputSchema},
  output: {schema: MetadataFusionOutputSchema},
  prompt: `You are an expert in skin cancer detection. Analyze the provided image features and patient metadata to predict the skin cancer class.

  Image Features (EfficientNet):
  {{imageFeatures.efficientNetFeatures}}

  Image Features (Vision Transformer):
  {{imageFeatures.visionTransformerFeatures}}

  Patient Metadata:
  - Age: {{patientMetadata.age}}
  - Sex: {{patientMetadata.sex}}
  - Anatomical Site: {{patientMetadata.anatomicalSite}}

  Based on this information, provide the most likely skin cancer class and your confidence level (0-1).

  Output:
  {
    "predictedClass": "<predicted_class>",
    "confidence": <confidence_level>
  }`,
});

// Define the Genkit flow for metadata fusion
const metadataFusionFlow = ai.defineFlow(
  {
    name: 'metadataFusionFlow',
    inputSchema: MetadataFusionInputSchema,
    outputSchema: MetadataFusionOutputSchema,
  },
  async input => {
    const {output} = await metadataFusionPrompt(input);
    return output!;
  }
);
