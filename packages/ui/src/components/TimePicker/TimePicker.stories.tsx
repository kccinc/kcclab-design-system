import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { TimePicker } from "./TimePicker";

const meta = {
  title: "Patterns/TimePicker",
  component: TimePicker,
  tags: ["autodocs"],
  argTypes: {
    precision: { control: "inline-radio", options: ["hour", "minute", "second"] },
  },
  render: (args) => (
    <div style={{ width: 200 }}>
      <TimePicker {...args} />
    </div>
  ),
} satisfies Meta<typeof TimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** 시 / 시분 / 시분초 — `precision`으로 선택 단위를 바꿉니다. */
export const Precisions: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: 16 }}>
      {(["hour", "minute", "second"] as const).map((precision) => (
        <div key={precision} style={{ width: 180 }}>
          <TimePicker {...args} precision={precision} />
        </div>
      ))}
    </div>
  ),
};

export const WithDefaultValue: Story = {
  args: { defaultValue: "09:30:00", precision: "second" },
};

/** 숫자만 입력하면 `:`가 자동으로 들어갑니다. 패널은 오른쪽 아이콘으로 엽니다. */
export const Editable: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<string | undefined>();
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 8, width: 200 }}>
        <TimePicker {...args} editable value={value} onValueChange={setValue} />
        <code style={{ fontSize: 12 }}>value: {value ?? "undefined"}</code>
      </div>
    );
  },
};

export const ErrorState: Story = {
  args: { errorMessage: "시작 시간을 선택해주세요." },
};

export const Disabled: Story = {
  args: { disabled: true },
};
