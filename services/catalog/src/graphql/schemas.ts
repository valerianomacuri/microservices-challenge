import { mergeTypeDefs } from '@graphql-tools/merge';

// --- GraphQL setup ---
export const productSchema = `
  type Product {
    id: ID!
    name: String!
    price: Float
  }

  type Query {
    products(filter: String, page: Int, limit: Int): [Product]
    product(id: ID!): Product
  }
`;

export const typeDefs = mergeTypeDefs([productSchema]);
