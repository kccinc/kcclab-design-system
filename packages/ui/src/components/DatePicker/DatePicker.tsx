import { useId, useState } from "react";
import { DayPicker } from "react-day-picker";
import { ko } from "date-fns/locale";
import { dayPickerThemeProps } from "./calendarShared";
import { format } from "date-fns";
import { MonthPanel, YearPanel } from "./CalendarPanels";
import {
  CalendarIcon,
  PickerField,
  getYearRange,
  isOutOfRange,
  maskHint,
  type PickerSize,
  type PickerVariant,
} from "./pickerShared";

export type DatePickerVariant = PickerVariant;
export type DatePickerSize = PickerSize;
export type DatePickerPrecision = "year" | "month" | "day";

export interface DatePickerProps {
  /** 선택된 날짜 (controlled). 연도 모드는 1월 1일, 연월 모드는 그 달 1일로 전달됩니다. */
  value?: Date;
  /** 선택된 날짜 (uncontrolled) 초기값. */
  defaultValue?: Date;
  /** 선택된 날짜가 바뀔 때 호출됩니다. */
  onValueChange?: (date: Date | undefined) => void;
  /** 선택 단위 — 연도 / 연월 / 연월일. @default "day" */
  precision?: DatePickerPrecision;
  /** 직접 입력 모드 — 숫자만 입력하면 `2026-12-01` 형태로 구분자가 자동으로 들어가고, 달력은 아이콘 버튼으로 엽니다. @default false */
  editable?: boolean;
  /** 값이 없을 때 표시할 문구. 기본값은 일반 모드 "날짜 선택", 직접 입력 모드는 "YYYY-MM-DD" 같은 입력 형식입니다. */
  placeholder?: string;
  /** 비주얼 스타일. @default "outline" */
  variant?: DatePickerVariant;
  /** 사이즈. @default "md" */
  size?: DatePickerSize;
  /** 필수 선택 여부 (폼 검증용). @default false */
  required?: boolean;
  /** 비활성화 여부. @default false */
  disabled?: boolean;
  /** 읽기 전용 — 값은 보이지만 달력을 열거나 입력할 수 없습니다. @default false */
  readOnly?: boolean;
  /** `errorMessage` 없이도 에러 상태 스타일을 강제로 적용합니다. */
  error?: boolean;
  /** 트리거 아래에 렌더링되며, 트리거를 에러 상태로 만듭니다. */
  errorMessage?: string;
  /** 선택 가능한 가장 이른 날짜. */
  fromDate?: Date;
  /** 선택 가능한 가장 늦은 날짜. */
  toDate?: Date;
  id?: string;
  className?: string;
}

const DISPLAY_FORMAT: Record<DatePickerPrecision, string> = {
  year: "yyyy년",
  month: "yyyy년 M월",
  day: "yyyy년 M월 d일",
};

const MASK: Record<DatePickerPrecision, string> = {
  year: "yyyy",
  month: "yyyy-MM",
  day: "yyyy-MM-dd",
};

export function DatePicker({
  value,
  defaultValue,
  onValueChange,
  precision = "day",
  editable = false,
  placeholder,
  variant = "outline",
  size = "md",
  required = false,
  disabled = false,
  readOnly = false,
  error = false,
  errorMessage,
  fromDate,
  toDate,
  id,
  className,
}: DatePickerProps) {
  const hasError = error || Boolean(errorMessage);
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  const [open, setOpen] = useState(false);
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState<Date | undefined>(defaultValue);
  const currentValue = isControlled ? value : uncontrolledValue;

  // 팝오버가 보여줄 달(연월일 모드) / 연도(연도·연월 모드). 열 때마다 값 → 없으면 오늘로 맞춥니다.
  const [viewMonth, setViewMonth] = useState<Date>(() => currentValue ?? new Date());
  const { minYear, maxYear } = getYearRange(currentValue, fromDate, toDate);

  function handleOpenChange(next: boolean) {
    if (next) setViewMonth(currentValue ?? new Date());
    setOpen(next);
  }

  function commit(date: Date | undefined) {
    if (!isControlled) setUncontrolledValue(date);
    onValueChange?.(date);
  }

  function handlePick(date: Date | undefined) {
    commit(date);
    setOpen(false);
  }

  function handleTextCommit(date: Date | undefined) {
    if (date && isOutOfRange(date, precision, fromDate, toDate)) return false;
    commit(date);
    if (date) setViewMonth(date);
    return true;
  }

  const mask = MASK[precision];

  return (
    <PickerField
      id={fieldId}
      open={open}
      onOpenChange={handleOpenChange}
      icon={<CalendarIcon />}
      iconLabel="달력 열기"
      displayText={currentValue ? format(currentValue, DISPLAY_FORMAT[precision], { locale: ko }) : undefined}
      placeholder={placeholder ?? (editable ? maskHint(mask) : "날짜 선택")}
      editable={editable}
      maskPattern={mask}
      maskedValue={currentValue ? format(currentValue, mask) : ""}
      onTextCommit={handleTextCommit}
      variant={variant}
      size={size}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
      hasError={hasError}
      errorMessage={errorMessage}
      className={className}
    >
      {precision === "year" && (
        <YearPanel
          selected={currentValue}
          viewYear={viewMonth.getFullYear()}
          onViewYearChange={(year) => setViewMonth(new Date(year, 0, 1))}
          onSelect={handlePick}
          fromDate={fromDate}
          toDate={toDate}
        />
      )}
      {precision === "month" && (
        <MonthPanel
          selected={currentValue}
          viewYear={viewMonth.getFullYear()}
          onViewYearChange={(year) => setViewMonth(new Date(year, 0, 1))}
          onSelect={handlePick}
          minYear={minYear}
          maxYear={maxYear}
          fromDate={fromDate}
          toDate={toDate}
        />
      )}
      {precision === "day" && (
        <DayPicker
          mode="single"
          locale={ko}
          {...dayPickerThemeProps}
          month={viewMonth}
          onMonthChange={setViewMonth}
          startMonth={fromDate ?? new Date(minYear, 0, 1)}
          endMonth={toDate ?? new Date(maxYear, 11, 31)}
          selected={currentValue}
          onSelect={handlePick}
          disabled={[...(fromDate ? [{ before: fromDate }] : []), ...(toDate ? [{ after: toDate }] : [])]}
        />
      )}
    </PickerField>
  );
}
