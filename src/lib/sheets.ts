import { createSign } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { GiveawaySubmission } from "./giveaway";
import { normalizeEmail, normalizePhone } from "./giveaway";

const SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const DATA_DIR = path.join(process.cwd(), "data");
const LOCAL_FILE = path.join(DATA_DIR, "giveaway.json");

export const GIVEAWAY_SHEET_HEADERS = [
  "Registration ID",
  "Date & Time",
  "Full Name",
  "Business Name",
  "Email",
  "WhatsApp Number",
  "Category",
  "Location",
  "Existing Website",
  "Website/Social Link",
  "Business Description",
  "Consent Status",
];

interface SheetCredentials {
  clientEmail: string;
  privateKey: string;
  spreadsheetId: string;
  sheetName: string;
}

export interface GiveawayRecord extends GiveawaySubmission {
  registrationId: string;
  submittedAt: string;
}

export interface SaveResult {
  duplicate: boolean;
  storage: "google-sheets" | "local";
}

function getCredentials(): SheetCredentials | null {
  const clientEmail = process.env.GOOGLE_SHEETS_CLIENT_EMAIL?.trim();
  const privateKey = process.env.GOOGLE_SHEETS_PRIVATE_KEY?.trim();
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim();
  const sheetName = process.env.GOOGLE_SHEETS_SHEET_NAME?.trim() || "";

  if (!clientEmail || !privateKey || !spreadsheetId) return null;

  return {
    clientEmail,
    privateKey: privateKey.replace(/\\n/g, "\n"),
    spreadsheetId,
    sheetName,
  };
}

function base64Url(value: string | Buffer): string {
  return Buffer.from(value)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

async function getAccessToken(credentials: SheetCredentials): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = base64Url(
    JSON.stringify({
      iss: credentials.clientEmail,
      scope: SHEETS_SCOPE,
      aud: TOKEN_URL,
      iat: now,
      exp: now + 3600,
    })
  );
  const signature = createSign("RSA-SHA256")
    .update(`${header}.${claim}`)
    .sign(credentials.privateKey);
  const assertion = `${header}.${claim}.${base64Url(signature)}`;

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Google authorization failed (${response.status}).`);
  }

  const payload = (await response.json()) as { access_token?: string };
  if (!payload.access_token) {
    throw new Error("Google authorization did not return an access token.");
  }
  return payload.access_token;
}

function getRange(credentials: SheetCredentials): string {
  if (!credentials.sheetName) return "A1:L";
  return `'${credentials.sheetName.replace(/'/g, "''")}'!A1:L`;
}

async function readRows(
  credentials: SheetCredentials,
  accessToken: string
): Promise<string[][]> {
  const range = getRange(credentials);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    credentials.spreadsheetId
  )}/values/${encodeURIComponent(range)}?majorDimension=ROWS`;

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });

  if (response.status === 404) return [];
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Google Sheets read failed (${response.status}). ${detail.slice(0, 200)}`.trim()
    );
  }

  const payload = (await response.json()) as { values?: string[][] };
  return payload.values ?? [];
}

async function appendRows(
  credentials: SheetCredentials,
  accessToken: string,
  rows: string[][]
): Promise<void> {
  const range = getRange(credentials);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    credentials.spreadsheetId
  )}/values/${encodeURIComponent(
    range
  )}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ values: rows }),
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Google Sheets write failed (${response.status}). ${detail.slice(0, 200)}`.trim()
    );
  }
}

function hasDuplicate(rows: string[][], record: GiveawayRecord): boolean {
  const email = normalizeEmail(record.email);
  const phone = normalizePhone(record.whatsapp);

  return rows.some((row) => {
    if (!row || row.length === 0) return false;
    if ((row[0] ?? "").trim() === GIVEAWAY_SHEET_HEADERS[0]) return false;
    const rowEmail = normalizeEmail(row[4] ?? "");
    const rowPhone = normalizePhone(row[5] ?? "");
    return (email && rowEmail === email) || (phone && rowPhone === phone);
  });
}

function recordToRow(record: GiveawayRecord): string[] {
  return [
    record.registrationId,
    record.submittedAt,
    record.fullName,
    record.businessName,
    normalizeEmail(record.email),
    record.whatsapp,
    record.category,
    record.location,
    record.hasWebsite,
    record.websiteUrl,
    record.description,
    record.consent ? "Accepted" : "Not accepted",
  ];
}

async function readLocalRecords(): Promise<GiveawayRecord[]> {
  try {
    const raw = await fs.readFile(LOCAL_FILE, "utf-8");
    const parsed = JSON.parse(raw) as { registrations?: GiveawayRecord[] };
    return Array.isArray(parsed.registrations) ? parsed.registrations : [];
  } catch {
    return [];
  }
}

async function writeLocalRecords(records: GiveawayRecord[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(
    LOCAL_FILE,
    JSON.stringify({ registrations: records }, null, 2),
    "utf-8"
  );
}

async function saveLocally(record: GiveawayRecord): Promise<SaveResult> {
  const records = await readLocalRecords();
  const duplicate = records.some(
    (item) =>
      normalizeEmail(item.email) === normalizeEmail(record.email) ||
      (normalizePhone(record.whatsapp) &&
        normalizePhone(item.whatsapp) === normalizePhone(record.whatsapp))
  );

  if (duplicate) {
    return { duplicate: true, storage: "local" };
  }

  await writeLocalRecords([record, ...records]);
  return { duplicate: false, storage: "local" };
}

export async function saveGiveawayRegistration(
  record: GiveawayRecord
): Promise<SaveResult> {
  const credentials = getCredentials();

  if (!credentials) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "Google Sheets is not configured. Set GOOGLE_SHEETS_CLIENT_EMAIL, GOOGLE_SHEETS_PRIVATE_KEY and GOOGLE_SHEETS_SPREADSHEET_ID."
      );
    }
    console.warn(
      "[giveaway] Google Sheets is not configured. Saving registration locally for development."
    );
    return saveLocally(record);
  }

  const accessToken = await getAccessToken(credentials);
  const rows = await readRows(credentials, accessToken);

  if (hasDuplicate(rows, record)) {
    return { duplicate: true, storage: "google-sheets" };
  }

  const dataRow = recordToRow(record);
  const values = rows.length === 0 ? [GIVEAWAY_SHEET_HEADERS, dataRow] : [dataRow];
  await appendRows(credentials, accessToken, values);

  return { duplicate: false, storage: "google-sheets" };
}
