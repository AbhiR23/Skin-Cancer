import { z } from 'zod';

// Schema for form validation
export const LesionAnalysisSchema = z.object({
  age: z.coerce
    .number({ invalid_type_error: 'Please enter a valid age.' })
    .min(1, { message: 'Age must be between 1 and 120.' })
    .max(120, { message: 'Age must be between 1 and 120.' }),
  sex: z.enum(['male', 'female', 'other'], {
    required_error: 'Please select a gender.',
  }).refine(val => val && val.length > 0, { message: 'Please select a gender.'}),
  anatomicalSite: z.enum([
    'head_neck',
    'torso',
    'upper_extremity',
    'lower_extremity',
    'palms_soles',
    'other',
  ], {
    required_error: 'Please select an anatomical site.',
  }).refine(val => val && val.length > 0, { message: 'Please select an anatomical site.'}),
  image: z.instanceof(File, { message: 'An image is required.' })
    .refine((file) => file.size > 0, 'An image is required.')
    .refine((file) => file.size <= 5 * 1024 * 1024, `Max file size is 5MB.`)
    .refine(
      (file) => ['image/jpeg', 'image/png'].includes(file.type),
      'Only .jpg and .png formats are supported.'
    ),
});

export type LesionAnalysisFormState = {
    message: string;
    issues?: z.ZodIssue['path'][];
    data?: AnalysisResult | null;
} | {
    message: string;
    data?: AnalysisResult | null;
    issues?: undefined;
}


// Data types for the AI pipeline results
export interface AnalysisResult {
  predictedClass: string;
  confidence: number;
  isUncertain: boolean;
  uncertaintyScore: number;
  recommendation: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  explanationImageUrl: string;
  originalImageUrl: string;
  metadata: {
    age: number;
    sex: string;
    anatomicalSite: string;
  };
}

export const ANATOMICAL_SITES = {
  head_neck: 'Head/Neck',
  torso: 'Torso',
  upper_extremity: 'Upper Extremity',
  lower_extremity: 'Lower Extremity',
  palms_soles: 'Palms/Soles',
  other: 'Other/Unknown',
};

export const GENDERS = {
    male: 'Male',
    female: 'Female',
    other: 'Other'
}
