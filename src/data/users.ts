export interface User {
  id: string;
  name: string;
  email: string;
  age: number | null;
}

export const users: User[] = [
  { id: '1', name: 'Alice Johnson', email: 'alice@example.com', age: 30 },
  { id: '2', name: 'Bob Smith', email: 'bob@example.com', age: 25 },
  { id: '3', name: 'Charlie Brown', email: 'charlie@example.com', age: null },
  { id: '4', name: 'Diana Prince', email: 'diana@example.com', age: 35 },
  { id: '5', name: 'Eve Davis', email: 'eve@example.com', age: 28 },
];
