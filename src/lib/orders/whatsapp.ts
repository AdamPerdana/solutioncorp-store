import type { CheckoutData } from "@/types";
import { formatRupiah } from "@/lib/utils/format";

// nomor WA admin dari .env, format 62xxx tanpa + dan spasi
export function getAdminWhatsApp(): string {
  const number = process.env.ADMIN_WHATSAPP;
  if (!number || !/^62\d{8,13}$/.test(number)) {
    throw new Error("ADMIN_WHATSAPP di .env belum diisi atau formatnya bukan 62xxx");
  }
  return number;
}

export type OrderLine = {
  name: string;
  price: number;
  qty: number;
};

export function buildOrderMessage(
  orderCode: string,
  data: CheckoutData,
  lines: OrderLine[],
  subtotal: number,
): string {
  const customerLines = [
    `*Pesanan #${orderCode}*`,
    "",
    "*Pemesan*",
    `Nama: ${data.name}`,
    data.company ? `Usaha: ${data.company}` : null,
    `WA: ${data.phone}`,
    `Wilayah: ${data.region}`,
    `Alamat: ${data.address}`,
  ].filter((line) => line !== null);

  const itemLines = lines.map(
    (line, index) =>
      `${index + 1}. ${line.name} × ${line.qty} = ${formatRupiah(line.price * line.qty)}`,
  );

  return [
    ...customerLines,
    "",
    "*Pesanan*",
    ...itemLines,
    "",
    `*Subtotal: ${formatRupiah(subtotal)}*`,
    "(Ongkir akan dikonfirmasi oleh admin)",
  ].join("\n");
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${getAdminWhatsApp()}?text=${encodeURIComponent(message)}`;
}