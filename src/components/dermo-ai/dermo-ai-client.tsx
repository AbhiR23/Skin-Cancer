'use client';

import { useActionState } from 'react';
import { analyzeLesion } from '@/app/actions';
import { ImageUploadForm } from '@/components/dermo-ai/image-upload-form';
import { ResultsDisplay } from '@/components/dermo-ai/results-display';
import { type LesionAnalysisFormState } from '@/lib/definitions';
import React, { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Microscope, Sparkles } from 'lucide-react';

const initialState: LesionAnalysisFormState = {
  message: '',
  data: null,
};

export default function DermoAIClient() {
  const [state, formAction] = useActionState(analyzeLesion, initialState);
  const { toast } = useToast();
  const [showResults, setShowResults] = React.useState(false);
  const placeholderImage = PlaceHolderImages.find(p => p.id === 'skin-lesion-placeholder');

  useEffect(() => {
    if (state.message && state.message !== 'Analysis successful.' && !state.issues) {
      toast({
        variant: 'destructive',
        title: 'An Error Occurred',
        description: state.message,
      });
    }
    if (state.data) {
      setShowResults(true);
    }
  }, [state, toast]);

  const handleReset = () => {
    setShowResults(false);
    // Reset state if needed, though starting a new form does this implicitly
  };

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      {showResults && state.data ? (
        <ResultsDisplay result={state.data} onReset={handleReset} />
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12">
          <ImageUploadForm formAction={formAction} state={state} />
          <Card className="hidden md:flex flex-col">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                   <Microscope className="h-6 w-6 text-primary" />
                </div>
                <div>
                    <CardTitle className="text-2xl font-headline">Welcome to DermoAI</CardTitle>
                    <CardDescription>Your AI-powered skin lesion analysis tool.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col flex-grow">
              <div className="relative aspect-video w-full overflow-hidden rounded-lg mb-4">
                {placeholderImage && (
                    <Image
                        src={placeholderImage.imageUrl}
                        alt={placeholderImage.description}
                        fill
                        className="object-cover"
                        data-ai-hint={placeholderImage.imageHint}
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                )}
              </div>
              <div className="space-y-4 text-sm text-muted-foreground">
                <div className="flex items-start gap-3">
                    <Sparkles className="h-5 w-5 mt-0.5 shrink-0 text-primary" />
                    <p>
                        Upload a clear, well-lit image of a skin lesion and provide patient metadata for a comprehensive analysis.
                    </p>
                </div>
                <div className="flex items-start gap-3">
                    <Sparkles className="h-5 w-5 mt-0.5 shrink-0 text-primary" />
                    <p>
                        Our advanced models will generate a prediction, an uncertainty score, and a visual explanation to aid in understanding the result.
                    </p>
                </div>
                 <div className="flex items-start gap-3">
                    <Sparkles className="h-5 w-5 mt-0.5 shrink-0 text-primary" />
                    <p>
                        <strong>Disclaimer:</strong> DermoAI is an informational tool and does not provide a medical diagnosis. Always consult a qualified dermatologist for any health concerns.
                    </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
