/* Aimmianna 2.4.74 — read project code from Our Files, on the phone.
   A small, dependency-free ZIP reader for Tony's other projects (the
   Dark Launcher practice zip is the reason it exists). It lists what is
   inside a zip and reads text/code entries as plain text. Nothing is
   uploaded, nothing is executed, and HTML is never rendered as a live
   page. Stored and deflated entries are supported; encrypted, ZIP64,
   multi-disk, and other compression methods are refused plainly.
   Safety rails: entry-count and size caps, path traversal refused,
   CRC checked on every entry read. */

export const ZIP_MAX_ENTRIES = 2000;
export const ZIP_MAX_ENTRY_BYTES = 10 * 1024 * 1024;
export const ZIP_MAX_TOTAL_BYTES = 100 * 1024 * 1024;
export const PROJECT_TEXT_MAX_BYTES = 2 * 1024 * 1024;

const TEXT_EXTS = new Set([
  "java", "kt", "kts", "xml", "json", "py", "js", "mjs", "cjs", "ts", "tsx", "jsx",
  "html", "htm", "css", "scss", "less", "gradle", "properties", "yml", "yaml", "toml",
  "sh", "bash", "zsh", "md", "txt", "text", "csv", "svg", "c", "h", "cpp", "hpp", "cs",
  "swift", "go", "rs", "php", "rb", "lua", "sql", "ini", "cfg", "conf", "gitignore",
  "dockerfile", "makefile", "cmake", "pro", "plist", "storyboard", "xib"
]);

export function projectFileExt(name) {
  const base = String(name || "").split("/").pop().toLowerCase();
  if (base === "dockerfile" || base === "makefile" || base === ".gitignore") return base.replace(/^\./, "");
  const m = base.match(/\.([a-z0-9]+)$/);
  return m ? m[1] : "";
}

export function isProjectTextName(name) {
  return TEXT_EXTS.has(projectFileExt(name));
}

export function projectLanguage(name) {
  const ext = projectFileExt(name);
  return {
    java: "Java", kt: "Kotlin", kts: "Kotlin", xml: "XML", json: "JSON", py: "Python",
    js: "JavaScript", mjs: "JavaScript", cjs: "JavaScript", ts: "TypeScript",
    tsx: "TypeScript", jsx: "JavaScript", html: "HTML", htm: "HTML", css: "CSS",
    gradle: "Gradle", properties: "Properties", yml: "YAML", yaml: "YAML",
    sh: "Shell", bash: "Shell", md: "Markdown", txt: "Text", c: "C", h: "C",
    cpp: "C++", hpp: "C++", cs: "C#", swift: "Swift", go: "Go", rs: "Rust",
    php: "PHP", rb: "Ruby", lua: "Lua", sql: "SQL", svg: "SVG"
  }[ext] || "Code";
}

function zipError(message) {
  const e = new Error(message);
  e.name = "ProjectZipError";
  return e;
}

function safeZipPath(raw) {
  const path = String(raw || "").replace(/\\/g, "/").replace(/^\/+/, "");
  if (!path || path.includes("\0")) throw zipError("That zip has a file with a broken name, so I stopped before reading it.");
  const parts = path.split("/");
  if (/^[a-z]:$/i.test(parts[0]) || parts.some((p) => p === "..")) {
    throw zipError("That zip has an unsafe file path in it, so I won't open it.");
  }
  return parts.filter((p) => p && p !== ".").join("/") + (path.endsWith("/") ? "/" : "");
}

function decodeZipName(bytes, utf8) {
  try {
    return new TextDecoder(utf8 ? "utf-8" : "ibm866", { fatal: false }).decode(bytes);
  } catch (e) {
    return new TextDecoder("utf-8").decode(bytes);
  }
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

export function zipCrc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/* Parse the central directory. Returns entries with the offsets needed
   to read one entry later; the archive bytes stay with the caller. */
export function parseZipEntries(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  if (bytes.length < 22) throw zipError("That file is too small to be a zip.");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  let eocd = -1;
  const first = Math.max(0, bytes.length - 22 - 65535);
  for (let i = bytes.length - 22; i >= first; i--) {
    if (view.getUint32(i, true) !== 0x06054b50) continue;
    const commentLen = view.getUint16(i + 20, true);
    if (i + 22 + commentLen === bytes.length) { eocd = i; break; }
  }
  if (eocd < 0) throw zipError("I couldn't find the list of files inside that zip. It may be damaged.");

  const disk = view.getUint16(eocd + 4, true);
  const cdDisk = view.getUint16(eocd + 6, true);
  const diskCount = view.getUint16(eocd + 8, true);
  const count = view.getUint16(eocd + 10, true);
  const cdSize = view.getUint32(eocd + 12, true);
  const cdOffset = view.getUint32(eocd + 16, true);
  if (disk !== 0 || cdDisk !== 0 || diskCount !== count) {
    throw zipError("That zip is split across pieces. I can only read a whole single zip.");
  }
  if (count === 0xffff || cdSize === 0xffffffff || cdOffset === 0xffffffff) {
    throw zipError("That zip uses the extra-large ZIP64 format. I can't read that kind yet.");
  }
  if (count > ZIP_MAX_ENTRIES) {
    throw zipError("That zip has " + count + " files in it — too many for me to list safely here.");
  }
  if (cdOffset > bytes.length || cdSize > bytes.length - cdOffset || cdOffset + cdSize > eocd) {
    throw zipError("That zip's file list points outside the file. It may be damaged.");
  }

  const entries = [];
  let p = cdOffset;
  let total = 0;
  for (let i = 0; i < count; i++) {
    if (p + 46 > cdOffset + cdSize || view.getUint32(p, true) !== 0x02014b50) {
      throw zipError("That zip's file list is damaged, so I stopped before reading it.");
    }
    const flags = view.getUint16(p + 8, true);
    const method = view.getUint16(p + 10, true);
    const crc = view.getUint32(p + 16, true);
    const compressedSize = view.getUint32(p + 20, true);
    const size = view.getUint32(p + 24, true);
    const nameLen = view.getUint16(p + 28, true);
    const extraLen = view.getUint16(p + 30, true);
    const commentLen = view.getUint16(p + 32, true);
    const localOffset = view.getUint32(p + 42, true);
    const nameStart = p + 46;
    const next = nameStart + nameLen + extraLen + commentLen;
    if (next > cdOffset + cdSize) throw zipError("That zip's file list is damaged, so I stopped before reading it.");
    if (compressedSize === 0xffffffff || size === 0xffffffff || localOffset === 0xffffffff) {
      throw zipError("That zip uses the extra-large ZIP64 format. I can't read that kind yet.");
    }
    if (flags & 1) throw zipError("That zip is password-locked. I can't open locked zips.");
    const rawName = decodeZipName(bytes.subarray(nameStart, nameStart + nameLen), !!(flags & 0x800));
    const path = safeZipPath(rawName);
    const directory = path.endsWith("/");
    total += size;
    if (total > ZIP_MAX_TOTAL_BYTES) {
      throw zipError("That zip opens up to more than 100 MB. That's too much for me to read safely on the phone.");
    }
    entries.push({
      path,
      name: directory ? path.slice(0, -1).split("/").pop() : path.split("/").pop(),
      directory,
      method,
      crc,
      compressedSize,
      size,
      localOffset,
      text: !directory && isProjectTextName(path)
    });
    p = next;
  }
  return entries;
}

function entryCompressedBytes(bytes, entry) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const p = entry.localOffset;
  if (p + 30 > bytes.length || view.getUint32(p, true) !== 0x04034b50) {
    throw zipError("I couldn't find “" + entry.path + "” inside the zip. It may be damaged.");
  }
  const nameLen = view.getUint16(p + 26, true);
  const extraLen = view.getUint16(p + 28, true);
  const start = p + 30 + nameLen + extraLen;
  const end = start + entry.compressedSize;
  if (start > bytes.length || end > bytes.length) {
    throw zipError("“" + entry.path + "” runs past the end of the zip. It may be damaged.");
  }
  return bytes.subarray(start, end);
}

/* Pure-JS raw DEFLATE fallback for browsers without DecompressionStream.
   Kept deliberately small and strict: bad streams throw, output is
   capped at the size the zip promised. */
export function inflateRaw(input, expectedSize) {
  let bitPos = 0;
  const out = [];
  const maxOut = expectedSize == null ? ZIP_MAX_ENTRY_BYTES : expectedSize;
  function bits(n) {
    let v = 0;
    for (let i = 0; i < n; i++) {
      const byte = input[bitPos >> 3];
      if (byte === undefined) throw zipError("That compressed file ends too soon.");
      v |= ((byte >> (bitPos & 7)) & 1) << i;
      bitPos++;
    }
    return v;
  }
  function huffman(lengths) {
    const max = Math.max(...lengths, 0);
    const counts = new Array(max + 1).fill(0);
    lengths.forEach((l) => { if (l) counts[l]++; });
    const next = new Array(max + 1).fill(0);
    let code = 0;
    for (let l = 1; l <= max; l++) { code = (code + counts[l - 1]) << 1; next[l] = code; }
    const map = new Map();
    lengths.forEach((l, sym) => { if (l) map.set(l + ":" + next[l]++, sym); });
    return () => {
      let c = 0;
      for (let l = 1; l <= max; l++) {
        c = (c << 1) | bits(1);
        const sym = map.get(l + ":" + c);
        if (sym !== undefined) return sym;
      }
      throw zipError("That compressed file is damaged.");
    };
  }
  const LEN_BASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
  const LEN_EXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DIST_BASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
  const DIST_EXTRA = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];

  for (;;) {
    const last = bits(1);
    const type = bits(2);
    if (type === 0) {
      bitPos = Math.ceil(bitPos / 8) * 8;
      const p = bitPos >> 3;
      if (p + 4 > input.length) throw zipError("That compressed file ends too soon.");
      const len = input[p] | (input[p + 1] << 8);
      const nlen = input[p + 2] | (input[p + 3] << 8);
      if ((len ^ 0xffff) !== nlen || p + 4 + len > input.length) throw zipError("That compressed file is damaged.");
      for (let i = 0; i < len; i++) out.push(input[p + 4 + i]);
      bitPos = (p + 4 + len) * 8;
    } else {
      let litLengths, distLengths;
      if (type === 1) {
        litLengths = [...Array(144).fill(8), ...Array(112).fill(9), ...Array(24).fill(7), ...Array(8).fill(8)];
        distLengths = Array(30).fill(5);
      } else if (type === 2) {
        const hlit = bits(5) + 257;
        const hdist = bits(5) + 1;
        const hclen = bits(4) + 4;
        const order = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
        const codeLengths = Array(19).fill(0);
        for (let i = 0; i < hclen; i++) codeLengths[order[i]] = bits(3);
        const readLength = huffman(codeLengths);
        const lengths = [];
        while (lengths.length < hlit + hdist) {
          const sym = readLength();
          if (sym < 16) lengths.push(sym);
          else if (sym === 16) {
            if (!lengths.length) throw zipError("That compressed file is damaged.");
            const prev = lengths[lengths.length - 1];
            const repeat = 3 + bits(2);
            for (let i = 0; i < repeat; i++) lengths.push(prev);
          } else if (sym === 17) {
            const repeat = 3 + bits(3);
            for (let i = 0; i < repeat; i++) lengths.push(0);
          } else if (sym === 18) {
            const repeat = 11 + bits(7);
            for (let i = 0; i < repeat; i++) lengths.push(0);
          } else throw zipError("That compressed file is damaged.");
        }
        if (lengths.length !== hlit + hdist) throw zipError("That compressed file is damaged.");
        litLengths = lengths.slice(0, hlit);
        distLengths = lengths.slice(hlit);
      } else {
        throw zipError("That compressed file uses a kind of packing I can't read.");
      }
      const readLit = huffman(litLengths);
      const readDist = huffman(distLengths);
      for (;;) {
        const sym = readLit();
        if (sym < 256) out.push(sym);
        else if (sym === 256) break;
        else {
          const li = sym - 257;
          if (li < 0 || li >= LEN_BASE.length) throw zipError("That compressed file is damaged.");
          const length = LEN_BASE[li] + bits(LEN_EXTRA[li]);
          const di = readDist();
          if (di >= DIST_BASE.length) throw zipError("That compressed file is damaged.");
          const dist = DIST_BASE[di] + bits(DIST_EXTRA[di]);
          if (dist > out.length) throw zipError("That compressed file is damaged.");
          for (let i = 0; i < length; i++) out.push(out[out.length - dist]);
        }
        if (out.length > maxOut) throw zipError("That file opens up bigger than the zip promised, so I stopped.");
      }
    }
    if (out.length > maxOut) throw zipError("That file opens up bigger than the zip promised, so I stopped.");
    if (last) break;
  }
  return Uint8Array.from(out);
}

async function inflateEntry(compressed, entry) {
  if (typeof DecompressionStream !== "undefined") {
    try {
      const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      const out = new Uint8Array(await new Response(stream).arrayBuffer());
      if (out.length > entry.size) throw zipError("That file opens up bigger than the zip promised, so I stopped.");
      return out;
    } catch (e) {
      if (e && e.name === "ProjectZipError") throw e;
      /* Browser stream support varies — the pure-JS reader below is
         the real fallback, not a shrug. */
    }
  }
  return inflateRaw(compressed, entry.size);
}

export async function readZipEntryBytes(buffer, entry) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  if (!entry || entry.directory) throw zipError("Pick a file inside the zip first.");
  if (entry.size > ZIP_MAX_ENTRY_BYTES) {
    throw zipError("“" + entry.path + "” opens up to more than 10 MB. That's too big for me to read here.");
  }
  const compressed = entryCompressedBytes(bytes, entry);
  let out;
  if (entry.method === 0) out = Uint8Array.from(compressed);
  else if (entry.method === 8) out = await inflateEntry(compressed, entry);
  else throw zipError("“" + entry.path + "” uses a kind of zip packing I can't read yet.");
  if (out.length !== entry.size) throw zipError("“" + entry.path + "” didn't open to the size the zip promised. It may be damaged.");
  if (zipCrc32(out) !== entry.crc) throw zipError("“" + entry.path + "” failed its safety check. It may be damaged.");
  return out;
}

export function decodeProjectText(bytes, path) {
  if (bytes.length > PROJECT_TEXT_MAX_BYTES) {
    throw zipError("“" + path + "” is more than 2 MB of text. That's too much to open here in one go.");
  }
  if (bytes.includes(0)) throw zipError("“" + path + "” isn't plain text/code, so I won't pretend to read it.");
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch (e) {
    text = new TextDecoder("windows-1252").decode(bytes);
  }
  return text.replace(/^\ufeff/, "");
}

export async function readZipEntryText(buffer, entry) {
  if (!entry.text) throw zipError("“" + entry.path + "” isn't a text/code file, so I can't read it as code.");
  return decodeProjectText(await readZipEntryBytes(buffer, entry), entry.path);
}
