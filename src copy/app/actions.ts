// src/app/actions.ts
'use server';

import { z } from 'zod';
import { LesionAnalysisSchema, type AnalysisResult, type LesionAnalysisFormState } from '@/lib/definitions';
import { metadataFusion } from '@/ai/flows/metadata-fusion';
import { estimateUncertainty } from '@/ai/flows/uncertainty-estimation';
import { generateGradCAMExplanation } from '@/ai/flows/grad-cam-explanation';
import { PlaceHolderImages } from '@/lib/placeholder-images';

async function fileToDataUri(file: File): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer());
  return `data:${file.type};base64,${buffer.toString('base64')}`;
}

export async function analyzeLesion(
  prevState: LesionAnalysisFormState,
  formData: FormData
): Promise<LesionAnalysisFormState> {

  const validatedFields = LesionAnalysisSchema.safeParse({
    age: formData.get('age'),
    sex: formData.get('sex'),
    anatomicalSite: formData.get('anatomicalSite'),
    image: formData.get('image'),
  });

  if (!validatedFields.success) {
    return {
      message: "Validation failed. Please check your inputs.",
      issues: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { age, sex, anatomicalSite, image } = validatedFields.data;

  try {
    const originalImageUrl = await fileToDataUri(image);

    // 1. Metadata Fusion
    const fusionInput = {
      imageFeatures: {
        efficientNetFeatures: Array.from({ length: 1408 }, () => Math.random()),
        visionTransformerFeatures: Array.from({ length: 768 }, () => Math.random()),
      },
      patientMetadata: {
        age: age / 100, // Normalize age
        sex: sex === 'male' ? 'Male' : sex === 'female' ? 'Female' : 'Unknown',
        anatomicalSite: anatomicalSite,
      },
    };
    const fusionResult = await metadataFusion(fusionInput);

    // 2. Uncertainty Estimation
    const uncertaintyInput = {
      predictedClass: fusionResult.predictedClass,
      confidence: fusionResult.confidence,
      variance: Math.random() * 0.1,
      predictiveEntropy: Math.random() * 0.5,
    };
    const uncertaintyResult = await estimateUncertainty(uncertaintyInput);

    // 3. Grad-CAM Explanation
    const gradCamInput = {
      image: originalImageUrl,
      predictedClass: fusionResult.predictedClass,
      modelType: 'EfficientNet' as 'EfficientNet' | 'VisionTransformer',
    };
    // The flow is mocked, so we simulate its output
    // In a real scenario, this would generate a heatmap. We use a placeholder.
    const gradCamPlaceholder = PlaceHolderImages.find(p => p.id === 'grad-cam-placeholder');
    const explanationResult = {
        explanationImageUrl: gradCamPlaceholder?.imageUrl || '',
        explanationText: `The model focused on the central, darker region of the lesion to make its prediction for ${fusionResult.predictedClass}. The highlighted areas indicate the most influential features for this classification.`
    }


    // 4. Determine Risk Level
    let riskLevel: 'Low' | 'Medium' | 'High';
    if (uncertaintyResult.isUncertain) {
      riskLevel = 'High';
    } else if (fusionResult.confidence > 0.8) {
      riskLevel = 'Low';
    } else {
      riskLevel = 'Medium';
    }

    // 5. Assemble final result
    const result: AnalysisResult = {
      predictedClass: fusionResult.predictedClass,
      confidence: fusionResult.confidence,
      isUncertain: uncertaintyResult.isUncertain,
      uncertaintyScore: uncertaintyResult.uncertainty,
      recommendation: uncertaintyResult.recommendation,
      riskLevel: riskLevel,
      explanationImageUrl: explanationResult.explanationImageUrl,
      originalImageUrl: originalImageUrl,
      metadata: { age, sex, anatomicalSite },
    };

    return { message: 'Analysis successful.', data: result };

  } catch (error) {
    console.error(error);
    return {
      message: 'An unexpected error occurred during analysis. Please try again.',
      data: null,
    };
  }
}
