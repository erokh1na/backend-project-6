import type { FastifyInstance } from 'fastify';
import type { UserInput } from '../../server/lib/users.ts';

type Credentials = Pick<UserInput, 'email' | 'password'>;

export const signIn = async (app: FastifyInstance, { email, password }: Credentials) => {
  const response = await app.inject({
    method: 'POST',
    url: app.reverse('session'),
    payload: { data: { email, password } },
  });
  const [{ name, value }] = response.cookies;
  return { [name]: value };
};
