import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger(MailService.name);
  private transporter!: nodemailer.Transporter;

  async onModuleInit() {
    if (process.env.MAIL_HOST) {
      this.transporter = nodemailer.createTransport({
        host: process.env.MAIL_HOST,
        port: Number(process.env.MAIL_PORT ?? 587),
        auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS },
      });
      this.logger.log('Correo: usando SMTP real');
    } else {
      const cuenta = await nodemailer.createTestAccount();
      this.transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        auth: { user: cuenta.user, pass: cuenta.pass },
      });
      this.logger.log('Correo: usando Ethereal (modo prueba)');
    }
  }

  async enviar(para: string, asunto: string, texto: string) {
    const info = await this.transporter.sendMail({
      from: process.env.MAIL_FROM ?? 'Help Desk <no-reply@helpdesk.com>',
      to: para,
      subject: asunto,
      text: texto,
    });
    const url = nodemailer.getTestMessageUrl(info);
    if (url) this.logger.log(`Ver correo: ${url}`);
    return info;
  }
}
