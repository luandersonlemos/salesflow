import { FastifyInstance } from 'fastify';
import { z } from 'zod';

const customerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  company: z.string().optional(),
});

export async function customerRoutes(app: FastifyInstance) {
  app.get('/', { onRequest: [app.authenticate] }, async () => {
    return app.prisma.customer.findMany({
      include: { _count: { select: { orders: true } } },
      orderBy: { createdAt: 'desc' },
    });
  });

  app.post('/', { onRequest: [app.authenticate] }, async (request, reply) => {
    const parsed = customerSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.flatten() });
    }
    const customer = await app.prisma.customer.create({ data: parsed.data });
    return reply.status(201).send(customer);
  });

  app.put('/:id', { onRequest: [app.authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = customerSchema.partial().safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.flatten() });
    }
    const customer = await app.prisma.customer.update({ where: { id }, data: parsed.data });
    return customer;
  });

  app.delete('/:id', { onRequest: [app.authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    await app.prisma.customer.delete({ where: { id } });
    return reply.status(204).send();
  });
}
