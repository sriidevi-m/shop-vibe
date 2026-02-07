// In-memory user storage (for demo purposes)
// In production, replace with MongoDB or PostgreSQL

export const users = [];

// In-memory cart storage
// Structure: { oderId: { items: [{ productId, quantity }] } }
export const carts = {};

export default { users, carts };
