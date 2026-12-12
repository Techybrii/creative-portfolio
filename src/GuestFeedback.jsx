import { useState } from "react";
import emailjs from "@emailjs/browser";
import "./GuestFeedback.css";

export default function GuestFeedback({ photos = [] }) {
    const [name, setName] = useState("");
    const [message, setMessage] = useState("");
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [sent, setSent] = useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (sending || !message.trim()) return;

        setSending(true);
        setError("");

        try {
            await emailjs.send(
                import.meta.env.VITE_EMAILJS_SERVICE_ID,
                import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
                {
                    guest_name: name.trim() || "A lovely stranger",
                    rating: rating || "Not rated",
                    message: message.trim(),
                },
                {
                    publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
                    limitRate: {
                        id: "portfolio-guestbook",
                        throttle: 10000,
                    },
                }
            );

            setSent(true);
        } catch (err) {
            console.error("EmailJS error:", err);
            setError("Your note couldn't be sent. Please try again.");
        } finally {
            setSending(false);
        }
    };

    if (sent) {
        return (
            <div className="feedback-postcard feedback-success">
                <span className="feedback-heart">♡</span>

                <h2>Thank you for stopping by.</h2>

                <p>
                    Your little note has been delivered.
                    It means a lot!
                </p>

                <div className="feedback-signature">
                    Mayai Maya
                </div>
            </div>
        );
    }

    return (
        <div className="feedback-postcard">

            <div className="feedback-heading">
                <span>A LITTLE NOTE FOR ME</span>

                <h2>With love, from you.</h2>

                <p>
                    How was your little adventure through my world?
                </p>
            </div>

            <form
                className="feedback-form"
                onSubmit={handleSubmit}
            >

                <label htmlFor="guest-name">
                    Your name (optional)
                </label>

                <input
                    id="guest-name"
                    type="text"
                    placeholder="A lovely stranger..."
                    value={name}
                    maxLength={50}
                    onChange={(e) => setName(e.target.value)}
                />

                <label>How was your experience?</label>

                <div
                    className="feedback-stars"
                    onMouseLeave={() => setHoverRating(0)}
                >
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            type="button"
                            aria-label={`${star} out of 5 stars`}
                            aria-pressed={rating === star}
                            className={
                                star <= (hoverRating || rating)
                                    ? "star active"
                                    : "star"
                            }
                            onMouseEnter={() => setHoverRating(star)}
                            onClick={() => setRating(star)}
                        >
                            {star <= (hoverRating || rating)
                                ? "★"
                                : "☆"}
                        </button>
                    ))}
                </div>

                <label htmlFor="guest-message">
                    Leave me a little note
                </label>

                <textarea
                    id="guest-message"
                    placeholder="Something you loved, something I could improve, or just a little hello..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={5}
                    maxLength={500}
                    required
                />

                <span className="feedback-character-count">
                    {message.length} / 500
                </span>

                {photos.length > 0 && (
                    <p className="feedback-privacy">
                        Your photographs will not be sent.
                        Photo sharing is coming soon.
                    </p>
                )}

                <p className="feedback-privacy">
                    Your feedback will be emailed to the portfolio
                    owner through EmailJS. It will not be displayed
                    publicly. Please avoid including sensitive
                    personal information.
                </p>

                {error && (
                    <p
                        role="alert"
                        style={{
                            color: "#a83232",
                            textAlign: "center",
                            fontSize: "13px"
                        }}
                    >
                        {error}
                    </p>
                )}

                <button
                    className="feedback-send"
                    type="submit"
                    disabled={sending}
                >
                    {sending
                        ? "Sending your little note..."
                        : "Send with love ♡"}
                </button>

            </form>

            <div className="feedback-signature">
                Mayai Maya
            </div>

        </div>
    );
}