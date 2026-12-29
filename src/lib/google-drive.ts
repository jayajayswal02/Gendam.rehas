import { Readable } from "node:stream";
import { google } from "googleapis";

function getDriveClient() {
  const clientId = process.env.CLIENT_ID;
  const clientSecret = process.env.CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_DRIVE_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error("Google Drive OAuth credentials are not configured.");
  }

  const auth = new google.auth.OAuth2(clientId, clientSecret);
  auth.setCredentials({ refresh_token: refreshToken });
  return google.drive({ version: "v3", auth });
}

async function getBlogFolderId(drive: ReturnType<typeof google.drive>): Promise<string | undefined> {
  const configuredFolder = String(process.env.GOOGLE_DRIVE_FOLDER_ID || "").trim();
  if (!configuredFolder) return undefined;

  if (configuredFolder !== "Create from your site blog" && !configuredFolder.includes(" ")) {
    return configuredFolder;
  }

  const folderName = "Gendum Blog Images";
  const existing = await drive.files.list({
    q: `mimeType='application/vnd.google-apps.folder' and name='${folderName.replace(/'/g, "\\'")}' and trashed=false`,
    fields: "files(id, name)",
    spaces: "drive",
  });

  if (existing.data.files?.[0]?.id) {
    return existing.data.files[0].id;
  }

  const created = await drive.files.create({
    requestBody: {
      name: folderName,
      mimeType: "application/vnd.google-apps.folder",
    },
    fields: "id",
  });
  return created.data.id || undefined;
}

export async function uploadToGoogleDrive(
  filename: string,
  mimeType: string,
  bytes: Buffer
): Promise<{ id: string; url: string }> {
  const drive = getDriveClient();
  const folderId = await getBlogFolderId(drive);

  const uploaded = await drive.files.create({
    requestBody: {
      name: filename,
      ...(folderId ? { parents: [folderId] } : {}),
    },
    media: {
      mimeType,
      body: Readable.from(bytes),
    },
    fields: "id",
  });

  const id = uploaded.data.id;
  if (!id) {
    throw new Error("Google Drive did not return an uploaded file ID.");
  }

  await drive.permissions.create({
    fileId: id,
    requestBody: {
      role: "reader",
      type: "anyone",
    },
  });

  return {
    id,
    url: `https://lh3.googleusercontent.com/d/${id}=w1600`,
  };
}

export async function deleteFromGoogleDrive(fileUrl: string): Promise<void> {
  const match = fileUrl.match(/[?&]id=([A-Za-z0-9_-]+)/);
  if (!match) return;

  const drive = getDriveClient();
  await drive.files.delete({ fileId: match[1] });
}

export async function getGoogleDriveStorageQuota(): Promise<{
  limit: number;
  usage: number;
  usageInDrive: number;
  usageInTrash: number;
}> {
  const drive = getDriveClient();
  const result = await drive.about.get({
    fields: "storageQuota(limit,usage,usageInDrive,usageInDriveTrash)",
  });
  const quota = result.data.storageQuota;
  return {
    limit: Number(quota?.limit ?? 0),
    usage: Number(quota?.usage ?? 0),
    usageInDrive: Number(quota?.usageInDrive ?? 0),
    usageInTrash: Number(quota?.usageInDriveTrash ?? 0),
  };
}
