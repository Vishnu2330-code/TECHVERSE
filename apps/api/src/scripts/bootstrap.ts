import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../shared/services/database';
import { UserModel } from '../shared/models/user.model';
import { CompanyModel } from '../shared/models/company.model';
import { MembershipModel } from '../shared/models/membership.model';

async function bootstrap() {
  console.log('--- TECHVERSE ERP SYSTEM BOOTSTRAP ---');
  await connectDatabase();

  const email = process.env.BOOTSTRAP_EMAIL || 'admin@techverse.local';
  const password = process.env.BOOTSTRAP_PASSWORD || 'TechVerse2026!';
  const companyName = process.env.BOOTSTRAP_COMPANY || 'TechVerse Solutions Inc.';
  const companySlug = 'techverse-solutions';

  // 1. Create or Find Company
  let company = await CompanyModel.findOne({ slug: companySlug });
  if (!company) {
    company = await CompanyModel.create({
      legalName: companyName,
      slug: companySlug,
      currency: 'USD',
      timezone: 'America/New_York',
      billingSettings: {
        invoicePrefix: 'TVS-',
        paymentTermsDays: 30,
        billingEmail: 'billing@techverse.local',
      },
      status: 'ACTIVE',
    });
    console.log(`[Bootstrap] Created Primary Company: ${company.legalName} (${company._id})`);
  } else {
    console.log(`[Bootstrap] Primary Company already exists: ${company.legalName}`);
  }

  // 2. Create or Find Admin User
  let adminUser = await UserModel.findOne({ email });
  if (!adminUser) {
    const passwordHash = await bcrypt.hash(password, 10);
    adminUser = await UserModel.create({
      email,
      passwordHash,
      fullName: 'System Administrator',
      isSystemAdmin: true,
    });
    console.log(`[Bootstrap] Created System Admin User: ${adminUser.email}`);
  } else {
    console.log(`[Bootstrap] Admin User already exists: ${adminUser.email}`);
  }

  // 3. Grant Admin & CEO Memberships
  const roles = ['admin', 'ceo'] as const;
  for (const role of roles) {
    let membership = await MembershipModel.findOne({
      companyId: company._id,
      userId: adminUser._id,
      role,
    });

    if (!membership) {
      membership = await MembershipModel.create({
        companyId: company._id,
        userId: adminUser._id,
        role,
        department: 'Executive',
        status: 'ACTIVE',
      });
      console.log(`[Bootstrap] Assigned role "${role}" to ${adminUser.email}`);
    }
  }

  console.log('\n--- BOOTSTRAP COMPLETE ---');
  console.log(`Company: ${company.legalName} (ID: ${company._id})`);
  console.log(`Email:    ${email}`);
  console.log(`Password: ${password}`);
  console.log('---------------------------\n');

  await disconnectDatabase();
}

bootstrap().catch((err) => {
  console.error('Bootstrap failed:', err);
  process.exit(1);
});
