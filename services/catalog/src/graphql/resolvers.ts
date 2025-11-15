import { mergeResolvers } from '@graphql-tools/merge';
import { Product } from '../catalog.schema';

export const productResolver = {
  Query: {
    products: async (
      _: any,
      args: { filter?: string; page?: number; limit?: number },
    ) => {
      const query: any = {};
      if (args.filter) query.name = { $regex: args.filter, $options: 'i' };
      let result = Product.find(query);
      if (args.page != null && args.limit != null) {
        result = result.skip((args.page - 1) * args.limit).limit(args.limit);
      }
      return result;
    },
    product: async (_: any, args: { id: string }) => Product.findById(args.id),
  },
};

export const resolvers = mergeResolvers([productResolver]);
