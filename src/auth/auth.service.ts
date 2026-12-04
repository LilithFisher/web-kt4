import { Injectable, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { Role } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async register(email: string, password: string, role: Role = Role.User) {
    const existing = await this.usersService.findByEmail(email);
    if (existing) {
      throw new ConflictException('Пользователь уже существует');
    }

    // Хеширование пароля (соль 10 раундов -> строка вида $2b$10$...)
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await this.usersService.create({
      email,
      password: hashedPassword,
      role,
    });

    // Исключаем password из ответа
    const { password: _, ...result } = newUser;
    return result;
  }

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (user && (await bcrypt.compare(pass, user.password))) {
      // Исключаем password перед передачей в req.user
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    // В JWT-payload кладём только id, email и роль (без пароля!)
    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
