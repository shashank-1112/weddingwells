"use client";

import { useEffect, useState } from "react";
import { mediaFromFile, downloadLink } from "./local";

const prefix = "local-media:";
const store = "files";
let connection: Promise<IDBDatabase> | undefined;
function database() {
  connection ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("weddingwells-media", 1);
    request.onupgradeneeded = () => request.result.createObjectStore(store);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      connection = undefined;
      reject(request.error);
    };
  });
  return connection;
}
async function access<T>(
  mode: IDBTransactionMode,
  action: (objectStore: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(store, mode);
    const request = action(transaction.objectStore(store));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}
export async function saveMedia(file: File, scope = "studio") {
  const image = /^image\/(jpeg|png|webp|avif)$/.test(file.type);
  const supported =
    image ||
    /^(video\/(mp4|webm)|audio\/(mpeg|mp4|wav|webm|ogg|aac|x-wav|x-m4a))$/.test(
      file.type,
    );
  const limit = image ? 15 : 24;
  if (!supported || file.size > limit * 1024 * 1024)
    throw new Error("Choose a supported file up to " + limit + " MB.");
  const blob = image
    ? await (await fetch(await mediaFromFile(file))).blob()
    : file;
  const key = scope + "/" + crypto.randomUUID();
  await access("readwrite", (db) => db.put(blob, key));
  return { src: prefix + key, size: blob.size };
}
export async function mediaBlob(src: string) {
  if (src.startsWith(prefix)) {
    const blob = await access<Blob | undefined>("readonly", (db) =>
      db.get(src.slice(prefix.length)),
    );
    if (!blob) throw new Error("This file is missing from browser storage.");
    return blob;
  }
  const response = await fetch(src);
  if (!response.ok) throw new Error("Could not read the media file.");
  return response.blob();
}
export function useMedia(src: string | undefined) {
  const [resolved, setResolved] = useState<{ src: string; url: string }>();
  useEffect(() => {
    if (!src?.startsWith(prefix)) return;
    let active = true;
    let url = "";
    mediaBlob(src)
      .then((blob) => {
        if (active) {
          url = URL.createObjectURL(blob);
          setResolved({ src, url });
        }
      })
      .catch(() => {
        if (active) setResolved({ src, url: "" });
      });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [src]);
  return src?.startsWith(prefix)
    ? resolved?.src === src
      ? resolved.url
      : undefined
    : src;
}
export async function mediaUsage() {
  const blobs = await access<Blob[]>("readonly", (db) => db.getAll());
  return blobs.reduce((sum, blob) => sum + blob.size, 0);
}
export async function deleteMediaScope(scope: string) {
  const keys = await access<IDBValidKey[]>("readonly", (db) => db.getAllKeys());
  await Promise.all(
    keys
      .filter((key) => typeof key === "string" && key.startsWith(scope + "/"))
      .map((key) => access("readwrite", (db) => db.delete(key))),
  );
}
export async function clearMedia() {
  await access("readwrite", (db) => db.clear());
}
export function downloadBlob(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  downloadLink(name, url);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
const crcTable = Array.from({ length: 256 }, (_, byte) => {
  let value = byte;
  for (let bit = 0; bit < 8; bit++)
    value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0);
  return value;
});
function archiveRecord(size: number, entries: [number, number, number][]) {
  const buffer = new ArrayBuffer(size);
  const view = new DataView(buffer);
  for (const [offset, value, width] of entries) {
    if (width === 4) view.setUint32(offset, value, true);
    else view.setUint16(offset, value, true);
  }
  return buffer;
}
export async function downloadArchive(
  files: { name: string; src: string }[],
  title: string,
) {
  if (!files.length) throw new Error("There are no files in this album.");
  const encoder = new TextEncoder();
  const blocks: BlobPart[] = [];
  const directory: BlobPart[] = [];
  let offset = 0;
  let directorySize = 0;
  for (const [index, file] of files.entries()) {
    const blob = await mediaBlob(file.src);
    const bytes = await blob.arrayBuffer();
    const extensions: Record<string, string> = {
      "image/webp": "webp",
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/avif": "avif",
      "image/svg+xml": "svg",
      "video/mp4": "mp4",
      "video/webm": "webm",
      "audio/mpeg": "mp3",
    };
    const ext = extensions[blob.type];
    const name = ext
      ? file.name.replace(/\.[a-z0-9]{2,5}$/i, "") + "." + ext
      : file.name;
    let crc = 0xffffffff;
    for (const value of new Uint8Array(bytes))
      crc = (crc >>> 8) ^ crcTable[(crc ^ value) & 0xff];
    crc = (crc ^ 0xffffffff) >>> 0;
    const filename = encoder.encode(
      String(index + 1).padStart(2, "0") +
        "-" +
        name.replace(/[^a-zA-Z0-9._-]/g, "-"),
    ).buffer as ArrayBuffer;
    const local = archiveRecord(30, [
      [0, 0x04034b50, 4],
      [4, 20, 2],
      [14, crc, 4],
      [18, bytes.byteLength, 4],
      [22, bytes.byteLength, 4],
      [26, filename.byteLength, 2],
    ]);
    const central = archiveRecord(46, [
      [0, 0x02014b50, 4],
      [4, 20, 2],
      [6, 20, 2],
      [16, crc, 4],
      [20, bytes.byteLength, 4],
      [24, bytes.byteLength, 4],
      [28, filename.byteLength, 2],
      [42, offset, 4],
    ]);
    blocks.push(local, filename, bytes);
    directory.push(central, filename);
    offset += local.byteLength + filename.byteLength + bytes.byteLength;
    directorySize += central.byteLength + filename.byteLength;
  }
  const end = archiveRecord(22, [
    [0, 0x06054b50, 4],
    [8, files.length, 2],
    [10, files.length, 2],
    [12, directorySize, 4],
    [16, offset, 4],
  ]);
  downloadBlob(
    title + ".zip",
    new Blob([...blocks, ...directory, end], { type: "application/zip" }),
  );
}

export function albumFiles(
  title: string,
  files: { name: string; src: string }[],
) {
  const catalogue = [
    title,
    "",
    "Album contents",
    ...files.map((file, index) => String(index + 1) + ". " + file.name),
    "",
    "Demo stock photographs are available to view in the gallery. This archive includes locally uploaded files.",
  ].join("\n");
  return [
    {
      name: "album-index.txt",
      src: "data:text/plain;charset=utf-8," + encodeURIComponent(catalogue),
    },
    ...files.filter(
      (file) => file.src.startsWith(prefix) || file.src.startsWith("data:"),
    ),
  ];
}
