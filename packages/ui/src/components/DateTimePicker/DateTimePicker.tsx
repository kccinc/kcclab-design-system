import { useId, useState } from "react";
import { DayPicker } from "react-day-picker";
import { ko } from "date-fns/locale";
import { dayPickerThemeProps } from "../DatePicker/calendarShared";
import { format, startOfDay } from "date-fns";
import {
  CalendarIcon,
  PickerField,
  PickerFooter,
  getYearRange,
  isOutOfRange,
  maskHint,
  type PickerSize,
  type PickerVariant,
} from "../DatePicker/pickerShared";
import { TIME_MASK, TimeColumns, formatTimeLabel, truncateTime, type TimePrecision } from "../TimePicker/TimeColumns";

export type DateTimePickerVariant = PickerVariant;
export type DateTimePickerSize = PickerSize;
export type DateTimePickerPrecision = TimePrecision;

export interface DateTimePickerProps {
  /** 선택된 날짜·시각 (controlled). */
  value?: Date;
  /** 선택된 날짜·시각 (uncontrolled) 초기값. */
  defaultValue?: Date;
  /** 날짜·시각이 확정될 때 호출됩니다 ("확인" 클릭 또는 직접 입력 완료). */
  onValueChange?: (date: Date | undefined) => void;
  /** 시간 선택 단위 — 시 / 시분 / 시분초. 이보다 작은 단위는 0으로 맞춰집니다. @default "minute" */
  precision?: DateTimePickerPrecision;
  /** 직접 입력 모드 — 숫자만 입력하면 `2026-12-01 14:30` 형태로 구분자가 자동으로 들어가고, 선택 패널은 아이콘 버튼으로 엽니다. @default false */
  editable?: boolean;
  /** 값이 없을 때 표시할 문구. 기본값은 일반 모드 "날짜·시간 선택", 직접 입력 모드는 "YYYY-MM-DD HH:mm" 같은 입력 형식입니다. */
  placeholder?: string;
  /** 비주얼 스타일. @default "outline" */
  variant?: DateTimePickerVariant;
  /** 사이즈. @default "md" */
  size?: DateTimePickerSize;
  /** 필수 선택 여부 (폼 검증용). @default false */
  required?: boolean;
  /** 비활성화 여부. @default false */
  disabled?: boolean;
  /** 읽기 전용 — 값은 보이지만 패널을 열거나 입력할 수 없습니다. @default false */
  readOnly?: boolean;
  /** `errorMessage` 없이도 에러 상태 스타일을 강제로 적용합니다. */
  error?: boolean;
  /** 트리거 아래에 렌더링되며, 트리거를 에러 상태로 만듭니다. */
  errorMessage?: string;
  /** 선택 가능한 가장 이른 날짜 (날짜 단위로 비교합니다). */
  fromDate?: Date;
  /** 선택 가능한 가장 늦은 날짜 (날짜 단위로 비교합니다). */
  toDate?: Date;
  id?: string;
  className?: string;
}

/** `day`의 날짜 + `time`의 시각. */
function combine(day: Date, time: Date) {
  const next = new Date(day);
  next.setHours(time.getHours(), time.getMinutes(), time.getSeconds(), 0);
  return next;
}

export function DateTimePicker({
  value,
  defaultValue,
  onValueChange,
  precision = "minute",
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
}: DateTimePickerProps) {
  const hasError = error || Boolean(errorMessage);
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  const [open, setOpen] = useState(false);
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState<Date | undefined>(defaultValue);
  const rawValue = isControlled ? value : uncontrolledValue;
  const currentValue = rawValue ? truncateTime(rawValue, precision) : undefined;

  // 패널에서 고르는 중인 값 — "확인"을 눌러야 반영됩니다.
  const [draft, setDraft] = useState<Date | undefined>(currentValue);
  const [viewMonth, setViewMonth] = useState<Date>(() => currentValue ?? new Date());
  const { minYear, maxYear } = getYearRange(currentValue, fromDate, toDate);

  const mask = `yyyy-MM-dd ${TIME_MASK[precision]}`;

  function handleOpenChange(next: boolean) {
    if (next) {
      setDraft(currentValue);
      setViewMonth(currentValue ?? new Date());
    }
    setOpen(next);
  }

  function commit(date: Date | undefined) {
    if (!isControlled) setUncontrolledValue(date);
    onValueChange?.(date);
  }

  function handleTextCommit(date: Date | undefined) {
    if (date && isOutOfRange(date, "day", fromDate, toDate)) return false;
    commit(date);
    setDraft(date);
    if (date) setViewMonth(date);
    return true;
  }

  function handleDaySelect(day: Date | undefined) {
    // 같은 날을 다시 눌러도 선택을 해제하지 않습니다 — 시각은 유지합니다.
    if (!day) return;
    setDraft(combine(day, draft ?? startOfDay(day)));
  }

  function handleNow() {
    const now = truncateTime(new Date(), precision);
    setDraft(now);
    setViewMonth(now);
  }

  return (
    <PickerField
      id={fieldId}
      open={open}
      onOpenChange={handleOpenChange}
      icon={<CalendarIcon />}
      iconLabel="날짜·시간 선택 열기"
      displayText={
        currentValue
          ? `${format(currentValue, "yyyy년 M월 d일", { locale: ko })} ${formatTimeLabel(currentValue, precision)}`
          : undefined
      }
      placeholder={placeholder ?? (editable ? maskHint(mask) : "날짜·시간 선택")}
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
      <div className="flex items-start gap-[var(--ds-space-4)]">
        <DayPicker
          mode="single"
          locale={ko}
          {...dayPickerThemeProps}
          month={viewMonth}
          onMonthChange={setViewMonth}
          startMonth={fromDate ?? new Date(minYear, 0, 1)}
          endMonth={toDate ?? new Date(maxYear, 11, 31)}
          selected={draft}
          onSelect={handleDaySelect}
          disabled={[...(fromDate ? [{ before: fromDate }] : []), ...(toDate ? [{ after: toDate }] : [])]}
        />
        <TimeColumns
          precision={precision}
          value={draft}
          onChange={setDraft}
          className="border-l border-[var(--ds-color-border)] pl-[var(--ds-space-4)]"
        />
      </div>
      <PickerFooter
        onNow={handleNow}
        onConfirm={() => {
          commit(draft);
          setOpen(false);
        }}
        confirmDisabled={!draft}
      />
    </PickerField>
  );
}
