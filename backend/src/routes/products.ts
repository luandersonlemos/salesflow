import { FastifyInstance } from 'fastify';
import { z } from 'zod';

const productSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  price: z.number().positive(),
  stock: z.number().int().min(0),
  sku: z.string().min(1),
});

export async function productRoutes(app: FastifyInstance) {
  app.get('/', { onRequest: [app.authenticate] }, async () => {
    return app.prisma.product.findMany({ orderBy: { createdAt: 'desc' } });
  });

  app.get('/:id', { onRequest: [app.authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const product = await app.prisma.product.findUnique({ where: { id } });
    if (!product) return reply.status(404).send({ error: 'Product not found' });
    return product;
  });

  app.post('/', { onRequest: [app.authenticate] }, async (request, reply) => {
    const parsed = productSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.flatten() });
    }
    const product = await app.prisma.product.create({ data: parsed.data });
    return reply.status(201).send(product);
  });

  app.put('/:id', { onRequest: [app.authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = productSchema.partial().safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.flatten() });
    }
    const product = await app.prisma.product.update({ where: { id }, data: parsed.data });
    return product;
  });

  app.delete('/:id', { onRequest: [app.authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    await app.prisma.product.delete({ where: { id } });
    return reply.status(204).send();
  });
}
