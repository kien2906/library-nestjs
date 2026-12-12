import { ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect, SubscribeMessage, WebSocketGateway, WebSocketServer, WsException } from '@nestjs/websockets';


import { Server, Socket } from 'socket.io';
import { SendMessageDTO } from './send-message.dto.js';
import { UsePipes, ValidationPipe } from '@nestjs/common';
import { Roles } from '../common/enum/role.enum.js';

import { JwtService } from '@nestjs/jwt';
@WebSocketGateway({
  cors: {
    origin: '*'
  }
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(private jwtService: JwtService) { }

  async handleConnection(client: Socket) {

    try {

      const authHeader = client.handshake.headers.authorization;
      const token = client.handshake.auth?.token || authHeader?.split(" ")[1];

      if (!token) {
        client.data.user = {
          id: client.id,
          role: 'GUEST',
        }

        client.join(`chat_guest_${client.id}`);
         console.log("Client ID", client.id)
        return;
      }

      const payload = await this.jwtService.verifyAsync(token);


      client.data.user = {
        id: payload.sub,
        email: payload.email,
        role: payload.role,
      };

      const user = client.data.user;

      if (
        user.role === Roles.ADMIN ||
        user.role === Roles.LIBRARIAN
      ) {
        client.join('admin_room');
      } else if (user.role === Roles.USER) {
        client.join(`chat_user_${user.id}`);
      } else if (user.role === 'GUEST') {
        client.join(`chat_guest_${user.id}`);
      }

      console.log('Connected:', user);
    } catch (error: any) {
      console.log('Authentication failed:', error.message);
      console.log('Error name:', error.name);
    }

  }

  handleDisconnect(client: Socket) {
    console.log('Disconnected:', client.id);
  }





  //User
  @SubscribeMessage('send-message')
  handleMessage(@MessageBody() data: SendMessageDTO, @ConnectedSocket() client: Socket,) {

    const user = client.data.user;
    if (!user || !['USER', 'GUEST'].includes(user.role)) {
      throw new WsException('You are not authorized to send messages.');
    }
    const message = {
      senderId: user.id,
      email: user.email,
      role: user.role,
      message: data.content,
    };


    this.server.to('admin_room').emit('new_message', message);
  }

  //Admin
  @SubscribeMessage('admin-message')
  handleReply(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: {
      userId: string;
      role: string;
      message: string;
    },
  ) {
    const admin = client.data.user;

    if (
      !admin ||
      ![Roles.ADMIN, Roles.LIBRARIAN].includes(admin.role)
    ) {
      throw new WsException('Bạn không có quyền trả lời');
    }

    if (
      !data?.userId ||
      !['USER', 'GUEST'].includes(data.role) ||
      typeof data.message !== 'string' ||
      data.message.trim().length === 0
    ) {
      throw new WsException('Thông tin hội thoại không hợp lệ');
    }

    const message = {
      senderId: admin.id,
      role: admin.role,
      message: data.message,
    };

    const room = data.role === 'GUEST' ? `chat_guest_${data.userId}` : `chat_user_${data.userId}`;

    console.log('Sending to room:', room);

    this.server.to(room).emit('receive-admin', message);
  }
}
