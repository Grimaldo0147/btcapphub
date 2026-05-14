import { Link } from "react-router-dom";
import { useState } from "react";
import { AppItem } from "../types";

export default function AppCard({ app }: { app: AppItem }) {
  const [imageFailed, setImageFailed] = useState(false);

  const showImage = !!app.logoImage && !imageFailed;

  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 transition hover:border-orange-400/30 hover:bg-white/[0.06]">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-orange-500/20 bg-orange-500/10">
          {showImage ? (
            <img
              src={app.logoImage}
              alt={`${app.name} logo`}
              className="h-full w-full object-cover"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <span className="text-sm font-bold text-orange-300">
              {app.logo || app.name.charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <h2 className="truncate text-lg font-semibold text-white">
                {app.name}
              </h2>
              {app.verified && (
                <span
                  title="Verified"
                  className="flex shrink-0 items-center gap-1 rounded-full border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold text-blue-300"
                >
                  ✓ Verified
                </span>
              )}
            </div>

            <span className="rounded-full bg-orange-500/10 px-3 py-1 text-xs text-orange-300">
              {app.category}
            </span>
          </div>

          <p className="mt-2 text-sm leading-6 text-white/68">
            {app.description}
          </p>

          <Link
            to={`/apps/${app.slug}`}
            className="mt-4 inline-block rounded-full border border-white/10 px-4 py-2 text-sm font-medium text-white transition hover:border-orange-400 hover:text-orange-300"
          >
            View app
          </Link>
        </div>
      </div>
    </div>
  );
}