/**
 * 달력 헤더의 연도/월 드롭다운과 react-day-picker 공통 설정 — 내부용.
 * 브라우저 기본 <select> 목록 대신 Radix Select로 디자인 시스템 스타일의 목록을 띄웁니다.
 */
import * as SelectPrimitive from "@radix-ui/react-select";
import type { ChangeEvent } from "react";
import { getDefaultClassNames, type DayPickerProps, type DropdownProps } from "react-day-picker";
import { ChevronIcon, cx } from "./pickerShared";

export interface CalendarDropdownOption {
  value: number;
  label: string;
  disabled?: boolean;
}

export interface CalendarDropdownProps {
  options: CalendarDropdownOption[];
  value: number;
  onChange: (value: number) => void;
  "aria-label"?: string;
  disabled?: boolean;
}

function ChevronDownIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <path d="M5 12l5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** "2026년 ⌄" 모양의 헤더 드롭다운. */
export function CalendarDropdown({ options, value, onChange, disabled, ...rest }: CalendarDropdownProps) {
  return (
    <SelectPrimitive.Root value={String(value)} onValueChange={(v) => onChange(Number(v))} disabled={disabled}>
      <SelectPrimitive.Trigger
        aria-label={rest["aria-label"]}
        className={cx(
          "ds-calendar-dropdown inline-flex h-[var(--ds-control-height-sm)] cursor-pointer items-center gap-[var(--ds-space-1)]",
          "rounded-[var(--ds-radius-sm)] px-[var(--ds-space-2)] transition-colors duration-150",
          "text-[length:var(--ds-font-size-body1)] leading-[var(--ds-line-height-body1)] font-semibold text-[var(--ds-color-text-primary)]",
          "hover:bg-[var(--ds-color-grey-opacity-100)] data-[state=open]:bg-[var(--ds-color-grey-opacity-100)]",
          "outline-none focus-visible:outline-2 focus-visible:outline-[var(--ds-color-border-primary)]",
          "disabled:cursor-not-allowed disabled:opacity-[var(--ds-opacity-disabled)]",
        )}
      >
        <SelectPrimitive.Value />
        <SelectPrimitive.Icon className="h-[var(--ds-icon-xs)] w-[var(--ds-icon-xs)] text-[var(--ds-color-text-tertiary)]">
          <ChevronDownIcon />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          side="bottom"
          align="start"
          sideOffset={4}
          className={cx(
            "ds-calendar-dropdown-content z-[var(--ds-z-dropdown)] min-w-[var(--radix-select-trigger-width)] overflow-hidden",
            "rounded-[var(--ds-radius-sm)] border border-[var(--ds-color-border)] bg-[var(--ds-color-floated-background)]",
            "shadow-[var(--ds-shadow-elevation-2)]",
          )}
        >
          <SelectPrimitive.Viewport className="max-h-[calc(var(--ds-control-height-sm)*7)] p-[var(--ds-space-1)]">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={String(option.value)}
                disabled={option.disabled}
                className={cx(
                  "flex h-[var(--ds-control-height-sm)] cursor-pointer items-center justify-between gap-[var(--ds-space-3)]",
                  "rounded-[var(--ds-radius-xs)] px-[var(--ds-space-3)] outline-none transition-colors duration-150",
                  "text-[length:var(--ds-font-size-body2)] leading-[var(--ds-line-height-body2)] text-[var(--ds-color-text-primary)] tabular-nums",
                  "data-[highlighted]:bg-[var(--ds-color-grey-background)]",
                  "data-[state=checked]:font-semibold data-[state=checked]:text-[var(--ds-color-primary)]",
                  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-[var(--ds-opacity-disabled)]",
                )}
              >
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="h-[var(--ds-icon-xs)] w-[var(--ds-icon-xs)]">
                  <CheckIcon />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}

/** react-day-picker의 Dropdown 자리에 끼우는 어댑터 — 원래는 <select>의 change 이벤트를 받습니다. */
function DayPickerDropdown({ options = [], value, onChange, disabled, ...rest }: DropdownProps) {
  return (
    <CalendarDropdown
      options={options}
      value={Number(value)}
      disabled={disabled}
      aria-label={rest["aria-label"]}
      onChange={(next) => onChange?.({ target: { value: String(next) } } as ChangeEvent<HTMLSelectElement>)}
    />
  );
}

function DayPickerChevron({ orientation }: { orientation?: "up" | "down" | "left" | "right" }) {
  return (
    <span className="block h-[var(--ds-icon-sm)] w-[var(--ds-icon-sm)]">
      <ChevronIcon direction={orientation === "left" ? "left" : "right"} />
    </span>
  );
}

const defaultClassNames = getDefaultClassNames();

// 이전/다음 달 버튼 — 연도·연월 패널의 화살표와 같은 모양(회색 아이콘, hover 배경).
export const navButtonClassName = cx(
  "flex h-[var(--ds-control-height-sm)] w-[var(--ds-control-height-sm)] shrink-0 cursor-pointer items-center justify-center",
  "rounded-[var(--ds-radius-sm)] text-[var(--ds-color-text-secondary)] transition-colors duration-150",
  "hover:bg-[var(--ds-color-grey-opacity-100)] disabled:cursor-not-allowed disabled:opacity-[var(--ds-opacity-disabled)]",
  "disabled:hover:bg-transparent",
);

/** DatePicker/DateTimePicker의 <DayPicker>에 공통으로 넘기는 props. */
export const dayPickerThemeProps = {
  captionLayout: "dropdown",
  components: { Dropdown: DayPickerDropdown, Chevron: DayPickerChevron },
  formatters: { formatYearDropdown: (date: Date) => `${date.getFullYear()}년` },
  classNames: {
    button_previous: cx(defaultClassNames.button_previous, navButtonClassName),
    button_next: cx(defaultClassNames.button_next, navButtonClassName),
    dropdowns: cx(defaultClassNames.dropdowns, "gap-[var(--ds-space-1)]"),
  },
} satisfies Partial<DayPickerProps>;
