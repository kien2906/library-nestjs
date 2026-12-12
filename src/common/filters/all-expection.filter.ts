import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from "@nestjs/common";
import { timeStamp } from "console";

@Catch()
export class AllExpectionFilter implements ExceptionFilter {
    private readonly loggger = new Logger(AllExpectionFilter.name)

    catch(exception: any, host: ArgumentsHost) {
        const ctx = host.switchToHttp()
        const response = ctx.getResponse()
        const request = ctx.getRequest()

        let status = HttpStatus.INTERNAL_SERVER_ERROR //500 default
        let message = "Lỗi hệ thống "

        if (exception instanceof HttpException) {
            status = exception.getStatus()

            const res = exception.getResponse()

            if (typeof res === 'string') {
                message = res
            } else if (typeof res === 'object') {
                const resObj = res as { message?: string };
                message = resObj.message || exception.message
            }
        } else if (exception instanceof Error) {

            this.loggger.error(`Unhandle error at ${request.method} ${request.url} : ${exception.message}`,
                exception.stack
            )
        }


        response.status(status).json({
            success: false,
            statusCode: status,
            message,
            timeStamp: new Date().toISOString(),
            path: request.url
        })

    }
}