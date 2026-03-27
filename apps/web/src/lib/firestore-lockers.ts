import type { DocumentData, QueryDocumentSnapshot } from "firebase/firestore";
import type { LockerCell, LockerSize, LockerStatus } from "@/lib/locker-data";
import { lockerCells } from "@/lib/locker-data";

const validSizes = new Set<LockerSize>(["S", "M", "L", "XL"]);
const validStatuses = new Set<LockerStatus>(["free", "occupied", "maintenance"]);

function normalizeSize(value: unknown): LockerSize {
  return typeof value === "string" && validSizes.has(value as LockerSize)
    ? (value as LockerSize)
    : "S";
}

function normalizeStatus(value: unknown): LockerStatus {
  return typeof value === "string" && validStatuses.has(value as LockerStatus)
    ? (value as LockerStatus)
    : "free";
}

export function mapLockerCell(doc: QueryDocumentSnapshot<DocumentData>): LockerCell {
  const data = doc.data();

  return {
    id: doc.id,
    code: typeof data.code === "string" ? data.code : doc.id,
    size: normalizeSize(data.size),
    status: normalizeStatus(data.status),
    currentStorageId:
      typeof data.currentStorageId === "string" ? data.currentStorageId : null
  };
}

export function getFallbackCells() {
  return lockerCells;
}

