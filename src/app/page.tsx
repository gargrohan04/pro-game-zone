
"use client";

import React from 'react';
import { useStore } from '@/lib/store';
import { StationCard } from '@/components/StationCard';
import { HistoryTable } from '@/components/HistoryTable';
import { LedgerBook } from '@/components/LedgerBook';
import { AiInsights } from '@/components/AiInsights';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutDashboard, History, BarChart3, Clock, Zap, Wallet, CreditCard, AlertCircle, BookOpen, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';

export default function Dashboard() {
  const { stations, history, ledgers, startSession, pauseSession, resumeSession, endSession, settleCredit, isLoaded } = useStore();

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background">
        <Zap className="h-12 w-12 text-primary animate-pulse" />
        <p className="text-muted-foreground font-medium flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading Command Center...
        </p>
      </div>
    );
  }

  const todayStr = new Date().toDateString();
  const todayHistory = history.filter(s => new Date(s.endTime).toDateString() === todayStr);
  
  const totalRevenueToday = todayHistory.reduce((acc, curr) => acc + curr.revenue, 0);
  
  const creditRevenueToday = todayHistory
    .filter(s => s.paymentMethod === 'Credit')
    .reduce((acc, curr) => acc + curr.revenue, 0);
    
  const cashRevenueToday = todayHistory
    .filter(s => s.paymentMethod === 'Cash')
    .reduce((acc, curr) => acc + curr.revenue, 0);
    
  const upiRevenueToday = todayHistory
    .filter(s => s.paymentMethod === 'UPI')
    .reduce((acc, curr) => acc + curr.revenue, 0);

  const totalOutstanding = Object.values(ledgers).reduce((acc, curr) => acc + curr.totalBalance, 0);
  
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthHistory = history.filter(s => {
    const d = new Date(s.endTime);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });
  const totalRevenueMonth = monthHistory.reduce((acc, curr) => acc + curr.revenue, 0);

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8 no-print">
      <header className="mb-8 space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-black font-headline tracking-tight text-white flex items-center gap-3">
              <Zap className="h-8 w-8 text-primary fill-primary" />
              PRO GAME ZONE
            </h1>
            <p className="text-muted-foreground font-medium flex items-center gap-2">
              Station Command Dashboard • <span className="text-primary/70">Staff Access</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-3 items-center">
            <Card className="bg-primary/10 border-primary/20 px-6 py-3 min-w-[140px]">
              <div className="text-[10px] uppercase text-primary font-bold tracking-widest mb-1">Today Total</div>
              <div className="text-2xl font-black text-white">₹{totalRevenueToday}</div>
            </Card>
            <Card className="bg-destructive/10 border-destructive/20 px-6 py-3 min-w-[140px]">
              <div className="text-[10px] uppercase text-destructive font-bold tracking-widest mb-1">Total Credit</div>
              <div className="text-2xl font-black text-white">₹{totalOutstanding}</div>
            </Card>
          </div>
        </div>
      </header>

      <main>
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="bg-muted/50 p-1 border border-border overflow-x-auto w-full flex-nowrap justify-start">
            <TabsTrigger value="dashboard" className="gap-2 data-[state=active]:bg-primary shrink-0">
              <LayoutDashboard className="h-4 w-4" /> Dashboard
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2 data-[state=active]:bg-primary shrink-0">
              <History className="h-4 w-4" /> History
            </TabsTrigger>
            <TabsTrigger value="ledger" className="gap-2 data-[state=active]:bg-primary shrink-0">
              <BookOpen className="h-4 w-4" /> Credit Book
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-2 data-[state=active]:bg-primary shrink-0">
              <BarChart3 className="h-4 w-4" /> Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6 outline-none">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {stations.map(station => (
                <StationCard 
                  key={station.id}
                  station={station}
                  onStart={startSession}
                  onPause={pauseSession}
                  onResume={resumeSession}
                  onEnd={endSession}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="history" className="outline-none">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  Recent Sessions
                </h2>
              </div>
              <HistoryTable sessions={history} />
            </div>
          </TabsContent>

          <TabsContent value="ledger" className="outline-none">
            <LedgerBook ledgers={ledgers} onSettle={settleCredit} />
          </TabsContent>

          <TabsContent value="analytics" className="outline-none space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="bg-emerald-500/5 border-emerald-500/20">
                <CardContent className="pt-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-xs text-emerald-500 uppercase font-bold mb-1">Cash (Today)</div>
                      <div className="text-3xl font-bold text-white">₹{cashRevenueToday}</div>
                    </div>
                    <Wallet className="h-5 w-5 text-emerald-500 opacity-50" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-blue-500/5 border-blue-500/20">
                <CardContent className="pt-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-xs text-blue-500 uppercase font-bold mb-1">UPI (Today)</div>
                      <div className="text-3xl font-bold text-white">₹{upiRevenueToday}</div>
                    </div>
                    <CreditCard className="h-5 w-5 text-blue-500 opacity-50" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-destructive/5 border-destructive/20">
                <CardContent className="pt-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-xs text-destructive uppercase font-bold mb-1">Credit Issued (Today)</div>
                      <div className="text-3xl font-bold text-white">₹{creditRevenueToday}</div>
                    </div>
                    <AlertCircle className="h-5 w-5 text-destructive opacity-50" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="pt-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-xs text-primary uppercase font-bold mb-1">Monthly Total</div>
                      <div className="text-3xl font-bold text-white">₹{totalRevenueMonth}</div>
                    </div>
                    <BarChart3 className="h-5 w-5 text-primary opacity-50" />
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <AiInsights history={todayHistory} />
            
            <Separator className="my-4" />
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold">Daily Breakdown</h3>
                <Badge variant="outline" className="text-[10px]">{todayHistory.length} Sessions Today</Badge>
              </div>
              <div className="bg-muted/10 p-4 rounded-xl border border-border/50">
                <HistoryTable sessions={todayHistory} />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
