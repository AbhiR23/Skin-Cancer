'use client';

import { AnalysisResult } from '@/lib/definitions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ShieldAlert, Stethoscope, Lightbulb, RefreshCw, BarChart } from 'lucide-react';
import Image from 'next/image';

interface ResultsDisplayProps {
  result: AnalysisResult;
  onReset: () => void;
}

export function ResultsDisplay({ result, onReset }: ResultsDisplayProps) {
    
  const getRiskLevelVariant = (): 'default' | 'secondary' | 'destructive' => {
    switch (result.riskLevel) {
      case 'High':
        return 'destructive';
      case 'Medium':
        return 'default';
      case 'Low':
        return 'secondary';
      default:
        return 'secondary';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence > 0.8) return 'bg-green-500';
    if (confidence > 0.5) return 'bg-yellow-500';
    return 'bg-red-500';
  }

  return (
    <div className="space-y-8 animate-in fade-in-0 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
            <h1 className="text-3xl font-bold font-headline">Analysis Results</h1>
            <p className="text-muted-foreground">Review the AI-powered analysis of the provided lesion.</p>
        </div>
        <Button onClick={onReset} variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Analyze Another Image
        </Button>
      </div>

      <Alert variant="destructive">
        <ShieldAlert className="h-4 w-4" />
        <AlertTitle>Not a Medical Diagnosis</AlertTitle>
        <AlertDescription>
          This tool is for informational purposes only and is not a substitute for professional medical advice. Please consult a qualified dermatologist.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Stethoscope/> Prediction Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                        <div>
                            <p className="text-sm text-muted-foreground mb-1">Predicted Class</p>
                            <h2 className="text-3xl font-bold">{result.predictedClass}</h2>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground mb-1">Estimated Risk Level</p>
                             <Badge variant={getRiskLevelVariant()} className="text-lg">{result.riskLevel}</Badge>
                        </div>
                    </div>
                    
                    <Separator />

                    <div>
                        <p className="text-sm text-muted-foreground mb-1">Confidence Score</p>
                        <div className="flex items-center gap-4">
                            <Progress value={result.confidence * 100} className="w-full h-3" indicatorClassName={getConfidenceColor(result.confidence)} />
                            <span className="font-bold text-lg">{(result.confidence * 100).toFixed(1)}%</span>
                        </div>
                    </div>

                    {result.isUncertain && (
                        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                            <h4 className="font-semibold text-amber-800">High Uncertainty Detected</h4>
                            <p className="text-sm text-amber-700">The model is uncertain about this prediction. The confidence score is low and/or variance is high.</p>
                        </div>
                    )}

                    <Separator />
                    
                    <div>
                        <p className="text-sm text-muted-foreground mb-1">AI Recommendation</p>
                        <p className="font-medium">{result.recommendation}</p>
                    </div>

                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Lightbulb /> Explainability (Grad-CAM)</CardTitle>
                    <CardDescription>Visualizing where the AI model is "looking". Red areas are most influential for the prediction.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <h3 className="font-semibold text-center">Original Image</h3>
                        <div className="aspect-square relative rounded-lg overflow-hidden border">
                            <Image src={result.originalImageUrl} alt="Original Lesion" layout="fill" objectFit="cover" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <h3 className="font-semibold text-center">Explanation Heatmap</h3>
                        <div className="aspect-square relative rounded-lg overflow-hidden border">
                             <Image src={result.originalImageUrl} alt="Original Lesion" layout="fill" objectFit="cover" />
                             <Image src={result.explanationImageUrl} alt="Grad-CAM Heatmap" layout="fill" objectFit="cover" className="opacity-50" data-ai-hint="heatmap color"/>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
        
        <div className="lg:col-span-1">
             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><BarChart /> Analysis Data</CardTitle>
                    <CardDescription>Metadata and scores used in this analysis.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                   <div className="flex justify-between">
                       <span className="text-muted-foreground">Age</span>
                       <span className="font-medium">{result.metadata.age}</span>
                   </div>
                   <div className="flex justify-between">
                       <span className="text-muted-foreground">Sex</span>
                       <span className="font-medium capitalize">{result.metadata.sex}</span>
                   </div>
                    <div className="flex justify-between">
                       <span className="text-muted-foreground">Anatomical Site</span>
                       <span className="font-medium capitalize">{result.metadata.anatomicalSite.replace(/_/g, ' ')}</span>
                   </div>
                   <Separator />
                   <div className="flex justify-between">
                       <span className="text-muted-foreground">Uncertainty Score</span>
                       <span className="font-medium">{result.uncertaintyScore.toFixed(3)}</span>
                   </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
