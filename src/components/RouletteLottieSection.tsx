"use client";

import lottie, { AnimationItem } from "lottie-web";
import { useEffect, useMemo, useRef, useState } from "react";
import { trackEvent } from "@/lib/nativeBridge";
import styles from "@/app/page.module.css";

type RoulettePrize = {
  id: string;
  label: string;
  description: string;
  points: number;
  color: string;
  textColor: string;
};

type RouletteLottieSectionProps = {
  customerName?: string;
};

const CELEBRATION_LOTTIE_URL = "https://assets2.lottiefiles.com/packages/lf20_jbrw3hcz.json";
const SPIN_DURATION_MS = 4200;
const FULL_SPIN_COUNT = 5;

const PRIZES: RoulettePrize[] = [
  {
    id: "saba-10",
    label: "10 사바",
    description: "다음 리포트 구매 시 바로 사용 가능",
    points: 10,
    color: "#f4d4c6",
    textColor: "#6a3b2c",
  },
  {
    id: "saba-20",
    label: "20 사바",
    description: "리뷰 이벤트와 중복 적립 가능",
    points: 20,
    color: "#eec1ab",
    textColor: "#5c2f20",
  },
  {
    id: "saba-30",
    label: "30 사바",
    description: "오늘 한정 특별 보너스",
    points: 30,
    color: "#e8ab8d",
    textColor: "#4f2418",
  },
  {
    id: "coupon-15",
    label: "15% 쿠폰",
    description: "운세 리포트 단건 할인",
    points: 0,
    color: "#f0ccb5",
    textColor: "#5b311f",
  },
  {
    id: "saba-50",
    label: "50 사바",
    description: "최대 당첨 리워드",
    points: 50,
    color: "#d9926b",
    textColor: "#3f1e13",
  },
  {
    id: "retry",
    label: "다시 도전",
    description: "한 번 더 도전 기회 제공",
    points: 0,
    color: "#f7e4d8",
    textColor: "#6f4532",
  },
];

export function RouletteLottieSection({ customerName }: RouletteLottieSectionProps) {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedPrize, setSelectedPrize] = useState<RoulettePrize | null>(null);
  const celebrationContainerRef = useRef<HTMLDivElement | null>(null);
  const celebrationAnimationRef = useRef<AnimationItem | null>(null);
  const spinDoneTimerRef = useRef<number | null>(null);

  const segmentAngle = 360 / PRIZES.length;

  const wheelGradient = useMemo(() => {
    const stops = PRIZES.map((prize, index) => {
      const start = index * segmentAngle;
      const end = (index + 1) * segmentAngle;
      return `${prize.color} ${start}deg ${end}deg`;
    });

    return `conic-gradient(from -90deg, ${stops.join(", ")})`;
  }, [segmentAngle]);

  useEffect(() => {
    if (!celebrationContainerRef.current) return;

    const animation = lottie.loadAnimation({
      container: celebrationContainerRef.current,
      renderer: "svg",
      loop: false,
      autoplay: false,
      path: CELEBRATION_LOTTIE_URL,
      rendererSettings: {
        preserveAspectRatio: "xMidYMid slice",
      },
    });

    celebrationAnimationRef.current = animation;
  }, []);

  useEffect(() => {
    return () => {
      if (spinDoneTimerRef.current) {
        window.clearTimeout(spinDoneTimerRef.current);
      }
      celebrationAnimationRef.current?.destroy();
      celebrationAnimationRef.current = null;
    };
  }, []);

  const playCelebration = () => {
    const animation = celebrationAnimationRef.current;
    if (!animation) return;
    animation.stop();
    animation.goToAndPlay(0, true);
  };

  const getTargetOffsetByIndex = (index: number) =>
    (360 - (index * segmentAngle + segmentAngle / 2)) % 360;

  const handleSpin = () => {
    if (isSpinning) return;

    const nextWinnerIndex = Math.floor(Math.random() * PRIZES.length);
    const nextWinner = PRIZES[nextWinnerIndex];

    const currentNormalizedRotation = ((rotation % 360) + 360) % 360;
    const targetOffset = getTargetOffsetByIndex(nextWinnerIndex);
    const deltaToTarget = (targetOffset - currentNormalizedRotation + 360) % 360;
    const nextRotation = rotation + FULL_SPIN_COUNT * 360 + deltaToTarget;

    setSelectedPrize(null);
    setIsSpinning(true);
    setRotation(nextRotation);

    void trackEvent("store_roulette_spin_click", { platform: "webview" });

    if (spinDoneTimerRef.current) {
      window.clearTimeout(spinDoneTimerRef.current);
    }

    spinDoneTimerRef.current = window.setTimeout(() => {
      setIsSpinning(false);
      setSelectedPrize(nextWinner);
      playCelebration();
      void trackEvent("store_roulette_spin_result", {
        prizeId: nextWinner.id,
        prizeLabel: nextWinner.label,
        points: nextWinner.points,
      });
    }, SPIN_DURATION_MS + 70);
  };

  return (
    <section className={styles.rouletteSection} aria-labelledby="roulette-title">
      <div className={styles.rouletteHeader}>
        <h2 id="roulette-title" className={styles.sectionTitle}>오늘의 출석 룰렛</h2>
        <p className={styles.rouletteDesc}>하루 1회, 리포트 구매에 쓸 수 있는 보상을 받아보세요.</p>
      </div>

      <div className={styles.rouletteBoard}>
        <div className={styles.rouletteContainer}>
          <div className={styles.roulettePointer} aria-hidden />
          <div
            className={styles.rouletteWheel}
            style={{
              background: wheelGradient,
              transform: `rotate(${rotation}deg)`,
              transition: isSpinning
                ? `transform ${SPIN_DURATION_MS}ms cubic-bezier(0.12, 0.68, 0.2, 1)`
                : "none",
            }}
          >
            {PRIZES.map((prize, index) => {
              const angle = index * segmentAngle + segmentAngle / 2;
              return (
                <span
                  key={prize.id}
                  className={styles.rouletteLabel}
                  style={{
                    color: prize.textColor,
                    transform:
                      `rotate(${angle}deg) ` +
                      `translateY(calc(-1 * var(--roulette-radius) + 35px)) ` +
                      `rotate(${-angle}deg)`,
                  }}
                >
                  {prize.label}
                </span>
              );
            })}
          </div>
          <div className={styles.rouletteCenter} aria-hidden>SAHA</div>
          <div className={styles.rouletteCelebration} ref={celebrationContainerRef} aria-hidden />
        </div>

        <button
          type="button"
          className={styles.rouletteButton}
          disabled={isSpinning}
          onClick={handleSpin}
        >
          {isSpinning ? "룰렛 회전 중..." : "룰렛 돌리기"}
        </button>

        <p className={styles.rouletteResult} role="status" aria-live="polite">
          {selectedPrize
            ? `${customerName || "고객"}님 당첨: ${selectedPrize.label} (${selectedPrize.description})`
            : "버튼을 누르면 룰렛이 회전합니다."}
        </p>
      </div>
    </section>
  );
}
