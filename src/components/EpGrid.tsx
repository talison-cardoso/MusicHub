import { h } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import staticData from '../data/eps.json';
import { getFileExtension } from '../lib/archive';

interface EpItem {
  id: string;
  badge: string;
  badgeClass: string;
  date: string;
  title: string;
  description: string;
  downloads: string;
  downloadText: string;
  fileUrl: string;
  fileName: string;
  extension: string;
  image: string;
  alt: string;
}

interface EpApiResponse {
  id: string;
  title: string;
  description?: string;
  trackCount?: number;
  coverUrl?: string;
  releasedAt?: string;
  downloads?: number;
  originalFileName?: string;
  extension?: string;
  fileUrl?: string;
}

const dateFormatter = new Intl.DateTimeFormat('pt', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const staticEps: EpItem[] = staticData.eps.map((ep) => ({
  id: ep.id,
  badge: ep.badge,
  badgeClass: ep.badgeClass,
  date: ep.date,
  title: ep.title,
  description: ep.description,
  downloads: ep.downloads,
  downloadText: ep.downloadText,
  fileUrl: '#',
  fileName: ep.zipFile,
  extension: getFileExtension(ep.zipFile).toUpperCase(),
  image: ep.image,
  alt: ep.alt,
}));

function formatReleaseDate(value?: string): string {
  if (!value) return '';

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? '' : dateFormatter.format(date);
}

function mapApiEp(ep: EpApiResponse): EpItem {
  const extension = (
    ep.extension ||
    getFileExtension(ep.originalFileName || '') ||
    'zip'
  ).toUpperCase();
  const trackLabel =
    ep.trackCount && ep.trackCount > 0 ? ` • ${ep.trackCount} Faixas` : '';
  const releaseDate = formatReleaseDate(ep.releasedAt);

  return {
    id: ep.id,
    badge: `EP${trackLabel}`,
    badgeClass: 'text-primary',
    date: releaseDate ? `Lançado em ${releaseDate}` : 'Lançamento recente',
    title: ep.title,
    description:
      ep.description ||
      'Baixe o EP completo em alta qualidade diretamente pelo artista.',
    downloads: `${(ep.downloads ?? 0).toLocaleString('pt-PT')} downloads`,
    downloadText: `Baixar ${extension} (EP)`,
    fileUrl: ep.fileUrl || '#',
    fileName: ep.originalFileName || ep.title,
    extension,
    image: ep.coverUrl || '',
    alt: `Capa do EP ${ep.title}`,
  };
}

export default function EpGrid() {
  const [eps, setEps] = useState<EpItem[]>(staticEps);

  useEffect(() => {
    const controller = new AbortController();

    fetch('/api/eps', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Não foi possível carregar os EPs');
        return response.json();
      })
      .then((data: EpApiResponse[]) => {
        if (Array.isArray(data)) {
          setEps(data.map(mapApiEp));
        }
      })
      .catch((error) => {
        if (error instanceof Error && error.name !== 'AbortError') {
          // Mantém os EPs estáticos como fallback quando a API não responde.
          console.error('Erro ao carregar EPs:', error);
        }
      });

    return () => controller.abort();
  }, []);

  if (eps.length === 0) {
    return (
      <div className="col-span-full flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-outline-variant bg-surface-container-low p-10 text-center">
        <span className="material-symbols-outlined text-[40px] text-primary">
          album
        </span>
        <p className="font-headline-sm text-headline-sm text-on-surface">
          Nenhum EP publicado ainda
        </p>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Em breve o artista disponibilizará novos projetos para download.
        </p>
      </div>
    );
  }

  return (
    <>
      {eps.map((ep) => (
        <div
          key={ep.id}
          className="group bg-surface-container-low hover:bg-surface-container rounded-2xl overflow-hidden transition-all duration-300 shadow-md flex flex-col justify-between"
        >
          <div className="relative aspect-square w-full bg-surface-container-high overflow-hidden">
            {ep.image ? (
              <img
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                data-alt={ep.alt}
                src={ep.image}
                alt={ep.title}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-linear-to-br from-primary-fixed to-surface-container-high">
                <span className="material-symbols-outlined text-[72px] text-primary">
                  album
                </span>
              </div>
            )}
            <div className="absolute inset-0 bg-linear-to-t from-surface-container-lowest/90 via-transparent to-transparent"></div>
            <div className="absolute top-4 left-4">
              <span
                className={`px-3 py-1 rounded-full bg-surface-container-lowest/85 backdrop-blur-md font-label-md text-label-md uppercase ${ep.badgeClass}`}
              >
                {ep.badge}
              </span>
            </div>
            <div className="absolute bottom-4 left-4 right-4">
              <span className="font-label-md text-label-md text-secondary-fixed uppercase tracking-wider">
                {ep.date}
              </span>
              <h3 className="font-headline-md text-headline-md text-on-surface font-bold mt-0.5">
                {ep.title}
              </h3>
            </div>
          </div>

          <div className="p-6 flex flex-col justify-between flex-1 gap-4">
            <p className="font-body-md text-body-md text-on-surface-variant">
              {ep.description}
            </p>
            <div className="pt-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 text-on-surface-variant font-label-md text-label-md">
                <span
                  className={`material-symbols-outlined text-[18px] ${ep.badgeClass}`}
                >
                  download_done
                </span>
                <span>{ep.downloads}</span>
              </div>
              <a
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-high hover:bg-primary-container hover:text-on-primary-container text-on-surface font-label-md text-label-md transition-colors"
                href={ep.fileUrl}
                download={ep.fileName}
                aria-disabled={ep.fileUrl === '#'}
              >
                <span className="material-symbols-outlined text-[16px]">
                  folder_zip
                </span>
                <span>{ep.downloadText}</span>
              </a>
            </div>
          </div>
        </div>
      ))}
    </>
  );
}
