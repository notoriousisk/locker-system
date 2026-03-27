"use client";

import { useEffect, useState } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User
} from "firebase/auth";
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  writeBatch
} from "firebase/firestore";
import { LockerGrid } from "@/components/locker-grid";
import { auth, db, googleProvider } from "@/lib/firebase-client";
import { mapLockerCell } from "@/lib/firestore-lockers";
import {
  getLockerStats,
  lockerCells,
  statusLabels,
  type LockerCell,
  type LockerStatus
} from "@/lib/locker-data";

export function AdminPageContent() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cells, setCells] = useState<LockerCell[]>(lockerCells);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<string | null>(null);

  useEffect(() => {
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!user) {
      setCells(lockerCells);
      setLoading(false);
      return;
    }

    setLoading(true);

    const cellsQuery = query(collection(db, "cells"), orderBy("code"));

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
  }, [user]);

  async function handleSignIn() {
    setPendingAction("signin");
    setError(null);

    try {
      googleProvider.setCustomParameters({ prompt: "select_account" });
      await signInWithPopup(auth, googleProvider as GoogleAuthProvider);
    } catch (signInError) {
      setError(signInError instanceof Error ? signInError.message : "Ошибка входа");
    } finally {
      setPendingAction(null);
    }
  }

  async function handleSignOut() {
    setPendingAction("signout");
    setError(null);

    try {
      await signOut(auth);
    } catch (signOutError) {
      setError(signOutError instanceof Error ? signOutError.message : "Ошибка выхода");
    } finally {
      setPendingAction(null);
    }
  }

  async function seedDemoLayout() {
    setPendingAction("seed");
    setError(null);

    try {
      const batch = writeBatch(db);

      lockerCells.forEach((cell) => {
        const adminRef = doc(db, "cells", cell.id);
        const publicRef = doc(db, "publicCells", cell.id);
        const payload = {
          code: cell.code,
          size: cell.size,
          status: cell.status,
          currentStorageId: cell.currentStorageId,
          updatedAt: serverTimestamp()
        };

        batch.set(adminRef, payload, { merge: true });
        batch.set(publicRef, payload, { merge: true });
      });

      const eventRef = doc(collection(db, "events"));

      batch.set(eventRef, {
        actorEmail: user?.email ?? null,
        createdAt: serverTimestamp(),
        type: "seed_demo_layout"
      });

      await batch.commit();
    } catch (seedError) {
      setError(seedError instanceof Error ? seedError.message : "Ошибка заполнения демо-данных");
    } finally {
      setPendingAction(null);
    }
  }

  async function updateCellStatus(cell: LockerCell, status: LockerStatus) {
    setPendingAction(cell.id);
    setError(null);

    try {
      const batch = writeBatch(db);
      const adminRef = doc(db, "cells", cell.id);
      const publicRef = doc(db, "publicCells", cell.id);
      const eventRef = doc(collection(db, "events"));

      const payload = {
        code: cell.code,
        size: cell.size,
        status,
        currentStorageId: cell.currentStorageId,
        updatedAt: serverTimestamp()
      };

      batch.set(adminRef, payload, { merge: true });
      batch.set(publicRef, payload, { merge: true });
      batch.set(eventRef, {
        actorEmail: user?.email ?? null,
        cellId: cell.id,
        createdAt: serverTimestamp(),
        nextStatus: status,
        previousStatus: cell.status,
        type: "cell_status_changed"
      });

      await batch.commit();
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Ошибка обновления статуса");
    } finally {
      setPendingAction(null);
    }
  }

  const stats = getLockerStats(cells);

  return (
    <section className="page">
      <div className="hero">
        <div>
          <p className="eyebrow">Admin Route</p>
          <h2>Панель оператора камеры хранения</h2>
          <p className="lead">
            В бесплатном режиме админка пишет в Firestore напрямую через Google Auth и
            Firestore Rules.
          </p>
        </div>
        <div className="stats">
          <div className="statCard">
            <span>Свободно</span>
            <strong>{stats.free}</strong>
          </div>
          <div className="statCard">
            <span>Занято</span>
            <strong>{stats.occupied}</strong>
          </div>
          <div className="statCard">
            <span>Обслуживание</span>
            <strong>{stats.maintenance}</strong>
          </div>
        </div>
      </div>

      <section className="adminTableSection">
        <div className="sectionHeader">
          <h3>Доступ администратора</h3>
          <p>
            Используй Google Sign-In. После этого правила Firestore должны разрешить
            чтение и запись коллекций `cells`, `publicCells` и `events`.
          </p>
        </div>
        <div className="actionBar">
          {user ? (
            <>
              <span className="inlineNote">Вошли как {user.email}</span>
              <button
                className="actionButton actionButtonGhost"
                onClick={handleSignOut}
                type="button"
              >
                {pendingAction === "signout" ? "Выход..." : "Выйти"}
              </button>
              <button className="actionButton" onClick={seedDemoLayout} type="button">
                {pendingAction === "seed" ? "Заполнение..." : "Заполнить демо-данные"}
              </button>
            </>
          ) : (
            <button className="actionButton" onClick={handleSignIn} type="button">
              {pendingAction === "signin" ? "Вход..." : "Войти через Google"}
            </button>
          )}
        </div>
      </section>

      {authLoading ? <p className="inlineNote">Проверка авторизации...</p> : null}
      {loading ? <p className="inlineNote">Загрузка коллекции cells...</p> : null}
      {error ? <p className="inlineError">Ошибка: {error}</p> : null}

      <LockerGrid cells={cells} />

      <section className="adminTableSection">
        <div className="sectionHeader">
          <h3>Состояние ячеек</h3>
          <p>Пока статусы можно менять только из админки. Это вписывается в бесплатную схему.</p>
        </div>
        <div className="tableWrap">
          <table className="adminTable">
            <thead>
              <tr>
                <th>Код</th>
                <th>Размер</th>
                <th>Статус</th>
                <th>Текущее хранение</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {cells.map((cell) => (
                <tr key={cell.id}>
                  <td>{cell.code}</td>
                  <td>{cell.size}</td>
                  <td>{statusLabels[cell.status]}</td>
                  <td>{cell.currentStorageId ?? "Нет"}</td>
                  <td>
                    <div className="tableActions">
                      <button
                        className="tableAction"
                        disabled={!user || pendingAction === cell.id || cell.status === "free"}
                        onClick={() => updateCellStatus(cell, "free")}
                        type="button"
                      >
                        Свободна
                      </button>
                      <button
                        className="tableAction"
                        disabled={
                          !user || pendingAction === cell.id || cell.status === "occupied"
                        }
                        onClick={() => updateCellStatus(cell, "occupied")}
                        type="button"
                      >
                        Занята
                      </button>
                      <button
                        className="tableAction"
                        disabled={
                          !user || pendingAction === cell.id || cell.status === "maintenance"
                        }
                        onClick={() => updateCellStatus(cell, "maintenance")}
                        type="button"
                      >
                        Сервис
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}

