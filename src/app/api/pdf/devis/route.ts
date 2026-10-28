import { NextRequest, NextResponse } from "next/server"
import PDFDocument from "pdfkit"
import { db } from "@/lib/db"
import { GARAGE } from "@/lib/garage"

/**
 * GET /api/pdf/devis?appointmentId=xxx
 * Génère un PDF de récapitulatif / devis pour un rendez-vous.
 */

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const appointmentId = searchParams.get("appointmentId")

    if (!appointmentId) {
      return NextResponse.json(
        { error: "appointmentId requis" },
        { status: 400 }
      )
    }

    const appointment = await db.appointment.findUnique({
      where: { id: appointmentId },
      include: { service: true },
    })
    if (!appointment) {
      return NextResponse.json(
        { error: "Rendez-vous introuvable" },
        { status: 404 }
      )
    }

    // Génère le PDF
    const doc = new PDFDocument({ size: "A4", margin: 50 })
    const chunks: Buffer[] = []
    doc.on("data", (c: Buffer) => chunks.push(c))

    const pdfPromise = new Promise<Buffer>((resolve) => {
      doc.on("end", () => resolve(Buffer.concat(chunks)))
    })

    // ─── En-tête ───
    doc
      .fillColor("#f97316")
      .fontSize(24)
      .font("Helvetica-Bold")
      .text(GARAGE.name, 50, 50)

    doc
      .fillColor("#71717a")
      .fontSize(10)
      .font("Helvetica")
      .text(GARAGE.tagline, 50, 80)
      .moveDown(0.5)
      .text(GARAGE.address.street, 50, 100)
      .text(`${GARAGE.address.postalCode} ${GARAGE.address.city}`, 50, 114)
      .text(`Tél : ${GARAGE.phoneDisplay}`, 50, 128)
      .text(`Email : ${GARAGE.email}`, 50, 142)

    // Titre
    doc
      .fillColor("#0a0a0a")
      .fontSize(18)
      .font("Helvetica-Bold")
      .text("DEVIS / RÉCAPITULATIF DE RENDEZ-VOUS", 50, 200)

    // Ligne de séparation
    doc
      .strokeColor("#f97316")
      .lineWidth(2)
      .moveTo(50, 225)
      .lineTo(545, 225)
      .stroke()

    // ─── Numéro de devis ───
    const devisNumber = `DEV-${appointment.id.slice(-8).toUpperCase()}`
    const dateStr = new Date().toLocaleDateString("fr-FR")

    doc
      .fillColor("#71717a")
      .fontSize(10)
      .font("Helvetica")
      .text(`Devis n° : ${devisNumber}`, 50, 245)
      .text(`Date : ${dateStr}`, 50, 259)

    // ─── Infos client ───
    doc
      .fillColor("#0a0a0a")
      .fontSize(13)
      .font("Helvetica-Bold")
      .text("CLIENT", 50, 300)
    doc
      .font("Helvetica")
      .fontSize(11)
      .fillColor("#27272a")
      .text(`Nom : ${appointment.customerName}`, 50, 320)
      .text(`Email : ${appointment.customerEmail}`, 50, 336)
      .text(`Téléphone : ${appointment.customerPhone}`, 50, 352)
    if (appointment.vehicleModel) {
      doc.text(`Véhicule : ${appointment.vehicleModel}`, 50, 368)
    }
    if (appointment.vehiclePlate) {
      doc.text(`Immatriculation : ${appointment.vehiclePlate}`, 50, 384)
    }

    // ─── Détails du rendez-vous ───
    const rdvDate = appointment.date.toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    })
    const rdvTime = `${String(appointment.date.getHours()).padStart(2, "0")}:${String(
      appointment.date.getMinutes()
    ).padStart(2, "0")}`

    doc
      .fontSize(13)
      .font("Helvetica-Bold")
      .fillColor("#0a0a0a")
      .text("DÉTAILS DU RENDEZ-VOUS", 50, 430)
    doc
      .font("Helvetica")
      .fontSize(11)
      .fillColor("#27272a")
      .text(`Date : ${rdvDate}`, 50, 450)
      .text(`Horaire : ${rdvTime}`, 50, 466)
      .text(`Statut : ${appointment.status}`, 50, 482)

    // ─── Tableau prestations ───
    const tableTop = 520
    doc
      .fillColor("#f97316")
      .rect(50, tableTop, 495, 25)
      .fill()
    doc
      .fillColor("#ffffff")
      .font("Helvetica-Bold")
      .fontSize(11)
      .text("PRESTATION", 60, tableTop + 8)
      .text("TARIF", 400, tableTop + 8)

    doc
      .fillColor("#27272a")
      .font("Helvetica")
      .text(appointment.service.title, 60, tableTop + 35)
      .text(appointment.service.price, 400, tableTop + 35)

    // Notes
    if (appointment.notes) {
      doc
        .font("Helvetica-Bold")
        .text("Notes :", 60, tableTop + 70)
        .font("Helvetica")
        .text(appointment.notes, 60, tableTop + 86, { width: 480 })
    }

    // ─── Pied de page ───
    doc
      .strokeColor("#e4e4e7")
      .lineWidth(1)
      .moveTo(50, 760)
      .lineTo(545, 760)
      .stroke()
    doc
      .fillColor("#a1a1aa")
      .fontSize(9)
      .font("Helvetica")
      .text(
        `${GARAGE.legalName} — SIREN : ${GARAGE.siren || "N/A"} — ${GARAGE.address.street}, ${GARAGE.address.postalCode} ${GARAGE.address.city}`,
        50,
        770,
        { align: "center", width: 495 }
      )
      .text(
        "Devis valable 30 jours. Tarif indicatif, un devis définitif sera fourni après diagnostic.",
        50,
        785,
        { align: "center", width: 495 }
      )

    doc.end()

    const pdfBuffer = await pdfPromise

    return new NextResponse(pdfBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="devis-${devisNumber}.pdf"`,
        "Content-Length": pdfBuffer.length.toString(),
      },
    })
  } catch (error) {
    console.error("[GET /api/pdf/devis]", error)
    return NextResponse.json(
      { error: "Erreur lors de la génération du PDF" },
      { status: 500 }
    )
  }
}
