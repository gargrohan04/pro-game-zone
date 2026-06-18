"use client";

import React, { useState } from 'react';
import { CompletedSession } from '@/lib/types';
import { summarizeAiPerformance } from '@/ai/flows/ai-performance-summary';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Sparkles, Loader2 } from 'lucide-react';

interface AiInsightsProps {
  history: CompletedSession[];
}

export function AiInsights({ history }: AiInsightsProps) {
  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      // Map to the format the AI expects
      const aiInput = {
        sessionHistory: history.map(s => ({
          stationName: s.stationName,
          durationMinutes: s.durationMinutes,
          revenue: s.revenue,
          startTime: s.startTime,
          players: s.players,
          paymentMethod: s.paymentMethod
        })),
        currencySymbol: '₹'
      };
      const result = await summarizeAiPerformance(aiInput);
      setSummary(result);
    } catch (error) {
      console.error("AI Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          AI Performance Analysis
        </CardTitle>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleGenerate} 
          disabled={loading || history.length === 0}
          className="h-8 text-xs"
        >
          {loading ? <Loader2 className="h-3 w-3 animate-spin mr-2" /> : <Sparkles className="h-3 w-3 mr-2" />}
          {summary ? 'Refresh Analysis' : 'Analyze Today'}
        </Button>
      </CardHeader>
      <CardContent>
        {summary ? (
          <div className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line animate-in fade-in slide-in-from-top-1 duration-500">
            {summary}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground italic">
            Click analyze to get an AI summary of today's performance, revenue splits, and popular stations.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
