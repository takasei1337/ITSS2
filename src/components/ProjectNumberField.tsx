import { t } from "../i18n";
import type { ComponentProps } from "react";
import { DropdownSelect, FieldError } from "./UI";

type Props = {
  input: ComponentProps<"input">;
  error?: string;
  unit?: { value: string; onChange: (value: string) => void };
};

export function ProjectNumberField({ input, error, unit }: Props) {
  const label = t(unit ? "Thời gian dự kiến" : "Số thành viên");
  const errorId = input.name + "-error";
  const field = (
    <input {...input} inputMode="numeric" aria-label={label} placeholder={unit ? t("Ví dụ: 6") : t("Ví dụ: 4")}
      aria-invalid={!!error} aria-describedby={error ? errorId : undefined} />
  );
  return (
    <div className="form-field">
      <span>{label}</span>
      {unit ? (
        <div className="duration-input">
          {field}
          <DropdownSelect {...unit} ariaLabel={t("Đơn vị thời gian")} searchPlaceholder=""
            options={["ngày", "tuần", "tháng"].map(value => ({ value, label: t(value) }))} />
        </div>
      ) : field}
      {error && <div id={errorId}><FieldError>{error}</FieldError></div>}
    </div>
  );
}
