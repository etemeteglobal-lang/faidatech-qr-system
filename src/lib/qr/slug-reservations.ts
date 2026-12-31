import type { Prisma } from "@prisma/client";

type SlugReservationClient = Pick<Prisma.TransactionClient, "qRCode" | "qRCodeSlugHistory" | "$queryRaw">;

export async function lockPublicSlug(client: SlugReservationClient, slug: string): Promise<void> {
  // Current handles and retired aliases live in separate tables. Serialize writes
  // for the same normalized slug so the cross-table availability check is safe.
  await client.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${slug}))`;
}

export async function findPublicSlugConflict(
  client: SlugReservationClient,
  slug: string,
  excludingQrCodeId?: string,
): Promise<string | null> {
  const current = await client.qRCode.findUnique({ where: { slug }, select: { id: true } });
  if (current && current.id !== excludingQrCodeId) return current.id;

  const previous = await client.qRCodeSlugHistory.findUnique({ where: { slug }, select: { qrCodeId: true } });
  if (previous && previous.qrCodeId !== excludingQrCodeId) return previous.qrCodeId;

  return null;
}
