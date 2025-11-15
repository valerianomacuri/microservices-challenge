import { Router } from 'express';
import { AppDataSource } from './datasource';
import amqplib from 'amqplib';
import { Order } from './order.entity';
import { envs } from './envs';

const RABBITMQ_URL = envs.rabbitmqUrl;

const router = Router();

// --- Endpoints REST ---
router.post('/', async (req, res) => {
  const { userId, items, paymentInfo } = req.body;

  try {
    const orderRepo = AppDataSource.getRepository(Order);
    const order = orderRepo.create({
      userId,
      paymentInfo,
      status: 'pending',
      items: items.map((i: any) => ({
        productId: i.productId,
        qty: i.qty,
      })),
    });

    await orderRepo.save(order);

    // Publicar evento en RabbitMQ
    const conn = await amqplib.connect(RABBITMQ_URL);
    const ch = await conn.createChannel();
    await ch.assertQueue('orders');
    ch.sendToQueue(
      'orders',
      Buffer.from(
        JSON.stringify({ event: 'order.created', orderId: order.id }),
      ),
    );
    await ch.close();
    await conn.close();

    res.status(201).json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error creating order' });
  }
});

router.get('/:id', async (req, res) => {
  const orderRepo = AppDataSource.getRepository(Order);
  const order = await orderRepo.findOne({
    where: { id: parseInt(req.params.id) },
    relations: ['items'], // traer items
  });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
});

export default router;
