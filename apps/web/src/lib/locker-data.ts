export type LockerSize = "S" | "M" | "L" | "XL";
export type LockerStatus = "free" | "occupied" | "maintenance";

export type LockerCell = {
  id: string;
  code: string;
  size: LockerSize;
  status: LockerStatus;
  currentStorageId: string | null;
};

export const lockerCells: LockerCell[] = [
  { id: "cell-1", code: "A-01", size: "S", status: "free", currentStorageId: null },
  { id: "cell-2", code: "A-02", size: "S", status: "occupied", currentStorageId: "storage-104" },
  { id: "cell-3", code: "B-01", size: "M", status: "free", currentStorageId: null },
  { id: "cell-4", code: "B-02", size: "M", status: "maintenance", currentStorageId: null },
  { id: "cell-5", code: "C-01", size: "L", status: "occupied", currentStorageId: "storage-105" },
  { id: "cell-6", code: "D-01", size: "XL", status: "free", currentStorageId: null }
];

export const statusLabels: Record<LockerStatus, string> = {
  free: "Свободна",
  occupied: "Занята",
  maintenance: "Обслуживание"
};

export function getLockerStats(cells: LockerCell[] = lockerCells) {
  return cells.reduce(
    (acc, cell) => {
      acc.total += 1;
      acc[cell.status] += 1;
      return acc;
    },
    { total: 0, free: 0, occupied: 0, maintenance: 0 }
  );
}
