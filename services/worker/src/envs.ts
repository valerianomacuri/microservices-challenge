import 'dotenv/config';
import * as env from 'env-var';

export const envs = {
  rabbitmqUrl: env.get('RABBITMQ_URL').required().asUrlString(),
};
