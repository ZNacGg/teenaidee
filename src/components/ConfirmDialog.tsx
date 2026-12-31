"use client";

import { useState } from "react";
import { Modal } from "./Modal";
import { Button } from "./ui";

/** กล่องยืนยันการกระทำ (เช่น ลบสมาชิก) */
export function ConfirmDialog({
  title,
  message,
  confirmLabel = "ยืนยัน",
  danger = false,
  onConfirm,
  onClose,
}: {
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(false);
  return (
    <Modal
      open
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            ยกเลิก
          </Button>
          <Button
            variant={danger ? "danger" : "primary"}
            loading={loading}
            onClick={async () => {
              setLoading(true);
              try {
                await onConfirm();
              } finally {
                setLoading(false);
              }
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{message}</div>
    </Modal>
  );
}
