import { t, generated, requirementName } from "../i18n";
import { useState } from "react";
import type { Requirement } from "../types";
import { requirementTitleError } from "../utils/project";
import { FieldError } from "./UI";

type Props = {
  id: string;
  title: string;
  requirements?: Requirement[];
  onSave: (title: string) => void;
};

export function EditableTitle({ id, title, requirements, onSave }: Props) {
  const [draft, setDraft] = useState<string>();
  const [notice, setNotice] = useState("");
  const value = draft ?? title;
  const error = requirements
    ? requirementTitleError(requirements, value, id, requirementName)
    : value.trim() ? "" : "Tên công việc không được để trống.";
  const input = (
    <textarea rows={1} id={requirements ? "requirement-title-" + id : "task-title-" + id}
      className={requirements ? "requirement-title" : undefined}
      aria-label={requirements ? t("Tên yêu cầu") : t("Tên công việc")}
      aria-invalid={!!error}
      value={value}
      onFocus={() => setNotice("")}
      onChange={event => setDraft(event.target.value)}
      onBlur={() => {
        if (draft === undefined) return;
        if (error) setNotice(error + " Đã giữ tên cũ.");
        else if (draft.trim() !== title) onSave(draft.trim());
        setDraft(undefined);
      }}
    />
  );
  const message = <FieldError>{generated(error || notice)}</FieldError>;
  return requirements ? <>{input}{message}</> : (
    <div className="task-title-cell" data-title={value}>{input}{message}</div>
  );
}
