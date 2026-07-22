const getDurationParts = (durationMs: number) => {
  const totalSeconds = Math.max(0, durationMs / 1000);

  return {
    totalSeconds,
    minutes: Math.floor(totalSeconds / 60),
    seconds: Math.floor(totalSeconds % 60)
      .toString()
      .padStart(2, '0'),
  };
};

export const formatCompactDuration = (durationMs: number) => {
  const { totalSeconds, minutes, seconds } = getDurationParts(durationMs);

  if (totalSeconds < 60) {
    return `${totalSeconds.toFixed(1)}s`;
  }

  return `${minutes}:${seconds}`;
};

export const formatChineseDuration = (durationMs: number) => {
  const { totalSeconds, minutes, seconds } = getDurationParts(durationMs);

  if (totalSeconds < 60) {
    return `${totalSeconds.toFixed(1)} 秒`;
  }

  return `${minutes}:${seconds}`;
};
