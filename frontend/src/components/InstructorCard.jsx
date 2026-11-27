import { Award } from 'lucide-react';

/**
 * Instructor card for the About page. Equal height in the grid.
 * Photo is a square face crop, shown as a circle with the face centred.
 */
function InstructorCard({ name, role, image, bullets = [] }) {
  const src = image && (image.startsWith('http') || image.startsWith('/')) ? image : `/${image}`;

  return (
    <article className="group flex h-full flex-col items-center rounded-2xl border border-white/10 bg-white/[0.05] p-8 text-center shadow-xl shadow-black/20 backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-1 hover:border-emerald-400/40 hover:shadow-[0_0_40px_-8px_rgba(52,211,153,0.45)]">
      <div className="relative mb-6">
        <div className="absolute -inset-2 rounded-full bg-gradient-to-br from-emerald-400/30 to-lime-300/20 opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-100" />
        <img
          src={src}
          alt={name}
          loading="lazy"
          className="relative h-36 w-36 rounded-full border-2 border-emerald-500/40 object-cover object-[50%_25%] shadow-lg shadow-emerald-900/50 ring-4 ring-white/5 sm:h-40 sm:w-40"
        />
      </div>

      <h3 className="text-xl font-bold text-white sm:text-2xl">{name}</h3>
      <p className="mt-1 text-sm font-semibold text-lime-300 sm:text-base">{role}</p>

      {bullets.length > 0 ? (
        <ul className="mt-5 flex flex-wrap justify-center gap-2">
          {bullets.map((item) => (
            <li
              key={item}
              className="rounded-full border border-emerald-500/30 bg-emerald-900/40 px-3 py-1 text-xs font-medium text-emerald-100"
            >
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <Award className="mt-6 text-lime-300/40" size={28} />
      )}
    </article>
  );
}

export default InstructorCard;
