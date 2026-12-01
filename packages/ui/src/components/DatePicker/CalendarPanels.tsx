/**
 * DatePicker의 연도/연월 모드에서 달력 대신 보여주는 선택 패널 — 내부용.
 */
import { CalendarDropdown, navButtonClassName } from "./calendarShared";
import { ChevronIcon, cx } from "./pickerShared";

// 달력(react-day-picker) 한 줄 너비와 맞춥니다: (요일 칸 너비) × 7.
const PANEL_WIDTH = "w-[calc((var(--ds-control-height-md)+var(--ds-space-1))*7)]";

function cellClassName(selected: boolean, current: boolean) {
  return cx(
    "flex h-[var(--ds-control-height-md)] cursor-pointer items-center justify-center rounded-[var(--ds-radius-sm)]",
    "text-[length:var(--ds-font-size-body2)] leading-[var(--ds-line-height-body2)] transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:outline-[var(--ds-color-border-primary)]",
    "disabled:cursor-not-allowed disabled:opacity-[var(--ds-opacity-disabled)]",
    selected
      ? "bg-[var(--ds-color-primary)] font-semibold text-[var(--ds-color-text-inverse)]"
      : "hover:bg-[var(--ds-color-grey-opacity-100)] disabled:hover:bg-transparent",
    !selected && current && "font-semibold text-[var(--ds-color-primary)]",
    !selected && !current && "text-[var(--ds-color-text-primary)]",
  );
}

const iconBoxClassName = "w-[var(--ds-icon-sm)] h-[var(--ds-icon-sm)]";

function yearOutOfRange(year: number, fromDate?: Date, toDate?: Date) {
  return (fromDate !== undefined && year < fromDate.getFullYear()) || (toDate !== undefined && year > toDate.getFullYear());
}

function monthOutOfRange(year: number, month: number, fromDate?: Date, toDate?: Date) {
  const key = year * 12 + month;
  return (
    (fromDate !== undefined && key < fromDate.getFullYear() * 12 + fromDate.getMonth()) ||
    (toDate !== undefined && key > toDate.getFullYear() * 12 + toDate.getMonth())
  );
}

/* ---------------------------------------------------------------- 연도 */

const YEARS_PER_PAGE = 12;

export interface YearPanelProps {
  selected?: Date;
  /** 현재 보고 있는 연도 — 이 연도가 들어 있는 12년 묶음을 보여줍니다. */
  viewYear: number;
  onViewYearChange: (year: number) => void;
  onSelect: (date: Date) => void;
  fromDate?: Date;
  toDate?: Date;
}

export function YearPanel({ selected, viewYear, onViewYearChange, onSelect, fromDate, toDate }: YearPanelProps) {
  const pageStart = Math.floor(viewYear / YEARS_PER_PAGE) * YEARS_PER_PAGE;
  const pageEnd = pageStart + YEARS_PER_PAGE - 1;
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: YEARS_PER_PAGE }, (_, i) => pageStart + i);

  return (
    <div className={cx("ds-year-panel", PANEL_WIDTH)}>
      <div className="mb-[var(--ds-space-3)] flex items-center justify-between">
        <button
          type="button"
          aria-label="이전 12년"
          className={navButtonClassName}
          disabled={yearOutOfRange(pageStart - 1, fromDate, undefined)}
          onClick={() => onViewYearChange(viewYear - YEARS_PER_PAGE)}
        >
          <span className={iconBoxClassName}>
            <ChevronIcon direction="left" />
          </span>
        </button>
        <span className="text-[length:var(--ds-font-size-subtitle2)] font-semibold text-[var(--ds-color-text-primary)]">
          {pageStart} – {pageEnd}
        </span>
        <button
          type="button"
          aria-label="다음 12년"
          className={navButtonClassName}
          disabled={yearOutOfRange(pageEnd + 1, undefined, toDate)}
          onClick={() => onViewYearChange(viewYear + YEARS_PER_PAGE)}
        >
          <span className={iconBoxClassName}>
            <ChevronIcon direction="right" />
          </span>
        </button>
      </div>
      <div className="grid grid-cols-3 gap-[var(--ds-space-2)]">
        {years.map((year) => {
          const isSelected = selected?.getFullYear() === year;
          return (
            <button
              key={year}
              type="button"
              aria-pressed={isSelected}
              disabled={yearOutOfRange(year, fromDate, toDate)}
              className={cellClassName(isSelected, year === thisYear)}
              onClick={() => onSelect(new Date(year, 0, 1))}
            >
              {year}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- 연월 */

export interface MonthPanelProps {
  selected?: Date;
  viewYear: number;
  onViewYearChange: (year: number) => void;
  onSelect: (date: Date) => void;
  /** 연도 드롭다운의 범위. */
  minYear: number;
  maxYear: number;
  fromDate?: Date;
  toDate?: Date;
}

export function MonthPanel({
  selected,
  viewYear,
  onViewYearChange,
  onSelect,
  minYear,
  maxYear,
  fromDate,
  toDate,
}: MonthPanelProps) {
  const today = new Date();
  const years = Array.from({ length: maxYear - minYear + 1 }, (_, i) => minYear + i);

  return (
    <div className={cx("ds-month-panel", PANEL_WIDTH)}>
      <div className="mb-[var(--ds-space-3)] flex items-center justify-between gap-[var(--ds-space-2)]">
        <button
          type="button"
          aria-label="이전 연도"
          className={navButtonClassName}
          disabled={viewYear <= minYear}
          onClick={() => onViewYearChange(viewYear - 1)}
        >
          <span className={iconBoxClassName}>
            <ChevronIcon direction="left" />
          </span>
        </button>
        <CalendarDropdown
          aria-label="연도"
          value={viewYear}
          onChange={onViewYearChange}
          options={years.map((year) => ({ value: year, label: `${year}년` }))}
        />
        <button
          type="button"
          aria-label="다음 연도"
          className={navButtonClassName}
          disabled={viewYear >= maxYear}
          onClick={() => onViewYearChange(viewYear + 1)}
        >
          <span className={iconBoxClassName}>
            <ChevronIcon direction="right" />
          </span>
        </button>
      </div>
      <div className="grid grid-cols-3 gap-[var(--ds-space-2)]">
        {Array.from({ length: 12 }, (_, month) => {
          const isSelected = selected?.getFullYear() === viewYear && selected.getMonth() === month;
          const isCurrent = today.getFullYear() === viewYear && today.getMonth() === month;
          return (
            <button
              key={month}
              type="button"
              aria-pressed={isSelected}
              disabled={monthOutOfRange(viewYear, month, fromDate, toDate)}
              className={cellClassName(isSelected, isCurrent)}
              onClick={() => onSelect(new Date(viewYear, month, 1))}
            >
              {month + 1}월
            </button>
          );
        })}
      </div>
    </div>
  );
}
