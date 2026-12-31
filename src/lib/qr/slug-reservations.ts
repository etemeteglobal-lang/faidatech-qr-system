import type { Prisma } from "@prisma/client";

type SlugReservationClient = Pick<Prisma.TransactionClient, "qRCode" | "qRCodeSlugHistory">;

/** Current handles and retired aliases are checked through ORM unique indexes only. */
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
