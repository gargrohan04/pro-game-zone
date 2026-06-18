'use server';
/**
 * @fileOverview An AI agent that summarizes daily performance trends and station popularity.
 *
 * - summarizeAiPerformance - A function that handles the AI performance summary process.
 * - AiPerformanceSummaryInput - The input type for the summarizeAiPerformance function.
 * - AiPerformanceSummaryOutput - The return type for the summarizeAiPerformance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SessionHistoryItemSchema = z.object({
  stationName: z.string().describe('The name of the gaming station.'),
  durationMinutes: z.number().int().positive().describe('The duration of the session in minutes.'),
  revenue: z.number().positive().describe('The revenue generated from this session.'),
  startTime: z.string().datetime().describe('The start time of the session in ISO 8601 format.'),
  players: z.array(z.string()).describe('The list of players for the session.'),
  paymentMethod: z.string().describe('Payment status: Cash, UPI, or Credit.'),
});

const AiPerformanceSummaryInputSchema = z.object({
  sessionHistory: z.array(SessionHistoryItemSchema).describe('A list of all gaming sessions for the day.'),
  currencySymbol: z.string().default('₹').describe('The currency symbol to use in the summary.'),
});
export type AiPerformanceSummaryInput = z.infer<typeof AiPerformanceSummaryInputSchema>;

const AiPerformanceSummaryOutputSchema = z.string().describe('A summary of daily performance trends and station popularity.');
export type AiPerformanceSummaryOutput = z.infer<typeof AiPerformanceSummaryOutputSchema>;

export async function summarizeAiPerformance(input: AiPerformanceSummaryInput): Promise<AiPerformanceSummaryOutput> {
  return aiPerformanceSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiPerformanceSummaryPrompt',
  input: {schema: AiPerformanceSummaryInputSchema},
  output: {schema: AiPerformanceSummaryOutputSchema},
  prompt: `You are an AI assistant for the Pro Game Zone management system. Your task is to analyze the provided session history for the day and generate a concise summary covering daily performance trends, station popularity, and credit status.

Focus on:
- Overall revenue for the day and the breakdown of Cash, UPI, and Credit amounts.
- Total session duration and count.
- Most and least popular stations.
- Insights into multi-player popularity (e.g., "WWE on PS5 is attracting large groups").
- Mention specific "Credit" amounts that were added to customer books today.

Here is the session history for today:

{{#if sessionHistory}}
  {{#each sessionHistory}}
    - Station: {{stationName}}, Duration: {{durationMinutes}} mins, Revenue: {{{../currencySymbol}}}{{revenue}} ({{paymentMethod}}), Players: {{#each players}}{{this}}{{#unless @last}}, {{/unless}}{{/each}}
  {{/each}}
{{else}}
  No sessions recorded for today.
{{/if}}

Provide a summary in a professional narrative format.`,
});

const aiPerformanceSummaryFlow = ai.defineFlow(
  {
    name: 'aiPerformanceSummaryFlow',
    inputSchema: AiPerformanceSummaryInputSchema,
    outputSchema: AiPerformanceSummaryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate AI performance summary.');
    }
    return output;
  }
);
