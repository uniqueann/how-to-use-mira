export interface MiraLogoProps {
  className?: string;
}

export function MiraLogo({ className = 'size-6' }: MiraLogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="1.5"
        y="1.5"
        width="29"
        height="29"
        rx="8"
        className="fill-white stroke-[#16181A]/15 dark:fill-[#212121] dark:stroke-[#ECEAE5]/15"
        strokeWidth="1.25"
      />
      <path
        d="M7.5 22.5V9.5H11.1L16 16.4L20.9 9.5H24.5V22.5H21.2V14.8L17.1 20.4H14.9L10.8 14.8V22.5H7.5Z"
        className="fill-[#2A58C0] dark:fill-[#7499F2]"
      />
      <circle
        cx="23.5"
        cy="8.5"
        r="2.1"
        className="fill-[#2F6A44] dark:fill-[#7FC29A]"
      />
      <rect
        x="14.6"
        y="21.2"
        width="2.8"
        height="2"
        rx="1"
        className="fill-[#16181A] dark:fill-[#ECEBE7]"
      />
    </svg>
  );
}
