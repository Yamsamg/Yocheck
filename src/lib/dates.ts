const pad = (value: number) => String(value).padStart(2, "0");

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const formatRelativeDateTime = (iso: string) => {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = startOfDay(now).getTime() - startOfDay(date).getTime();
  const diffDays = Math.round(diffMs / 86400000);

  let dayLabel = `${date.getMonth() + 1}월 ${date.getDate()}일`;
  if (diffDays === 0) {
    dayLabel = "오늘";
  } else if (diffDays === 1) {
    dayLabel = "어제";
  }

  const hours = date.getHours();
  const period = hours < 12 ? "오전" : "오후";
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;

  return `${dayLabel} ${period} ${displayHour}:${pad(date.getMinutes())}`;
};

export const formatDateLabel = (iso: string) => {
  const date = new Date(iso);
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;
};

export const formatTimeLabel = (iso: string) => {
  const date = new Date(iso);
  const hours = date.getHours();
  const period = hours < 12 ? "오전" : "오후";
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${period} ${displayHour}:${pad(date.getMinutes())}`;
};
