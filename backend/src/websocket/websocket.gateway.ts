import {
    WebSocketGateway as WSGateway,
    WebSocketServer,
    SubscribeMessage,
    OnGatewayConnection,
    OnGatewayDisconnect,
    MessageBody,
    ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { WebSocketService } from './websocket.service';

@WSGateway({
    cors: {
        origin: '*',
    },
})
export class WebSocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    constructor(private websocketService: WebSocketService) { }

    handleConnection(client: Socket) {
        console.log(`Client connected: ${client.id}`);
    }

    handleDisconnect(client: Socket) {
        console.log(`Client disconnected: ${client.id}`);
    }

    @SubscribeMessage('message')
    handleMessage(@MessageBody() data: any, @ConnectedSocket() client: Socket) {
        this.server.emit('message', data);
        return { event: 'message', data: 'Message received' };
    }

    @SubscribeMessage('join-room')
    handleJoinRoom(@MessageBody() room: string, @ConnectedSocket() client: Socket) {
        client.join(room);
        return { event: 'joined-room', data: room };
    }

    @SubscribeMessage('leave-room')
    handleLeaveRoom(@MessageBody() room: string, @ConnectedSocket() client: Socket) {
        client.leave(room);
        return { event: 'left-room', data: room };
    }

    sendToRoom(room: string, event: string, data: any) {
        this.server.to(room).emit(event, data);
    }

    broadcast(event: string, data: any) {
        this.server.emit(event, data);
    }
}
