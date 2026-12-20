// NOTE: Demo passwords sit in mock JSON (src/data/users.json) for this hackathon prototype.
// This pattern must NEVER be used in production.

export const userRepo = {
  async findCustomerByPhone(state, phone) {
    return (
      state.users.find((u) => u.role === 'customer' && u.phone === String(phone).trim()) ||
      null
    );
  },

  async createCustomer(state, dispatch, { phone, name, email }) {
    const newUser = {
      id: `cust-${Date.now().toString().slice(-4)}`,
      role: 'customer',
      name: name.trim(),
      phone: String(phone).trim(),
      email: email.trim(),
      savedAddresses: ['Hostel Block A, Campus'],
    };
    dispatch({
      type: 'UPDATE_STATE',
      payload: { users: [...state.users, newUser] },
    });
    return newUser;
  },

  async authenticatePartner(state, identifier, password) {
    const idClean = String(identifier || '').trim().toLowerCase();
    const user = state.users.find(
      (u) =>
        u.role === 'partner' &&
        (u.email.toLowerCase() === idClean || u.restaurantId.toLowerCase() === idClean) &&
        u.password === password
    );
    return user || null;
  },

  async authenticateOps(state, email, password) {
    const emailClean = String(email || '').trim().toLowerCase();
    const user = state.users.find(
      (u) => u.role === 'ops' && u.email.toLowerCase() === emailClean && u.password === password
    );
    return user || null;
  },

  async getDemoCredentials(state) {
    return {
      customer: state.users.find((u) => u.phone === '9999900001'),
      partners: state.users.filter((u) => u.role === 'partner'),
      ops: state.users.find((u) => u.role === 'ops'),
    };
  },
};
