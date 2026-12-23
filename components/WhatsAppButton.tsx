import { WhatsAppIcon } from "@/components/BrandIcons";
import { WHATSAPP_HREF } from "@/lib/company";

/*
  A chat with us on WhatsApp, one tap from any page. It sits beside Felix,
  not above him, so it never covers his greeting or his panel. It is a plain
  link: nothing from WhatsApp is loaded until somebody presses it.
*/
export function WhatsAppButton() {
  return (
    <a
      href={WHATSAPP_HREF}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp (opens in a new tab)"
      className="fixed bottom-4 right-[5.25rem] z-40 flex size-14 items-center justify-center rounded-full bg-[#128c7e] text-white shadow-soft transition-transform hover:scale-105 motion-reduce:transition-none sm:right-[5.75rem] print:hidden"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}
