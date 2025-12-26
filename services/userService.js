export default class UserService {
  constructor() {
    // Simulated database
    this.users = [
      {
        id: 1,
        name: "Alice Johnson",
        email: "alice@example.com",
        role: "admin",
      },
      { id: 2, name: "Bob Smith", email: "bob@example.com", role: "user" },
      { id: 3, name: "Carol White", email: "carol@example.com", role: "user" },
      {
        id: 4,
        name: "David Brown",
        email: "david@example.com",
        role: "moderator",
      },
    ];
  }

  async getAllUsers() {
    // Simulate database delay
    await this.delay(1000);
    return this.users;
  }

  async getUserById(id) {
    await this.delay(500);
    const user = this.users.find((u) => u.id === parseInt(id));
    if (!user) {
      throw new Error("User not found");
    }
    return user;
  }

  async createUser(userData) {
    await this.delay(300);
    const newUser = {
      id: this.users.length + 1,
      ...userData,
    };
    this.users.push(newUser);
    return newUser;
  }

  async updateUser(id, userData) {
    await this.delay(300);
    const index = this.users.findIndex((u) => u.id === parseInt(id));
    if (index === -1) {
      throw new Error("User not found");
    }
    this.users[index] = { ...this.users[index], ...userData };
    return this.users[index];
  }

  async deleteUser(id) {
    await this.delay(300);
    const index = this.users.findIndex((u) => u.id === parseInt(id));
    if (index === -1) {
      throw new Error("User not found");
    }
    this.users.splice(index, 1);
    return true;
  }

  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
