import { useRef, useState, useEffect } from "react";
import "./GuestPhotobooth.css";
import GuestFeedback from "./GuestFeedback";

export default function GuestPhotobooth() {
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const timerRef = useRef(null);

    const [cameraOn, setCameraOn] = useState(false);
    const [photos, setPhotos] = useState([]);
    const [countdown, setCountdown] = useState(null);
    const [capturing, setCapturing] = useState(false);
    const [flash, setFlash] = useState(false);
    const [printed, setPrinted] = useState(false);
    const [feedback, setFeedback] = useState(false);
    const [error, setError] = useState("");

    const stopCamera = () => {
        streamRef.current?.getTracks().forEach(track => track.stop());
        streamRef.current = null;
        setCameraOn(false);
    };

    useEffect(() => {
        return () => {
            streamRef.current?.getTracks().forEach(track => track.stop());
            clearTimeout(timerRef.current);
        };
    }, []);

    const startCamera = async () => {
        try {
            setError("");

            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: "user" },
                audio: false
            });

            streamRef.current = stream;
            videoRef.current.srcObject = stream;
            await videoRef.current.play();
            setCameraOn(true);
        } catch {
            stopCamera();
            setError("Camera unavailable. You can skip to feedback.");
        }
    };

    const wait = (ms) =>
        new Promise(resolve => {
            timerRef.current = setTimeout(resolve, ms);
        });

    const capturePhoto = () => {
        const video = videoRef.current;
        const canvas = document.createElement("canvas");

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const ctx = canvas.getContext("2d");

        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.filter = "grayscale(100%) contrast(110%)";

        ctx.drawImage(video, 0, 0);

        return canvas.toDataURL("image/jpeg", 0.85);
    };

    const takePhotos = async () => {
        if (!cameraOn || capturing) return;

        setCapturing(true);
        setPhotos([]);
        setPrinted(false);

        const newPhotos = [];

        for (let i = 0; i < 4; i++) {
            for (let n = 3; n > 0; n--) {
                setCountdown(n);
                await wait(1000);
            }

            setCountdown(null);
            newPhotos.push(capturePhoto());
            setPhotos([...newPhotos]);

            setFlash(true);
            await wait(180);
            setFlash(false);

            await wait(600);
        }

        setCapturing(false);
        stopCamera();
        setPrinted(true);
    };

    const downloadStrip = async () => {
        if (photos.length !== 4) return;

        await document.fonts.ready;

        const canvas = document.createElement("canvas");
        canvas.width = 400;
        canvas.height = 1340;

        const ctx = canvas.getContext("2d");

        ctx.fillStyle = "#F5EBDD";
        ctx.fillRect(0, 0, 400, 1340);

        for (let i = 0; i < photos.length; i++) {
            const img = new Image();
            img.src = photos[i];
            await img.decode();

            const scale = Math.max(
                360 / img.width,
                270 / img.height
            );

            const w = 360 / scale;
            const h = 270 / scale;

            ctx.drawImage(
                img,
                (img.width - w) / 2,
                (img.height - h) / 2,
                w,
                h,
                20,
                20 + i * 290,
                360,
                270
            );
        }

        ctx.fillStyle = "#481722";
        ctx.font = '48px "Great Vibes", cursive';
        ctx.textAlign = "center";
        ctx.fillText("Mayai Maya", 200, 1230);

        ctx.font = '14px "DM Sans", sans-serif';
        ctx.fillText("A little souvenir.", 200, 1280);

        const link = document.createElement("a");
        link.download = "Mayai-Maya-Souvenir.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
    };

    const retake = async () => {
        setPhotos([]);
        setPrinted(false);
        await startCamera();
    };

    const skipPhotos = () => {
        stopCamera();
        setPhotos([]);
        setPrinted(false);
        setFeedback(true);
    };

    return (
        <section className="guest-booth" id="guestbook">

            <div className="guest-heading">
                <span>THE VISITOR GUESTBOOK</span>
                <h2>A little souvenir.</h2>
                <p>
                    You've explored my world.
                    Leave a little piece of yours.
                </p>
            </div>

            <div className="guest-booth-layout">

                <div className="guest-camera-panel">

                    <div className="guest-camera-screen">

                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                        />

                        {!cameraOn && (
                            <div className="guest-camera-placeholder">
                                <span>◎</span>
                                <p>
                                    {printed
                                        ? "Your photos are ready!"
                                        : "Ready for your close-up?"}
                                </p>
                            </div>
                        )}

                        {countdown !== null && (
                            <div className="guest-countdown">
                                {countdown}
                            </div>
                        )}

                        {flash && <div className="guest-flash" />}

                    </div>

                    <div className="guest-photo-indicators">
                        {[0, 1, 2, 3].map(i => (
                            <span
                                key={i}
                                className={photos[i] ? "captured" : ""}
                            >
                                {i + 1}
                            </span>
                        ))}
                    </div>

                    {!feedback && (
                        <div className="guest-controls">

                            {!cameraOn && !printed && (
                                <button onClick={startCamera}>
                                    Enable camera
                                </button>
                            )}

                            {cameraOn && (
                                <button
                                    onClick={takePhotos}
                                    disabled={capturing}
                                >
                                    {capturing
                                        ? "Strike a pose..."
                                        : "Take photos"}
                                </button>
                            )}

                            {printed && (
                                <>
                                    <button onClick={retake}>
                                        ↻ Retake
                                    </button>

                                    <button onClick={() => setFeedback(true)}>
                                        Confirm photos ✓
                                    </button>
                                </>
                            )}

                        </div>
                    )}

                    {error && <p className="guest-error">{error}</p>}

                    {!feedback && (
                        <button
                            className="guest-skip"
                            onClick={skipPhotos}
                            disabled={capturing}
                        >
                            Skip to feedback →
                        </button>
                    )}

                    <p className="guest-privacy">
                        Your camera is optional. Photos stay on your
                        device unless you choose to submit them.
                    </p>

                </div>

                <div className="guest-machine">

                    <img
                        className="guest-machine-back"
                        src="/photobooth/photomat-back.png"
                        alt=""
                    />

                    <div className="guest-strip-window">

                        <div className={`guest-strip ${printed ? "printed" : ""}`}>

                            {photos.map((photo, index) => (
                                <img
                                    key={index}
                                    src={photo}
                                    alt={`Photo ${index + 1}`}
                                />
                            ))}

                            <div className="guest-strip-brand">
                                Mayai Maya♡
                            </div>

                        </div>

                    </div>

                    <img
                        className="guest-machine-front"
                        src="/photobooth/photomat-front.png"
                        alt="Vintage photo printer"
                    />

                </div>

            </div>

            {printed && photos.length === 4 && (
                <button
                    className="guest-download"
                    onClick={downloadStrip}
                >
                    Save your little souvenir ↓
                </button>
            )}

            {feedback && (
                <GuestFeedback photos={photos} />
            )}
        </section>
    );
}