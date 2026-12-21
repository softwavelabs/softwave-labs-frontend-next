import styles from "./ContactForm.module.css";

interface Field {
    label: string;
    placeholder: string;
}

export interface ContactFormText {
    email: Field;
    subject: Field;
    message: Field;
    sendButton: string;
}

// The target host must stay listed in form-action in src/middleware.ts.
export default function ContactForm({ text, defaultSubject = "" }: { text: ContactFormText; defaultSubject?: string }) {
    return (
        <form action="https://formsubmit.co/softwavelabs@protonmail.com" method="POST" className={styles.form}>
            <input type="hidden" name="_next" value="https://www.softwave-labs.com/thank-you" />
            <input type="hidden" name="_captcha" value="true" />
            <input type="hidden" name="_subject" value="New Message from Website" />

            <label>
                <span>{text.email.label}</span>
                <input type="email" name="email" autoComplete="email" placeholder={text.email.placeholder} required />
            </label>
            <label>
                <span>{text.subject.label}</span>
                <input type="text" name="subject" placeholder={text.subject.placeholder} defaultValue={defaultSubject} required />
            </label>
            <label>
                <span>{text.message.label}</span>
                <textarea name="message" rows={6} placeholder={text.message.placeholder} required />
            </label>
            <button type="submit">{text.sendButton}</button>
        </form>
    );
}
