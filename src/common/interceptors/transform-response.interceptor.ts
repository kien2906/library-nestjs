import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common"
import { timeStamp } from "node:console"
import { Observable, map } from "rxjs"

export interface ApiResponse<T> {
    success: boolean,
    message: string
    data: T

}

@Injectable()
export class TranformResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
    intercept(context: ExecutionContext, next: CallHandler<T>): Observable<ApiResponse<T>> | Promise<Observable<ApiResponse<T>>> {
        return next.handle().pipe(
            map((data) => ({
                data,
                timeStamp: new Date().toISOString(),
                success: true,
                message: 'success',
            })),
        )
    }
}  