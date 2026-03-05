import { graphql } from 'graphql';
import { schema } from '../src/schema';

async function executeQuery(
  source: string,
  variableValues?: Record<string, unknown>
) {
  return graphql({ schema, source, variableValues });
}

describe('GraphQL API Tests', () => {
  // ─── Valid Queries ────────────────────────────────────────────
  describe('Valid Queries', () => {
    it('should return a user by ID', async () => {
      const result = await executeQuery(`
        query {
          getUser(id: "1") {
            id
            name
            email
            age
          }
        }
      `);

      expect(result.errors).toBeUndefined();
      expect(result.data?.getUser).toEqual({
        id: '1',
        name: 'Alice Johnson',
        email: 'alice@example.com',
        age: 30,
      });
    });

    it('should return all users when no limit is specified', async () => {
      const result = await executeQuery(`
        query {
          listUsers {
            id
            name
          }
        }
      `);

      expect(result.errors).toBeUndefined();
      expect(result.data?.listUsers).toHaveLength(5);
    });

    it('should return limited users when limit is specified', async () => {
      const result = await executeQuery(`
        query {
          listUsers(limit: 2) {
            id
            name
          }
        }
      `);

      expect(result.errors).toBeUndefined();
      expect(result.data?.listUsers).toHaveLength(2);
    });

    it('should return a user with null age', async () => {
      const result = await executeQuery(`
        query {
          getUser(id: "3") {
            id
            age
          }
        }
      `);

      expect(result.errors).toBeUndefined();
      expect(result.data?.getUser).toEqual({
        id: '3',
        age: null,
      });
    });

    it('should return a subset of fields', async () => {
      const result = await executeQuery(`
        query {
          getUser(id: "1") {
            name
          }
        }
      `);

      expect(result.errors).toBeUndefined();
      expect(result.data?.getUser).toEqual({ name: 'Alice Johnson' });
    });

    it('should support query variables for getUser', async () => {
      const result = await executeQuery(
        `query GetUser($id: ID!) { getUser(id: $id) { id name } }`,
        { id: '2' }
      );

      expect(result.errors).toBeUndefined();
      expect((result.data as any)?.getUser?.name).toBe('Bob Smith');
    });
  });

  // ─── Invalid Queries / Missing Users ──────────────────────────
  describe('Invalid Queries and Missing Users', () => {
    it('should return null for a non-existent user ID', async () => {
      const result = await executeQuery(`
        query {
          getUser(id: "999") {
            id
            name
          }
        }
      `);

      expect(result.errors).toBeUndefined();
      expect(result.data?.getUser).toBeNull();
    });

    it('should return an error for a query with syntax error', async () => {
      const result = await executeQuery(`
        query {
          getUser(id: "1") {
            id
            name
        }
      `);

      expect(result.errors).toBeDefined();
      expect(result.errors!.length).toBeGreaterThan(0);
    });

    it('should return an error when required argument id is missing', async () => {
      const result = await executeQuery(`
        query {
          getUser {
            id
            name
          }
        }
      `);

      expect(result.errors).toBeDefined();
      expect(result.errors![0].message).toContain('id');
    });

    it('should return an empty list when limit is 0', async () => {
      const result = await executeQuery(`
        query {
          listUsers(limit: 0) {
            id
          }
        }
      `);

      expect(result.errors).toBeUndefined();
      expect(result.data?.listUsers).toEqual([]);
    });
  });

  // ─── Performance ─────────────────────────────────────────────
  describe('Performance', () => {
    it('should resolve getUser within 100ms', async () => {
      const start = performance.now();
      await executeQuery(`
        query {
          getUser(id: "1") {
            id
            name
            email
            age
          }
        }
      `);
      const duration = performance.now() - start;

      expect(duration).toBeLessThan(100);
    });

    it('should resolve listUsers within 100ms', async () => {
      const start = performance.now();
      await executeQuery(`
        query {
          listUsers {
            id
            name
            email
            age
          }
        }
      `);
      const duration = performance.now() - start;

      expect(duration).toBeLessThan(100);
    });

    it('should resolve listUsers with limit within 100ms', async () => {
      const start = performance.now();
      await executeQuery(`
        query {
          listUsers(limit: 3) {
            id
            name
            email
            age
          }
        }
      `);
      const duration = performance.now() - start;

      expect(duration).toBeLessThan(100);
    });
  });

  // ─── Security ────────────────────────────────────────────────
  describe('Security - Non-existent Fields', () => {
    it('should return an error when querying a non-existent field on User', async () => {
      const result = await executeQuery(`
        query {
          getUser(id: "1") {
            id
            password
          }
        }
      `);

      expect(result.errors).toBeDefined();
      expect(result.errors![0].message).toContain(
        'Cannot query field "password" on type "User"'
      );
    });

    it('should return an error when querying a non-existent root field', async () => {
      const result = await executeQuery(`
        query {
          deleteUser(id: "1") {
            id
          }
        }
      `);

      expect(result.errors).toBeDefined();
      expect(result.errors![0].message).toContain(
        'Cannot query field "deleteUser"'
      );
    });

    it('should return an error for introspection of non-existent type', async () => {
      const result = await executeQuery(`
        query {
          getUser(id: "1") {
            ... on Admin {
              role
            }
          }
        }
      `);

      expect(result.errors).toBeDefined();
    });
  });
});
