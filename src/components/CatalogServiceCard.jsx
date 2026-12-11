import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ImageOff, MapPin } from 'lucide-react';
import { getServiceImageCandidates } from '../lib/serviceImages.js';

export default function CatalogServiceCard({ service }) {
  const imageCandidates = getServiceImageCandidates(service);
  const imageKey = JSON.stringify([service.serviceId, imageCandidates]);
  const [failedImages, setFailedImages] = useState({ key: '', urls: [] });
  const failedUrls = failedImages.key === imageKey ? failedImages.urls : [];
  const imageUrl = imageCandidates.find((candidate) => !failedUrls.includes(candidate));

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-[1.65rem] border border-white/[0.09] bg-[#0B120F] shadow-[0_16px_50px_rgba(0,0,0,0.2)]">
      <div className="aspect-[16/10] w-full overflow-hidden bg-[#101A14]">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={service.title}
            loading="lazy"
            onError={() => {
              setFailedImages((current) => ({
                key: imageKey,
                urls: [
                  ...(current.key === imageKey ? current.urls : []),
                  imageUrl,
                ],
              }));
            }}
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            role="img"
            aria-label={`No image available for ${service.title}`}
            className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-950 to-[#101A14] text-slate-400"
          >
            <span className="inline-flex items-center gap-2 text-sm">
              <ImageOff className="h-4 w-4" aria-hidden="true" />
              Image unavailable
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col justify-between gap-5 p-5 sm:p-6">
        <div className="space-y-3">
          <p className="text-xs font-medium text-emerald-200">{service.categoryName}</p>
          <h3 className="text-lg font-semibold leading-snug text-white">{service.title}</h3>
          <p className="line-clamp-3 text-sm leading-6 text-slate-400">{service.description}</p>
          <p className="inline-flex items-center gap-1.5 text-xs text-slate-400">
            <MapPin className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            {service.city}
          </p>
          <p className="text-sm text-slate-300">Provided by {service.provider?.fullName || 'Verified provider'}</p>
        </div>
        <div className="flex items-end justify-between gap-3 border-t border-white/[0.08] pt-4">
          <p className="text-lg font-bold tabular-nums text-white">
            PKR {service.pricePKR.toLocaleString('en-PK')}
            <span className="ml-1 text-xs font-medium text-slate-400">
              {service.pricingType === 'hourly' ? '/ hour' : 'fixed'}
            </span>
          </p>
          <Link
            to={`/services/${service.serviceId}`}
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3.5 text-xs font-semibold text-white transition hover:border-emerald-300/30 hover:bg-emerald-400/10 hover:text-emerald-200"
          >
            Details <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
