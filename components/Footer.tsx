export default function Footer() {
  return (
    <footer className="flex flex-row w-full bg-[#eeeded] border-t-[7px] border-b-[7px] border-primary items-center justify-center px-4 py-2 h-[100px] gap-4">
      <a
        href="https://t.me/tamerverse"
        target="_blank"
        className="hover:scale-110 transition-transform duration-300"
      >
        <img src="/images/Telegram_logo.svg.webp" className="w-16 h-16" />
      </a>
      <a
        href="https://github.com/"
        target="_blank"
        className="hover:scale-110 transition-transform duration-300"
      >
        <img src="/images/github.png" className="w-16 h-16" />
      </a>
      <a
        href="https://www.facebook.com"
        target="_blank"
        className="hover:scale-110 transition-transform duration-300"
      >
        <img src="/images/Facebook.png" className="w-16 h-16" />
      </a>
    </footer>
  );
}