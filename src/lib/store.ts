'use client';

import { useEffect, useMemo } from 'react';
import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  query, 
  orderBy, 
  limit, 
  writeBatch
} from 'firebase/firestore';
import { useFirestore, useCollection } from '@/firebase';
import { Station, CompletedSession, STATIONS_CONFIG, PlayerPayment, PaymentMethod, PlayerLedger, CreditEntry } from './types';
import { useMemoFirebase } from '@/firebase/hooks/use-memo-firebase';

// Fixed ID for shared staff access across all devices
const STAFF_ZONE_ID = 'staff-zone';

export function useStore() {
  const firestore = useFirestore();

  // Queries using the shared staff ID
  const stationsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'users', STAFF_ZONE_ID, 'stations');
  }, [firestore]);

  const historyQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, 'users', STAFF_ZONE_ID, 'history'),
      orderBy('endTime', 'desc'),
      limit(100)
    );
  }, [firestore]);

  const ledgersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'users', STAFF_ZONE_ID, 'ledgers');
  }, [firestore]);

  const { data: stationsData, isLoading: stationsLoading } = useCollection<Station>(stationsQuery);
  const { data: historyData, isLoading: historyLoading } = useCollection<CompletedSession>(historyQuery);
  const { data: ledgersData, isLoading: ledgersLoading } = useCollection<PlayerLedger>(ledgersQuery);

  // Initialize stations if empty in the shared zone
  useEffect(() => {
    if (firestore && !stationsLoading && stationsData?.length === 0) {
      const batch = writeBatch(firestore);
      STATIONS_CONFIG.forEach(config => {
        const stationRef = doc(firestore, 'users', STAFF_ZONE_ID, 'stations', config.id);
        batch.set(stationRef, { ...config, status: 'available' });
      });
      batch.commit();
    }
  }, [firestore, stationsLoading, stationsData]);

  const stations = useMemo(() => stationsData || [], [stationsData]);
  const history = useMemo(() => historyData || [], [historyData]);
  const ledgers = useMemo(() => {
    const ledgerMap: Record<string, PlayerLedger> = {};
    ledgersData?.forEach(l => {
      ledgerMap[l.playerName] = l;
    });
    return ledgerMap;
  }, [ledgersData]);

  const isLoaded = !stationsLoading && !historyLoading && !ledgersLoading;

  const addCreditEntry = (playerName: string, entry: Omit<CreditEntry, 'id'>) => {
    if (!firestore) return;
    
    const ledgerRef = doc(firestore, 'users', STAFF_ZONE_ID, 'ledgers', playerName);
    const currentLedger = ledgers[playerName] || { playerName, entries: [], totalBalance: 0 };
    
    const newEntry: CreditEntry = {
      ...entry,
      id: Math.random().toString(36).substr(2, 9),
    };
    
    const newBalance = entry.type === 'debt' 
      ? currentLedger.totalBalance + entry.amount 
      : currentLedger.totalBalance - entry.amount;

    setDoc(ledgerRef, {
      ...currentLedger,
      entries: [newEntry, ...currentLedger.entries],
      totalBalance: newBalance
    }, { merge: true });
  };

  const settleCredit = (playerName: string, amount: number, method: 'Cash' | 'UPI') => {
    addCreditEntry(playerName, {
      date: new Date().toISOString(),
      amount,
      description: `Settlement via ${method}`,
      type: 'payment'
    });
  };

  const startSession = (stationId: string, players: string[], notes?: string) => {
    if (!firestore) return;
    const stationRef = doc(firestore, 'users', STAFF_ZONE_ID, 'stations', stationId);
    updateDoc(stationRef, {
      status: 'running',
      currentSession: {
        players,
        notes: notes || '',
        startTime: Date.now(),
        totalPausedTime: 0,
        elapsedSeconds: 0
      }
    });
  };

  const pauseSession = (stationId: string) => {
    if (!firestore) return;
    const station = stations.find(s => s.id === stationId);
    if (!station || !station.currentSession) return;

    const stationRef = doc(firestore, 'users', STAFF_ZONE_ID, 'stations', stationId);
    updateDoc(stationRef, {
      status: 'paused',
      'currentSession.lastPauseTime': Date.now()
    });
  };

  const resumeSession = (stationId: string) => {
    if (!firestore) return;
    const station = stations.find(s => s.id === stationId);
    if (!station || !station.currentSession || !station.currentSession.lastPauseTime) return;

    const pauseDuration = Date.now() - station.currentSession.lastPauseTime;
    const stationRef = doc(firestore, 'users', STAFF_ZONE_ID, 'stations', stationId);
    updateDoc(stationRef, {
      status: 'running',
      'currentSession.totalPausedTime': station.currentSession.totalPausedTime + pauseDuration,
      'currentSession.lastPauseTime': null
    });
  };

  const endSession = (stationId: string, payments: PlayerPayment[], paymentMethod: PaymentMethod) => {
    if (!firestore) return;
    const station = stations.find(s => s.id === stationId);
    if (!station || !station.currentSession) return;

    const endTime = Date.now();
    const durationMs = (endTime - station.currentSession.startTime) - station.currentSession.totalPausedTime;
    const durationMinutes = Math.max(1, Math.ceil(durationMs / 60000));
    
    // Calculate revenue based on whether it's a flat rate or per player
    const playerCount = station.currentSession.players.length || 1;
    const effectiveHourlyRate = station.isPerPlayer 
      ? station.hourlyRate * playerCount 
      : station.hourlyRate;
      
    const revenue = Math.ceil((durationMinutes / 60) * effectiveHourlyRate);

    const completed: CompletedSession = {
      id: Math.random().toString(36).substr(2, 9),
      stationId,
      stationName: station.name,
      players: station.currentSession.players,
      payments,
      notes: station.currentSession.notes || '',
      startTime: new Date(station.currentSession.startTime).toISOString(),
      endTime: new Date(endTime).toISOString(),
      durationMinutes,
      revenue,
      paymentMethod
    };

    const historyRef = doc(firestore, 'users', STAFF_ZONE_ID, 'history', completed.id);
    setDoc(historyRef, completed);

    const stationRef = doc(firestore, 'users', STAFF_ZONE_ID, 'stations', stationId);
    updateDoc(stationRef, { status: 'available', currentSession: null });

    if (paymentMethod === 'Credit') {
      payments.forEach(p => {
        if (p.amount > 0) {
          addCreditEntry(p.playerName, {
            date: new Date(endTime).toISOString(),
            amount: p.amount,
            description: `Session at ${station.name} (${durationMinutes}m)`,
            type: 'debt',
            sessionId: completed.id
          });
        }
      });
    }

    return completed;
  };

  return {
    stations,
    history,
    ledgers,
    startSession,
    pauseSession,
    resumeSession,
    endSession,
    settleCredit,
    isLoaded
  };
}
