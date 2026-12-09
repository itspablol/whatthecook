"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const BUCKET = "recipe-images";

// Verkleinert ein Foto im Browser (spart Speicher und Ladezeit).
async function shrink(file: File, maxSize = 1600): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Bild konnte nicht verarbeitet werden"))), "image/jpeg", 0.85),
  );
}

export function ImageUpload({
  name,
  label,
  hint,
  userId,
  initialPath,
  initialUrl,
}: {
  name: string;
  label: string;
  hint: string;
  userId: string;
  initialPath?: string | null;
  initialUrl?: string;
}) {
  const [path, setPath] = useState(initialPath ?? "");
  const [preview, setPreview] = useState(initialUrl ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const blob = await shrink(file);
      const newPath = `${userId}/${crypto.randomUUID()}.jpg`;
      const supabase = createClient();
      const { error } = await supabase.storage.from(BUCKET).upload(newPath, blob, { contentType: "image/jpeg" });
      if (error) throw error;
      setPath(newPath);
      setPreview(URL.createObjectURL(blob));
    } catch (e) {
      setError(`Hochladen fehlgeschlagen: ${e instanceof Error ? e.message : "unbekannter Fehler"}`);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium">{label}</span>
      <input type="hidden" name={name} value={path} />
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="flex h-24 w-32 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-line bg-soft text-2xl text-muted hover:border-brand"
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="h-full w-full object-cover" />
          ) : busy ? (
            "⏳"
          ) : (
            "📷"
          )}
        </button>
        <div className="flex flex-col items-start gap-1 text-sm">
          <span className="text-muted">{busy ? "Wird hochgeladen…" : hint}</span>
          <div className="flex gap-3">
            <button type="button" onClick={() => input.current?.click()} className="font-semibold text-brand hover:underline">
              {preview ? "Ändern" : "Foto wählen"}
            </button>
            {preview && (
              <button type="button" onClick={() => { setPath(""); setPreview(""); }} className="text-muted hover:underline">
                Entfernen
              </button>
            )}
          </div>
        </div>
      </div>
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
