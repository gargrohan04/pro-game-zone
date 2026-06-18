"use client";

import React from 'react';
import { CompletedSession } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { StickyNote } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HistoryTableProps {
  sessions: CompletedSession[];
}

export function HistoryTable({ sessions }: HistoryTableProps) {
  if (sessions.length === 0) {
    return (
      <div className="text-center py-10 bg-muted/20 rounded-xl border border-dashed">
        <p className="text-muted-foreground">No sessions recorded yet.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border overflow-hidden">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead>Players & Payments</TableHead>
            <TableHead>Station</TableHead>
            <TableHead>Time Info</TableHead>
            <TableHead>Revenue</TableHead>
            <TableHead>Method</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sessions.map((session) => (
            <TableRow key={session.id} className="hover:bg-muted/30">
              <TableCell className="max-w-[200px]">
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap gap-1">
                    {session.players?.map((p, i) => (
                      <span key={i} className="text-[10px] font-semibold px-1.5 py-0.5 bg-muted rounded">
                        {p}
                      </span>
                    ))}
                  </div>
                  <div className="text-[10px] text-muted-foreground flex flex-col mt-1">
                    {session.payments?.map((pmt, i) => (
                      <span key={i}>{pmt.playerName}: ₹{pmt.amount}</span>
                    ))}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{session.stationName}</span>
                </div>
              </TableCell>
              <TableCell className="text-[10px] text-muted-foreground">
                <div className="flex flex-col">
                  <span>{format(new Date(session.startTime), 'HH:mm')} - {format(new Date(session.endTime), 'HH:mm')}</span>
                  <span className="opacity-70">{format(new Date(session.startTime), 'dd MMM')} • {session.durationMinutes}m</span>
                </div>
              </TableCell>
              <TableCell className="font-bold text-primary">₹{session.revenue}</TableCell>
              <TableCell>
                <Badge 
                  variant={session.paymentMethod === 'Credit' ? 'destructive' : 'outline'} 
                  className={cn(
                    "text-[10px] uppercase",
                    session.paymentMethod === 'Cash' && "border-emerald-500/50 text-emerald-500",
                    session.paymentMethod === 'UPI' && "border-blue-500/50 text-blue-500"
                  )}
                >
                  {session.paymentMethod}
                </Badge>
              </TableCell>
              <TableCell>
                {session.notes && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <StickyNote className="h-4 w-4 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="text-xs">{session.notes}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
