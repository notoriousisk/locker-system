"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { LockerGrid } from "@/components/locker-grid";
import { db } from "@/lib/firebase-client";
import { mapLockerCell } from "@/lib/firestore-lockers";
import { getLockerStats, lockerCells, type LockerCell } from "@/lib/locker-data";

export function PublicPageContent() {
  const [cells, setCells] = useState<LockerCell[]>(lockerCells);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const cellsQuery = query(collection(db, "publicCells"), orderBy("code"));

    return onSnapshot(
      cellsQuery,
      (snapshot) => {
        const nextCells = snapshot.docs.map(mapLockerCell);

        setCells(nextCells.length > 0 ? nextCells : lockerCells);
        setLoading(false);
        setError(null);
      },
      (snapshotError) => {
        setLoading(false);
        setError(snapshotError.message);
      }
    );
  }, []);

  const stats = getLockerStats(cells);

  return (
    <section className="page">
      <div className="hero">
        <div>
          <p className="eyebrow">Public Route</p>
          <h2>Текущая визуализация состояния ячеек</h2>
          <p className="lead">
            Публичная страница читает Firestore коллекцию `publicCells` в реальном времени.
          </p>
        </div>
        <div className="stats">
          <div className="statCard">
            <span>Всего</span>
            <strong>{stats.total}</strong>
          </div>
          <div className="statCard">
            <span>Свободно</span>
            <strong>{stats.free}</strong>
          </div>
          <div className="statCard">
            <span>Занято</span>
            <strong>{stats.occupied}</strong>
          </div>
        </div>
      </div>

      {loading ? <p className="inlineNote">Загрузка данных из Firestore...</p> : null}
      {error ? <p className="inlineError">Не удалось загрузить publicCells: {error}</p> : null}

      <LockerGrid cells={cells} />
    </section>
  );
}

