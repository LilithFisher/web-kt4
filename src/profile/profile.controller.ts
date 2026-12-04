import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../users/entities/user.entity';

@Controller('profile')
@UseGuards(JwtAuthGuard, RolesGuard) 
export class ProfileController {
  // Доступно любому авторизованному пользователю (без токена -> 401)
  @Get()
  getProfile(@Request() req) {
    return req.user; // Содержит только { userId, email, role }
  }

  // Доступно только роли admin (для роли user -> 403)
  @Get('admin')
  @Roles(Role.Admin)
  getAdminData() {
    return { message: 'Секретные данные администратора' };
  }
}
