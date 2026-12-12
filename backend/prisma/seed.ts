import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding InvoiceAI database...');

  const org = await prisma.organization.upsert({
    where: { slug: 'acme-enterprises' },
    update: {},
    create: {
      name: 'Acme Enterprises Pvt Ltd',
      slug: 'acme-enterprises',
      currency: 'INR',
      timezone: 'Asia/Kolkata',
    },
  });

  await prisma.organizationSettings.upsert({
    where: { organizationId: org.id },
    update: {},
    create: {
      organizationId: org.id,
      companyName: 'Acme Enterprises Pvt Ltd',
      currency: 'INR',
      timezone: 'Asia/Kolkata',
      financialYearStart: '04-01',
      invoiceNumberFormat: 'INV-{YYYY}-{SEQ}',
      autoApproveThreshold: 10000,
      managerThreshold: 100000,
      ocrEngine: 'tesseract',
      ollamaModel: 'llama3.2',
      ollamaEnabled: true,
      confidenceThreshold: 0.85,
      duplicateThreshold: 0.88,
      tolerancePercent: 2.0,
    },
  });

  const deptFinance = await prisma.department.upsert({
    where: { organizationId_code: { organizationId: org.id, code: 'FIN' } },
    update: {},
    create: { organizationId: org.id, name: 'Finance & Accounts', code: 'FIN' },
  });

  const deptProc = await prisma.department.upsert({
    where: { organizationId_code: { organizationId: org.id, code: 'PROC' } },
    update: {},
    create: { organizationId: org.id, name: 'Procurement', code: 'PROC' },
  });

  const roleNames = [
    { name: 'Administrator', description: 'Full system access' },
    { name: 'Finance Manager', description: 'Approve high-value invoices and manage payments' },
    { name: 'Finance Officer', description: 'Process invoices, schedule payments, reconcile' },
    { name: 'Procurement Officer', description: 'Manage vendors, POs, and GRNs' },
    { name: 'Approver', description: 'Review and approve assigned invoices' },
    { name: 'Auditor', description: 'Read-only access to all records and audit logs' },
  ];

  const roles: Record<string, string> = {};
  for (const r of roleNames) {
    const role = await prisma.role.upsert({
      where: { organizationId_name: { organizationId: org.id, name: r.name } },
      update: {},
      create: { organizationId: org.id, name: r.name, description: r.description, isSystem: true },
    });
    roles[r.name] = role.id;
  }

  const passwordHash = await bcrypt.hash('InvoiceAI@2026', 10);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@invoiceai.local' },
    update: {},
    create: {
      organizationId: org.id,
      departmentId: deptFinance.id,
      email: 'admin@invoiceai.local',
      passwordHash,
      firstName: 'Aarav',
      lastName: 'Sharma',
      isActive: true,
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: adminUser.id, roleId: roles['Administrator'] } },
    update: {},
    create: { userId: adminUser.id, roleId: roles['Administrator'] },
  });

  const managerUser = await prisma.user.upsert({
    where: { email: 'manager@invoiceai.local' },
    update: {},
    create: {
      organizationId: org.id,
      departmentId: deptFinance.id,
      email: 'manager@invoiceai.local',
      passwordHash,
      firstName: 'Priya',
      lastName: 'Nair',
      isActive: true,
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: managerUser.id, roleId: roles['Finance Manager'] } },
    update: {},
    create: { userId: managerUser.id, roleId: roles['Finance Manager'] },
  });

  const vendor1 = await prisma.vendor.create({
    data: {
      organizationId: org.id,
      name: 'Apex Cloud Technologies Pvt Ltd',
      category: 'Cloud & Infrastructure',
      gstin: '27AABCA1234B1Z5',
      email: 'billing@apexcloud.in',
      phone: '+91 22 4019 8800',
      address: 'Bandra Kurla Complex, Mumbai 400051',
      paymentTerms: 'Net 30',
      bankName: 'HDFC Bank',
      accountNumberLast4: '4821',
      ifscCode: 'HDFC0000123',
      isVerified: true,
      status: 'ACTIVE',
    },
  });

  const vendor2 = await prisma.vendor.create({
    data: {
      organizationId: org.id,
      name: 'Vertex Logistics & Supply Co.',
      category: 'Logistics',
      gstin: '29AABCV5678C1Z2',
      email: 'accounts@vertexlogistics.in',
      phone: '+91 80 2234 5500',
      address: 'Electronic City Phase 1, Bengaluru 560100',
      paymentTerms: 'Net 15',
      bankName: 'ICICI Bank',
      accountNumberLast4: '9104',
      ifscCode: 'ICIC0000456',
      isVerified: true,
      status: 'ACTIVE',
    },
  });

  const po1 = await prisma.purchaseOrder.create({
    data: {
      organizationId: org.id,
      vendorId: vendor1.id,
      poNumber: 'PO-2026-041',
      orderDate: new Date('2026-11-15'),
      expectedDelivery: new Date('2026-11-30'),
      subtotal: 85000,
      taxAmount: 15300,
      totalAmount: 100300,
      status: 'FULLY_RECEIVED',
      items: {
        create: [
          {
            description: 'Enterprise Kubernetes Cluster Hosting (Monthly)',
            quantity: 1,
            unitPrice: 85000,
            taxRate: 18,
            totalAmount: 100300,
          },
        ],
      },
    },
  });

  const grn1 = await prisma.goodsReceipt.create({
    data: {
      organizationId: org.id,
      purchaseOrderId: po1.id,
      grnNumber: 'GRN-2026-089',
      receivedDate: new Date('2026-11-30'),
      deliveryNote: 'Service provisioned and verified',
      status: 'ACCEPTED',
      items: {
        create: [
          {
            description: 'Enterprise Kubernetes Cluster Hosting (Monthly)',
            orderedQty: 1,
            receivedQty: 1,
            acceptedQty: 1,
            rejectedQty: 0,
          },
        ],
      },
    },
  });

  const inv1 = await prisma.invoice.create({
    data: {
      organizationId: org.id,
      vendorId: vendor1.id,
      departmentId: deptFinance.id,
      purchaseOrderId: po1.id,
      invoiceNumber: 'INV-2026-1001',
      invoiceDate: new Date('2026-12-01'),
      dueDate: new Date('2026-12-31'),
      currency: 'INR',
      subtotal: 85000,
      taxAmount: 15300,
      totalAmount: 100300,
      status: 'APPROVED',
      processingStatus: 'COMPLETED',
      approvalStatus: 'APPROVED',
      paymentStatus: 'SCHEDULED',
      items: {
        create: [
          {
            description: 'Enterprise Kubernetes Cluster Hosting (Monthly)',
            quantity: 1,
            unitPrice: 85000,
            taxRate: 18,
            taxAmount: 15300,
            totalAmount: 100300,
          },
        ],
      },
    },
  });

  await prisma.matchingResult.create({
    data: {
      invoiceId: inv1.id,
      purchaseOrderId: po1.id,
      goodsReceiptId: grn1.id,
      status: 'MATCHED',
      matchScore: 100,
      discrepancies: [],
    },
  });

  await prisma.approvalRule.createMany({
    data: [
      {
        organizationId: org.id,
        name: 'Auto-Approve Small Invoices',
        minAmount: 0,
        maxAmount: 10000,
        requiredRole: 'Finance Officer',
        autoApprove: true,
      },
      {
        organizationId: org.id,
        name: 'Manager Approval Tier',
        minAmount: 10000.01,
        maxAmount: 100000,
        requiredRole: 'Approver',
        autoApprove: false,
      },
      {
        organizationId: org.id,
        name: 'Finance Manager High-Value Tier',
        minAmount: 100000.01,
        maxAmount: null,
        requiredRole: 'Finance Manager',
        autoApprove: false,
      },
    ],
  });

  await prisma.notification.create({
    data: {
      organizationId: org.id,
      userId: adminUser.id,
      category: 'INVOICE_APPROVED',
      title: 'Invoice INV-2026-1001 Approved',
      message: 'Three-way match passed (100%) and invoice is scheduled for payment.',
      entityType: 'Invoice',
      entityId: inv1.id,
    },
  });

  await prisma.auditLog.create({
    data: {
      organizationId: org.id,
      userId: adminUser.id,
      action: 'SEED_INITIALIZED',
      entity: 'Organization',
      entityId: org.id,
      result: 'SUCCESS',
    },
  });

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
