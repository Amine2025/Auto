import { db } from "@/lib/db"
import { hashPassword } from "@/lib/auth"

const ADMIN_EMAIL = "admin@mecanique-auto.fr"
const ADMIN_PASSWORD = "admin123"
const ADMIN_NAME = "Administrateur"

async function seedAdmin() {
  console.log("👤 Seeding admin user...")

  // Delete existing admin
  await db.user.deleteMany({ where: { email: ADMIN_EMAIL } })

  const hashed = await hashPassword(ADMIN_PASSWORD)

  await db.user.create({
    data: {
      email: ADMIN_EMAIL,
      name: ADMIN_NAME,
      password: hashed,
      role: "admin",
    },
  })

  console.log(`✅ Admin user created`)
  console.log(`   Email:    ${ADMIN_EMAIL}`)
  console.log(`   Password: ${ADMIN_PASSWORD}`)
}

seedAdmin()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
