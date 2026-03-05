import { users, User } from '../data/users';

export const resolvers = {
  Query: {
    getUser: (_parent: unknown, args: { id: string }): User | null => {
      return users.find((user) => user.id === args.id) ?? null;
    },
    listUsers: (_parent: unknown, args: { limit?: number }): User[] => {
      if (args.limit !== undefined && args.limit !== null) {
        return users.slice(0, args.limit);
      }
      return users;
    },
  },
};
