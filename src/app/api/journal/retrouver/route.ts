import { NextRequest, NextResponse } from "next/server";
import { readAbonnes } from "@/lib/abonnes";
import { buildAccessCookie } from "@/lib/subscription";
import { normalizePhone, phoneToSyntheticEmail } from "@/lib/phone-identity";

// Reconnexion sans mot de passe ni lien magique : le numéro de téléphone suffit, comme
// un ticket de caisse. Pas de code envoyé par SMS (choix assumé vu le faible enjeu — 200 FCFA).
export async function POST(req: NextRequest) {
  try {
    const { phone } = await req.json() as { phone: string };
    const digits = normalizePhone(phone);
    if (!digits) {
      return NextResponse.json({ error: "Numéro invalide." }, { status: 400 });
    }

    const email = phoneToSyntheticEmail(digits);
    const abonnes = await readAbonnes();
    const found = abonnes.find((a) => a.email.toLowerCase() === email);

    if (!found || !found.achats?.some((a) => a.type === "journal")) {
      return NextResponse.json({ error: "Aucun journal trouvé pour ce numéro." }, { status: 404 });
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set("abonne_access", buildAccessCookie(found.email, found.plan, found.ref, found.name), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
    });
    return response;
  } catch (err) {
    console.error("Retrouver journal error:", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
