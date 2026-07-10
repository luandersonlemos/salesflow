import { FastifyInstance } from 'fastify';
import { z } from 'zod';

const orderSchema = z.object({
  customerId: z.string(),
  items: z.array(
    z.object({
      productId: z.string(),
      quantity: z.number().int().positive(),
    })
  ).min(1),
});

export async function orderRoutes(app: FastifyInstance) {
  app.get('/', { onRequest: [app.authenticate] }, async () => {
    return app.prisma.order.findMany({
      include: {
        customer: { select: { id: true, name: true, email: true } },
        items: { include: { product: { select: { id: true, name: true, sku: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  });

  app.get('/:id', { onRequest: [app.authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const order = await app.prisma.order.findUnique({
      where: { id },
      include: {
        customer: true,
        items: { include: { product: true } },
      },
    });
    if (!order) return reply.status(404).send({ error: 'Order not found' });
    return order;
  });

  app.post('/', { onRequest: [app.authenticate] }, async (request, reply) => {
    const parsed = orderSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.flatten() });
    }

    const { customerId, items } = parsed.data;

    const products = await app.prisma.product.findMany({
      where: { id: { in: items.map((i) => i.productId) } },
    });

    if (products.length !== items.length) {
      return reply.status(400).send({ error: 'One or more products not found' });
    }

    const productMap = new Map(products.map((p) => [p.id, p]));
    let total = 0;
    const orderItems = items.map((item) => {
      const product = productMap.get(item.productId)!;
      total += product.price * item.quantity;
      return { productId: item.productId, quantity: item.quantity, unitPrice: product.price };
    });

    const order = await app.prisma.order.create({
      data: {
        customerId,
        total,
        items: { create: orderItems },
      },
      include: {
        customer: true,
        items: { include: { product: true } },
      },
    });

    return reply.status(201).send(order);
  });

  app.patch('/:id/status', { onRequest: [app.authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const { status } = request.body as { status: string };
    const validStatuses = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      return reply.status(400).send({ error: 'Invalid status' });
    }
    const order = await app.prisma.order.update({
      where: { id },
      data: { status: status as any },
    });
    return order;
  });
}
