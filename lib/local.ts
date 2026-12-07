"use client";

import { useEffect, useState } from "react";

export function readLocal<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}

export function saveLocal<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("wedora:storage", { detail: key }));
    return true;
  } catch {
    return false;
  }
}

export function useLocal<T>(key: string, fallback: T) {
  const [state, setState] = useState<{ key: string; value: T }>();
  useEffect(() => {
    const sync = () => setState({ key, value: readLocal(key, fallback) });
    sync();
    const onStorage = (event: Event) => {
      if (
        event instanceof StorageEvent
          ? !event.key || event.key === key
          : (event as CustomEvent).detail === key
      )
        sync();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("wedora:storage", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("wedora:storage", onStorage);
    };
  }, [key, fallback]);
  return {
    value: state?.key === key ? state.value : fallback,
    ready: state?.key === key,
  };
}

export function mediaFromFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      if (!file.type.startsWith("image/")) {
        resolve(String(reader.result));
        return;
      }
      const photo = new Image();
      photo.onerror = reject;
      photo.onload = () => {
        const scale = Math.min(1, 1280 / Math.max(photo.width, photo.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(photo.width * scale);
        canvas.height = Math.round(photo.height * scale);
        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Image processing unavailable"));
          return;
        }
        context.drawImage(photo, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/webp", 0.8));
      };
      photo.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function downloadFile(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  downloadLink(name, url);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function downloadLink(name: string, url: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
}
