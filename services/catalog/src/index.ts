import express from 'express';
import mongoose from 'mongoose';
import { ApolloServer } from 'apollo-server-express';
import { resolvers } from './graphql/resolvers';
import { typeDefs } from './graphql/schemas';
import catalogRoutes from './catalog.routes';
import { envs } from './envs';

async function main() {
  const app = express();
  app.use(express.json());
  app.use('/products', catalogRoutes);

  // --- MongoDB setup ---
  await mongoose
    .connect(envs.mongoUrl)
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => console.error('MongoDB connection error', err));

  const server = new ApolloServer({ typeDefs, resolvers });
  await server.start();
  server.applyMiddleware({ app, path: '/graphql' });

  // --- Start server ---
  const port = envs.catalogPort;
  app.listen(port, () =>
    console.log(`Catalog Service running on http://localhost:${port}`),
  );
}

main();
