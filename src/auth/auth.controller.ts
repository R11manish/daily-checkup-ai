import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Session,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignInDto } from './dto/signin.dto';
import { CreateUserDto } from './dto/create-user.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('/signin')
  @HttpCode(HttpStatus.OK)
  async signIn(
    @Body() signInDto: SignInDto,
    @Session() session: Record<string, any>,
  ) {
    const user = await this.authService.signIn(
      signInDto.email,
      signInDto.password,
    );
    session.userId = user.id;
    return user;
  }

  @Post('/signup')
  @HttpCode(HttpStatus.CREATED)
  async signUp(
    @Body() createUserDto: CreateUserDto,
    @Session() session: Record<string, any>,
  ) {
    const user = await this.authService.signUp(createUserDto);
    session.userId = user.id;
    return user;
  }

  @Post('/logout')
  logOut(@Session() session: Record<string, any>) {
    session.userId = null;
  }

  @Get('/me')
  me(@Session() session: Record<string, any>) {
    if (!session.userId) {
      throw new UnauthorizedException('Not logged in');
    }

    return this.authService.findUserById(session?.userId as number);
  }
}
