/**
 * 시 / 분 / 초 스크롤 컬럼 — TimePicker와 DateTimePicker가 함께 쓰는 내부 부품.
 */
import { useLayoutEffect, useRef } from "react";
import { startOfDay } from "date-fns";
import { cx } from "../DatePicker/pickerShared";

export type TimePrecision = "hour" | "minute" | "second";

/** precision보다 작은 단위(와 밀리초)를 0으로 맞춥니다. */
export function truncateTime(date: Date, precision: TimePrecision) {
  const next = new Date(date);
  next.setMilliseconds(0);
  if (precision !== "second") next.setSeconds(0);
  if (precision === "hour") next.setMinutes(0);
  return next;
}

/** 시 단위는 "14시", 그 외는 "14:30" / "14:30:00". */
export function formatTimeLabel(date: Date, precision: TimePrecision) {
  const pad = (n: number) => String(n).padStart(2, "0");
  if (precision === "hour") return `${pad(date.getHours())}시`;
  const hm = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  return precision === "second" ? `${hm}:${pad(date.getSeconds())}` : hm;
}

export const TIME_MASK: Record<TimePrecision, string> = {
  hour: "HH",
  minute: "HH:mm",
  second: "HH:mm:ss",
};

type Unit = "hour" | "minute" | "second";

const UNITS: { unit: Unit; count: number; label: string }[] = [
  { unit: "hour", count: 24, label: "시" },
  { unit: "minute", count: 60, label: "분" },
  { unit: "second", count: 60, label: "초" },
];

const UNITS_BY_PRECISION: Record<TimePrecision, number> = { hour: 1, minute: 2, second: 3 };

function getUnit(date: Date, unit: Unit) {
  return unit === "hour" ? date.getHours() : unit === "minute" ? date.getMinutes() : date.getSeconds();
}

function setUnit(date: Date, unit: Unit, n: number) {
  const next = new Date(date);
  if (unit === "hour") next.setHours(n);
  else if (unit === "minute") next.setMinutes(n);
  else next.setSeconds(n);
  return next;
}

const pad = (n: number) => String(n).padStart(2, "0");

// 셀 7개 높이 — 위/아래에 셀 3개만큼 여백을 둬서 첫/마지막 값도 가운데로 스크롤될 수 있게 합니다.
const COLUMN_HEIGHT = "h-[calc(var(--ds-control-height-sm)*7)]";
const COLUMN_PADDING = "py-[calc(var(--ds-control-height-sm)*3)]";
const COLUMN_WIDTH = "w-[calc(var(--ds-control-height-sm)+var(--ds-space-6))]";

interface TimeColumnProps {
  label: string;
  count: number;
  selected?: number;
  /** 선택값이 없을 때 가운데로 스크롤할 값 (지금 시각). */
  fallback: number;
  onSelect: (n: number) => void;
}

function TimeColumn({ label, count, selected, fallback, onSelect }: TimeColumnProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);
  const target = selected ?? fallback;

  useLayoutEffect(() => {
    const list = listRef.current;
    const item = list?.children[target] as HTMLElement | undefined;
    if (!list || !item) return;
    const top = item.offsetTop - list.clientHeight / 2 + item.offsetHeight / 2;
    // 처음 열릴 때는 즉시, 이후 선택이 바뀔 때는 부드럽게 이동합니다.
    if (mounted.current && typeof list.scrollTo === "function") list.scrollTo({ top, behavior: "smooth" });
    else list.scrollTop = top;
    mounted.current = true;
  }, [target]);

  return (
    <div className="flex flex-col items-center">
      <span className="mb-[var(--ds-space-1)] text-[length:var(--ds-font-size-caption2)] leading-[var(--ds-line-height-caption2)] text-[var(--ds-color-text-tertiary)]">
        {label}
      </span>
      <div
        ref={listRef}
        role="group"
        aria-label={label}
        className={cx(
          "relative flex flex-col gap-0 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          COLUMN_HEIGHT,
          COLUMN_PADDING,
          COLUMN_WIDTH,
        )}
      >
        {Array.from({ length: count }, (_, n) => {
          const isSelected = selected === n;
          return (
            <button
              key={n}
              type="button"
              aria-pressed={isSelected}
              aria-label={`${n}${label}`}
              onClick={() => onSelect(n)}
              className={cx(
                "flex h-[var(--ds-control-height-sm)] shrink-0 cursor-pointer items-center justify-center rounded-[var(--ds-radius-sm)]",
                "text-[length:var(--ds-font-size-body2)] leading-[var(--ds-line-height-body2)] tabular-nums transition-colors duration-150",
                "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--ds-color-border-primary)]",
                isSelected
                  ? "bg-[var(--ds-color-primary)] font-semibold text-[var(--ds-color-text-inverse)]"
                  : "text-[var(--ds-color-text-primary)] hover:bg-[var(--ds-color-grey-opacity-100)]",
              )}
            >
              {pad(n)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface TimeColumnsProps {
  precision: TimePrecision;
  /** 선택된 시각 (날짜 부분은 무시). */
  value?: Date;
  /** 바뀐 시각 — 날짜 부분은 `value`(없으면 오늘)를 유지합니다. */
  onChange: (date: Date) => void;
  className?: string;
}

export function TimeColumns({ precision, value, onChange, className }: TimeColumnsProps) {
  const now = new Date();
  const units = UNITS.slice(0, UNITS_BY_PRECISION[precision]);

  function handleSelect(unit: Unit, n: number) {
    const base = value ?? startOfDay(new Date());
    onChange(truncateTime(setUnit(base, unit, n), precision));
  }

  return (
    <div className={cx("ds-time-columns flex", className)}>
      {units.map(({ unit, count, label }, i) => (
        <div key={unit} className={cx("px-[var(--ds-space-1)]", i > 0 && "border-l border-[var(--ds-color-border)]")}>
          <TimeColumn
            label={label}
            count={count}
            selected={value ? getUnit(value, unit) : undefined}
            fallback={getUnit(now, unit)}
            onSelect={(n) => handleSelect(unit, n)}
          />
        </div>
      ))}
    </div>
  );
}
