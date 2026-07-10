import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@salesflow.dev' },
    update: {},
    create: {
      email: 'admin@salesflow.dev',
      password: hashedPassword,
      name: 'Administrador',
      role: 'ADMIN',
    },
  });

  const products = [
    { name: 'Notebook Pro 15"', description: 'Notebook empresarial', price: 4599.99, stock: 25, sku: 'NB-PRO-15' },
    { name: 'Monitor 27" 4K', description: 'Monitor ultrawide', price: 1899.99, stock: 40, sku: 'MON-27-4K' },
    { name: 'Teclado Mecânico', description: 'Switch blue, RGB', price: 349.99, stock: 100, sku: 'TEC-MEC-RGB' },
    { name: 'Mouse Ergonômico', description: 'Wireless, recarregável', price: 199.99, stock: 80, sku: 'MOU-ERG-WL' },
    { name: 'Webcam HD Pro', description: '1080p 60fps', price: 449.99, stock: 60, sku: 'WEB-HD-PRO' },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { sku: product.sku },
      update: {},
      create: product,
    });
  }

  const customer = await prisma.customer.upsert({
    where: { email: 'contato@empresa.com.br' },
    update: {},
    create: {
      name: 'Empresa Exemplo Ltda',
      email: 'contato@empresa.com.br',
      phone: '(11) 99999-0000',
      company: 'Empresa Exemplo',
    },
  });

  const notebook = await prisma.product.findUnique({ where: { sku: 'NB-PRO-15' } });
  const monitor = await prisma.product.findUnique({ where: { sku: 'MON-27-4K' } });

  if (notebook && monitor) {
    const existingOrder = await prisma.order.findFirst({
      where: { customerId: customer.id },
    });

    if (!existingOrder) {
      await prisma.order.create({
        data: {
          customerId: customer.id,
          status: 'CONFIRMED',
          total: notebook.price * 2 + monitor.price,
          items: {
            create: [
              { productId: notebook.id, quantity: 2, unitPrice: notebook.price },
              { productId: monitor.id, quantity: 1, unitPrice: monitor.price },
            ],
          },
        },
      });
    }
  }

  console.log('Seed completed successfully');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
