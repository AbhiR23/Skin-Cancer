'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import { ANATOMICAL_SITES, GENDERS, LesionAnalysisSchema, type LesionAnalysisFormState } from '@/lib/definitions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Loader2, Upload, Microscope } from 'lucide-react';
import Image from 'next/image';

type FormValues = z.infer<typeof LesionAnalysisSchema>;

interface ImageUploadFormProps {
  formAction: (payload: FormData) => void;
  state: LesionAnalysisFormState;
}

function SubmitButton() {
  const [pending, setPending] = useState(false);
  
  // A bit of a hack to get pending state from the form submission
  React.useEffect(() => {
    const form = document.querySelector('form');
    if (form) {
      const onSubmit = (e: Event) => {
        const formData = new FormData(form);
        const image = formData.get('image') as File;
        if (image && image.size > 0) {
            setPending(true);
        }
      };
      form.addEventListener('submit', onSubmit);
      return () => form.removeEventListener('submit', onSubmit);
    }
  }, []);

  return (
    <Button type="submit" variant="accent" size="lg" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Analyzing...
        </>
      ) : (
        <>
          <Microscope className="mr-2 h-4 w-4" />
          Analyze Lesion
        </>
      )}
    </Button>
  );
}


export function ImageUploadForm({ formAction, state }: ImageUploadFormProps) {
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(LesionAnalysisSchema),
    defaultValues: {
      age: undefined,
      sex: undefined,
      anatomicalSite: undefined,
      image: null,
    },
    mode: 'onBlur',
  });

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      form.setValue('image', file);
      form.clearErrors('image');
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Upload className="h-6 w-6 text-primary" />
            </div>
            <div>
                <CardTitle className="text-2xl font-headline">New Analysis</CardTitle>
                <CardDescription>Upload an image and fill in the details below.</CardDescription>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form action={formAction} className="space-y-6">
            <FormField
              control={form.control}
              name="image"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Lesion Image</FormLabel>
                  <FormControl>
                    <div className="flex items-center justify-center w-full">
                      <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-secondary hover:bg-muted">
                        {imagePreview ? (
                            <Image src={imagePreview} alt="Image preview" width={150} height={150} className="object-contain h-44 w-auto p-2"/>
                        ) : (
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <Upload className="w-8 h-8 mb-4 text-muted-foreground" />
                            <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                            <p className="text-xs text-muted-foreground">PNG or JPG (MAX. 5MB)</p>
                            </div>
                        )}
                        <Input id="dropzone-file" type="file" className="hidden" accept="image/png, image/jpeg" onChange={handleImageChange} />
                      </label>
                    </div>
                  </FormControl>
                  <FormMessage>{form.formState.errors.image?.message?.toString() || state.issues?.image?.[0]}</FormMessage>
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g. 45" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} />
                    </FormControl>
                    <FormMessage>{form.formState.errors.age?.message || state.issues?.age?.[0]}</FormMessage>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="sex"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sex</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(GENDERS).map(([key, value]) => (
                            <SelectItem key={key} value={key}>{value}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage>{form.formState.errors.sex?.message || state.issues?.sex?.[0]}</FormMessage>
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="anatomicalSite"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Anatomical Site</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select lesion location" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.entries(ANATOMICAL_SITES).map(([key, value]) => (
                            <SelectItem key={key} value={key}>{value}</SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <FormMessage>{form.formState.errors.anatomicalSite?.message || state.issues?.anatomicalSite?.[0]}</FormMessage>
                </FormItem>
              )}
            />

            <SubmitButton />
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
