'use server';
/**
 * @fileOverview An AI tutor flow for answering student questions.
 *
 * - askAiTutor - A function that handles the question-answering process.
 * - AiTutorInput - The input type for the askAiTutor function.
 * - AiTutorOutput - The return type for the askAiTutor function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {AuthError} from '@/lib/server-auth';
import {admitTutorQuestion} from '@/lib/tutor-access';

const AiTutorInputSchema = z.object({
  question: z.string().describe('The question the user is asking the AI tutor.'),
});
export type AiTutorInput = z.infer<typeof AiTutorInputSchema>;

const AiTutorOutputSchema = z.object({
  answer: z.string().describe("The AI tutor's answer to the question."),
});
export type AiTutorOutput = z.infer<typeof AiTutorOutputSchema>;

export type AskAiTutorResult = AiTutorOutput & {error?: string; remaining?: number};

/**
 * Answers a general question. Only for signed-in students with an activated account, and
 * counted in the same daily limit as the paper tutor. Errors come back as `error` (server
 * action exceptions are hidden from the browser in production).
 */
export async function askAiTutor(input: AiTutorInput, idToken: string): Promise<AskAiTutorResult> {
  const question = String(input?.question ?? '').trim().slice(0, 2000);
  if (!question) return {answer: '', error: 'Please type a question.'};
  let remaining: number;
  try {
    ({remaining} = await admitTutorQuestion(idToken));
  } catch (e) {
    if (e instanceof AuthError) return {answer: '', error: e.message};
    console.error('[tutor] access check failed', e);
    return {answer: '', error: 'Could not check your account. Please try again.'};
  }
  try {
    const out = await aiTutorFlow({question});
    return {...out, remaining};
  } catch (e) {
    console.error('[tutor] generation failed', e);
    return {answer: '', error: 'The AI tutor is not available right now. Please try again in a moment.', remaining};
  }
}

const prompt = ai.definePrompt({
  name: 'aiTutorPrompt',
  input: {schema: AiTutorInputSchema},
  output: {schema: AiTutorOutputSchema},
  prompt: `You are an expert AI tutor for students in Cameroon. Your goal is to provide clear, concise, and helpful answers to their academic questions. When relevant, try to use examples that resonate with the Cameroonian curriculum (e.g., GCE, University of Buea/Bamenda).

Answer the following question:
"{{{question}}}"

Provide the answer in a clear and well-formatted way. Use markdown for formatting if necessary (e.g., lists, bold text). Do not use LaTeX or $ signs: write maths in plain text with Unicode (x², √, ×, ÷, ≤, π).`,
});

const aiTutorFlow = ai.defineFlow(
  {
    name: 'aiTutorFlow',
    inputSchema: AiTutorInputSchema,
    outputSchema: AiTutorOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
