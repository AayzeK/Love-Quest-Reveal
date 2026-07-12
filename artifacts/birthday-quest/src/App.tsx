import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HeartIcon, SparkleIcon, StarIcon, FilledStarIcon, EnvelopeIcon, SpeakerOnIcon, SpeakerOffIcon } from "./components/icons";
import { Card } from "./components/ui/glass-card";
import { Button } from "./components/ui/button";
import { Confetti } from "./components/confetti";

const BASE = import.meta.env.BASE_URL;

interface Question {
  id: number;
  text: string;
  answer: string;
  options: string[];
}

const QUESTIONS: Question[] = [
  {
    id: 1,
    text: "What is the name we agreed to name our boy?",
    answer: "Rakan",
    options: ["Rakan", "Stingo"],
  },
  {
    id: 2,
    text: "What is the one thing we always laugh about?",
    answer: "both",
    options: ["my brother", "your sister", "both"],
  },
  {
    id: 3,
    text: "What is your last name?",
    answer: "Zerrouki",
    options: ["Ben kharya", "Zerrouki"],
  },
  {
    id: 4,
    text: "How much do you love me on the scale of 1 to 10?",
    answer: "as much as my big nose",
    options: ["10", "as much as my big nose"],
  },
  {
    id: 5,
    text: "Why do you look so beautiful everyday?",
    answer: "because you're born that way",
    options: ["because you're my gf", "because you're born that way"],
  },
  {
    id: 6,
    text: "What is my favourite word that I say everyday?",
    answer: "Amira",
    options: ["Amira", "darsti rahi tsatar"],
  },
  {
    id: 7,
    text: "Legends say that you are the goddess of beauty, is this true?",
    answer: "Obviously",
    options: ["Yes", "Obviously"],
  },
  {
    id: 8,
    text: "Do you secretly love my lame jokes?",
    answer: "Yes",
    options: ["Yes", "No"],
  },
  {
    id: 9,
    text: "When is the big day going to be?",
    answer: "4 years from now",
    options: ["4 years from now", "as soon as we get caught"],
  },
  {
    id: 10,
    text: "Will you swear to never leave my side ever?",
    answer: "Yes i swear",
    options: ["Yes i swear", "Yes again because the is no other answer to this question"],
  },
];

function normalizeAnswer(text: string) {
  return text
    .trim()
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "")
    .replace(/\s{2,}/g, " ");
}

export default function App() {
  const [step, setStep] = useState(0); // 0 = welcome, 1-4 = questions, 5 = reveal
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [wrongOption, setWrongOption] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [isAnimatingCorrect, setIsAnimatingCorrect] = useState(false);
  const [stars, setStars] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  const musicRef = useRef<HTMLAudioElement | null>(null);
  const chimeRef = useRef<HTMLAudioElement | null>(null);

  // Set up audio elements once
  useEffect(() => {
    const music = new Audio(`${BASE}audio/background-music.mp3`);
    music.loop = true;
    music.volume = 0.25;
    musicRef.current = music;

    const chime = new Audio(`${BASE}audio/correct-chime.mp3`);
    chime.volume = 0.6;
    chimeRef.current = chime;

    return () => {
      music.pause();
    };
  }, []);

  // Keep music muted state in sync
  useEffect(() => {
    if (musicRef.current) musicRef.current.muted = isMuted;
    if (chimeRef.current) chimeRef.current.muted = isMuted;
  }, [isMuted]);

  // Auto-scroll to top on step change for mobile
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  const handleStart = () => {
    // First user gesture -- safe to start ambient music here
    musicRef.current?.play().catch(() => {});
    setStep(1);
  };

  const toggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      if (!next) {
        // Unmuting: make sure music is actually playing
        musicRef.current?.play().catch(() => {});
      }
      return next;
    });
  };

  const currentQuestionIndex = step - 1;
  const currentQuestion = QUESTIONS[currentQuestionIndex];

  const handleSelectOption = (option: string) => {
    if (isAnimatingCorrect) return;

    const normalizedOption = normalizeAnswer(option);
    const normalizedTarget = normalizeAnswer(currentQuestion.answer);

    setSelectedOption(option);

    if (normalizedOption === normalizedTarget) {
      // Correct!
      setErrorMsg("");
      setWrongOption(null);
      setIsAnimatingCorrect(true);
      setStars((prev) => prev + 1);
      if (chimeRef.current) {
        chimeRef.current.currentTime = 0;
        chimeRef.current.play().catch(() => {});
      }

      setTimeout(() => {
        setIsAnimatingCorrect(false);
        setSelectedOption(null);
        setStep((prev) => prev + 1);
      }, 1500);
    } else {
      // Incorrect
      const gentleMessages = [
        "Not quite, my love! Try again.",
        "A little hint: think about our moments together.",
        "Hmm, that doesn't seem right. Give it another try!",
        "Almost there, try one more time.",
      ];
      setWrongOption(option);
      setErrorMsg(gentleMessages[Math.floor(Math.random() * gentleMessages.length)]);
      setTimeout(() => {
        setSelectedOption(null);
        setWrongOption(null);
      }, 900);
    }
  };

  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      {/* Sound toggle */}
      <motion.button
        type="button"
        onClick={toggleMute}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, duration: 0.4 }}
        aria-label={isMuted ? "Turn sound on" : "Turn sound off"}
        className="fixed top-4 right-4 sm:top-6 sm:right-6 z-30 w-11 h-11 rounded-full bg-white/70 backdrop-blur-sm border border-black/5 shadow-sm flex items-center justify-center text-primary hover:bg-white/90 transition-colors"
      >
        {isMuted ? (
          <SpeakerOffIcon className="w-5 h-5" />
        ) : (
          <SpeakerOnIcon className="w-5 h-5" />
        )}
      </motion.button>

      {/* Decorative floating elements in background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
        <motion.div
          animate={{ y: [0, -20, 0], opacity: [0.3, 0.6, 0.3] }}
          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
          className="absolute top-[10%] left-[15%] text-primary/30 w-12 h-12"
        >
          <SparkleIcon />
        </motion.div>
        <motion.div
          animate={{ y: [0, 15, 0], opacity: [0.2, 0.4, 0.2] }}
          transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-[20%] right-[10%] text-secondary/30 w-16 h-16"
        >
          <HeartIcon />
        </motion.div>
        <motion.div
          animate={{ y: [0, -10, 0], opacity: [0.2, 0.5, 0.2] }}
          transition={{ repeat: Infinity, duration: 6, ease: "easeInOut", delay: 2 }}
          className="absolute top-[30%] right-[20%] text-primary/20 w-8 h-8"
        >
          <HeartIcon />
        </motion.div>
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md z-10"
          >
            <Card className="p-8 sm:p-10 text-center flex flex-col items-center gap-6">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-2">
                <EnvelopeIcon className="w-8 h-8" />
              </div>
              <div className="space-y-3">
                <h1 className="text-3xl sm:text-4xl font-serif text-foreground font-semibold leading-tight">
                  A Little Surprise <br />
                  <span className="italic text-primary/80 font-normal text-2xl sm:text-3xl">for you</span>
                </h1>
                <p className="text-muted-foreground text-sm sm:text-base px-2">
                  I made something small for you. Let's see if you can answer a few questions to unlock it.
                </p>
              </div>
              <Button onClick={handleStart} className="w-full mt-4 group">
                <span>Start Quest</span>
                <motion.span
                  className="ml-2 inline-block group-hover:translate-x-1 transition-transform"
                  initial={{ x: 0 }}
                >
                  →
                </motion.span>
              </Button>
            </Card>
          </motion.div>
        )}

        {step > 0 && step <= QUESTIONS.length && (
          <motion.div
            key={`question-${step}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md z-10"
          >
            {/* Progress indicator */}
            <div className="flex flex-wrap justify-center gap-x-2 gap-y-2 mb-8 px-2">
              {QUESTIONS.map((_, idx) => (
                <div key={idx} className="relative">
                  {idx < currentQuestionIndex ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    >
                      <FilledStarIcon className="w-4 h-4 sm:w-5 sm:h-5 text-secondary" />
                    </motion.div>
                  ) : (
                    <StarIcon className="w-4 h-4 sm:w-5 sm:h-5 text-black/10" />
                  )}
                </div>
              ))}
            </div>

            <Card className="p-8 sm:p-10 flex flex-col gap-8 relative overflow-hidden">
              {/* Success Overlay */}
              <AnimatePresence>
                {isAnimatingCorrect && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-20 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center"
                  >
                    <motion.div
                      initial={{ scale: 0.5, rotate: -30 }}
                      animate={{ scale: [0.5, 1.2, 1], rotate: [ -30, 10, 0 ] }}
                      transition={{ duration: 0.5, type: "spring" }}
                      className="text-secondary"
                    >
                      <FilledStarIcon className="w-20 h-20 drop-shadow-md" />
                    </motion.div>
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="mt-4 font-serif text-xl font-medium text-foreground"
                    >
                      Perfect.
                    </motion.p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-4 text-center">
                <span className="uppercase tracking-widest text-xs font-semibold text-primary/60">
                  Question {step} of {QUESTIONS.length}
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif text-foreground font-medium leading-snug">
                  {currentQuestion.text}
                </h2>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col gap-3">
                  {currentQuestion.options.map((option) => {
                    const isSelected = selectedOption === option;
                    const isWrong = wrongOption === option;
                    return (
                      <motion.button
                        key={option}
                        type="button"
                        onClick={() => handleSelectOption(option)}
                        disabled={isAnimatingCorrect}
                        animate={isWrong ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
                        transition={{ duration: 0.4 }}
                        className={`w-full text-left px-5 py-4 rounded-2xl border text-base sm:text-lg font-medium transition-colors disabled:cursor-not-allowed ${
                          isSelected && isAnimatingCorrect
                            ? "border-secondary bg-secondary/10 text-foreground"
                            : isWrong
                              ? "border-rose-300 bg-rose-50 text-rose-600"
                              : "border-black/10 bg-white/60 text-foreground hover:border-primary/40 hover:bg-primary/5"
                        }`}
                      >
                        {option}
                      </motion.button>
                    );
                  })}
                </div>

                <AnimatePresence>
                  {errorMsg && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="text-center overflow-hidden"
                    >
                      <p className="text-sm text-rose-500 font-medium py-1">
                        {errorMsg}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Card>
          </motion.div>
        )}

        {step > QUESTIONS.length && (
          <motion.div
            key="reveal"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
            className="w-full max-w-lg z-10"
          >
            <Confetti />
            
            <Card className="p-8 sm:p-12 text-center relative">
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="absolute -top-6 left-1/2 -translate-x-1/2 bg-white px-6 py-2 rounded-full border border-primary/20 shadow-sm flex items-center gap-2"
              >
                <FilledStarIcon className="w-5 h-5 text-secondary" />
                <span className="font-semibold text-primary">{stars} Stars</span>
              </motion.div>

              <div className="mt-4 mb-8">
                <h1 className="text-4xl sm:text-5xl font-serif text-foreground font-semibold mb-2">
                  Happy Birthday
                </h1>
                <h2 className="text-2xl font-serif italic text-primary/80">
                  my love
                </h2>
              </div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1, duration: 1 }}
                className="space-y-6 text-foreground/90 font-serif leading-relaxed text-lg sm:text-xl"
              >
                <p>
                  Collecting stars was easy—the real prize is being by your side every day.
                </p>
                <p>
                  Thank you for choosing me and for filling my life with so much happiness. 
                  I hope your birthday is filled with as much joy as you give to everyone around you.
                </p>
                <p className="font-semibold text-xl pt-4">
                  I love you endlessly Nehabek Omry.
                </p>
              </motion.div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
