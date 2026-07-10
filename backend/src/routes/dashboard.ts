import { FastifyInstance } from 'fastify';

export async function dashboardRoutes(app: FastifyInstance) {
  app.get('/stats', { onRequest: [app.authenticate] }, async () => {
    const [totalOrders, totalProducts, totalCustomers, revenue, recentOrders] = await Promise.all([
      app.prisma.order.count(),
      app.prisma.product.count(),
      app.prisma.customer.count(),
      app.prisma.order.aggregate({
        _sum: { total: true },
        where: { status: { not: 'CANCELLED' } },
      }),
      app.prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: { select: { name: true } },
        },
      }),
    ]);

    const lowStock = await app.prisma.product.findMany({
      where: { stock: { lte: 10 } },
      orderBy: { stock: 'asc' },
      take: 5,
    });

    return {
      totalOrders,
      totalProducts,
      totalCustomers,
      totalRevenue: revenue._sum.total || 0,
      recentOrders,
      lowStockProducts: lowStock,
    };
  });
}
