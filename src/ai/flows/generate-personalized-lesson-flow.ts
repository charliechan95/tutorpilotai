'use server';
/**
 * @fileOverview A Genkit flow for generating a personalized lesson plan based on a given subject.
 *
 * - generatePersonalizedLesson - A function that handles the lesson plan generation process.
 * - GeneratePersonalizedLessonInput - The input type for the generatePersonalizedLesson function.
 * - GeneratePersonalizedLessonOutput - The return type for the generatePersonalizedLesson function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePersonalizedLessonInputSchema = z.object({
  subject: z
    .string()
    .describe('The subject or topic for which to generate a lesson plan.'),
});
export type GeneratePersonalizedLessonInput = z.infer<
  typeof GeneratePersonalizedLessonInputSchema
>;

const LessonModuleSchema = z.object({
  title: z.string().describe('The title of the lesson module.'),
  content: z
    .string()
    .describe('Initial learning material and explanation for this module.'),
});

const GeneratePersonalizedLessonOutputSchema = z.object({
  lessonPlanTitle: z.string().describe('The overall title of the lesson plan.'),
  modules: z
    .array(LessonModuleSchema)
    .describe('An array of structured lesson modules.'),
});
export type GeneratePersonalizedLessonOutput = z.infer<
  typeof GeneratePersonalizedLessonOutputSchema
>;

export async function generatePersonalizedLesson(
  input: GeneratePersonalizedLessonInput
): Promise<GeneratePersonalizedLessonOutput> {
  return generatePersonalizedLessonFlow(input);
}

const generateLessonPlanPrompt = ai.definePrompt({
  name: 'generateLessonPlanPrompt',
  input: {schema: GeneratePersonalizedLessonInputSchema},
  output: {schema: GeneratePersonalizedLessonOutputSchema},
  prompt: `You are an expert educator tasked with creating a personalized lesson plan.

The user will provide a subject or topic. Your goal is to create a structured lesson plan for this subject, broken down into manageable modules.
For each module, provide a clear title and initial learning material/content that introduces the topic.

Ensure the content is engaging and easy to understand for a learner starting their journey in this subject.

Subject: {{{subject}}}`,
});

const generatePersonalizedLessonFlow = ai.defineFlow(
  {
    name: 'generatePersonalizedLessonFlow',
    inputSchema: GeneratePersonalizedLessonInputSchema,
    outputSchema: GeneratePersonalizedLessonOutputSchema,
  },
  async input => {
    const {output} = await generateLessonPlanPrompt(input);
    return output!;
  }
);
