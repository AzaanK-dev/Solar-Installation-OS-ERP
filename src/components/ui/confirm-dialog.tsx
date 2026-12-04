"use client";

import { useState } from "react";
import { createRoot } from "react-dom/client";
import { AlertDialog } from "radix-ui";
import { LoaderCircle, TriangleAlert } from "lucide-react";
import { Button } from "./button";

type Options = { message: string; run: () => Promise<void> };

function ConfirmDialog({ message, run, onDone }: Options & { onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const verb = message.match(/^(delete|remove)/i)?.[0] ?? "Confirm";

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      await run();
      onDone();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <AlertDialog.Root open onOpenChange={(open) => { if (!open && !busy) onDone(); }}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-[60] flex items-end justify-center bg-overlay p-4 backdrop-blur-sm sm:items-center">
          <AlertDialog.Content className="w-full max-w-sm animate-fade-up rounded-xl border bg-surface p-6 shadow-overlay">
            <span className="grid size-11 place-items-center rounded-full bg-danger-soft text-danger">
              <TriangleAlert className="size-5" aria-hidden />
            </span>
            <AlertDialog.Title className="mt-4 text-lg font-semibold tracking-tight">{message}</AlertDialog.Title>
            <AlertDialog.Description className="mt-1 text-sm text-fg-muted">Please confirm to continue.</AlertDialog.Description>
            {error && <p role="alert" className="mt-4 rounded-md bg-danger-soft p-3 text-sm text-danger">{error}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <AlertDialog.Cancel asChild>
                <Button variant="secondary" disabled={busy}>Cancel</Button>
              </AlertDialog.Cancel>
              <Button className="bg-danger hover:bg-danger/90" disabled={busy} onClick={confirm}>
                {busy && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
                {verb}
              </Button>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Overlay>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

export function openConfirm(options: Options) {
  return new Promise<void>((resolve) => {
    const host = document.body.appendChild(document.createElement("div"));
    const root = createRoot(host);
    const onDone = () =>
      setTimeout(() => {
        root.unmount();
        host.remove();
        resolve();
      });
    root.render(<ConfirmDialog {...options} onDone={onDone} />);
  });
}
