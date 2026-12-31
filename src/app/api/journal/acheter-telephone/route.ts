import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { normalizePhone, phoneToSyntheticEmail } from "@/lib/phone-identity";

// Achat rapide du journal du jour : juste le numéro de téléphone, pas de compte à créer.
// Le paiement et le circuit post-paiement (compte, cookie d'accès) réutilisent celui de
// /api/achat/initier — seule l'identité change (email synthétique dérivé du numéro, voir
// @/lib/phone-identity), ce qui laisse /api/mycoolpay/callback inchangé dans sa logique.

const PENDING_FILE = path.join(process.cwd(), "data", "achats-pending.json");

async function savePending(ref: string, data: object) {
  let pending: Record<string, object> = {};
  try {
    const raw = await fs.readFile(PENDING_FILE, "utf-8");
    pending = JSON.parse(raw);
  } catch { /* fichier inexistant, on repart de zéro */ }
  pending[ref] = data;
  await fs.mkdir(path.dirname(PENDING_FILE), { recursive: true });
  await fs.writeFile(PENDING_FILE, JSON.stringify(pending, null, 2));
}

export async function POST(req: NextRequest) {
  try {
    const { phone, id, titre, amount } = await req.json() as {
      phone: string;
      id: number;
      titre: string;
      amount: number;
    };

    const digits = normalizePhone(phone);

    if (!digits || !id || !titre || !amount) {
      return NextResponse.json({ error: "Paramètres manquants." }, { status: 400 });
    }

    const email = phoneToSyntheticEmail(digits);
    const reference = `leco-tel-${id}-journal-${Date.now()}`;
    const publicKey = process.env.MYCOOLPAY_PUBLIC_KEY!;

    // Le callback existant lit { email, name, type, id, titre } — on ajoute phone en plus
    // (lu spécifiquement par le callback pour le conserver sur le compte créé).
    await savePending(reference, { email, name: digits, phone: digits, id, type: "journal", titre });

    const res = await fetch(`https://my-coolpay.com/api/${publicKey}/paylink`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Authorization": `Bearer ${process.env.MYCOOLPAY_PRIVATE_KEY!}`,
      },
      body: JSON.stringify({
        transaction_amount: amount,
        transaction_currency: "XAF",
        transaction_reason: `Lecture journal – ${titre}`,
        app_transaction_ref: reference,
        customer_name: digits,
        customer_email: email,
        customer_phone_number: digits,
        customer_lang: "fr",
      }),
    });

    const data = await res.json();
    const paymentUrl = data.payment_url || data.link || data.url || data.data?.payment_url;

    if (!res.ok || !paymentUrl) {
      return NextResponse.json({ error: data.message || data.error || JSON.stringify(data) }, { status: 500 });
    }

    return NextResponse.json({ authorization_url: paymentUrl });
  } catch (err) {
    console.error("Achat journal par téléphone error:", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
