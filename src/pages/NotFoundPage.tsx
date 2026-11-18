import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="pt-36 pb-24 px-4 text-center">
      <p className="text-sm font-medium text-[#3B5BFF] mb-3">Erreur 404</p>
      <h1 className="text-[clamp(2rem,4.5vw,3rem)] font-semibold leading-[1.05] mb-4">
        Cette page n’existe pas.
      </h1>
      <p className="text-base text-[#6B6B72] mb-8">
        Le lien est peut-être ancien ou mal écrit.
      </p>
      <Link
        to="/"
        className="btn-touch inline-flex items-center rounded-full bg-[#0E0E10] hover:bg-[#3B5BFF] text-white text-sm font-semibold px-6 transition-colors"
      >
        Retour à l’accueil
      </Link>
    </div>
  );
}
