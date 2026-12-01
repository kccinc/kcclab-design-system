/**
 * DatePicker / TimePicker / DateTimePicker가 함께 쓰는 내부 부품 — 패키지 밖으로 export하지 않습니다.
 * 트리거(버튼 또는 직접 입력 필드) + 팝오버 + 에러 메시지, 숫자 마스크, 팝오버 하단 버튼을 담당합니다.
 */
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { useEffect, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import {
  endOfDay,
  endOfMonth,
  endOfYear,
  isValid,
  parse,
  startOfDay,
  startOfMonth,
  startOfYear,
} from "date-fns";
import { Button } from "../Button";

export type PickerVariant = "outline" | "filled";
export type PickerSize = "sm" | "md" | "lg";

export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/* ---------------------------------------------------------------- 숫자 마스크 */

const MASK_TOKEN = /[yMdHms]/;

/** 입력에서 숫자만 뽑아 `pattern`(예: "yyyy-MM-dd")의 자리에 채우고, 구분자는 다음 숫자가 있을 때만 넣습니다. */
export function applyMask(input: string, pattern: string) {
  const digits = input.replace(/\D/g, "");
  let out = "";
  let di = 0;
  for (let i = 0; i < pattern.length && di < digits.length; i++) {
    out += MASK_TOKEN.test(pattern[i]) ? digits[di++] : pattern[i];
  }
  return out;
}

/** 마스크가 다 채워졌고 실제로 존재하는 날짜/시각이면 Date, 아니면 undefined. */
export function parseMasked(text: string, pattern: string): Date | undefined {
  if (text.length !== pattern.length) return undefined;
  const date = parse(text, pattern, new Date(2000, 0, 1));
  return isValid(date) ? date : undefined;
}

/** 직접 입력 모드의 기본 placeholder — "yyyy-MM-dd" → "YYYY-MM-DD". */
export function maskHint(pattern: string) {
  return pattern.replace(/y/g, "Y").replace(/d/g, "D");
}

/* ---------------------------------------------------------------- 날짜 범위 */

export type DateUnit = "year" | "month" | "day";

/** 연도 드롭다운/이동 범위 — fromDate/toDate가 없으면 올해 기준 100년 전 ~ 20년 후, 현재 값은 항상 포함. */
export function getYearRange(value?: Date, fromDate?: Date, toDate?: Date) {
  const thisYear = new Date().getFullYear();
  let minYear = fromDate?.getFullYear() ?? thisYear - 100;
  let maxYear = toDate?.getFullYear() ?? thisYear + 20;
  if (value) {
    minYear = Math.min(minYear, value.getFullYear());
    maxYear = Math.max(maxYear, value.getFullYear());
  }
  return { minYear, maxYear };
}

/** `date`가 속한 연/월/일 전체가 fromDate~toDate 밖이면 true. */
export function isOutOfRange(date: Date, unit: DateUnit, fromDate?: Date, toDate?: Date) {
  const start = unit === "year" ? startOfYear(date) : unit === "month" ? startOfMonth(date) : startOfDay(date);
  const end = unit === "year" ? endOfYear(date) : unit === "month" ? endOfMonth(date) : endOfDay(date);
  return (fromDate !== undefined && end < fromDate) || (toDate !== undefined && start > toDate);
}

/* ---------------------------------------------------------------- 아이콘 */

export function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" strokeLinecap="round" />
    </svg>
  );
}

export function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path
        d={direction === "left" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6"}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ---------------------------------------------------------------- 필드 + 팝오버 */

const sizeClassName: Record<PickerSize, string> = {
  sm: "h-[var(--ds-control-height-sm)] px-[var(--ds-space-3)] text-[length:var(--ds-font-size-caption1)] leading-[var(--ds-line-height-caption1)]",
  md: "h-[var(--ds-control-height-md)] px-[var(--ds-space-4)] text-[length:var(--ds-font-size-body2)] leading-[var(--ds-line-height-body2)]",
  lg: "h-[var(--ds-control-height-lg)] px-[var(--ds-space-5)] text-[length:var(--ds-font-size-body1)] leading-[var(--ds-line-height-body1)]",
};

function variantClassName(variant: PickerVariant, hasError: boolean) {
  if (hasError) return "border-[var(--ds-color-border-danger)] bg-[var(--ds-color-background)]";
  return variant === "filled"
    ? "border-transparent bg-[var(--ds-color-grey-background)]"
    : "border-[var(--ds-color-border)] bg-[var(--ds-color-background)]";
}

const iconClassName = "w-[var(--ds-icon-sm)] h-[var(--ds-icon-sm)] shrink-0 text-[var(--ds-color-text-tertiary)]";

// Radix의 sideOffset은 위치 계산에 쓰이는 순수 숫자(px)만 받습니다 — --ds-space-2(8px)와 동일한 값입니다.
const SIDE_OFFSET = 8;

export interface PickerFieldProps {
  /** 필드(버튼 또는 input)의 id. */
  id: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  icon: ReactNode;
  /** 아이콘 버튼의 스크린 리더용 이름 (직접 입력 모드). */
  iconLabel: string;
  /** 버튼 모드에서 보여줄 값 텍스트. 값이 없으면 undefined. */
  displayText?: string;
  placeholder: string;
  /** true면 숫자 마스크 input + 아이콘 버튼으로 렌더링합니다. */
  editable: boolean;
  /** 직접 입력 모드의 마스크 패턴 (date-fns 포맷 문자열). */
  maskPattern: string;
  /** 현재 값을 `maskPattern`으로 포맷한 문자열 (값이 없으면 ""). */
  maskedValue: string;
  /** 직접 입력이 확정될 때 호출 — false를 반환하면(범위 밖 등) 입력을 이전 값으로 되돌립니다. */
  onTextCommit: (date: Date | undefined) => boolean;
  variant: PickerVariant;
  size: PickerSize;
  required: boolean;
  disabled: boolean;
  readOnly: boolean;
  hasError: boolean;
  errorMessage?: string;
  className?: string;
  /** 팝오버 콘텐츠. */
  children: ReactNode;
}

export function PickerField({
  id,
  open,
  onOpenChange,
  icon,
  iconLabel,
  displayText,
  placeholder,
  editable,
  maskPattern,
  maskedValue,
  onTextCommit,
  variant,
  size,
  required,
  disabled,
  readOnly,
  hasError,
  errorMessage,
  className,
  children,
}: PickerFieldProps) {
  const errorId = `${id}-error`;
  const blocked = disabled || readOnly;

  const [text, setText] = useState(maskedValue);
  useEffect(() => setText(maskedValue), [maskedValue]);

  function handleTextChange(raw: string) {
    const masked = applyMask(raw, maskPattern);
    setText(masked);
    // 다 채워진 유효한 값이면 바로 반영해서, 열려 있는 팝오버도 따라가게 합니다.
    const parsed = parseMasked(masked, maskPattern);
    if (parsed) onTextCommit(parsed);
  }

  function commitText() {
    if (text === "") {
      if (maskedValue !== "") onTextCommit(undefined);
      return;
    }
    const parsed = parseMasked(text, maskPattern);
    if (!parsed || !onTextCommit(parsed)) setText(maskedValue);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") commitText();
    if (event.key === "ArrowDown" && event.altKey) onOpenChange(true);
  }

  const a11yProps = {
    "aria-invalid": hasError || undefined,
    "aria-required": required || undefined,
    "aria-describedby": errorMessage ? errorId : undefined,
  };

  const boxClassName = cx(
    "flex w-full items-center justify-between gap-[var(--ds-space-2)]",
    "rounded-[var(--ds-radius-sm)] border transition-colors duration-150",
    sizeClassName[size],
    variantClassName(variant, hasError),
  );

  const field = editable ? (
    <PopoverPrimitive.Anchor asChild>
      <div
        className={cx(
          "ds-picker-field",
          boxClassName,
          !hasError && !readOnly && "focus-within:border-[var(--ds-color-border-primary)]",
          disabled && "cursor-not-allowed opacity-[var(--ds-opacity-disabled)]",
          className,
        )}
      >
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={text}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          onChange={(e) => handleTextChange(e.target.value)}
          onBlur={commitText}
          onKeyDown={handleKeyDown}
          className="min-w-0 flex-1 bg-transparent text-[var(--ds-color-text-primary)] outline-none placeholder:text-[var(--ds-color-text-placeholder)] disabled:cursor-not-allowed"
          {...a11yProps}
        />
        <PopoverPrimitive.Trigger asChild>
          <button
            type="button"
            aria-label={iconLabel}
            disabled={blocked}
            className={cx(iconClassName, "cursor-pointer disabled:cursor-not-allowed")}
          >
            {icon}
          </button>
        </PopoverPrimitive.Trigger>
      </div>
    </PopoverPrimitive.Anchor>
  ) : (
    <PopoverPrimitive.Trigger asChild>
      <button
        type="button"
        id={id}
        disabled={disabled}
        className={cx(
          "ds-picker-trigger",
          boxClassName,
          readOnly ? "cursor-default" : "cursor-pointer",
          displayText ? "text-[var(--ds-color-text-primary)]" : "text-[var(--ds-color-text-placeholder)]",
          "disabled:cursor-not-allowed disabled:opacity-[var(--ds-opacity-disabled)]",
          className,
        )}
        {...a11yProps}
      >
        <span className="truncate">{displayText ?? placeholder}</span>
        <span className={iconClassName}>{icon}</span>
      </button>
    </PopoverPrimitive.Trigger>
  );

  return (
    <div className="ds-picker-wrapper w-full">
      <PopoverPrimitive.Root open={blocked ? false : open} onOpenChange={onOpenChange}>
        {field}
        <PopoverPrimitive.Portal>
          {/* avoidCollisions는 Radix 기본값(true)으로, 화면 밖으로 나가지 않도록 자동 재배치합니다. */}
          <PopoverPrimitive.Content
            side="bottom"
            align="start"
            sideOffset={SIDE_OFFSET}
            className={cx(
              "ds-picker-popover z-[var(--ds-z-dropdown)] rounded-[var(--ds-radius-md)]",
              "border border-[var(--ds-color-border)] bg-[var(--ds-color-floated-background)]",
              "p-[var(--ds-space-4)] shadow-[var(--ds-shadow-elevation-2)]",
            )}
          >
            {children}
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
      {errorMessage && (
        <p
          id={errorId}
          className="mt-[var(--ds-space-1)] text-[length:var(--ds-font-size-caption1)] leading-[var(--ds-line-height-caption1)] text-[var(--ds-color-danger)]"
        >
          {errorMessage}
        </p>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- 팝오버 하단 버튼 */

export function PickerFooter({
  onNow,
  onConfirm,
  confirmDisabled,
}: {
  onNow: () => void;
  onConfirm: () => void;
  confirmDisabled: boolean;
}) {
  return (
    <div className="mt-[var(--ds-space-3)] flex items-center justify-between gap-[var(--ds-space-2)] border-t border-[var(--ds-color-border)] pt-[var(--ds-space-3)]">
      <Button variant="ghost" size="sm" onClick={onNow}>
        지금
      </Button>
      <Button variant="primary" size="sm" onClick={onConfirm} disabled={confirmDisabled}>
        확인
      </Button>
    </div>
  );
}
