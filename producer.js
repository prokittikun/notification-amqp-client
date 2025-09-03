import amqp from "amqplib";

const RABBITMQ_URL = "amqp://guest:guest@localhost:5672";
const QUEUE_NAME = "test:notification:email";

const main = async () => {
    const connection = await amqp.connect(RABBITMQ_URL);
    const channel = await connection.createChannel();
    await channel.assertQueue(QUEUE_NAME, { durable: true });

    console.log("🚀 Sending 10,000 messages...");

    for (let i = 1; i <= 10000; i++) {
        const message = {
            keyEmailProvider: "mailhog",
            senderEmail: "no-reply@example.com",
            senderName: "Example Service",
            receiverEmails: [`user${i}@example.com`],
            payload: {
                subject: `Hello #${i}`,
                message: "This is a test email",
            },
            sendAt: null,
        };

        channel.sendToQueue(QUEUE_NAME, Buffer.from(JSON.stringify(message)), { persistent: true });

        if (i % 1000 === 0) {
            console.log(`✅ Sent ${i} messages`);
        }
    }

    await channel.close();
    await connection.close();
    console.log("🎉 Done sending messages");
};

main().catch(console.error);
