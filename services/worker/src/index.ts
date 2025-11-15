// src/worker.ts
import 'reflect-metadata';
import amqplib from 'amqplib';
import { AppDataSource } from '../../orders/src/datasource';
import { Order } from '../../orders/src/order.entity';
import { envs } from './envs';

const RABBITMQ_URL = envs.rabbitmqUrl;

async function startWorker() {
  await AppDataSource.initialize();
  const conn = await amqplib.connect(RABBITMQ_URL);
  const ch = await conn.createChannel();
  await ch.assertQueue('orders');
  console.log('Worker started, waiting for orders...');

  ch.consume('orders', async (msg) => {
    if (!msg) return;
    const { event, orderId } = JSON.parse(msg.content.toString());
    if (event === 'order.created') {
      console.log(`Processing order ${orderId}`);

      const orderRepo = AppDataSource.getRepository(Order);
      const order = await orderRepo.findOneBy({ id: orderId });
      if (!order) return;

      // Simular validación de stock
      order.status = 'completed';
      await orderRepo.save(order);

      // Publicar order.completed
      ch.sendToQueue(
        'orders',
        Buffer.from(
          JSON.stringify({ event: 'order.completed', orderId: order.id }),
        ),
      );

      console.log(`Order ${order.id} completed`);
    }
    ch.ack(msg);
  });
}

startWorker().catch(console.error);
