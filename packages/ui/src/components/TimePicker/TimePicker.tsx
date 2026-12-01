import { useId, useState } from "react";
import { format } from "date-fns";
import { ClockIcon, PickerField, PickerFooter, maskHint, type PickerSize, type PickerVariant } from "../DatePicker/pickerShared";
import { TIME_MASK, TimeColumns, formatTimeLabel, truncateTime, type TimePrecision } from "./TimeColumns";

export type TimePickerVariant = PickerVariant;
export type TimePickerSize = PickerSize;
export type TimePickerPrecision = TimePrecision;

export interface TimePickerProps {
  /** 선택된 시각 (controlled) — `precision`에 맞춰 "14" / "14:30" / "14:30:00" 형식의 24시간제 문자열. */
  value?: string;
  /** 선택된 시각 (uncontrolled) 초기값. 형식은 `value`와 같습니다. */
  defaultValue?: string;
  /** 시각이 확정될 때 호출됩니다 — `precision`에 맞춘 문자열, 지우면 undefined. */
  onValueChange?: (value: string | undefined) => void;
  /** 선택 단위 — 시 / 시분 / 시분초. @default "minute" */
  precision?: TimePickerPrecision;
  /** 직접 입력 모드 — 숫자만 입력하면 `14:30` 형태로 구분자가 자동으로 들어가고, 선택 패널은 아이콘 버튼으로 엽니다. @default false */
  editable?: boolean;
  /** 값이 없을 때 표시할 문구. 기본값은 일반 모드 "시간 선택", 직접 입력 모드는 "HH:mm" 같은 입력 형식입니다. */
  placeholder?: string;
  /** 비주얼 스타일. @default "outline" */
  variant?: TimePickerVariant;
  /** 사이즈. @default "md" */
  size?: TimePickerSize;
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
  id?: string;
  className?: string;
}

/** "14", "14:30", "14:30:00" → 오늘 날짜의 Date. 형식이 틀리면 undefined. */
function parseTime(value: string | undefined): Date | undefined {
  if (!value) return undefined;
  const match = /^(\d{1,2})(?::(\d{1,2}))?(?::(\d{1,2}))?$/.exec(value.trim());
  if (!match) return undefined;
  const h = Number(match[1]);
  const m = Number(match[2] ?? 0);
  const s = Number(match[3] ?? 0);
  if (h > 23 || m > 59 || s > 59) return undefined;
  const date = new Date();
  date.setHours(h, m, s, 0);
  return date;
}

export function TimePicker({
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
  id,
  className,
}: TimePickerProps) {
  const hasError = error || Boolean(errorMessage);
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  const [open, setOpen] = useState(false);
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState<string | undefined>(defaultValue);
  const parsed = parseTime(isControlled ? value : uncontrolledValue);
  const currentValue = parsed ? truncateTime(parsed, precision) : undefined;

  // 패널에서 고르는 중인 값 — "확인"을 눌러야 반영됩니다.
  const [draft, setDraft] = useState<Date | undefined>(currentValue);
  const mask = TIME_MASK[precision];

  function handleOpenChange(next: boolean) {
    if (next) setDraft(currentValue);
    setOpen(next);
  }

  function commit(date: Date | undefined) {
    const next = date ? format(date, mask) : undefined;
    if (!isControlled) setUncontrolledValue(next);
    onValueChange?.(next);
  }

  function handleTextCommit(date: Date | undefined) {
    commit(date);
    setDraft(date);
    return true;
  }

  return (
    <PickerField
      id={fieldId}
      open={open}
      onOpenChange={handleOpenChange}
      icon={<ClockIcon />}
      iconLabel="시간 선택 열기"
      displayText={currentValue ? formatTimeLabel(currentValue, precision) : undefined}
      placeholder={placeholder ?? (editable ? maskHint(mask) : "시간 선택")}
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
      <TimeColumns precision={precision} value={draft} onChange={setDraft} />
      <PickerFooter
        onNow={() => setDraft(truncateTime(new Date(), precision))}
        onConfirm={() => {
          commit(draft);
          setOpen(false);
        }}
        confirmDisabled={!draft}
      />
    </PickerField>
  );
}
