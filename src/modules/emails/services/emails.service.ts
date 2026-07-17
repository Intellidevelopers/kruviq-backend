import { sendEmail } from "../../../services/email.service";

export class EmailsModuleService {
  async sendTransactional(input: { to: string; subject: string; html: string }) {
    await sendEmail(input.to, input.subject, input.html);
    return { queued: false, sent: true };
  }
}
