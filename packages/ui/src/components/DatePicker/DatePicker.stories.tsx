import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { DatePicker } from "./DatePicker";

const meta = {
  title: "Patterns/DatePicker",
  component: DatePicker,
  tags: ["autodocs"],
  argTypes: {
    precision: { control: "inline-radio", options: ["year", "month", "day"] },
  },
  render: (args) => (
    <div style={{ width: 240 }}>
      <DatePicker {...args} />
    </div>
  ),
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** 연도 / 연월 / 연월일 — `precision`으로 선택 단위를 바꿉니다. */
export const Precisions: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: 16 }}>
      {(["year", "month", "day"] as const).map((precision) => (
        <div key={precision} style={{ width: 200 }}>
          <DatePicker {...args} precision={precision} />
        </div>
      ))}
    </div>
  ),
};

/** 값이 있으면 열었을 때 그 날짜의 달로, 없으면 오늘이 있는 달로 이동합니다. */
export const WithDefaultValue: Story = {
  args: { defaultValue: new Date(2023, 4, 17) },
};

/** 숫자만 입력하면 구분자가 자동으로 들어갑니다. 달력은 오른쪽 아이콘으로 엽니다. */
export const Editable: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<Date | undefined>();
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 8, width: 240 }}>
        <DatePicker {...args} editable value={value} onValueChange={setValue} />
        <code style={{ fontSize: 12 }}>value: {value ? value.toString() : "undefined"}</code>
      </div>
    );
  },
};

export const WithRange: Story = {
  args: { fromDate: new Date(2026, 0, 1), toDate: new Date(2026, 11, 31) },
};

export const ErrorState: Story = {
  args: { errorMessage: "예약일을 선택해주세요." },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: new Date() },
};
