import { Injectable } from '@nestjs/common';
import { User, Role } from './entities/user.entity';

@Injectable()
export class UsersService {
  private users: User[] = [];
  private idCounter = 1;

  async findByEmail(email: string): Promise<User | undefined> {
    return this.users.find((user) => user.email === email);
  }

  async create(data: { email: string; password: string; role: Role }): Promise<User> {
    const newUser: User = {
      id: this.idCounter++,
      email: data.email,
      password: data.password,
      role: data.role,
    };
    this.users.push(newUser);
    return newUser;
  }
}
