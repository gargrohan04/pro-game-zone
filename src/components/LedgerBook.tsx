"use client";

import React, { useState } from 'react';
import { PlayerLedger } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { Search, User, CreditCard, Receipt, Wallet, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LedgerBookProps {
  ledgers: Record<string, PlayerLedger>;
  onSettle: (name: string, amount: number, method: 'Cash' | 'UPI') => void;
}

export function LedgerBook({ ledgers, onSettle }: LedgerBookProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPlayer, setSelectedPlayer] = useState<string | null>(null);
  const [settleAmount, setSettleAmount] = useState<string>('');
  const [settleMethod, setSettleMethod] = useState<'Cash' | 'UPI'>('Cash');
  const [isSettleOpen, setIsSettleOpen] = useState(false);

  const players = Object.keys(ledgers).filter(name => 
    name.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a, b) => ledgers[b].totalBalance - ledgers[a].totalBalance);

  const activeLedger = selectedPlayer ? ledgers[selectedPlayer] : null;

  const handleSettle = () => {
    if (selectedPlayer && settleAmount) {
      onSettle(selectedPlayer, parseInt(settleAmount), settleMethod);
      setSettleAmount('');
      setIsSettleOpen(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Player List */}
      <Card className="lg:col-span-1 border-border bg-card/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <User className="h-5 w-5" />
            Customer Accounts
          </CardTitle>
          <div className="relative mt-2">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search customers..." 
              className="pl-9 bg-background/50 h-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="max-h-[600px] overflow-y-auto">
            {players.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-sm">
                No accounts found.
              </div>
            ) : (
              players.map(name => (
                <button
                  key={name}
                  onClick={() => setSelectedPlayer(name)}
                  className={cn(
                    "w-full text-left p-4 border-b border-border/50 hover:bg-muted/50 transition-colors flex justify-between items-center",
                    selectedPlayer === name && "bg-primary/10 border-r-4 border-r-primary"
                  )}
                >
                  <div>
                    <div className="font-bold text-sm uppercase">{name}</div>
                    <div className="text-[10px] text-muted-foreground">
                      {ledgers[name].entries.length} transactions
                    </div>
                  </div>
                  <div className={cn(
                    "text-lg font-black",
                    ledgers[name].totalBalance > 0 ? "text-destructive" : "text-emerald-500"
                  )}>
                    ₹{ledgers[name].totalBalance}
                  </div>
                </button>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Ledger Details */}
      <Card className="lg:col-span-2 border-border bg-card/50">
        <CardHeader className="pb-3 border-b border-border/50">
          {selectedPlayer ? (
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <CardTitle className="text-2xl font-black text-white">{selectedPlayer}'s Ledger</CardTitle>
                <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold mt-1">
                  Current Due: <span className="text-destructive font-black">₹{activeLedger?.totalBalance}</span>
                </p>
              </div>
              <Dialog open={isSettleOpen} onOpenChange={setIsSettleOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">
                    <Wallet className="h-4 w-4 mr-2" /> Settle Account
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card">
                  <DialogHeader>
                    <DialogTitle>Settle Account - {selectedPlayer}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="bg-muted p-4 rounded-lg flex justify-between items-center">
                      <span className="text-sm font-bold uppercase text-muted-foreground">Total Balance Due</span>
                      <span className="text-2xl font-black text-destructive">₹{activeLedger?.totalBalance}</span>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-muted-foreground">Amount to Pay</label>
                      <Input 
                        type="number" 
                        placeholder="Enter amount" 
                        value={settleAmount}
                        onChange={(e) => setSettleAmount(e.target.value)}
                        className="bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-muted-foreground">Payment Method</label>
                      <Select value={settleMethod} onValueChange={(v: any) => setSettleMethod(v)}>
                        <SelectTrigger className="bg-background">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Cash">Cash</SelectItem>
                          <SelectItem value="UPI">UPI</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsSettleOpen(false)}>Cancel</Button>
                    <Button onClick={handleSettle} className="bg-emerald-600" disabled={!settleAmount}>
                      Record Payment
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          ) : (
            <CardTitle className="text-lg text-muted-foreground italic font-normal">
              Select a customer to view their ledger
            </CardTitle>
          )}
        </CardHeader>
        <CardContent className="p-0">
          {!selectedPlayer ? (
            <div className="flex flex-col items-center justify-center py-32 text-muted-foreground">
              <Receipt className="h-16 w-16 mb-4 opacity-10" />
              <p>Select an account from the left to manage payments.</p>
            </div>
          ) : (
            <div className="max-h-[600px] overflow-y-auto">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead className="w-[120px]">Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeLedger?.entries.map((entry) => (
                    <TableRow key={entry.id} className="hover:bg-muted/20">
                      <TableCell className="text-[10px] text-muted-foreground whitespace-nowrap">
                        {format(new Date(entry.date), 'dd MMM, HH:mm')}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium">{entry.description}</span>
                          <span className={cn(
                            "text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-full inline-block w-fit mt-1",
                            entry.type === 'debt' ? "bg-destructive/10 text-destructive" : "bg-emerald-500/10 text-emerald-500"
                          )}>
                            {entry.type === 'debt' ? (
                              <span className="flex items-center gap-1"><ArrowUpRight className="h-2 w-2" /> Session Debt</span>
                            ) : (
                              <span className="flex items-center gap-1"><ArrowDownLeft className="h-2 w-2" /> Settlement</span>
                            )}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className={cn(
                        "text-right font-bold text-lg",
                        entry.type === 'debt' ? "text-white" : "text-emerald-500"
                      )}>
                        {entry.type === 'debt' ? `₹${entry.amount}` : `-₹${entry.amount}`}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
