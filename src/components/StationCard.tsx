"use client";

import React, { useState, useEffect } from 'react';
import { Station, CompletedSession, PlayerPayment, PaymentMethod } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Play, Pause, Square, Users, Clock, Wallet, Plus, Trash2, StickyNote } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

interface StationCardProps {
  station: Station;
  onStart: (id: string, players: string[], notes?: string) => void;
  onPause: (id: string) => void;
  onResume: (id: string) => void;
  onEnd: (id: string, payments: PlayerPayment[], method: PaymentMethod) => CompletedSession | undefined;
}

export function StationCard({ station, onStart, onPause, onResume, onEnd }: StationCardProps) {
  const [players, setPlayers] = useState<string[]>(['']);
  const [notes, setNotes] = useState('');
  const [showEndDialog, setShowEndDialog] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [customPayments, setCustomPayments] = useState<Record<string, number>>({});
  const [lastCompleted, setLastCompleted] = useState<CompletedSession | null>(null);
  const [localSeconds, setLocalSeconds] = useState(0);

  const isRunning = station.status === 'running';
  const isPaused = station.status === 'paused';
  const isAvailable = station.status === 'available';

  useEffect(() => {
    let interval: any;
    if (isRunning && station.currentSession) {
      interval = setInterval(() => {
        const now = Date.now();
        const durationMs = (now - station.currentSession!.startTime) - station.currentSession!.totalPausedTime;
        setLocalSeconds(Math.floor(durationMs / 1000));
      }, 1000);
    } else if (isPaused && station.currentSession) {
      const now = station.currentSession.lastPauseTime || Date.now();
      const durationMs = (now - station.currentSession!.startTime) - station.currentSession!.totalPausedTime;
      setLocalSeconds(Math.floor(durationMs / 1000));
    }
    return () => clearInterval(interval);
  }, [isRunning, isPaused, station.currentSession]);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const calculateLiveBill = () => {
    const mins = Math.max(1, Math.ceil(localSeconds / 60));
    const playerCount = station.currentSession?.players.length || 1;
    const effectiveHourlyRate = station.isPerPlayer 
      ? station.hourlyRate * playerCount 
      : station.hourlyRate;
      
    return Math.ceil((mins / 60) * effectiveHourlyRate);
  };

  const handleAddPlayer = () => {
    if (players.length < 4) {
      setPlayers([...players, '']);
    }
  };

  const handlePlayerChange = (index: number, value: string) => {
    const newPlayers = [...players];
    newPlayers[index] = value;
    setPlayers(newPlayers);
  };

  const handleRemovePlayer = (index: number) => {
    if (players.length > 1) {
      setPlayers(players.filter((_, i) => i !== index));
    }
  };

  const handleStart = () => {
    const activePlayers = players.filter(p => p.trim() !== '');
    if (activePlayers.length === 0) return;
    onStart(station.id, activePlayers, notes);
    setPlayers(['']);
    setNotes('');
  };

  const handleEndClick = () => {
    const total = calculateLiveBill();
    const sessionPlayers = station.currentSession?.players || [];
    const equalShare = Math.floor(total / sessionPlayers.length);
    const remaining = total % sessionPlayers.length;
    
    const initialPayments: Record<string, number> = {};
    sessionPlayers.forEach((p, i) => {
      initialPayments[p] = equalShare + (i === 0 ? remaining : 0);
    });
    
    setCustomPayments(initialPayments);
    setShowEndDialog(true);
  };

  const handleSplitEqually = () => {
    const total = calculateLiveBill();
    const sessionPlayers = station.currentSession?.players || [];
    const equalShare = Math.floor(total / sessionPlayers.length);
    const remaining = total % sessionPlayers.length;
    
    const newPayments: Record<string, number> = {};
    sessionPlayers.forEach((p, i) => {
      newPayments[p] = equalShare + (i === 0 ? remaining : 0);
    });
    setCustomPayments(newPayments);
  };

  const handleConfirmEnd = () => {
    const paymentsArray: PlayerPayment[] = Object.entries(customPayments).map(([playerName, amount]) => ({
      playerName,
      amount
    }));
    
    const result = onEnd(station.id, paymentsArray, paymentMethod);
    if (result) {
      setLastCompleted(result);
      setShowEndDialog(false);
    }
  };

  const currentTotalAllocated = Object.values(customPayments).reduce((a, b) => a + b, 0);
  const totalBill = calculateLiveBill();

  return (
    <Card className={cn(
      "overflow-hidden transition-all duration-300 border-2 flex flex-col h-full",
      isRunning ? "running-glow border-primary/50" : "border-border",
      isPaused ? "bg-muted/30 border-yellow-500/30" : ""
    )}>
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-xl font-bold font-headline">{station.name}</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Rate: ₹{station.hourlyRate}/hr {station.isPerPlayer && "(per person)"}
            </p>
          </div>
          <Badge variant={isAvailable ? "secondary" : (isRunning ? "default" : "outline")} 
                 className={cn(
                   "uppercase tracking-wider px-2 py-0.5",
                   isAvailable && "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
                   isRunning && "bg-primary/20 text-primary border-primary/30",
                   isPaused && "bg-yellow-500/20 text-yellow-500 border-yellow-500/30"
                 )}>
            {station.status}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pt-2 flex-grow overflow-auto">
        {!isAvailable ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" /> Players:
              </div>
              <div className="flex flex-wrap gap-2">
                {station.currentSession?.players.map((p, i) => (
                  <Badge key={i} variant="outline" className="bg-background/50">{p}</Badge>
                ))}
              </div>
            </div>
            {station.currentSession?.notes && (
              <div className="bg-muted/30 p-2 rounded text-xs italic text-muted-foreground flex gap-2">
                <StickyNote className="h-3 w-3 shrink-0" />
                {station.currentSession.notes}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-muted/50 p-3 rounded-lg flex flex-col items-center">
                <div className="flex items-center gap-1 text-[10px] uppercase text-muted-foreground mb-1">
                  <Clock className="h-3 w-3" /> Timer
                </div>
                <div className="text-xl font-mono font-bold">
                  {formatTime(localSeconds)}
                </div>
              </div>
              <div className="bg-muted/50 p-3 rounded-lg flex flex-col items-center">
                <div className="flex items-center gap-1 text-[10px] uppercase text-muted-foreground mb-1">
                  <Wallet className="h-3 w-3" /> Bill
                </div>
                <div className="text-xl font-mono font-bold text-primary">
                  ₹{calculateLiveBill()}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-2">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <Label className="text-xs font-bold uppercase tracking-tight text-muted-foreground">Players (1-4)</Label>
                <Button variant="ghost" size="sm" onClick={handleAddPlayer} disabled={players.length >= 4} className="h-6 px-2 text-[10px]">
                  <Plus className="h-3 w-3 mr-1" /> Add Player
                </Button>
              </div>
              <div className="space-y-2">
                {players.map((p, i) => (
                  <div key={i} className="flex gap-2">
                    <Input 
                      placeholder={`Player ${i + 1} Name`}
                      value={p}
                      onChange={(e) => handlePlayerChange(i, e.target.value)}
                      className="h-8 text-sm bg-background/50"
                    />
                    {players.length > 1 && (
                      <Button variant="ghost" size="icon" onClick={() => handleRemovePlayer(i)} className="h-8 w-8 text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-tight text-muted-foreground">Notes (Optional)</Label>
              <Textarea 
                placeholder="e.g. VIP, Loser pays..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="text-xs bg-background/50 h-16 resize-none"
              />
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-2 gap-2 mt-auto">
        {isAvailable ? (
          <Button 
            className="w-full bg-secondary hover:bg-secondary/80 text-secondary-foreground"
            onClick={handleStart}
            disabled={players.every(p => !p.trim())}
          >
            <Play className="h-4 w-4 mr-2" /> Start Session
          </Button>
        ) : (
          <>
            {isRunning ? (
              <Button variant="outline" size="icon" onClick={() => onPause(station.id)}>
                <Pause className="h-4 w-4" />
              </Button>
            ) : (
              <Button variant="outline" size="icon" onClick={() => onResume(station.id)}>
                <Play className="h-4 w-4" />
              </Button>
            )}
            <Button variant="destructive" className="flex-1" onClick={handleEndClick}>
              <Square className="h-4 w-4 mr-2" /> End
            </Button>
          </>
        )}
      </CardFooter>

      {/* End Session Dialog */}
      <Dialog open={showEndDialog} onOpenChange={setShowEndDialog}>
        <DialogContent className="bg-card sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Complete Session - {station.name}</DialogTitle>
          </DialogHeader>
          <div className="py-2 space-y-4">
            <div className="bg-muted p-3 rounded-lg">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-muted-foreground uppercase font-bold">Total Bill:</span>
                <span className="text-2xl font-black text-primary">₹{totalBill}</span>
              </div>
              <div className="flex justify-between text-[10px] text-muted-foreground uppercase">
                <span>Players: {station.currentSession?.players.length}</span>
                <span>
                  {station.isPerPlayer 
                    ? `Per Person: ₹${station.hourlyRate}/hr` 
                    : `Split: ₹${Math.floor(totalBill / (station.currentSession?.players.length || 1))} each`}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1 h-8 text-xs" onClick={handleSplitEqually}>
                Split Equally
              </Button>
            </div>

            <div className="space-y-3">
              <Label className="text-xs font-bold uppercase text-muted-foreground">Payer Selection & Custom Split</Label>
              <div className="space-y-2 border rounded-lg p-2 bg-muted/20">
                {station.currentSession?.players.map((playerName) => (
                  <div key={playerName} className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium truncate flex-1">{playerName}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">₹</span>
                      <Input 
                        type="number"
                        className="w-20 h-8 text-right bg-background"
                        value={customPayments[playerName] || 0}
                        onChange={(e) => setCustomPayments({
                          ...customPayments,
                          [playerName]: parseInt(e.target.value) || 0
                        })}
                      />
                    </div>
                  </div>
                ))}
                <div className={cn(
                  "border-t pt-2 mt-2 flex justify-between items-center text-xs font-bold",
                  currentTotalAllocated === totalBill ? "text-emerald-500" : "text-destructive"
                )}>
                  <span>Allocated: ₹{currentTotalAllocated}</span>
                  {currentTotalAllocated !== totalBill && (
                    <span>Diff: ₹{totalBill - currentTotalAllocated}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase text-muted-foreground">Payment Method</Label>
              <Select value={paymentMethod} onValueChange={(v: any) => setPaymentMethod(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cash">Cash</SelectItem>
                  <SelectItem value="UPI">UPI</SelectItem>
                  <SelectItem value="Credit">Add to Credit Book / Ledger</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setShowEndDialog(false)}>Cancel</Button>
            <Button 
              className="bg-primary hover:bg-primary/90" 
              onClick={handleConfirmEnd}
              disabled={currentTotalAllocated !== totalBill}
            >
              Complete Session
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Print Preview Dialog */}
      <Dialog open={!!lastCompleted} onOpenChange={() => setLastCompleted(null)}>
        <DialogContent className="max-w-sm bg-white text-black p-0 overflow-hidden">
          <DialogHeader className="sr-only">
            <DialogTitle>Receipt Preview</DialogTitle>
          </DialogHeader>
          <div id="print-area" className="p-6 space-y-4 text-center font-mono">
            <div className="border-b-2 border-dashed border-black pb-4">
              <h2 className="text-2xl font-black">PRO GAME ZONE</h2>
              <p className="text-[10px]">Gaming Hub • Premium Experience</p>
            </div>
            <div className="text-left text-[10px] space-y-1">
              <div className="flex justify-between font-bold">
                <span>Receipt #: {lastCompleted?.id.toUpperCase()}</span>
                <span>{lastCompleted ? new Date(lastCompleted.endTime).toLocaleDateString() : ''}</span>
              </div>
              <p>Time: {lastCompleted ? new Date(lastCompleted.endTime).toLocaleTimeString() : ''}</p>
              <p>Station: {lastCompleted?.stationName}</p>
              <p>Duration: {lastCompleted?.durationMinutes} minutes</p>
            </div>
            
            <div className="border-y-2 border-dashed border-black py-3 my-2 space-y-2">
              <div className="text-left font-bold text-[10px] uppercase">Payment Summary</div>
              {lastCompleted?.payments.map((p, i) => (
                <div key={i} className="flex justify-between text-xs">
                  <span>{p.playerName}</span>
                  <span>₹{p.amount}</span>
                </div>
              ))}
              {lastCompleted?.notes && (
                <div className="text-left text-[10px] italic border-t border-dashed border-black pt-1">
                  Note: {lastCompleted.notes}
                </div>
              )}
            </div>

            <div className="flex justify-between font-black text-xl">
              <span>TOTAL</span>
              <span>₹{lastCompleted?.revenue}</span>
            </div>
            
            <div className="text-[10px] text-left pt-2">
              <p>Method: {lastCompleted?.paymentMethod}</p>
              {lastCompleted?.paymentMethod === 'Credit' && (
                <p className="text-destructive font-bold uppercase mt-1">Dues Added to Ledger</p>
              )}
            </div>
            
            <div className="pt-4 border-t border-dashed border-black">
              <p className="text-[10px] italic">THANK YOU FOR PLAYING!</p>
              <p className="text-[8px] text-gray-500 mt-1">Visit again soon</p>
            </div>
          </div>
          <div className="p-4 bg-muted no-print border-t flex flex-col gap-2">
            <Button className="w-full" onClick={() => window.print()}>Print Receipt</Button>
            <Button variant="outline" className="w-full" onClick={() => setLastCompleted(null)}>Close Dashboard</Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
