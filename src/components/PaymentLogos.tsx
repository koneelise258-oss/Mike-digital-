interface LogoProps {
  className?: string;
}

/**
 * Logo officiel Google Pay (image officielle hébergée localement dans /public/logos/)
 */
export function GooglePayLogo({ className = "h-7 w-auto" }: LogoProps) {
  return (
    <span className="inline-flex items-center justify-center rounded-lg bg-white border border-black/10 px-2.5 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <img
        src="/logos/google-pay.png"
        alt="Google Pay"
        loading="lazy"
        decoding="async"
        className={`${className} object-contain`}
      />
    </span>
  );
}

/**
 * Logo officiel PayPal (image officielle hébergée localement dans /public/logos/)
 */
export function PayPalLogo({ className = "h-7 w-auto" }: LogoProps) {
  return (
    <span className="inline-flex items-center justify-center rounded-lg bg-white border border-black/10 px-2.5 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <img
        src="/logos/paypal.png"
        alt="PayPal"
        loading="lazy"
        decoding="async"
        className={`${className} object-contain`}
      />
    </span>
  );
}

/**
 * Logo officiel Orange Money Côte d'Ivoire
 */
export function OrangeMoneyLogo({ className = "h-7 w-auto" }: LogoProps) {
  return (
    <span className="inline-flex items-center justify-center rounded-lg bg-white border border-black/10 px-2.5 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <img
        src="/logos/orange-money.png"
        alt="Orange Money"
        loading="lazy"
        decoding="async"
        className={`${className} object-contain`}
      />
    </span>
  );
}

/**
 * Logo officiel MTN MoMo (badge officiel MTN Mobile Money + nom)
 */
export function MtnMomoLogo({ className = "h-7 w-auto" }: LogoProps) {
  return (
    <span className="inline-flex items-center gap-2 rounded-lg bg-[#FFCC00] border border-[#E5B800] px-2.5 py-1 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <img
        src="/logos/mtn-momo.png"
        alt="MTN MoMo"
        loading="lazy"
        decoding="async"
        className={`${className} object-contain rounded-[4px]`}
      />
      <span className="text-xs font-extrabold tracking-tight text-[#004F71] whitespace-nowrap">
        MTN MoMo
      </span>
    </span>
  );
}

/**
 * Logo officiel Moov Money Côte d'Ivoire
 */
export function MoovMoneyLogo({ className = "h-7 w-auto" }: LogoProps) {
  return (
    <span className="inline-flex items-center justify-center rounded-lg bg-white border border-black/10 px-2.5 py-1 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <img
        src="/logos/moov-money.png"
        alt="Moov Money"
        loading="lazy"
        decoding="async"
        className={`${className} object-contain`}
      />
    </span>
  );
}

/**
 * Logo officiel Wave Côte d'Ivoire (source officielle wave.com)
 */
export function WaveLogo({ className = "h-7 w-auto" }: LogoProps) {
  return (
    <span className="inline-flex items-center justify-center rounded-lg bg-white border border-black/10 px-2.5 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <img
        src="/logos/wave.png"
        alt="Wave"
        loading="lazy"
        decoding="async"
        className={`${className} object-contain`}
      />
    </span>
  );
}
