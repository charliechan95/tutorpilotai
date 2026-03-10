'use server';
/**
 * @fileOverview This file implements a Genkit flow for clarifying lesson material.
 *
 * - clarifyLessonMaterial - A function that allows learners to ask questions or request clarification on lesson material.
 * - ClarifyLessonMaterialInput - The input type for the clarifyLessonMaterial function.
 * - ClarifyLessonMaterialOutput - The return type for the clarifyLessonMaterial function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ClarifyLessonMaterialInputSchema = z.object({
  lessonMaterial: z
    .string()
    .describe('The lesson content the user is currently studying.'),
  userQuestion: z
    .string()
    .describe('The question or clarification request from the user.'),
});
export type ClarifyLessonMaterialInput = z.infer<
  typeof ClarifyLessonMaterialInputSchema
>;

const ClarifyLessonMaterialOutputSchema = z.object({
  clarification: z.string().describe('The AI tutor\u0027s elaborated answer or clarification.'),
});
export type ClarifyLessonMaterialOutput = z.infer<
  typeof ClarifyLessonMaterialOutputSchema
>;

export async function clarifyLessonMaterial(
  input: ClarifyLessonMaterialInput
): Promise<ClarifyLessonMaterialOutput> {
  return clarifyLessonMaterialFlow(input);
}

const clarifyLessonMaterialPrompt = ai.definePrompt({
  name: 'clarifyLessonMaterialPrompt',
  input: {schema: ClarifyLessonMaterialInputSchema},
  output: {schema: ClarifyLessonMaterialOutputSchema},
  prompt: `You are an AI tutor designed to provide clear, relevant, accurate, and elaborative answers to a learner's questions.

The learner is currently studying the following material:

Lesson Material:
---
{{{lessonMaterial}}}
---

The learner has asked the following question or requested clarification:

User Question:
---
{{{userQuestion}}}
---

Please provide a detailed and helpful clarification or answer based on the provided lesson material and the user's question. Focus on deepening their understanding and addressing any potential confusion. Ensure your explanation is easy to understand and directly addresses the query.`,
});

const clarifyLessonMaterialFlow = ai.defineFlow(
  {
    name: 'clarifyLessonMaterialFlow',
    inputSchema: ClarifyLessonMaterialInputSchema,
    outputSchema: ClarifyLessonMaterialOutputSchema,
  },
  async input => {
    const {output} = await clarifyLessonMaterialPrompt(input);
    return output!;
  }
);
