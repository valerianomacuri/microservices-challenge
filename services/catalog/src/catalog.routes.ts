import { type Request, type Response, Router } from 'express';
import { authMiddleware } from './middlewares';
import { Product } from './catalog.schema';
import { redis } from './redis';

const router = Router();

// TTL para cache (segundos)
const CACHE_TTL = 60 * 5; // 5 minutos

// --- REST Endpoints ---

// GET /products (paginado y filtrado) con cache
router.get('/', async (req: Request, res: Response) => {
  const { page = '1', limit = '10', name } = req.query;
  const cacheKey = `products:${page}:${limit}:${name || ''}`;

  // Revisar cache primero
  const cached = await redis.get(cacheKey);
  if (cached) return res.json(JSON.parse(cached));

  // Si no hay cache, consultar Mongo
  const query: any = {};
  if (name) query.name = { $regex: name, $options: 'i' };

  const products = await Product.find(query)
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit));

  // Guardar en cache
  await redis.set(cacheKey, JSON.stringify(products), 'EX', CACHE_TTL);

  res.json(products);
});

// GET /products/:id con cache
router.get('/:id', async (req: Request, res: Response) => {
  const cacheKey = `product:${req.params.id}`;

  const cached = await redis.get(cacheKey);
  if (cached) return res.json(JSON.parse(cached));

  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Not found' });

  await redis.set(cacheKey, JSON.stringify(product), 'EX', CACHE_TTL);
  res.json(product);
});

// POST /products (auth required) -> invalidar cache
router.post('/', authMiddleware, async (req: Request, res: Response) => {
  const { name, price } = req.body;
  if (!name || price == null)
    return res.status(400).json({ message: 'Invalid data' });

  const newProduct = new Product({ name, price });
  await newProduct.save();

  // Invalidar cache de listado
  await redis.flushall(); // o borrar keys específicas según prefieras

  res.status(201).json(newProduct);
});

// PUT /products/:id (auth required) -> invalidar cache
router.put('/:id', authMiddleware, async (req: Request, res: Response) => {
  const { name, price } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Not found' });

  if (name) product.name = name;
  if (price != null) product.price = price;
  await product.save();

  // Invalidar cache del producto y listado
  await redis.del(`product:${req.params.id}`);
  await redis.flushall(); // opcional: limpiar listados cacheados

  res.json(product);
});

export default router;
