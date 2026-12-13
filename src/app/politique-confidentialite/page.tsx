import type { Metadata } from "next"
import { GARAGE } from "@/lib/garage"
import {
  Shield,
  Database,
  Cookie,
  Eye,
  UserCheck,
  Mail,
  Trash2,
  Send,
  FileText,
} from "lucide-react"

export const metadata: Metadata = {
  title: "Politique de confidentialité RGPD | Mécanique Auto",
  description:
    "Politique de confidentialité et protection des données personnelles conformément au RGPD (Règlement Général sur la Protection des Données).",
}

export default function PolitiqueConfidentialitePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-4"
          >
            ← Retour à l'accueil
          </a>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Politique de confidentialité
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Conforme au RGPD (Règlement Général sur la Protection des Données)
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 max-w-4xl">
        <div className="prose prose-invert max-w-none">
          <p className="text-sm text-muted-foreground bg-muted/30 rounded-lg p-4 border border-border/60">
            <strong className="text-foreground">Dernière mise à jour :</strong>{" "}
            {new Date().toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
            <br />
            <strong className="text-foreground">Responsable du traitement :</strong>{" "}
            {GARAGE.legalName} — {GARAGE.address.street}, {GARAGE.address.postalCode}{" "}
            {GARAGE.address.city}
          </p>

          {/* 1. Préambule */}
          <Section icon={FileText} title="1. Préambule">
            <p>
              {GARAGE.name} (« le Garage ») s&apos;engage à protéger la vie privée
              de ses utilisateurs et à assurer la confidentialité de leurs données
              personnelles conformément au Règlement Général sur la Protection des
              Données (RGPD - Règlement UE 2016/679) et à la Loi Informatique et
              Libertés modifiée.
            </p>
            <p>
              La présente politique explique comment nous collectons, utilisons,
              stockons et protégeons vos données personnelles lorsque vous
              utilisez notre site web et nos services.
            </p>
          </Section>

          {/* 2. Données collectées */}
          <Section icon={Database} title="2. Données personnelles collectées">
            <p>Nous collectons les types de données suivants :</p>
            <h3 className="text-lg font-semibold mt-4 mb-2">2.1 Données de rendez-vous</h3>
            <ul>
              <li>Nom et prénom</li>
              <li>Adresse email</li>
              <li>Numéro de téléphone</li>
              <li>Modèle et immatriculation du véhicule</li>
              <li>Notes et descriptions de problèmes techniques</li>
            </ul>
            <h3 className="text-lg font-semibold mt-4 mb-2">2.2 Données d&apos;avis clients</h3>
            <ul>
              <li>Nom (affiché publiquement avec l&apos;avis)</li>
              <li>Modèle de véhicule (optionnel)</li>
              <li>Note et commentaire</li>
            </ul>
            <h3 className="text-lg font-semibold mt-4 mb-2">2.3 Données de navigation</h3>
            <ul>
              <li>Pages visitées (compteur de visiteurs anonymisé)</li>
              <li>Identifiant de session (anonyme, stocké en localStorage)</li>
              <li>User-Agent et référent (anonymisés)</li>
              <li>Aucune adresse IP n&apos;est stockée</li>
            </ul>
            <h3 className="text-lg font-semibold mt-4 mb-2">2.4 Données de recherche véhicule (SIV)</h3>
            <p>
              Lors de la recherche par plaque d&apos;immatriculation, la plaque est
              envoyée à un service tiers (provider SIV) pour récupérer les
              informations du véhicule. Aucune plaque n&apos;est stockée dans notre
              base de données.
            </p>
          </Section>

          {/* 3. Finalités */}
          <Section icon={UserCheck} title="3. Finalités du traitement">
            <p>Vos données sont traitées pour les finalités suivantes :</p>
            <ul>
              <li>
                <strong>Gestion des rendez-vous</strong> : planification,
                confirmation, rappel par SMS ou email
              </li>
              <li>
                <strong>Amélioration du service</strong> : statistiques de
                fréquentation anonymisées (compteur de visiteurs)
              </li>
              <li>
                <strong>Avis clients</strong> : publication des témoignages avec
                votre consentement
              </li>
              <li>
                <strong>Devis et facturation</strong> : génération de documents
                PDF (devis)
              </li>
              <li>
                <strong>Support client</strong> : chatbot IA pour renseigner les
                visiteurs
              </li>
            </ul>
            <p className="mt-3">
              <strong>Base légale du traitement :</strong> Article 6.1.b du RGPD
              (exécution d&apos;un contrat) pour les rendez-vous, et Article 6.1.a
              (consentement) pour les avis clients et l&apos;utilisation du chatbot.
            </p>
          </Section>

          {/* 4. Cookies */}
          <Section icon={Cookie} title="4. Cookies et traceurs">
            <p>
              Notre site utilise un nombre limité de cookies, uniquement
              nécessaires à son fonctionnement :
            </p>
            <div className="overflow-x-auto my-4">
              <table className="w-full text-sm border border-border rounded-lg">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-2 border-b border-border">Cookie</th>
                    <th className="text-left p-2 border-b border-border">Finalité</th>
                    <th className="text-left p-2 border-b border-border">Durée</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-2 border-b border-border/60">next-auth.session-token</td>
                    <td className="p-2 border-b border-border/60">
                      Session administrateur (NextAuth)
                    </td>
                    <td className="p-2 border-b border-border/60">30 jours</td>
                  </tr>
                  <tr>
                    <td className="p-2 border-b border-border/60">next-auth.csrf-token</td>
                    <td className="p-2 border-b border-border/60">
                      Protection CSRF (sécurité)
                    </td>
                    <td className="p-2 border-b border-border/60">Session</td>
                  </tr>
                  <tr>
                    <td className="p-2">ma_session_id (localStorage)</td>
                    <td className="p-2">
                      Compteur de visiteurs anonymisé
                    </td>
                    <td className="p-2">Persistant</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              <strong>Nous n&apos;utilisons pas</strong> de cookies publicitaires,
              de tracking marketing ni de services tierce partie à des fins
              publicitaires (pas de Google Analytics, Facebook Pixel, etc.).
            </p>
            <p>
              Vous pouvez à tout moment supprimer les cookies via les paramètres
              de votre navigateur.
            </p>
          </Section>

          {/* 5. Destinataires */}
          <Section icon={Send} title="5. Destinataires des données">
            <p>
              Vos données personnelles ne sont jamais vendues ni cédées à des tiers
              à des fins commerciales. Elles peuvent être traitées par :
            </p>
            <ul>
              <li>
                <strong>{GARAGE.name}</strong> (responsable du traitement) pour la
                gestion des rendez-vous et avis
              </li>
              <li>
                <strong>Service d&apos;envoi d&apos;emails</strong> (Resend) —
                uniquement si configuré, pour les emails de confirmation
              </li>
              <li>
                <strong>Service d&apos;envoi de SMS</strong> (Twilio) —
                uniquement si configuré, pour les rappels de RDV
              </li>
              <li>
                <strong>Service de paiement</strong> (Stripe) — uniquement si
                configuré, pour les acomptes (PCI-DSS compliant)
              </li>
              <li>
                <strong>Provider SIV</strong> (apiplaqueimmatriculation,
                apiplaque, ou siv-auto) — pour la recherche de véhicule par plaque
              </li>
              <li>
                <strong>Service d&apos;hébergement</strong> du site web
              </li>
            </ul>
            <p className="mt-3">
              Les prestataires externes agissent en qualité de sous-traitants et
              sont liés par des accords de confidentialité conformes au RGPD.
            </p>
          </Section>

          {/* 6. Durée de conservation */}
          <Section icon={Eye} title="6. Durée de conservation">
            <div className="overflow-x-auto my-4">
              <table className="w-full text-sm border border-border rounded-lg">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-2 border-b border-border">Type de donnée</th>
                    <th className="text-left p-2 border-b border-border">Durée</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-2 border-b border-border/60">Rendez-vous + données client</td>
                    <td className="p-2 border-b border-border/60">3 ans après le dernier RDV</td>
                  </tr>
                  <tr>
                    <td className="p-2 border-b border-border/60">Avis clients</td>
                    <td className="p-2 border-b border-border/60">3 ans après publication</td>
                  </tr>
                  <tr>
                    <td className="p-2 border-b border-border/60">Logs de navigation (anonymes)</td>
                    <td className="p-2 border-b border-border/60">90 jours</td>
                  </tr>
                  <tr>
                    <td className="p-2 border-b border-border/60">Notifications (email/SMS)</td>
                    <td className="p-2 border-b border-border/60">1 an</td>
                  </tr>
                  <tr>
                    <td className="p-2">Compte administrateur</td>
                    <td className="p-2">Tant que le compte est actif</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              À l&apos;issue de ces durées, les données sont définitivement
              supprimées ou anonymisées.
            </p>
          </Section>

          {/* 7. Vos droits */}
          <Section icon={Shield} title="7. Vos droits RGPD">
            <p>
              Conformément au RGPD, vous disposez des droits suivants concernant
              vos données personnelles :
            </p>
            <ul>
              <li>
                <strong>Droit d&apos;accès</strong> (art. 15) : obtenir une copie
                de vos données
              </li>
              <li>
                <strong>Droit de rectification</strong> (art. 16) : corriger des
                données inexactes
              </li>
              <li>
                <strong>Droit à l&apos;effacement</strong> (art. 17) : demander la
                suppression de vos données
              </li>
              <li>
                <strong>Droit à la limitation</strong> (art. 18) : restreindre le
                traitement
              </li>
              <li>
                <strong>Droit à la portabilité</strong> (art. 20) : recevoir vos
                données dans un format structuré
              </li>
              <li>
                <strong>Droit d&apos;opposition</strong> (art. 21) : refuser le
                traitement
              </li>
              <li>
                <strong>Droit de retirer votre consentement</strong> à tout moment
              </li>
            </ul>
            <p className="mt-3">
              Pour exercer ces droits, contactez-nous par email à{" "}
              <a
                href={`mailto:${GARAGE.email}`}
                className="text-primary hover:underline"
              >
                {GARAGE.email}
              </a>{" "}
              ou par téléphone au {GARAGE.phoneDisplay}.
            </p>
            <p>
              Vous pouvez également introduire une réclamation auprès de la CNIL
              (Commission Nationale de l&apos;Informatique et des Libertés) à tout
              moment :{" "}
              <a
                href="https://www.cnil.fr/fr/plaintes"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                https://www.cnil.fr/fr/plaintes
              </a>
            </p>
          </Section>

          {/* 8. Sécurité */}
          <Section icon={Shield} title="8. Sécurité des données">
            <p>
              Nous mettons en œuvre les mesures techniques et organisationnelles
              suivantes pour protéger vos données :
            </p>
            <ul>
              <li>
                <strong>Chiffrement</strong> HTTPS (TLS 1.3) pour toutes les
                communications
              </li>
              <li>
                <strong>Mots de passe hashés</strong> avec bcrypt (jamais stockés
                en clair)
              </li>
              <li>
                <strong>Authentification</strong> NextAuth avec jetons JWT signés
              </li>
              <li>
                <strong>Protection CSRF</strong> sur tous les formulaires
              </li>
              <li>
                <strong>Validation stricte</strong> des entrées (Zod) pour éviter
                les injections
              </li>
              <li>
                <strong>Accès admin restreint</strong> aux utilisateurs autorisés
              </li>
              <li>
                <strong>Sauvegardes</strong> régulières de la base de données
              </li>
            </ul>
          </Section>

          {/* 9. Contact */}
          <Section icon={Mail} title="9. Contact">
            <div className="rounded-lg bg-muted/30 border border-border p-4">
              <p className="mb-2">
                <strong className="text-foreground">{GARAGE.legalName}</strong>
              </p>
              <p className="text-sm text-muted-foreground">
                {GARAGE.address.street}
                <br />
                {GARAGE.address.postalCode} {GARAGE.address.city}
                <br />
                Tél : {GARAGE.phoneDisplay}
                <br />
                Email :{" "}
                <a
                  href={`mailto:${GARAGE.email}`}
                  className="text-primary hover:underline"
                >
                  {GARAGE.email}
                </a>
              </p>
              <p className="text-sm mt-3">
                Pour toute question relative à cette politique ou à vos données
                personnelles, contactez-nous par email avec la mention{" "}
                <em>&ldquo;RGPD - Protection des données&rdquo;</em> dans l&apos;objet.
              </p>
            </div>
          </Section>

          {/* DPO */}
          <div className="mt-10 rounded-xl border border-primary/30 bg-primary/5 p-5">
            <div className="flex items-start gap-3">
              <Trash2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-foreground mb-1">
                  Demande de suppression
                </h3>
                <p className="text-sm text-muted-foreground">
                  Vous pouvez demander à tout moment la suppression de vos données
                  personnelles en nous écrivant à{" "}
                  <a
                    href={`mailto:${GARAGE.email}`}
                    className="text-primary hover:underline"
                  >
                    {GARAGE.email}
                  </a>
                  . Nous traiterons votre demande dans un délai maximum de 30 jours
                  conformément à l&apos;article 17 du RGPD.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Shield
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="mt-8">
      <h2 className="flex items-center gap-2 text-xl font-bold mb-3">
        <Icon className="h-5 w-5 text-primary" />
        {title}
      </h2>
      <div className="text-muted-foreground leading-relaxed space-y-3 text-sm">
        {children}
      </div>
    </section>
  )
}
