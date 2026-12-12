import { Module } from '@nestjs/common';
import { ChatGateway } from './chat.gateway.js';
import { JwtModule } from '@nestjs/jwt';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [AuthModule],
  providers: [ChatGateway],
})
export class ChatModule { }