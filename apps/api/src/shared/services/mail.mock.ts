export interface QueuedEmail {
  to: string;
  subject: string;
  body: string;
  template?: string;
  sentAt: Date;
}

export class MockMailService {
  private static outbox: QueuedEmail[] = [];

  static async send(to: string, subject: string, body: string, template?: string): Promise<void> {
    const email: QueuedEmail = {
      to,
      subject,
      body,
      template,
      sentAt: new Date(),
    };
    this.outbox.push(email);
    console.log(`[MailMock] Dispatched to <${to}>: "${subject}"`);
  }

  static getOutbox(): QueuedEmail[] {
    return [...this.outbox];
  }

  static clear(): void {
    this.outbox = [];
  }
}
