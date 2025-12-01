export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatDate(date: string | null | undefined): string {
  if (!date) return "-";
  // Evita deslocamento de fuso: strings "YYYY-MM-DD" são interpretadas como UTC pelo Date
  // Parse local quando vier nesse formato
  try {
    const isoDateOnly = /^\d{4}-\d{2}-\d{2}$/;
    let d: Date;
    if (isoDateOnly.test(date)) {
      const [y, m, dd] = date.split("-").map(Number);
      d = new Date(y, m - 1, dd); // Data local sem deslocamento de timezone
    } else {
      d = new Date(date);
    }
    return new Intl.DateTimeFormat("pt-BR").format(d);
  } catch {
    return String(date);
  }
}

export function formatPhone(phone: string | null | undefined): string {
  if (!phone) return "-";
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.length === 11) {
    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
  }
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 6)}-${cleaned.slice(6)}`;
  }
  return phone;
}
