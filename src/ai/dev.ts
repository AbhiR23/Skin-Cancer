import { config } from 'dotenv';
config();

import '@/ai/flows/uncertainty-estimation.ts';
import '@/ai/flows/ensemble-prediction.ts';
import '@/ai/flows/metadata-fusion.ts';
import '@/ai/flows/grad-cam-explanation.ts';