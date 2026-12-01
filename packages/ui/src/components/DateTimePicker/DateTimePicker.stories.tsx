import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { DateTimePicker } from "./DateTimePicker";

const meta = {
  title: "Patterns/DateTimePicker",
  component: DateTimePicker,
  tags: ["autodocs"],
  argTypes: {
    precision: { control: "inline-radio", options: ["hour", "minute", "second"] },
  },
  render: (args) => (
    <div style={{ width: 280 }}>
      <DateTimePicker {...args} />
    </div>
  ),
} satisfies Meta<typeof DateTimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** 시 / 시분 / 시분초 — `precision`으로 시간 선택 단위를 바꿉니다. */
export const Precisions: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, width: 300 }}>
      {(["hour", "minute", "second"] as const).map((precision) => (
        <DateTimePicker key={precision} {...args} precision={precision} />
      ))}
    </div>
  ),
};

export const WithDefaultValue: Story = {
  args: { defaultValue: new Date(2023, 4, 17, 14, 30) },
};

/** 숫자만 입력하면 `2026-12-01 14:30` 형태로 구분자가 자동으로 들어갑니다. */
export const Editable: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<Date | undefined>();
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 8, width: 280 }}>
        <DateTimePicker {...args} editable value={value} onValueChange={setValue} />
        <code style={{ fontSize: 12 }}>value: {value ? value.toString() : "undefined"}</code>
      </div>
    );
  },
};

export const ErrorState: Story = {
  args: { errorMessage: "방문 일시를 선택해주세요." },
};

export const Disabled: Story = {
  args: { disabled: true },
};
