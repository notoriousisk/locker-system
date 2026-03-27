import type { LockerCell } from "@/lib/locker-data";
import { statusLabels } from "@/lib/locker-data";

const sizeHeights = {
  S: 120,
  M: 160,
  L: 210,
  XL: 260
} as const;

const statusClasses = {
  free: "lockerCell lockerCellFree",
  occupied: "lockerCell lockerCellOccupied",
  maintenance: "lockerCell lockerCellMaintenance"
} as const;

type LockerGridProps = {
  cells: LockerCell[];
};

export function LockerGrid({ cells }: LockerGridProps) {
  return (
    <div className="lockerGrid">
      {cells.map((cell) => (
        <article
          className={statusClasses[cell.status]}
          key={cell.id}
          style={{ minHeight: sizeHeights[cell.size] }}
        >
          <div className="lockerHeader">
            <strong>{cell.code}</strong>
            <span className="lockerSize">{cell.size}</span>
          </div>
          <p className="lockerStatus">{statusLabels[cell.status]}</p>
          <p className="lockerMeta">
            {cell.currentStorageId ? `Хранение: ${cell.currentStorageId}` : "Нет активного хранения"}
          </p>
        </article>
      ))}
    </div>
  );
}
