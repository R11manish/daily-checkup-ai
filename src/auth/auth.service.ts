import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  private readonly salt_round = 10;

  async signUp(createUserDto: CreateUserDto): Promise<Omit<User, 'password'>> {
    const { username, email, password } = createUserDto;

    const existing = await this.userRepository.findOne({
      where: [{ username }, { email }],
    });

    if (existing?.email == email) {
      throw new ConflictException('email is already taken');
    }

    if (existing?.username == username) {
      throw new ConflictException('username is already taken');
    }

    const hashed = await bcrypt.hash(password, this.salt_round);

    const user = this.userRepository.create({
      username,
      email,
      password: hashed,
    });

    await this.userRepository.save(user);

    const { password: _, ...restUser } = user;
    return restUser;
  }

  async signIn(
    email: string,
    password: string,
  ): Promise<Omit<User, 'password'>> {
    const user = await this.userRepository.findOne({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid Credentials');
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      throw new UnauthorizedException('Invalid Credentials');
    }

    const { password: _, ...restUser } = user;
    return restUser;
  }

  async findUserById(id: number) {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { password, ...safe } = user;
    return safe;
  }
}
